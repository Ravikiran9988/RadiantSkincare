const mongoose = require('mongoose');

const analysisEntrySchema = new mongoose.Schema({
  skinType: { type: String, trim: true, default: '' },
  skinIssues: { type: String, trim: true, default: '' },
  result: { type: String, trim: true, default: '' },
  confidence: { type: Number, min: 0, max: 100, default: null },
  source: { type: String, trim: true, default: 'ai' },
  date: { type: Date, default: Date.now },
});

const routineStepSchema = new mongoose.Schema({
  step: { type: String, trim: true, required: true },
  done: { type: Boolean, default: false },
  timeOfDay: { type: String, enum: ['AM', 'PM', 'AM | PM'], default: 'AM | PM' },
  productId: { type: String, trim: true, default: null },
  productName: { type: String, trim: true, default: null },
});

const chatMessageSchema = new mongoose.Schema({
  doctorName: { type: String, required: true },
  sender: { type: String, required: true }, // 'user' or 'doctor'
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: true,
    select: false,
  },

  otp: {
    type: String,
    default: null,
  },

  isVerified: {
    type: Boolean,
    default: false,
  },

  // Real-time Dashboard:
  analysisHistory: [analysisEntrySchema],
  routineChecklist: [routineStepSchema],

  // 🟢 Chat history with doctors
  chatHistory: [chatMessageSchema],
},
{ timestamps: true });

module.exports = mongoose.models.User1 || mongoose.model('User1', userSchema);
