const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const doctor = await Doctor.findOne({ email: normalizedEmail }).select('+password');
    if (!doctor) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: doctor._id.toString(), role: 'doctor' },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      doctor: {
        id: doctor._id,
        title: doctor.title,
        name: doctor.name,
        email: doctor.email,
        avatar: doctor.avatar,
        specialization: doctor.specialization,
        experience: doctor.experience,
        languages: doctor.languages,
      },
    });
  } catch (err) {
    console.error('Doctor login error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
