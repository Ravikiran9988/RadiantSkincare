/**
 * Controlled, idempotent CLI bootstrap for the initial Admin account on Neon PostgreSQL
 * with full operational and governance permissions under the strict two-role model (user | admin).
 * NEVER hardcodes credentials. Reads strictly from environment variables:
 *   DATABASE_URL, SUPER_ADMIN_EMAIL (or ADMIN_EMAIL), SUPER_ADMIN_USERNAME (or ADMIN_USERNAME), SUPER_ADMIN_PASSWORD (or ADMIN_PASSWORD)
 *
 * Usage:
 *   node Backend/scripts/bootstrapSuperAdmin.js
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { closePostgresPool } = require('../db/pool');
const { findUserByEmail, createUser, updateUserById } = require('../db/repositories/userRepository');
const { recordAuditLog } = require('../db/repositories/adminRepository');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const logger = require('../utils/logger');

dotenv.config();

async function run() {
  const email = String(process.env.ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const username = String(process.env.ADMIN_USERNAME || process.env.SUPER_ADMIN_USERNAME || '').trim();
  const password = String(process.env.ADMIN_PASSWORD || process.env.SUPER_ADMIN_PASSWORD || '');

  if (!(process.env.DATABASE_URL || '').trim()) {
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

  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.role === 'admin' && Array.isArray(existing.adminPermissions) && existing.adminPermissions.includes('admin.admins.manage')) {
      logger.info('Governance Admin already provisioned for this email (idempotent no-op).');
      return;
    }
    if (existing.role === 'super_admin' || existing.role === 'admin') {
      await updateUserById(existing.id, {
        role: 'admin',
        adminPermissions: [...ALL_PERMISSIONS],
      });
      logger.info('Consolidated existing admin account into two-role governance admin.');
      return;
    }
    throw new Error('An account with this email already exists with role=user. Aborting safely.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await createUser({
    username,
    email,
    passwordHash,
    role: 'admin',
    adminPermissions: [...ALL_PERMISSIONS],
    isVerified: true,
  });

  await recordAuditLog({
    actorId: null,
    actorRole: 'system_cli',
    action: 'admin.bootstrapped',
    targetType: 'user',
    targetId: String(created.id),
    metadata: { source: 'bootstrapSuperAdmin.js', permissionsCount: ALL_PERMISSIONS.length },
  });

  logger.info('Governance Admin provisioned successfully on PostgreSQL.', { id: String(created.id) });
}

run()
  .catch((err) => {
    logger.error('Admin bootstrap failed', { message: err.message });
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool().catch(() => {});
  });
