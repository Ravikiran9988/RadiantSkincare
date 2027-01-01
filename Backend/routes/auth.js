const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User1');
const {
  FOCUS_AREAS,
  ROUTINE_COMPLEXITY,
  FRAGRANCE_PREFERENCES,
  BUDGET_RANGES,
  CLIMATE_PREFERENCES,
} = require('../models/User1');
const Otp = require('../models/otp');
const sendEmail = require('../utils/sendEmail');
const logger = require('../utils/logger');
const { getEnv } = require('../config/env');
const auth = require('../middleware/auth');
const { deleteStoredImage } = require('../services/skin/imageStorageService');

const router = express.Router();

const MAX_OTP_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_BYTES = 72;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;

// Optional onboarding observations are self-reported preferences, not formal assessments.
const SELF_REPORTED_SINGLE_CHOICES = Object.freeze({
  selfReportedSkinType: new Set(['', 'not_sure', 'normal', 'dry', 'oily', 'combination', 'sensitive']),
  selfReportedHairPattern: new Set(['', 'not_sure', 'straight', 'wavy', 'curly', 'coily']),
  selfReportedHairPorosity: new Set(['', 'not_sure', 'low', 'medium', 'high']),
  selfReportedScalpType: new Set(['', 'not_sure', 'normal', 'dry', 'oily', 'combination', 'sensitive']),
});
const SELF_REPORTED_MULTI_CHOICES = Object.freeze({
  selfReportedSkinConcerns: new Set([
    'acne', 'dryness', 'oiliness', 'dark_spots', 'dullness',
    'redness', 'uneven_tone', 'texture', 'fine_lines', 'sensitivity',
  ]),
  selfReportedHairConcerns: new Set([
    'dryness', 'frizz', 'breakage', 'damage', 'tangles',
    'oiliness', 'buildup', 'scalp_flaking', 'scalp_itchiness', 'shedding_appearance',
  ]),
});

// Precomputed dummy bcrypt hash to reduce user-enumeration timing differences on login
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 10);

function generateNumericOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function isValidPasswordLength(password) {
  if (typeof password !== 'string') return false;
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    Buffer.byteLength(password, 'utf8') <= MAX_PASSWORD_BYTES
  );
}

function buildOtpEmailHtml(title, message, otp) {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #6B46C1; margin-bottom: 8px;">Radiant Skincare</h2>
      <h3 style="color: #2D3748; margin-top: 0;">${title}</h3>
      <p style="color: #4A5568;">${message}</p>
      <div style="font-size: 28px; font-weight: 700; letter-spacing: 6px; padding: 14px 20px; background: #FDF2F8; color: #EC4899; border-radius: 10px; display: inline-block; margin: 12px 0;">
        ${otp}
      </div>
      <p style="color: #64748B; font-size: 14px;">This code expires in 5 minutes. If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
}

function signAuthToken(user) {
  const { jwtSecret, jwtExpiresIn, jwtIssuer, jwtAudience } = getEnv();
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role || 'user',
      tokenVersion: typeof user.tokenVersion === 'number' ? user.tokenVersion : 0,
    },
    jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: jwtExpiresIn,
      issuer: jwtIssuer,
      audience: jwtAudience,
    }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    name: user.username,
    email: user.email,
    role: user.role || 'user',
    // Email verification is optional; password-based registration activates the account.
    accountStatus: user.isSuspended ? 'suspended' : 'active',
    isVerified: Boolean(user.isVerified),
    verification: {
      emailVerified: Boolean(user.isVerified),
      verifiedMethod: user.isVerified ? 'email_otp' : null,
    },
    onboarding: {
      completed: Boolean(user.onboarding?.completed),
      skipped: Boolean(user.onboarding?.skipped),
      completedAt: user.onboarding?.completedAt || null,
    },
    preferences: {
      displayName: user.preferences?.displayName || '',
      focusAreas: Array.isArray(user.preferences?.focusAreas)
        ? user.preferences.focusAreas
        : [],
      routineComplexity: user.preferences?.routineComplexity || 'balanced',
      fragrancePreference: user.preferences?.fragrancePreference || 'no_preference',
      budgetRange: user.preferences?.budgetRange || 'any',
      climatePreference: user.preferences?.climatePreference || '',
      selfReportedSkinType: user.preferences?.selfReportedSkinType || '',
      selfReportedSkinConcerns: Array.isArray(user.preferences?.selfReportedSkinConcerns)
        ? user.preferences.selfReportedSkinConcerns
        : [],
      selfReportedHairPattern: user.preferences?.selfReportedHairPattern || '',
      selfReportedHairPorosity: user.preferences?.selfReportedHairPorosity || '',
      selfReportedScalpType: user.preferences?.selfReportedScalpType || '',
      selfReportedHairConcerns: Array.isArray(user.preferences?.selfReportedHairConcerns)
        ? user.preferences.selfReportedHairConcerns
        : [],
    },
    privacy: {
      aiConsentAcknowledged: Boolean(user.privacy?.aiConsentAcknowledged),
      marketingEmails: Boolean(user.privacy?.marketingEmails),
      productUpdates: Boolean(user.privacy?.productUpdates),
    },
  };
}

