const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const authenticateAny = require('../middleware/authenticateAny');
const Consultation = require('../models/Consultation');
const Doctor = require('../models/Doctor');
const Message = require('../models/Message');

const router = express.Router();

function isParticipant(consultation, authUser) {
  if (!consultation || !authUser) return false;
  if (authUser.role === 'user') {
    return consultation.userId?.toString() === authUser.id;
  }
  if (authUser.role === 'doctor') {
    return consultation.doctorId?.toString() === authUser.id;
  }
  return false;
}

// List available doctors (safe fields only)
router.get('/doctors', async (_req, res) => {
  try {
    const doctors = await Doctor.find({})
      .select('title name avatar specialization experience languages')
      .sort({ name: 1 });
    return res.json({ success: true, doctors });
  } catch (err) {
    console.error('Fetch doctors error:', err.message);
    return res.status(500).json({ message: 'Failed to load doctors' });
  }
});

// Get authenticated user's consultations
router.get('/my', auth, async (req, res) => {
  try {
    const consultations = await Consultation.find({ userId: req.user.id })
      .populate('doctorId', 'title name avatar specialization experience languages')
      .sort({ date: -1 });
    return res.json({ success: true, consultations });
  } catch (err) {
    console.error('Fetch user consultations error:', err.message);
    return res.status(500).json({ message: 'Failed to fetch consultations' });
  }
});

// Book a consultation and persist a real Consultation document
router.post('/book', auth, async (req, res) => {
  const { dateTime, doctorId, concern } = req.body || {};

  if (typeof dateTime !== 'string' || !dateTime.trim()) {
    return res.status(400).json({ message: 'Consultation date and time are required' });
  }

  const parsedDate = new Date(dateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: 'Invalid consultation date/time' });
  }

  try {
    let assignedDoctor = null;

    if (typeof doctorId === 'string' && mongoose.Types.ObjectId.isValid(doctorId)) {
      assignedDoctor = await Doctor.findById(doctorId).select(
        'title name avatar specialization experience languages'
      );
    }

    if (!assignedDoctor) {
      const doctors = await Doctor.find({}).select(
        'title name avatar specialization experience languages'
      );
      if (doctors.length === 0) {
        return res.status(404).json({ message: 'No doctors are currently available' });
      }
      assignedDoctor = doctors[Math.floor(Math.random() * doctors.length)];
    }

    const consultation = await Consultation.create({
      userId: req.user.id,
      doctorId: assignedDoctor._id,
      date: parsedDate,
      concern: typeof concern === 'string' ? concern.trim().slice(0, 500) : '',
      status: 'scheduled',
    });

    return res.status(201).json({
      success: true,
      message: 'Consultation scheduled',
      consultation: {
        _id: consultation._id,
        date: consultation.date,
        concern: consultation.concern,
        status: consultation.status,
      },
      doctor: {
        _id: assignedDoctor._id,
        title: assignedDoctor.title,
        name: assignedDoctor.name,
        avatar: assignedDoctor.avatar,
        languages: assignedDoctor.languages,
        specialization: assignedDoctor.specialization,
        experience: assignedDoctor.experience,
      },
    });
  } catch (err) {
    console.error('Consultation booking error:', err.message);
    return res.status(500).json({ message: 'Booking failed' });
  }
});

// Get consultation details (participant only: owning user or assigned doctor)
router.get('/:id', authenticateAny, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid consultation ID' });
  }

  try {
    const consultation = await Consultation.findById(id)
      .populate('userId', 'username email')
      .populate('doctorId', 'title name avatar specialization experience languages');

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    const ownerId =
      consultation.userId?._id?.toString() || consultation.userId?.toString();
    const docId =
      consultation.doctorId?._id?.toString() || consultation.doctorId?.toString();

    const allowed =
      (req.auth.role === 'user' && ownerId === req.auth.id) ||
      (req.auth.role === 'doctor' && docId === req.auth.id);

    if (!allowed) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return res.json({ success: true, consultation });
  } catch (err) {
    console.error('Get consultation error:', err.message);
    return res.status(500).json({ message: 'Failed to load consultation' });
  }
});

// Get messages for a consultation (participant only)
router.get('/:consultationId/messages', authenticateAny, async (req, res) => {
  const { consultationId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(consultationId)) {
    return res.status(400).json({ message: 'Invalid consultation ID' });
  }

  try {
    const consultation = await Consultation.findById(consultationId);
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }
    if (!isParticipant(consultation, req.auth)) {
      return res.status(403).json({ message: 'Forbidden: not a participant in this consultation' });
    }

    const messages = await Message.find({ consultation: consultationId })
      .sort({ timestamp: 1 })
      .lean();

    return res.json({ success: true, messages });
  } catch (err) {
    console.error('Fetch consultation messages error:', err.message);
    return res.status(500).json({ message: 'Failed to load messages' });
  }
});

module.exports = router;
