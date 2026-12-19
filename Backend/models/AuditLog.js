const mongoose = require('mongoose');

const AUDIT_RESULTS = ['success', 'denied', 'failed'];

const auditLogSchema = new mongoose.Schema(
  {
    eventType: { type: String, required: true, trim: true, maxLength: 80, index: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', default: null, index: true },
    actorRole: { type: String, trim: true, maxLength: 40, default: 'system' },
    targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', default: null, index: true },
    targetResourceType: { type: String, trim: true, maxLength: 60, default: 'user' },
    targetResourceId: { type: String, trim: true, maxLength: 100, default: null },
    result: { type: String, enum: AUDIT_RESULTS, default: 'success', index: true },
    reason: { type: String, trim: true, maxLength: 400, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    idempotencyKey: { type: String, trim: true, maxLength: 120, default: undefined },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ eventType: 1, createdAt: -1 });
auditLogSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
module.exports.AUDIT_RESULTS = AUDIT_RESULTS;
