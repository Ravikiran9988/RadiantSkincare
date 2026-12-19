const mongoose = require('mongoose');
const { WEEKDAY_NAMES } = require('./TrackedRoutine');

const REMINDER_CATEGORIES = [
  'morning_skincare',
  'evening_skincare',
  'hair_wash',
  'hair_treatment',
  'product_application',
  'patch_test',
  'product_expiry',
  'custom',
];

const reminderRuleSchema = new mongoose.Schema(
  {
    ruleId: { type: String, required: true, trim: true, maxLength: 60 },
    label: { type: String, required: true, trim: true, maxLength: 120 },
    category: { type: String, enum: REMINDER_CATEGORIES, default: 'custom' },
    routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'TrackedRoutine', default: null },
    days: {
      type: [{ type: String, enum: WEEKDAY_NAMES }],
      default: () => [...WEEKDAY_NAMES],
    },
    timeHHMM: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    message: { type: String, trim: true, maxLength: 300, default: '' },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const reminderPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, unique: true, index: true },
    timezone: { type: String, trim: true, maxLength: 64, default: 'UTC' },
    globalPaused: { type: Boolean, default: false },
    expiryLeadDays: { type: Number, min: 1, max: 180, default: 30 },
    emailEnabled: { type: Boolean, default: false }, // Only honored when email provider configured
    categorySettings: {
      morning_skincare: { type: Boolean, default: true },
      evening_skincare: { type: Boolean, default: true },
      hair_wash: { type: Boolean, default: true },
      hair_treatment: { type: Boolean, default: true },
      product_application: { type: Boolean, default: true },
      patch_test: { type: Boolean, default: true },
      product_expiry: { type: Boolean, default: true },
      custom: { type: Boolean, default: true },
    },
    rules: { type: [reminderRuleSchema], default: [] },
  },
  { timestamps: true }
);

const ReminderPreference =
  mongoose.models.ReminderPreference ||
  mongoose.model('ReminderPreference', reminderPreferenceSchema);

module.exports = ReminderPreference;
module.exports.REMINDER_CATEGORIES = REMINDER_CATEGORIES;