function sanitizePreferences(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, message: 'Preferences must be an object' };
  }
  const update = {};

  if (raw.displayName !== undefined) {
    if (typeof raw.displayName !== 'string') {
      return { valid: false, message: 'displayName must be a string' };
    }
    update.displayName = raw.displayName.trim().slice(0, 80);
  }

  if (raw.focusAreas !== undefined) {
    if (!Array.isArray(raw.focusAreas)) {
      return { valid: false, message: 'focusAreas must be an array' };
    }
    const allowed = new Set(FOCUS_AREAS);
    update.focusAreas = [...new Set(raw.focusAreas.filter((item) => typeof item === 'string' && allowed.has(item)))];
  }

  if (raw.routineComplexity !== undefined) {
    if (!ROUTINE_COMPLEXITY.includes(raw.routineComplexity)) {
      return { valid: false, message: 'Invalid routineComplexity value' };
    }
    update.routineComplexity = raw.routineComplexity;
  }

  if (raw.fragrancePreference !== undefined) {
    if (!FRAGRANCE_PREFERENCES.includes(raw.fragrancePreference)) {
      return { valid: false, message: 'Invalid fragrancePreference value' };
    }
    update.fragrancePreference = raw.fragrancePreference;
  }

  if (raw.budgetRange !== undefined) {
    if (!BUDGET_RANGES.includes(raw.budgetRange)) {
      return { valid: false, message: 'Invalid budgetRange value' };
    }
    update.budgetRange = raw.budgetRange;
  }

  if (raw.climatePreference !== undefined) {
    if (!CLIMATE_PREFERENCES.includes(raw.climatePreference)) {
      return { valid: false, message: 'Invalid climatePreference value' };
    }
    update.climatePreference = raw.climatePreference;
  }

  for (const [field, allowed] of Object.entries(SELF_REPORTED_SINGLE_CHOICES)) {
    if (raw[field] === undefined) continue;
    if (typeof raw[field] !== 'string' || !allowed.has(raw[field])) {
      return { valid: false, message: `Invalid ${field} value` };
    }
    update[field] = raw[field];
  }

  for (const [field, allowed] of Object.entries(SELF_REPORTED_MULTI_CHOICES)) {
    if (raw[field] === undefined) continue;
    if (
      !Array.isArray(raw[field]) ||
      raw[field].length > 10 ||
      raw[field].some((value) => typeof value !== 'string' || !allowed.has(value))
    ) {
      return { valid: false, message: `Invalid ${field} values` };
    }
    update[field] = [...new Set(raw[field])];
  }

  return { valid: true, data: update };
}

function sanitizePrivacy(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, message: 'Privacy settings must be an object' };
  }
  const update = {};
  for (const key of ['aiConsentAcknowledged', 'marketingEmails', 'productUpdates']) {
    if (raw[key] !== undefined) {
      if (typeof raw[key] !== 'boolean') {
        return { valid: false, message: `${key} must be a boolean` };
      }
      update[key] = raw[key];
    }
  }
  return { valid: true, data: update };
}

