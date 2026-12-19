const mongoose = require('mongoose');

const PARTICIPATION_STATUSES = ['active', 'paused', 'completed', 'left'];

const challengeActivityLogSchema = new mongoose.Schema(
  {
    activityId: { type: String, required: true, trim: true, maxLength: 80 },
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    status: { type: String, enum: ['completed', 'skipped'], required: true },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userChallengeParticipationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    challengeId: { type: String, required: true, trim: true, maxLength: 80 },
    status: { type: String, enum: PARTICIPATION_STATUSES, default: 'active', index: true },
    startedAt: { type: Date, default: Date.now },
    pausedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    activityLogs: { type: [challengeActivityLogSchema], default: [] },
  },
  { timestamps: true }
);

// Prevent duplicate participation records per user + challenge
userChallengeParticipationSchema.index({ userId: 1, challengeId: 1 }, { unique: true });

const UserChallengeParticipation =
  mongoose.models.UserChallengeParticipation ||
  mongoose.model('UserChallengeParticipation', userChallengeParticipationSchema);

module.exports = UserChallengeParticipation;
module.exports.PARTICIPATION_STATUSES = PARTICIPATION_STATUSES;
