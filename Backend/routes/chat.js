const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User1');
const Consultation = require('../models/Consultation');
const Message = require('../models/Message');

const router = express.Router();

// Backward-compatible endpoint: returns user chat history across consultations with a doctor
router.get('/history/:doctorName', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('chatHistory');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const consultations = await Consultation.find({ userId: req.user.id }).populate(
      'doctorId',
      'name'
    );
    const matchingConsultationIds = consultations
      .filter((c) => c.doctorId?.name === req.params.doctorName)
      .map((c) => c._id);

    const messages = matchingConsultationIds.length
      ? await Message.find({ consultation: { $in: matchingConsultationIds } }).sort({ timestamp: 1 })
      : [];

    const legacyMessages = (user.chatHistory || []).filter(
      (msg) => msg.doctorName === req.params.doctorName
    );

    return res.json({
      success: true,
      chatHistory: messages.length ? messages : legacyMessages,
    });
  } catch (err) {
    console.error('Chat history error:', err.message);
    return res.status(500).json({ message: 'Failed to load chat history' });
  }
});

module.exports = router;
