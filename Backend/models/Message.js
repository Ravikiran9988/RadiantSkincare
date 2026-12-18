const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  consultation: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true, index: true },
  senderType: { type: String, enum: ['user', 'doctor'], required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId },
  content: { type: String, required: true, trim: true },
  image: String,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Message || mongoose.model('Message', MessageSchema);
