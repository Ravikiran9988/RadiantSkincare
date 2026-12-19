const mongoose = require('mongoose');

const sourceRefSchema = new mongoose.Schema(
  {
    sourceType: { type: String, trim: true, maxLength: 40, default: 'knowledge' },
    sourceId: { type: String, trim: true, maxLength: 100, default: '' },
    title: { type: String, trim: true, maxLength: 200, default: '' },
    category: { type: String, trim: true, maxLength: 80, default: '' },
    verificationStatus: { type: String, trim: true, maxLength: 60, default: '' },
    lastReviewedAt: { type: String, trim: true, maxLength: 40, default: null },
    link: { type: String, trim: true, maxLength: 160, default: null },
  },
  { _id: false }
);

const proposedActionSchema = new mongoose.Schema(
  {
    actionType: {
      type: String,
      enum: ['save_content', 'save_product', 'create_goal'],
      required: true,
    },
    label: { type: String, required: true, trim: true, maxLength: 160 },
    description: { type: String, trim: true, maxLength: 300, default: '' },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    confirmed: { type: Boolean, default: false },
    executedAt: { type: Date, default: null },
  },
  { _id: false }
);

const assistantMessageSchema = new mongoose.Schema(
  {
    messageId: { type: String, required: true, trim: true, maxLength: 80 },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxLength: 8000 },
    sources: { type: [sourceRefSchema], default: [] },
    proposedAction: { type: proposedActionSchema, default: null },
    status: { type: String, enum: ['completed', 'failed'], default: 'completed' },
    providerMode: {
      type: String,
      enum: ['huggingface', 'grounded_local', 'safety_guard', 'user'],
      default: 'grounded_local',
    },
    safetyFlag: { type: String, trim: true, maxLength: 60, default: null },
    personalized: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const assistantConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    title: { type: String, trim: true, maxLength: 140, default: 'New Conversation' },
    messages: { type: [assistantMessageSchema], default: [] },
  },
  { timestamps: true }
);

assistantConversationSchema.index({ userId: 1, updatedAt: -1 });

const AssistantConversation =
  mongoose.models.AssistantConversation ||
  mongoose.model('AssistantConversation', assistantConversationSchema);

module.exports = AssistantConversation;
