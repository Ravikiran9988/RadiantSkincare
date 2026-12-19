const mongoose = require('mongoose');
const { REMINDER_CATEGORIES } = require('./ReminderPreference');

const NOTIFICATION_STATUSES = ['unread', 'read', 'snoozed', 'dismissed'];

const inAppNotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    dedupeKey: { type: String, required: true, trim: true, maxLength: 160 },
    category: { type: String, enum: REMINDER_CATEGORIES, default: 'custom' },
    title: { type: String, required: true, trim: true, maxLength: 140 },
    message: { type: String, required: true, trim: true, maxLength: 400 },
    status: { type: String, enum: NOTIFICATION_STATUSES, default: 'unread', index: true },
    scheduledFor: { type: Date, default: Date.now },
    snoozedUntil: { type: Date, default: null },
    routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'TrackedRoutine', default: null },
    shelfItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShelfProduct', default: null },
    patchTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'PatchTestRecord', default: null },
    deliveryChannel: { type: String, enum: ['in_app', 'email'], default: 'in_app' },
    deliveryStatus: { type: String, enum: ['delivered', 'skipped', 'failed'], default: 'delivered' },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      index: { expires: 0 }, // Auto-cleanup after 90 days
    },
  },
  { timestamps: true }
);

// Prevents duplicate notifications for the same event per user
inAppNotificationSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true });
inAppNotificationSchema.index({ userId: 1, status: 1, scheduledFor: -1 });

const InAppNotification =
  mongoose.models.InAppNotification ||
  mongoose.model('InAppNotification', inAppNotificationSchema);

module.exports = InAppNotification;
module.exports.NOTIFICATION_STATUSES = NOTIFICATION_STATUSES;
