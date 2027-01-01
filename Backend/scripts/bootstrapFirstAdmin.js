/**
 * One-time, idempotent CLI bootstrap for promoting the FIRST registered
 * RadiantSkincare user account to Admin on canonical PostgreSQL (`users` table).
 *
 * Security guarantees:
 * - NEVER creates an account or accepts/hardcodes a password.
 * - Requires an existing, non-suspended account matching INITIAL_ADMIN_EMAIL.
 * - Enforces a one-time lock (PlatformSetting 'initial_admin_bootstrap_completed')
 *   AND refuses to run if any other role='admin' account already exists.
 * - Grants ALL_PERMISSIONS, sets adminPermissionsConfigured=true, and increments
 *   tokenVersion so pre-promotion JWTs are revoked until the user signs in again.
 * - Re-reads the promoted user from PostgreSQL to verify the change.
 * - Records an idempotent audit event ('admin.initial_bootstrapped').
 *
 * Usage:
 *   $env:INITIAL_ADMIN_EMAIL="you@example.com"; npm run admin:bootstrap   (PowerShell)
 *   INITIAL_ADMIN_EMAIL="you@example.com" npm run admin:bootstrap         (bash/zsh)
 */
const dotenv = require('dotenv');
const { closePostgresPool } = require('../db/pool');
const User = require('../models/User1');
const PlatformSetting = require('../models/PlatformSetting');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { recordAuditEvent } = require('../services/admin/auditService');
const logger = require('../utils/logger');

dotenv.config();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BOOTSTRAP_LOCK_KEY = 'initial_admin_bootstrap_completed';
const BOOTSTRAP_AUDIT_KEY = 'initial-admin-bootstrap-v1';

function hasFullPermissions(user) {
  if (!user || !Array.isArray(user.adminPermissions)) return false;
  return ALL_PERMISSIONS.every((perm) => user.adminPermissions.includes(perm));
}

