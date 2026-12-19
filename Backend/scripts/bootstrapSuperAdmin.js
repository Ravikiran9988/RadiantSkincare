/**
 * Controlled, idempotent CLI bootstrap for the initial Super-admin account.
 * NEVER hardcodes credentials. Reads strictly from environment variables:
 *   MONGO_URI, SUPER_ADMIN_EMAIL, SUPER_ADMIN_USERNAME, SUPER_ADMIN_PASSWORD
 *
 * Usage:
 *   node Backend/scripts/bootstrapSuperAdmin.js
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User1');
const { recordAuditEvent } = require('../services/admin/auditService');
const logger = require('../utils/logger');

dotenv.config();

async function run() {
  const email = String(process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const username = String(process.env.SUPER_ADMIN_USERNAME || '').trim();
  const password = String(process.env.SUPER_ADMIN_PASSWORD || '');

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required.');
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

  await connectDB(process.env.MONGO_URI);

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role === 'super_admin') {
      logger.info('Super-admin already provisioned for this email (idempotent no-op).');
      return;
    }
    throw new Error('An account with SUPER_ADMIN_EMAIL already exists with a different role. Aborting safely.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const created = await User.create({
    username,
    email,
    password: hashedPassword,
    role: 'super_admin',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  });

  await recordAuditEvent({
    eventType: 'superadmin.bootstrapped',
    actorId: null,
    actorRole: 'system_cli',
    targetUserId: created._id,
    targetResourceId: String(created._id),
    result: 'success',
    reason: 'Initial Super-admin CLI provisioning',
    idempotencyKey: `bootstrap:${email}`,
  });

  logger.info('Super-admin provisioned successfully.', { id: String(created._id) });
}

run()
  .catch((err) => {
    logger.error('Super-admin bootstrap failed', { message: err.message });
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close().catch(() => {});
  });
