const mongoose = require('mongoose');

const LOG_STATUSES = ['completed', 'skipped'];

const routineLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'TrackedRoutine', required: true, index: true },
    stepId: { type: String, required: true, trim: true, maxLength: 80 },
    dateKey: { type: String, required: true, trim: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD in user timezone
    status: { type: String, enum: LOG_STATUSES, required: true },
    reason: { type: String, trim: true, maxLength: 300, default: '' },
    note: { type: String, trim: true, maxLength: 500, default: '' },
    timezone: { type: String, trim: true, maxLength: 64, default: 'UTC' },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Guarantees no duplicate completion/skip record for the same user, routine step, and local date
routineLogSchema.index({ userId: 1, routineId: 1, stepId: 1, dateKey: 1 }, { unique: true });
routineLogSchema.index({ userId: 1, dateKey: -1 });

const RoutineLog = mongoose.models.RoutineLog || mongoose.model('RoutineLog', routineLogSchema);

module.exports = RoutineLog;
module.exports.LOG_STATUSES = LOG_STATUSES;