async function bootstrapFirstAdmin(env = process.env) {
  if (!String(env.DATABASE_URL || '').trim()) {
    throw new Error('DATABASE_URL is required to run the first-admin bootstrap.');
  }

  const email = String(env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new Error('A valid INITIAL_ADMIN_EMAIL environment variable is required.');
  }

  // 1. Check permanent one-time bootstrap lock first
  const lockDoc = await PlatformSetting.findOne({ key: BOOTSTRAP_LOCK_KEY });
  if (lockDoc?.value?.completed) {
    const lockedEmail = String(lockDoc.value.promotedEmail || '').trim().toLowerCase();
    if (lockedEmail === email) {
      const target = await User.findOne({ email });
      if (target && target.role === 'admin' && hasFullPermissions(target)) {
        logger.info('Initial admin bootstrap already completed for this email (idempotent no-op).');
        return {
          status: 'already_bootstrapped',
          userId: String(target._id || target.id),
          email,
          verifiedInDatabase: true,
        };
      }
    }
    throw new Error(
      'One-time initial admin bootstrap has already been completed. Use the protected Admin Console to manage additional admins.'
    );
  }

  // 2. Locate exact existing registered account (never create an account or set a password)
  const existing = await User.findOne({ email });
  if (!existing) {
    throw new Error(
      'No registered account matches INITIAL_ADMIN_EMAIL. Register normally via the Sign Up page first, then re-run this command.'
    );
  }
  if (existing.isSuspended) {
    throw new Error('Target account is suspended and cannot be promoted to Admin.');
  }

  const targetId = String(existing._id || existing.id);

  // 3. Refuse if any other Admin account already exists
  const existingAdmins = await User.find({ role: 'admin' }).select('_id email role adminPermissions');
  const otherAdminExists = (Array.isArray(existingAdmins) ? existingAdmins : []).some(
    (a) => String(a._id || a.id) !== targetId
  );
  if (otherAdminExists) {
    throw new Error(
      'An Admin account already exists in PostgreSQL. Initial bootstrap is disabled; promote additional admins through the protected Admin Console.'
    );
  }

  // 4. If target is already a full admin, seal the lock idempotently without revoking sessions
  if (existing.role === 'admin' && hasFullPermissions(existing)) {
    await PlatformSetting.findOneAndUpdate(
      { key: BOOTSTRAP_LOCK_KEY },
      {
        $set: {
          key: BOOTSTRAP_LOCK_KEY,
          value: {
            completed: true,
            promotedUserId: targetId,
            promotedEmail: email,
            completedAt: new Date().toISOString(),
            method: 'cli_bootstrap_first_admin',
          },
          description: 'One-time first-admin bootstrap lock (prevents reuse).',
        },
      },
      { upsert: true, new: true }
    );
    return {
      status: 'already_bootstrapped',
      userId: targetId,
      email,
      verifiedInDatabase: true,
    };
  }

  // 5. Promote user -> admin and increment tokenVersion to force clean re-authentication
  const previousRole = existing.role || 'user';
  const previousTokenVersion = typeof existing.tokenVersion === 'number' ? existing.tokenVersion : 0;

  existing.role = 'admin';
  existing.adminPermissions = [...ALL_PERMISSIONS];
  existing.adminPermissionsConfigured = true;
  existing.tokenVersion = previousTokenVersion + 1;
  await existing.save();

  // 6. Verify persisted state directly from PostgreSQL
  const verified = await User.findById(targetId).select(
    'email role adminPermissions tokenVersion isSuspended'
  );
  if (
    !verified ||
    verified.role !== 'admin' ||
    !hasFullPermissions(verified) ||
    verified.isSuspended ||
    Number(verified.tokenVersion || 0) < previousTokenVersion + 1
  ) {
    throw new Error('Post-promotion database verification failed.');
  }

  // 7. Persist permanent one-time lock
  await PlatformSetting.findOneAndUpdate(
    { key: BOOTSTRAP_LOCK_KEY },
    {
      $set: {
        key: BOOTSTRAP_LOCK_KEY,
        value: {
          completed: true,
          promotedUserId: targetId,
          promotedEmail: email,
          completedAt: new Date().toISOString(),
          method: 'cli_bootstrap_first_admin',
        },
        description: 'One-time first-admin bootstrap lock (prevents reuse).',
      },
    },
    { upsert: true, new: true }
  );

  // 8. Record idempotent audit log entry (never logs secrets or passwords)
  await recordAuditEvent({
    eventType: 'admin.initial_bootstrapped',
    actorId: null,
    actorRole: 'system_cli',
    targetUserId: targetId,
    targetResourceType: 'user',
    targetResourceId: targetId,
    result: 'success',
    reason: 'One-time initial admin promotion via INITIAL_ADMIN_EMAIL CLI bootstrap',
    metadata: {
      previousRole,
      newRole: 'admin',
      permissionsCount: ALL_PERMISSIONS.length,
      tokenVersionIncremented: true,
      verifiedInDatabase: true,
      source: 'bootstrapFirstAdmin.js',
    },
    idempotencyKey: BOOTSTRAP_AUDIT_KEY,
  });

  logger.info('First Admin promoted and verified in PostgreSQL. User must sign out and sign in again.', {
    userId: targetId,
    permissionsCount: ALL_PERMISSIONS.length,
  });

  return {
    status: 'promoted',
    userId: targetId,
    email,
    previousRole,
    newRole: 'admin',
    permissionsCount: ALL_PERMISSIONS.length,
    tokenVersion: verified.tokenVersion,
    verifiedInDatabase: true,
    reauthRequired: true,
  };
}

if (require.main === module) {
  bootstrapFirstAdmin()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch((err) => {
      logger.error('First-admin bootstrap failed', { message: err.message });
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePostgresPool().catch(() => {});
    });
}

module.exports = {
  BOOTSTRAP_LOCK_KEY,
  BOOTSTRAP_AUDIT_KEY,
  bootstrapFirstAdmin,
};
