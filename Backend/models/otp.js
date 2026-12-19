const mongoose = require('mongoose');

const OTP_PURPOSES = ['email_verify', 'password_reset', 'email_change'];

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  purpose: {
    type: String,
    enum: OTP_PURPOSES,
    default: 'email_verify',
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User1',
    default: null,
  },
  otp: {
    type: String,
    required: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  lastSentAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300, // Automatically deletes OTP document after 5 minutes
  },
});

otpSchema.index({ email: 1, purpose: 1, createdAt: -1 });

const Otp = mongoose.models.Otp || mongoose.model('Otp', otpSchema);

module.exports = Otp;
module.exports.OTP_PURPOSES = OTP_PURPOSES;
