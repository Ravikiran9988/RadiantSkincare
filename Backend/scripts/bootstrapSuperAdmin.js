/**
 * Controlled, idempotent CLI bootstrap for the initial Super-admin account on Neon PostgreSQL.
 * NEVER hardcodes credentials. Reads strictly from environment variables:
 *   DATABASE_URL, SUPER_ADMIN_EMAIL, SUPER_ADMIN_USERNAME, SUPER_ADMIN_PASSWORD
 *
 * Usage:
 *   node Backend/scripts/bootstrapSuperAdmin.js
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { closePostgresPool } = require('../db/pool');
const { findUserByEmail, createUser } = require('../db/repositories/userRepository');
const { recordAuditLog } = require('../db/repositories/adminRepository');
const logger = require('../utils/logger');

dotenv.config();

async function run() {
  const email = String(process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const username = String(process.env.SUPER_ADMIN_USERNAME || '').trim();
  const password = String(process.env.SUPER_ADMIN_PASSWORD || '');

  if (!(process.env.DATABASE_URL || '').trim()) {
    throw new Error('DATABASE_URL is required.');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Valid SUPER_ADMIN_EMAIL is required.');
  }
  if (!username || username.length < 2) {
    throw new Error('SUPER_ADMIN_USERNAME (min 2 chars) is required.');
  }
  if (password.length < 12) {
    throw new Error('SUPER_ADMIN_PASSWORD must be at least 12 characters long.');
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.role === 'super_admin') {
      logger.info('Super-admin already provisioned for this email (idempotent no-op).');
      return;
    }
    throw new Error('An account with SUPER_ADMIN_EMAIL already exists with a different role. Aborting safely.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await createUser({
    username,
    email,
    passwordHash,
    role: 'super_admin',
    isVerified: true,
  });

  await recordAuditLog({
    actorId: null,
    actorRole: 'system_cli',
    action: 'superadmin.bootstrapped',
    targetType: 'user',
    targetId: String(created.id),
    metadata: { source: 'bootstrapSuperAdmin.js' },
  });

  logger.info('Super-admin provisioned successfully on PostgreSQL.', { id: String(created.id) });
}

run()
  .catch((err) => {
    logger.error('Super-admin bootstrap failed', { message: err.message });
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool().catch(() => {});
  });
