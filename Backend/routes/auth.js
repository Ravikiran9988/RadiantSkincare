const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User1');
const Otp = require('../models/otp');
const sendEmail = require('../utils/sendEmail');
const auth = require('../middleware/auth');

const router = express.Router();

const MAX_OTP_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;

function generateNumericOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function buildOtpEmailHtml(otp) {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #6B46C1; margin-bottom: 8px;">Radiant Skincare</h2>
      <p>Use the verification code below to verify your email address:</p>
      <div style="font-size: 28px; font-weight: 700; letter-spacing: 6px; padding: 14px 20px; background: #FDF2F8; color: #EC4899; border-radius: 10px; display: inline-block; margin: 12px 0;">
        ${otp}
      </div>
      <p style="color: #64748B; font-size: 14px;">This code expires in 5 minutes. If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
}

// 1. Register & Send OTP
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body || {};

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !username.trim() ||
    !email.trim() ||
    password.length < 6
  ) {
    return res.status(400).json({
      message: 'Valid username, email, and password (at least 6 characters) are required',
    });
  }

  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  try {
    const existing = await User.findOne({ email: cleanEmail });
    if (existing && existing.isVerified) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateNumericOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);

    let createdNewUser = false;
    if (existing && !existing.isVerified) {
      existing.username = cleanUsername;
      existing.password = hashedPassword;
      existing.otp = null;
      await existing.save();
    } else {
      const user = new User({
        username: cleanUsername,
        email: cleanEmail,
        password: hashedPassword,
        otp: null,
        isVerified: false,
      });
      await user.save();
      createdNewUser = true;
    }

    await Otp.deleteMany({ email: cleanEmail });
    await Otp.create({ email: cleanEmail, otp: hashedOtp, attempts: 0 });

    try {
      await sendEmail(
        cleanEmail,
        'Radiant Skincare - Email Verification OTP',
        `Your verification code is: ${otp}\n\nThis code expires in 5 minutes.`,
        buildOtpEmailHtml(otp)
      );
    } catch (emailErr) {
      console.error('Registration email delivery failed:', emailErr.message);
      await Otp.deleteMany({ email: cleanEmail });
      if (createdNewUser) {
        await User.deleteOne({ email: cleanEmail, isVerified: false });
      }
      return res.status(503).json({
        message: 'Could not send verification email. Please check email configuration and try again.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'OTP sent to email',
      email: cleanEmail,
    });
  } catch (err) {
    console.error('Register error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// 2. Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body || {};

  if (typeof email !== 'string' || typeof otp !== 'string' || !email.trim() || !otp.trim()) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim();

  if (!EMAIL_REGEX.test(cleanEmail) || !OTP_REGEX.test(cleanOtp)) {
    return res.status(400).json({ message: 'Valid email and 6-digit numeric OTP are required' });
  }

  try {
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    if (user.isVerified) {
      return res.status(200).json({ success: true, message: 'Email already verified' });
    }

    const otpDoc = await Otp.findOne({ email: cleanEmail }).sort({ createdAt: -1 });
    if (!otpDoc) {
      return res.status(400).json({ message: 'OTP expired or not found. Please request a new code.' });
    }

    if (otpDoc.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteMany({ email: cleanEmail });
      return res.status(429).json({ message: 'Too many failed attempts. Please register or request a new OTP.' });
    }

    const isValid = await bcrypt.compare(cleanOtp, otpDoc.otp);
    if (!isValid) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = null;
    await user.save();
    await Otp.deleteMany({ email: cleanEmail });

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    console.error('OTP verification error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// 2b. Resend OTP
router.post('/resend-otp', async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email is required' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: cleanEmail });
    if (!user || user.isVerified) {
      return res.json({ success: true, message: 'If an unverified account exists, a new OTP has been sent.' });
    }

    const otp = generateNumericOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    await Otp.deleteMany({ email: cleanEmail });
    await Otp.create({ email: cleanEmail, otp: hashedOtp, attempts: 0 });

    await sendEmail(
      cleanEmail,
      'Radiant Skincare - New Verification OTP',
      `Your new verification code is: ${otp}\n\nThis code expires in 5 minutes.`,
      buildOtpEmailHtml(otp)
    );

    return res.json({ success: true, message: 'If an unverified account exists, a new OTP has been sent.' });
  } catch (err) {
    console.error('Resend OTP error:', err.message);
    return res.status(500).json({ message: 'Could not resend OTP' });
  }
});

// 3. Login (Verified users only)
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
    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email before logging in.' });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: 'user' },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// 4. Get current user info
router.get('/user/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('username email isVerified');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({
      success: true,
      id: user._id,
      username: user.username,
      email: user.email,
      isVerified: user.isVerified,
    });
  } catch (err) {
    console.error('Fetch user error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5. Update user profile
router.put('/user/update-profile', auth, async (req, res) => {
  const { username, email } = req.body || {};

  if (typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ message: 'Username is required' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (typeof email === 'string' && email.trim() && email.trim().toLowerCase() !== user.email) {
      return res.status(400).json({
        message: 'Email address changes require re-verification and cannot be applied directly here.',
      });
    }

    user.username = username.trim();
    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      username: user.username,
      email: user.email,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email is already in use' });
    }
    console.error('Update profile error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// 6. Change user password
router.put('/user/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    !currentPassword ||
    newPassword.length < 6
  ) {
    return res.status(400).json({
      message: 'Current password and a new password (at least 6 characters) are required',
    });
  }

  try {
    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
