const mongoose = require('mongoose');

const ROUTINE_TYPES = ['skincare', 'haircare', 'custom'];
const ROUTINE_STATUSES = ['active', 'paused', 'archived'];
const ROUTINE_TIME_SLOTS = ['AM', 'PM', 'AM | PM', 'wash_day', 'between_wash', 'weekly', 'custom'];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const trackedStepSchema = new mongoose.Schema(
  {
    stepId: { type: String, required: true, trim: true, maxLength: 80 },
    order: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true, maxLength: 160 },
    category: { type: String, trim: true, maxLength: 80, default: 'General' },
    timeOfDay: { type: String, enum: ROUTINE_TIME_SLOTS, default: 'custom' },
    productId: { type: String, trim: true, maxLength: 60, default: null },
    shelfItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShelfProduct', default: null },
    productName: { type: String, trim: true, maxLength: 160, default: null },
    instructions: { type: String, trim: true, maxLength: 1000, default: '' },
    frequency: { type: String, trim: true, maxLength: 120, default: '' },
    precautions: { type: [{ type: String, trim: true, maxLength: 400 }], default: [] },
    isCore: { type: Boolean, default: false },
    isOptional: { type: Boolean, default: true },
    sourceStepId: { type: String, trim: true, maxLength: 80, default: null },
  },
  { _id: false }
);

const trackedRoutineSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    name: { type: String, required: true, trim: true, maxLength: 120 },
    type: { type: String, enum: ROUTINE_TYPES, required: true, default: 'custom' },
    description: { type: String, trim: true, maxLength: 500, default: '' },
    status: { type: String, enum: ROUTINE_STATUSES, default: 'active', index: true },
    scheduledDays: {
      type: [{ type: String, enum: WEEKDAY_NAMES }],
      default: () => [...WEEKDAY_NAMES],
    },
    timeOfDay: { type: String, enum: ROUTINE_TIME_SLOTS, default: 'custom' },
    preferredTime: { type: String, trim: true, maxLength: 5, default: '08:00' }, // HH:mm in user timezone
    estimatedMinutes: { type: Number, min: 0, max: 240, default: null },
    notes: { type: String, trim: true, maxLength: 1000, default: '' },
    steps: { type: [trackedStepSchema], default: [] },

    // Traceability back to Task 03B / Task 04B personalized plans
    sourcePlanType: { type: String, enum: [null, 'skincare', 'haircare'], default: null },
    sourcePlanId: { type: String, trim: true, maxLength: 60, default: null },
    sourcePlanVersion: { type: Number, min: 1, default: null },
    sourceContractVersion: { type: String, trim: true, maxLength: 60, default: null },
    pausedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

trackedRoutineSchema.index({ userId: 1, status: 1, type: 1 });
trackedRoutineSchema.index({ userId: 1, sourcePlanType: 1, sourcePlanId: 1 });

const TrackedRoutine =
  mongoose.models.TrackedRoutine || mongoose.model('TrackedRoutine', trackedRoutineSchema);

module.exports = TrackedRoutine;
module.exports.ROUTINE_TYPES = ROUTINE_TYPES;
module.exports.ROUTINE_STATUSES = ROUTINE_STATUSES;
module.exports.ROUTINE_TIME_SLOTS = ROUTINE_TIME_SLOTS;
module.exports.WEEKDAY_NAMES = WEEKDAY_NAMES;
