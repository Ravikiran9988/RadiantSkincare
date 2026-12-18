const express = require('express');
const router = express.Router();
const authenticateDoctor = require('../middleware/authenticateDoctor');
const Doctor = require('../models/Doctor');
const Consultation = require('../models/Consultation');

// GET /api/doctor/me
router.get('/me', authenticateDoctor, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.doctorId).select('-password');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    return res.json(doctor);
  } catch (err) {
    console.error('Fetch doctor error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/doctor/consultations
router.get('/consultations', authenticateDoctor, async (req, res) => {
  try {
    const consultations = await Consultation.find({ doctorId: req.doctorId })
      .populate('userId', 'username email')
      .sort({ date: -1 });
    return res.json(consultations);
  } catch (err) {
    console.error('Fetch consultations error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
