const mongoose = require('mongoose');

const userAchievementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    achievementId: { type: String, required: true, trim: true, maxLength: 80 },
    title: { type: String, required: true, trim: true, maxLength: 140 },
    category: { type: String, trim: true, maxLength: 60, default: 'milestone' },
    evidenceSummary: { type: String, trim: true, maxLength: 300, default: '' },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate achievement unlocks per user
userAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

const UserAchievement =
  mongoose.models.UserAchievement ||
  mongoose.model('UserAchievement', userAchievementSchema);

module.exports = UserAchievement;
