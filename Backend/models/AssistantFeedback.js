const mongoose = require('mongoose');

const FEEDBACK_RATINGS = [
  'helpful',
  'not_helpful',
  'incorrect',
  'missing_info',
  'outdated',
  'other',
];

const assistantFeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssistantConversation',
      required: true,
    },
    messageId: { type: String, required: true, trim: true, maxLength: 80 },
    rating: { type: String, enum: FEEDBACK_RATINGS, required: true },
    comment: { type: String, trim: true, maxLength: 500, default: '' },
  },
  { timestamps: true }
);

assistantFeedbackSchema.index({ userId: 1, conversationId: 1, messageId: 1 }, { unique: true });

const AssistantFeedback =
  mongoose.models.AssistantFeedback ||
  mongoose.model('AssistantFeedback', assistantFeedbackSchema);

module.exports = AssistantFeedback;
module.exports.FEEDBACK_RATINGS = FEEDBACK_RATINGS;
