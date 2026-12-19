const mongoose = require('mongoose');

const GOAL_CATEGORIES = ['skincare', 'haircare', 'custom'];
const GOAL_STATUSES = ['active', 'paused', 'completed', 'archived'];

const goalHistoryEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: GOAL_STATUSES, required: true },
    note: { type: String, trim: true, maxLength: 400, default: '' },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const personalGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    title: { type: String, required: true, trim: true, maxLength: 160 },
    description: { type: String, trim: true, maxLength: 600, default: '' },
    category: { type: String, enum: GOAL_CATEGORIES, default: 'skincare' },
    status: { type: String, enum: GOAL_STATUSES, default: 'active', index: true },
    startDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    targetDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null },
    targetFrequency: { type: String, trim: true, maxLength: 80, default: '' },
    progressNotes: { type: String, trim: true, maxLength: 1000, default: '' },
    completedAt: { type: Date, default: null },
    history: { type: [goalHistoryEntrySchema], default: [] },
  },
  { timestamps: true }
);

personalGoalSchema.index({ userId: 1, status: 1, createdAt: -1 });

const PersonalGoal =
  mongoose.models.PersonalGoal || mongoose.model('PersonalGoal', personalGoalSchema);

module.exports = PersonalGoal;
module.exports.GOAL_CATEGORIES = GOAL_CATEGORIES;
module.exports.GOAL_STATUSES = GOAL_STATUSES;
