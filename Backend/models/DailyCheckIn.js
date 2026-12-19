const mongoose = require('mongoose');

const CHECK_IN_TYPES = ['skincare', 'haircare'];
const PERCEIVED_LEVELS = ['', 'low', 'mild', 'moderate', 'high'];

const dailyCheckInSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    type: { type: String, enum: CHECK_IN_TYPES, required: true },
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD

    // Subjective skincare observations (all optional)
    hydration: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    dryness: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    oiliness: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    sensitivity: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    generalAppearance: { type: String, trim: true, maxLength: 300, default: '' },

    // Subjective haircare observations (all optional)
    frizz: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    manageability: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    scalpComfort: { type: String, enum: PERCEIVED_LEVELS, default: '' },
    washDayExperience: { type: String, trim: true, maxLength: 300, default: '' },

    routineExperience: { type: String, trim: true, maxLength: 400, default: '' },
    productExperience: { type: String, trim: true, maxLength: 400, default: '' },
    notes: { type: String, trim: true, maxLength: 1000, default: '' },
  },
  { timestamps: true }
);

// Prevent duplicate check-ins for the same user, type, and date
dailyCheckInSchema.index({ userId: 1, type: 1, dateKey: 1 }, { unique: true });
dailyCheckInSchema.index({ userId: 1, dateKey: -1 });

const DailyCheckIn =
  mongoose.models.DailyCheckIn || mongoose.model('DailyCheckIn', dailyCheckInSchema);

module.exports = DailyCheckIn;
module.exports.CHECK_IN_TYPES = CHECK_IN_TYPES;
module.exports.PERCEIVED_LEVELS = PERCEIVED_LEVELS;
