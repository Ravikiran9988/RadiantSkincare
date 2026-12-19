const AuditLog = require('../../models/AuditLog');
const logger = require('../../utils/logger');

const FORBIDDEN_KEY_PATTERN = /password|otp|token|secret|authorization|cookie|journal|note|photo|image/i;

function sanitizeMetadata(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, value] of Object.entries(raw)) {
    if (FORBIDDEN_KEY_PATTERN.test(key)) continue;
    if (value === null || typeof value === 'boolean' || typeof value === 'number') {
      out[key] = value;
    } else if (typeof value === 'string') {
      out[key] = value.slice(0, 240);
    } else if (Array.isArray(value)) {
      out[key] = value.filter((v) => typeof v === 'string').slice(0, 20);
    }
  }
  return out;
}

/**
 * Records a privileged administrative event server-side while strictly
 * stripping secrets, credentials, OTPs, tokens, or private user content.
 */
async function recordAuditEvent({
  eventType,
  actorId = null,
  actorRole = 'system',
  targetUserId = null,
  targetResourceType = 'user',
  targetResourceId = null,
  result = 'success',
  reason = '',
  metadata = {},
  idempotencyKey = undefined,
}) {
  try {
    const clean = {
      eventType: String(eventType || 'unknown').slice(0, 80),
      actorId,
      actorRole: String(actorRole || 'system').slice(0, 40),
      targetUserId,
      targetResourceType: String(targetResourceType || 'user').slice(0, 60),
      targetResourceId: targetResourceId ? String(targetResourceId).slice(0, 100) : null,
      result: ['success', 'denied', 'failed'].includes(result) ? result : 'success',
      reason: typeof reason === 'string' ? reason.trim().slice(0, 400) : '',
      metadata: sanitizeMetadata(metadata),
    };
    if (idempotencyKey) clean.idempotencyKey = String(idempotencyKey).slice(0, 120);
    return await AuditLog.create(clean);
  } catch (err) {
    if (err && err.code === 11000) return null;
    logger.error('Failed to record audit event', { eventType, message: err.message });
    return null;
  }
}

module.exports = {
  sanitizeMetadata,
  recordAuditEvent,
};