async function getCooldownRemainingSeconds(email, purpose) {
  const latest = await Otp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!latest?.lastSentAt) return 0;
  const elapsed = Date.now() - new Date(latest.lastSentAt).getTime();
  if (elapsed >= OTP_RESEND_COOLDOWN_MS) return 0;
  return Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
}

/**
 * Atomically consumes one OTP verification attempt and checks the hash.
 * Prevents concurrent brute-force races past MAX_OTP_ATTEMPTS.
 */
async function verifyAndConsumeOtp(email, purpose, cleanOtp) {
  const incremented = await Otp.consumeAttempt({
    email,
    purpose,
    maxAttempts: MAX_OTP_ATTEMPTS,
  });
  if (!incremented) {
    const latest = await Otp.findOne({ email, purpose });
    if (!latest || new Date(latest.expiresAt || new Date(new Date(latest.createdAt).getTime() + 5 * 60 * 1000)) <= new Date()) {
      if (latest?._id) await Otp.deleteOne({ _id: latest._id });
      return { ok: false, status: 400, message: 'OTP expired or not found. Please request a new code.' };
    }
    await Otp.deleteOne({ _id: latest._id });
    return { ok: false, status: 429, message: 'Too many failed attempts. Please request a new OTP.' };
  }

  const isMatch = await bcrypt.compare(cleanOtp, incremented.otp);
  if (!isMatch) {
    if (incremented.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteOne({ _id: incremented._id });
      return { ok: false, status: 429, message: 'Too many failed attempts. Please request a new OTP.' };
    }
    return {
      ok: false,
      status: 400,
      message: 'Invalid OTP',
      attemptsRemaining: Math.max(0, MAX_OTP_ATTEMPTS - incremented.attempts),
    };
  }

  // The attempt counter alone does not make a correct code single-use:
  // two concurrent requests can both compare the same hash successfully.
  // Delete the exact row conditionally; only the request that removes it wins.
  const consumed = await Otp.deleteOne({ _id: incremented._id });
  if (!consumed?.deletedCount) {
    return { ok: false, status: 400, message: 'OTP expired or already used. Please request a new code.' };
  }
  return { ok: true, doc: incremented };
}

