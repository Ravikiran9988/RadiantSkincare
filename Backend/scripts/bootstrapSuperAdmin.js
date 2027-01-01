/**
 * LEGACY SCRIPT — Prefer `Backend/scripts/bootstrapFirstAdmin.js` (`npm run admin:bootstrap`),
 * which promotes an existing registered account via INITIAL_ADMIN_EMAIL without requiring
 * a password environment variable and seals a one-time bootstrap lock.
 *
 * Controlled, idempotent CLI bootstrap for the initial Admin account on Neon PostgreSQL
 * (`User1` / `app_records` store used by runtime auth/admin middleware)
 * with full operational and governance permissions under the strict two-role model (user | admin).
 * NEVER hardcodes credentials. Reads strictly from environment variables:
 *   DATABASE_URL, ADMIN_EMAIL (or SUPER_ADMIN_EMAIL), ADMIN_USERNAME (or SUPER_ADMIN_USERNAME), ADMIN_PASSWORD (or SUPER_ADMIN_PASSWORD)
 *
 * Usage:
 *   node Backend/scripts/bootstrapSuperAdmin.js
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { closePostgresPool } = require('../db/pool');
const User = require('../models/User1');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { recordAuditEvent } = require('../services/admin/auditService');
const logger = require('../utils/logger');

dotenv.config();

async function bootstrapAdmin(env = process.env) {
  const email = String(env.ADMIN_EMAIL || env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const username = String(env.ADMIN_USERNAME || env.SUPER_ADMIN_USERNAME || '').trim();
  const password = String(env.ADMIN_PASSWORD || env.SUPER_ADMIN_PASSWORD || '');

  if (!(env.DATABASE_URL || '').trim()) {
    throw new Error('DATABASE_URL is required.');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Valid ADMIN_EMAIL or SUPER_ADMIN_EMAIL is required.');
  }
  if (!username || username.length < 2) {
    throw new Error('ADMIN_USERNAME or SUPER_ADMIN_USERNAME (min 2 chars) is required.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD or SUPER_ADMIN_PASSWORD must be at least 12 characters long.');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    if (
      existing.role === 'admin' &&
      Array.isArray(existing.adminPermissions) &&
      existing.adminPermissions.includes('admin.admins.manage')
    ) {
      logger.info('Governance Admin already provisioned for this email (idempotent no-op).');
      return { status: 'noop', user: existing };
    }
    if (existing.role === 'super_admin' || existing.role === 'admin') {
      existing.role = 'admin';
      existing.adminPermissions = [...ALL_PERMISSIONS];
      existing.isVerified = true;
      await existing.save();
      logger.info('Consolidated existing admin account into two-role governance admin.');
      return { status: 'updated', user: existing };
    }
    throw new Error('An account with this email already exists with role=user. Aborting safely.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.create({
    username,
    email,
    password: passwordHash,
    role: 'admin',
    adminPermissions: [...ALL_PERMISSIONS],
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  });

  await recordAuditEvent({
    eventType: 'admin.bootstrapped',
    actorId: null,
    actorRole: 'system_cli',
    targetUserId: String(created._id || created.id),
    targetResourceType: 'user',
    targetResourceId: String(created._id || created.id),
    result: 'success',
    reason: 'Initial governance administrator provisioned via CLI script',
    metadata: { source: 'bootstrapSuperAdmin.js', permissionsCount: ALL_PERMISSIONS.length },
  });

  logger.info('Governance Admin provisioned successfully on PostgreSQL.', {
    id: String(created._id || created.id),
  });
  return { status: 'created', user: created };
}

if (require.main === module) {
  bootstrapAdmin()
    .catch((err) => {
      logger.error('Admin bootstrap failed', { message: err.message });
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePostgresPool().catch(() => {});
    });
}

module.exports = { bootstrapAdmin };