// 1. Register with email + password; email verification is optional.
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body || {};

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    username.trim().length < 2 ||
    username.trim().length > 80 ||
    !email.trim() ||
    email.trim().length > 160
  ) {
    return res.status(400).json({
      message: 'Valid username (2–80 chars), email, and password (6–72 bytes) are required',
    });
  }

  if (!isValidPasswordLength(password)) {
    return res.status(400).json({
      message: 'Password must be at least 6 characters and at most 72 bytes',
    });
  }

  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  try {
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Explicitly assign role: 'user'; ignore any client-supplied role/privilege fields.
    // Do NOT fake email verification: isVerified remains false until optional future email verification.
    const user = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      role: 'user',
      isVerified: false,
      isSuspended: false,
      tokenVersion: 0,
      otp: null,
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    if (err.code === 11000 || err.code === '23505') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    logger.error('Register error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 2. Verify Email OTP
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

    const result = await verifyAndConsumeOtp(cleanEmail, 'email_verify', cleanOtp);
    if (!result.ok) {
      return res.status(result.status).json({
        message: result.message,
        ...(result.attemptsRemaining !== undefined
          ? { attemptsRemaining: result.attemptsRemaining }
          : {}),
      });
    }

    user.isVerified = true;
    user.otp = null;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    logger.error('OTP verification error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 2b. Resend Verification OTP (with 60s per-email cooldown & non-enumerating responses)
router.post('/resend-otp', async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email is required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  const genericMessage = 'If an unverified account exists, a new OTP has been sent.';

  try {
    const user = await User.findOne({ email: cleanEmail });
    if (!user || user.isVerified) {
      return res.json({ success: true, message: genericMessage });
    }

    const cooldown = await getCooldownRemainingSeconds(cleanEmail, 'email_verify');
    if (cooldown > 0) {
      return res.status(429).json({
        message: `Please wait ${cooldown} seconds before requesting another OTP.`,
        retryAfterSeconds: cooldown,
      });
    }

    const otp = generateNumericOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    await Otp.deleteMany({ email: cleanEmail, purpose: 'email_verify' });
    await Otp.create({
      email: cleanEmail,
      purpose: 'email_verify',
      userId: user._id,
      otp: hashedOtp,
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    try {
      await sendEmail(
        cleanEmail,
        'Radiant Skincare - New Verification OTP',
        `Your new verification code is: ${otp}\n\nThis code expires in 5 minutes.`,
        buildOtpEmailHtml(
          'New verification code',
          'Use this 6-digit code to verify your email address:',
          otp
        )
      );
    } catch (emailErr) {
      logger.error('Resend OTP email failed', { email: cleanEmail, message: emailErr.message });
      await Otp.deleteMany({ email: cleanEmail, purpose: 'email_verify' });
    }

    return res.json({ success: true, message: genericMessage });
  } catch (err) {
    logger.error('Resend OTP error', { message: err.message });
    return res.status(500).json({ message: 'Could not process OTP request' });
  }
});

// 3. Login (Verified & non-suspended users only)
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const { jwtSecret } = getEnv();
  if (!jwtSecret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  try {
    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user || typeof user.password !== 'string' || !user.password) {
      await bcrypt.compare(password, DUMMY_HASH);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ message: 'Account is suspended' });
    }

    const token = signAuthToken(user);

    return res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    logger.error('Login error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 3b. Logout (revokes all existing JWTs for this user via tokenVersion increment)
router.post('/logout', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    logger.error('Logout error', { message: err.message });
    return res.status(500).json({ message: 'Logout failed' });
  }
});

// 3c. Forgot Password (non-enumerating, 60s cooldown)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email is required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  const genericMessage = 'If an account exists for this email, a password reset code has been sent.';

  try {
    const user = await User.findOne({ email: cleanEmail });
    if (!user || user.isSuspended) {
      return res.json({ success: true, message: genericMessage });
    }

    const cooldown = await getCooldownRemainingSeconds(cleanEmail, 'password_reset');
    if (cooldown > 0) {
      return res.status(429).json({
        message: `Please wait ${cooldown} seconds before requesting another reset code.`,
        retryAfterSeconds: cooldown,
      });
    }

    const otp = generateNumericOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    await Otp.deleteMany({ email: cleanEmail, purpose: 'password_reset' });
    await Otp.create({
      email: cleanEmail,
      purpose: 'password_reset',
      userId: user._id,
      otp: hashedOtp,
      attempts: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    try {
      await sendEmail(
        cleanEmail,
        'Radiant Skincare - Password Reset Code',
        `Your password reset code is: ${otp}\n\nThis code expires in 5 minutes.`,
        buildOtpEmailHtml(
          'Reset your password',
          'Use the 6-digit code below to set a new password:',
          otp
        )
      );
    } catch (emailErr) {
      logger.error('Password reset email failed', { email: cleanEmail, message: emailErr.message });
      await Otp.deleteMany({ email: cleanEmail, purpose: 'password_reset' });
    }

    return res.json({ success: true, message: genericMessage });
  } catch (err) {
    logger.error('Forgot password error', { message: err.message });
    return res.status(500).json({ message: 'Could not process password reset request' });
  }
});

// 3d. Reset Password (atomic OTP verification + revokes all existing sessions)
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body || {};

  if (typeof email !== 'string' || typeof otp !== 'string' || typeof newPassword !== 'string') {
    return res.status(400).json({ message: 'Email, 6-digit code, and new password are required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim();

  if (!EMAIL_REGEX.test(cleanEmail) || !OTP_REGEX.test(cleanOtp)) {
    return res.status(400).json({ message: 'Valid email and 6-digit numeric reset code are required' });
  }

  if (!isValidPasswordLength(newPassword)) {
    return res.status(400).json({
      message: 'New password must be at least 6 characters and at most 72 bytes',
    });
  }

  try {
    const user = await User.findOne({ email: cleanEmail });
    if (!user || user.isSuspended) {
      return res.status(400).json({ message: 'Invalid or expired reset code' });
    }

    const result = await verifyAndConsumeOtp(cleanEmail, 'password_reset', cleanOtp);
    if (!result.ok) {
      return res.status(result.status).json({
        message: result.message,
        ...(result.attemptsRemaining !== undefined
          ? { attemptsRemaining: result.attemptsRemaining }
          : {}),
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.tokenVersion = (typeof user.tokenVersion === 'number' ? user.tokenVersion : 0) + 1;
    await user.save();

    return res.json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.',
    });
  } catch (err) {
    logger.error('Reset password error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 4. Get current user info
router.get('/user/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      'username email role isVerified onboarding preferences privacy'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const serialized = serializeUser(user);
    return res.json({
      success: true,
      ...serialized,
    });
  } catch (err) {
    logger.error('Fetch user error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5. Update user profile & beauty preferences (never modifies role/email/password)
router.put('/user/update-profile', auth, async (req, res) => {
  const { username, email, preferences } = req.body || {};

  if (typeof username !== 'string' || username.trim().length < 2 || username.trim().length > 80) {
    return res.status(400).json({ message: 'Username must be between 2 and 80 characters' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (typeof email === 'string' && email.trim() && email.trim().toLowerCase() !== user.email) {
      return res.status(400).json({
        message: 'Email changes require OTP verification. Use the Change Email flow.',
      });
    }

    user.username = username.trim();

    if (preferences !== undefined) {
      const checked = sanitizePreferences(preferences);
      if (!checked.valid) {
        return res.status(400).json({ message: checked.message });
      }
      user.preferences = { ...(user.preferences?.toObject?.() || user.preferences || {}), ...checked.data };
    }

    await user.save();
    const serialized = serializeUser(user);

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      ...serialized,
    });
  } catch (err) {
    if (err.code === 11000 || err.code === '23505') {
      return res.status(409).json({ message: 'Email is already in use' });
    }
    logger.error('Update profile error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5b. Update privacy preferences
router.put('/user/privacy', auth, async (req, res) => {
  const checked = sanitizePrivacy(req.body);
  if (!checked.valid) {
    return res.status(400).json({ message: checked.message });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.privacy = { ...(user.privacy?.toObject?.() || user.privacy || {}), ...checked.data };
    await user.save();

    return res.json({
      success: true,
      message: 'Privacy settings updated',
      privacy: serializeUser(user).privacy,
    });
  } catch (err) {
    logger.error('Update privacy error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5c. Complete or skip first-time onboarding
router.put('/user/onboarding', auth, async (req, res) => {
  const { skip = false, preferences, privacy } = req.body || {};

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (preferences !== undefined) {
      const prefCheck = sanitizePreferences(preferences);
      if (!prefCheck.valid) {
        return res.status(400).json({ message: prefCheck.message });
      }
      user.preferences = { ...(user.preferences?.toObject?.() || user.preferences || {}), ...prefCheck.data };
    }

    if (privacy !== undefined) {
      const privCheck = sanitizePrivacy(privacy);
      if (!privCheck.valid) {
        return res.status(400).json({ message: privCheck.message });
      }
      user.privacy = { ...(user.privacy?.toObject?.() || user.privacy || {}), ...privCheck.data };
    }

    user.onboarding = {
      completed: !skip,
      skipped: Boolean(skip),
      completedAt: new Date(),
    };
    await user.save();

    return res.json({
      success: true,
      message: skip ? 'Onboarding skipped' : 'Onboarding saved',
      ...serializeUser(user),
    });
  } catch (err) {
    logger.error('Onboarding update error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5d. Request email change (requires current password + sends OTP to new email)
router.post('/user/request-email-change', auth, async (req, res) => {
  const { newEmail, currentPassword } = req.body || {};
  if (
    typeof newEmail !== 'string' ||
    typeof currentPassword !== 'string' ||
    !newEmail.trim() ||
    !currentPassword
  ) {
    return res.status(400).json({ message: 'New email and current password are required' });
  }

  const cleanNewEmail = newEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanNewEmail) || cleanNewEmail.length > 160) {
    return res.status(400).json({ message: 'Please enter a valid new email address' });
  }

  try {
    const user = await User.findById(req.user.id).select('+password +pendingEmail');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (cleanNewEmail === user.email) {
      return res.status(400).json({ message: 'New email must differ from your current email' });
    }

    const existing = await User.findOne({ email: cleanNewEmail });
    if (existing) {
      return res.status(409).json({ message: 'That email address is already in use' });
    }

    const cooldown = await getCooldownRemainingSeconds(cleanNewEmail, 'email_change');
    if (cooldown > 0) {
      return res.status(429).json({
        message: `Please wait ${cooldown} seconds before requesting another code.`,
        retryAfterSeconds: cooldown,
      });
    }

    const otp = generateNumericOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);

    user.pendingEmail = cleanNewEmail;
    await user.save();

    await Otp.deleteMany({ email: cleanNewEmail, purpose: 'email_change' });
    await Otp.create({
      email: cleanNewEmail,
      purpose: 'email_change',
      userId: user._id,
      otp: hashedOtp,
      attempts: 0,
      lastSentAt: new Date(),
    });

    try {
      await sendEmail(
        cleanNewEmail,
        'Radiant Skincare - Confirm New Email Address',
        `Your email-change verification code is: ${otp}\n\nThis code expires in 5 minutes.`,
        buildOtpEmailHtml(
          'Confirm your new email',
          'Use the 6-digit code below to complete changing your account email:',
          otp
        )
      );
    } catch (emailErr) {
      logger.error('Email change OTP delivery failed', {
        email: cleanNewEmail,
        message: emailErr.message,
      });
      await Otp.deleteMany({ email: cleanNewEmail, purpose: 'email_change' });
      user.pendingEmail = null;
      await user.save();
      return res.status(503).json({ message: 'Could not send verification email right now' });
    }

    return res.json({
      success: true,
      message: 'Verification code sent to your new email address',
      pendingEmail: cleanNewEmail,
    });
  } catch (err) {
    logger.error('Request email change error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 5e. Verify email change OTP & rotate session token
router.post('/user/verify-email-change', auth, async (req, res) => {
  const { otp } = req.body || {};
  if (typeof otp !== 'string' || !OTP_REGEX.test(otp.trim())) {
    return res.status(400).json({ message: 'Valid 6-digit numeric OTP is required' });
  }

  try {
    const user = await User.findById(req.user.id).select('+pendingEmail');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.pendingEmail) {
      return res.status(400).json({ message: 'No pending email change found' });
    }

    const result = await verifyAndConsumeOtp(user.pendingEmail, 'email_change', otp.trim());
    if (!result.ok) {
      return res.status(result.status).json({
        message: result.message,
        ...(result.attemptsRemaining !== undefined
          ? { attemptsRemaining: result.attemptsRemaining }
          : {}),
      });
    }

    user.email = user.pendingEmail;
    user.pendingEmail = null;
    user.tokenVersion = (typeof user.tokenVersion === 'number' ? user.tokenVersion : 0) + 1;
    await user.save();

    const token = signAuthToken(user);
    return res.json({
      success: true,
      message: 'Email address updated successfully',
      token,
      ...serializeUser(user),
    });
  } catch (err) {
    if (err.code === 11000 || err.code === '23505') {
      return res.status(409).json({ message: 'That email address is already in use' });
    }
    logger.error('Verify email change error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// 6. Change user password (revokes all other sessions, returns fresh token)
router.put('/user/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword) {
    return res.status(400).json({
      message: 'Current password and new password are required',
    });
  }

  if (!isValidPasswordLength(newPassword)) {
    return res.status(400).json({
      message: 'New password must be at least 6 characters and at most 72 bytes',
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      message: 'New password must be different from your current password',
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
    user.tokenVersion = (typeof user.tokenVersion === 'number' ? user.tokenVersion : 0) + 1;
    await user.save();

    const token = signAuthToken(user);
    return res.json({
      success: true,
      message: 'Password updated successfully',
      token,
    });
  } catch (err) {
    logger.error('Change password error', { message: err.message });
    return res.status(500).json({ message: 'Server error' });
  }
});

// Lazy-require user-owned models for privacy export & account deletion (avoids circular loads)
function getUserOwnedModels() {
  return [
    ['skinProfile', require('../models/SkinProfile')],
    ['skinAssessments', require('../models/SkinAssessment')],
    ['skincarePlans', require('../models/SkincarePlan')],
    ['hairProfiles', require('../models/HairProfile')],
    ['haircarePlans', require('../models/HaircarePlan')],
    ['trackedRoutines', require('../models/TrackedRoutine')],
    ['routineLogs', require('../models/RoutineLog')],
    ['shelfProducts', require('../models/ShelfProduct')],
    ['patchTests', require('../models/PatchTestRecord')],
    ['reminderPreferences', require('../models/ReminderPreference')],
    ['notifications', require('../models/InAppNotification')],
    ['savedProducts', require('../models/SavedProductItem')],
    ['savedIngredientAnalyses', require('../models/SavedIngredientAnalysis')],
    ['savedProductComparisons', require('../models/SavedProductComparison')],
    ['journalEntries', require('../models/BeautyJournalEntry')],
    ['dailyCheckIns', require('../models/DailyCheckIn')],
    ['personalGoals', require('../models/PersonalGoal')],
    ['productExperiences', require('../models/ProductExperience')],
    ['contentPreferences', require('../models/UserContentPreference')],
    ['savedContent', require('../models/SavedContentItem')],
    ['challengeParticipations', require('../models/UserChallengeParticipation')],
    ['achievements', require('../models/UserAchievement')],
    ['assistantConversations', require('../models/AssistantConversation')],
    ['assistantFeedback', require('../models/AssistantFeedback')],
    ['legacyRoutines', require('../models/Routine')],
    ['legacySubmissions', require('../models/submission')],
  ];
}

function redactExportDoc(doc) {
  const plain = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...(doc || {}) };
  delete plain.password;
  delete plain.tokenVersion;
  delete plain.__v;
  if (plain.image && typeof plain.image === 'object') {
    delete plain.image.storageKey;
  }
  return plain;
}

// 7. Export authenticated user's personal data (redacted JSON, RS-114 / RS-142)
router.get('/user/export', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -tokenVersion -__v');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const exportPayload = {
      exportedAt: new Date().toISOString(),
      schemaVersion: 'radiant-skincare-export-v1',
      account: serializeUser(user),
      routineChecklist: Array.isArray(user.routineChecklist) ? user.routineChecklist : [],
      analysisHistory: Array.isArray(user.analysisHistory) ? user.analysisHistory : [],
      records: {},
    };

    const models = getUserOwnedModels();
    await Promise.all(
      models.map(async ([key, Model]) => {
        try {
          if (Model && typeof Model.find === 'function') {
            const query = Model.find({ userId: req.user.id });
            const docs = typeof query.lean === 'function' ? await query.lean() : await query;
            exportPayload.records[key] = Array.isArray(docs) ? docs.map(redactExportDoc) : [];
          } else {
            exportPayload.records[key] = [];
          }
        } catch (modelErr) {
          logger.error('User export collection read failed', {
            collection: key,
            message: modelErr.message,
          });
          exportPayload.records[key] = [];
        }
      })
    );

    // Include relational Learning Hub data when PostgreSQL is configured (strictly no certificate fields)
    try {
      if (process.env.DATABASE_URL) {
        const { getUserLearningDashboard } = require('../db/repositories/learningRepository');
        const learn = await getUserLearningDashboard(req.user.id, { includeRecommendations: false });
        exportPayload.records.learningHub = {
          profile: learn.profile,
          summary: learn.summary,
          streak: learn.streak,
          earnedBadges: learn.earnedBadges,
          completedLessonIds: learn.completedLessonIds,
          coursesInProgress: learn.coursesInProgress,
          completedCourses: learn.completedCourses,
          bookmarks: learn.bookmarks,
          notes: learn.notes,
        };
      }
    } catch {
      // Non-fatal in unit/mock environments without PostgreSQL pool
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="radiant-skincare-data-export.json"'
    );
    return res.status(200).json(exportPayload);
  } catch (err) {
    logger.error('User data export error', { message: err.message });
    return res.status(500).json({ message: 'Failed to export account data' });
  }
});

// 8. Permanently delete authenticated user's account and associated data (RS-142)
router.delete('/user/account', auth, async (req, res) => {
  const { currentPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({
      message: 'Your current password is required to permanently delete your account',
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

    // Prevent deleting the last active administrator account
    if (user.role === 'admin' && typeof User.countDocuments === 'function') {
      const otherAdmins = await User.countDocuments({
        _id: { $ne: user._id },
        role: 'admin',
        isSuspended: { $ne: true },
      });
      if (otherAdmins === 0) {
        return res.status(409).json({
          message: 'Cannot delete the last active administrator account.',
        });
      }
    }

    // Remove any retained private skin-assessment images belonging to this user
    let deletedImages = 0;
    try {
      const SkinAssessment = require('../models/SkinAssessment');
      if (SkinAssessment && typeof SkinAssessment.find === 'function') {
        const assessments = await SkinAssessment.find({
          userId: req.user.id,
          'image.retained': true,
        }).select('+image.storageKey');
        for (const rec of assessments || []) {
          if (rec?.image?.storageKey) {
            await deleteStoredImage({
              userId: req.user.id,
              storageKey: rec.image.storageKey,
            }).catch((imgErr) => {
              logger.error('Account deletion image cleanup failed', { message: imgErr.message });
            });
            deletedImages += 1;
          }
        }
      }
    } catch (imgErr) {
      logger.error('Account deletion image lookup failed', { message: imgErr.message });
    }

    // Cascade delete all user-owned collection records
    const deletedCollections = {};
    const models = getUserOwnedModels();
    await Promise.all(
      models.map(async ([key, Model]) => {
        try {
          if (Model && typeof Model.deleteMany === 'function') {
            const result = await Model.deleteMany({ userId: req.user.id });
            deletedCollections[key] = result?.deletedCount ?? 0;
          }
        } catch (delErr) {
          logger.error('Account deletion cascade failed', {
            collection: key,
            message: delErr.message,
          });
        }
      })
    );

    // Clean up PostgreSQL relational Learning Hub records owned by req.user.id (graceful if DB unconfigured)
    try {
      const { getDb } = require('../db/pool');
      const { eq } = require('drizzle-orm');
      const {
        learningBookmarks,
        userLessonNotes,
        userCourseProgress,
        userLessonProgress,
        learningQuizAttempts,
        learningUserProfiles,
        userFlashcardProgress,
        userLearningBadges,
        learningActivityEvents,
      } = require('../db/schema');
      const db = getDb();
      if (process.env.DATABASE_URL) {
        await db.delete(learningBookmarks).where(eq(learningBookmarks.userId, req.user.id)).catch(() => {});
        await db.delete(userLessonNotes).where(eq(userLessonNotes.userId, req.user.id)).catch(() => {});
        await db.delete(userCourseProgress).where(eq(userCourseProgress.userId, req.user.id)).catch(() => {});
        await db.delete(userLessonProgress).where(eq(userLessonProgress.userId, req.user.id)).catch(() => {});
        await db.delete(learningQuizAttempts).where(eq(learningQuizAttempts.userId, req.user.id)).catch(() => {});
        await db.delete(learningUserProfiles).where(eq(learningUserProfiles.userId, req.user.id)).catch(() => {});
        await db.delete(userFlashcardProgress).where(eq(userFlashcardProgress.userId, req.user.id)).catch(() => {});
        await db.delete(userLearningBadges).where(eq(userLearningBadges.userId, req.user.id)).catch(() => {});
        await db.delete(learningActivityEvents).where(eq(learningActivityEvents.userId, req.user.id)).catch(() => {});
      }
    } catch {
      // Non-fatal in unit/mock environments without PostgreSQL pool
    }

    // Delete any pending OTP documents for the user's email
    if (Otp && typeof Otp.deleteMany === 'function' && user.email) {
      await Otp.deleteMany({ email: user.email }).catch(() => {});
    }

    await User.deleteOne({ _id: user._id });

    return res.json({
      success: true,
      message: 'Your account and associated personal data have been permanently deleted.',
      deletedImages,
      deletedCollections,
    });
  } catch (err) {
    logger.error('Account deletion error', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete account' });
  }
});

module.exports = router;
module.exports.serializeUser = serializeUser;
module.exports.signAuthToken = signAuthToken;
