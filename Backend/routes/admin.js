const express = require('express');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { isValidId } = require('../db/pgModel');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const { requireRole, ROLES } = require('../middleware/auth');
const logger = require('../utils/logger');
const User = require('../models/User1');
const AuditLog = require('../models/AuditLog');
const Otp = require('../models/otp');
const sendEmail = require('../utils/sendEmail');
const {
  ADMIN_PERMISSIONS,
  ADMIN_GOVERNANCE_PERMISSIONS,
  DEFAULT_ADMIN_PERMISSIONS,
  ROLE_DEFINITIONS,
  sanitizeAdminPermissions,
  getEffectivePermissions,
  hasPermission,
  requirePermission,
} = require('../services/admin/permissions');
const { recordAuditEvent } = require('../services/admin/auditService');

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const adminActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many administrative requests. Please slow down.' },
});

router.use(auth);
router.use(requireRole(ROLES.ADMIN));
router.use(adminActionLimiter);

function isValidObjectId(id) {
  return isValidId(String(id || ''));
}

function parsePageLimit(query) {
  const pageRaw = query.page !== undefined ? Number(query.page) : 1;
  const limitRaw = query.limit !== undefined ? Number(query.limit) : 20;
  return {
    page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
    limit: Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 50 ? limitRaw : 20,
  };
}

function projectPublicAdminUser(u) {
  const plain = typeof u.toObject === 'function' ? u.toObject({ depopulate: true }) : u;
  return {
    id: String(plain._id || plain.id || ''),
    username: plain.username || '',
    displayName: plain.preferences?.displayName || plain.username || '',
    email: plain.email || '',
    role: plain.role || 'user',
    adminPermissions: plain.role === 'admin' ? getEffectivePermissions(plain) : undefined,
    isVerified: Boolean(plain.isVerified),
    isSuspended: Boolean(plain.isSuspended),
    suspendedAt: plain.suspendedAt || null,
    suspensionReason: plain.suspensionReason || '',
    lastLoginAt: plain.lastLoginAt || null,
    createdAt: plain.createdAt || null,
    updatedAt: plain.updatedAt || null,
  };
}

// ===========================================================================
// ADMIN IDENTITY ENDPOINT (Strictly role='admin')
// ===========================================================================

router.get('/me/permissions', requireRole(ROLES.ADMIN), async (req, res) => {
  try {
    const dbUser = await User.findById(req.user.id).select(
      'username email role isVerified isSuspended adminPermissions adminPermissionsConfigured lastLoginAt preferences createdAt'
    );
    if (!dbUser) return res.status(404).json({ message: 'Account not found.' });
    return res.json({
      success: true,
      account: projectPublicAdminUser(dbUser),
      effectivePermissions: getEffectivePermissions(dbUser),
    });
  } catch (err) {
    logger.error('GET /api/admin/me/permissions failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load permissions.' });
  }
});

// ===========================================================================
// ADMIN WORKSPACE ENDPOINTS (Permission-gated, ordinary users ONLY)
// ===========================================================================

router.get('/dashboard', requirePermission('admin.dashboard.view'), async (_req, res) => {
  try {
    const [totalUsers, activeUsers, suspendedUsers, recentDocs] = await Promise.all([
      User.countDocuments({ role: ROLES.USER }),
      User.countDocuments({ role: ROLES.USER, isSuspended: false }),
      User.countDocuments({ role: ROLES.USER, isSuspended: true }),
      User.find({ role: ROLES.USER })
        .select('username email role isVerified isSuspended createdAt preferences')
        .sort({ createdAt: -1 }),
    ]);

    return res.json({
      success: true,
      summary: {
        totalUsers,
        activeUsers,
        suspendedUsers,
      },
      recentUsers: (recentDocs || []).slice(0, 8).map(projectPublicAdminUser),
    });
  } catch (err) {
    logger.error('GET /api/admin/dashboard failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load admin dashboard.' });
  }
});

router.get('/users', requirePermission('admin.users.view'), async (req, res) => {
  try {
    const { q = '', status = 'all' } = req.query || {};
    const { page, limit } = parsePageLimit(req.query || {});
    const filter = { role: ROLES.USER };
    if (status === 'active') filter.isSuspended = false;
    if (status === 'suspended') filter.isSuspended = true;

    const docs = await User.find(filter)
      .select('username email role isVerified isSuspended suspendedAt suspensionReason lastLoginAt preferences createdAt updatedAt')
      .sort({ createdAt: -1 });

    const qLower = String(q || '').trim().toLowerCase();
    const filtered = (docs || [])
      .map(projectPublicAdminUser)
      .filter((u) => {
        if (!qLower) return true;
        return (
          u.username.toLowerCase().includes(qLower) ||
          u.email.toLowerCase().includes(qLower) ||
          u.displayName.toLowerCase().includes(qLower)
        );
      });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return res.json({
      success: true,
      pagination: { page: safePage, limit, total, totalPages },
      items: filtered.slice(start, start + limit),
    });
  } catch (err) {
    logger.error('GET /api/admin/users failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to list users.' });
  }
});

router.get('/users/:id', requirePermission('admin.users.view'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user id.' });
  try {
    const user = await User.findById(req.params.id).select(
      'username email role isVerified isSuspended suspendedAt suspensionReason lastLoginAt preferences createdAt updatedAt'
    );
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role !== ROLES.USER) {
      return res.status(403).json({ message: 'Forbidden: Admins may only inspect ordinary user accounts.' });
    }
    return res.json({ success: true, user: projectPublicAdminUser(user) });
  } catch (err) {
    logger.error('GET /api/admin/users/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load user summary.' });
  }
});

router.patch('/users/:id/suspend', requirePermission('admin.users.suspend'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user id.' });
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';
  if (!reason) {
    return res.status(400).json({ message: 'A suspension reason is required.' });
  }

  try {
    const target = await User.findById(req.params.id).select('username email role isSuspended tokenVersion');
    if (!target) return res.status(404).json({ message: 'User not found.' });
    if (target.role !== ROLES.USER) {
      await recordAuditEvent({
        eventType: 'admin.user.suspend.denied',
        actorId: req.user.id,
        actorRole: req.user.role,
        targetUserId: target._id,
        targetResourceId: String(target._id),
        result: 'denied',
        reason: 'Attempted to suspend admin account via user-management route',
      });
      return res.status(403).json({ message: 'Forbidden: operational user route cannot suspend administrator accounts.' });
    }

    target.isSuspended = true;
    target.suspendedAt = new Date();
    target.suspensionReason = reason;
    target.tokenVersion = (typeof target.tokenVersion === 'number' ? target.tokenVersion : 0) + 1;
    await target.save();

    await recordAuditEvent({
      eventType: 'user.suspended',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: target._id,
      targetResourceId: String(target._id),
      result: 'success',
      reason,
      metadata: { targetRole: target.role },
    });

    return res.json({
      success: true,
      message: 'User account suspended and active sessions revoked.',
      user: projectPublicAdminUser(target),
    });
  } catch (err) {
    logger.error('PATCH /api/admin/users/:id/suspend failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to suspend user account.' });
  }
});

router.patch('/users/:id/reactivate', requirePermission('admin.users.suspend'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user id.' });
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : 'Account reactivated';
  try {
    const target = await User.findById(req.params.id).select('username email role isSuspended suspendedAt suspensionReason');
    if (!target) return res.status(404).json({ message: 'User not found.' });
    if (target.role !== ROLES.USER) {
      return res.status(403).json({ message: 'Forbidden: Admins cannot modify privileged accounts.' });
    }

    target.isSuspended = false;
    target.suspendedAt = null;
    target.suspensionReason = '';
    await target.save();

    await recordAuditEvent({
      eventType: 'user.reactivated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: target._id,
      targetResourceId: String(target._id),
      result: 'success',
      reason,
      metadata: { targetRole: target.role },
    });

    return res.json({
      success: true,
      message: 'User account reactivated.',
      user: projectPublicAdminUser(target),
    });
  } catch (err) {
    logger.error('PATCH /api/admin/users/:id/reactivate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to reactivate user account.' });
  }
});

// ===========================================================================
// ADMIN GOVERNANCE SECTION (Granular permissions inside the 'admin' role)
// ===========================================================================

router.get('/governance/dashboard', requireRole(ROLES.ADMIN), requirePermission('admin.admins.manage'), async (_req, res) => {
  try {
    const [totalUsers, adminCount, suspendedAdmins, allAdmins, recentAudit] = await Promise.all([
      User.countDocuments({ role: ROLES.USER }),
      User.countDocuments({ role: ROLES.ADMIN }),
      User.countDocuments({ role: ROLES.ADMIN, isSuspended: true }),
      User.find({ role: ROLES.ADMIN }).select('adminPermissions adminPermissionsConfigured isSuspended'),
      AuditLog.find({}).sort({ createdAt: -1 }),
    ]);

    const governanceAdminCount = (allAdmins || []).filter((a) =>
      hasPermission(a, 'admin.admins.manage')
    ).length;

    return res.json({
      success: true,
      summary: {
        totalUsers,
        adminCount,
        governanceAdminCount,
        suspendedAdmins,
      },
      recentAudit: (recentAudit || []).slice(0, 12),
    });
  } catch (err) {
    logger.error('GET /api/admin/governance/dashboard failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load admin governance dashboard.' });
  }
});

router.get('/admins', requireRole(ROLES.ADMIN), requirePermission('admin.admins.manage'), async (req, res) => {
  try {
    const docs = await User.find({ role: ROLES.ADMIN })
      .select('username email role adminPermissions adminPermissionsConfigured isVerified isSuspended suspendedAt suspensionReason lastLoginAt preferences createdAt updatedAt')
      .sort({ createdAt: -1 });
    const qLower = String(req.query.q || '').trim().toLowerCase();
    const items = (docs || [])
      .map(projectPublicAdminUser)
      .filter((a) => !qLower || a.username.toLowerCase().includes(qLower) || a.email.toLowerCase().includes(qLower));
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/admins failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to list administrative accounts.' });
  }
});

router.post('/admins', requireRole(ROLES.ADMIN), requirePermission('admin.admins.manage'), async (req, res) => {
  try {
    const { username, email, permissions } = req.body || {};
    const cleanName = typeof username === 'string' ? username.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanName || cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({ message: 'Username must be 2–80 characters.' });
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ message: 'Valid email address is required.' });
    }

    const exists = await User.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Never allow assigning governance permissions via standard admin provisioning API.
    const granted = Array.isArray(permissions)
      ? sanitizeAdminPermissions(permissions, { allowGovernance: false })
      : [...DEFAULT_ADMIN_PERMISSIONS];

    // Generate an unguessable random placeholder password; the invited admin sets
    // their own password securely through the OTP password-reset flow.
    const placeholderPwd = crypto.randomBytes(32).toString('hex');
    const hashedPassword = await bcrypt.hash(placeholderPwd, 10);

    const created = await User.create({
      username: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: ROLES.ADMIN,
      adminPermissions: granted,
      adminPermissionsConfigured: true,
      isVerified: true,
      isSuspended: false,
      tokenVersion: 0,
    });

    // Generate password-reset OTP so the admin can set their own password (never sends plaintext passwords)
    const rawOtp = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(rawOtp, 10);
    await Otp.create({
      email: cleanEmail,
      purpose: 'password_reset',
      userId: created._id,
      otp: otpHash,
      attempts: 0,
      lastSentAt: new Date(),
    });

    let inviteEmailStatus = 'not_sent';
    try {
      await sendEmail(
        cleanEmail,
        'RadiantSkincare Admin Account Invitation',
        `Your RadiantSkincare Admin account has been created. Use the Forgot Password flow with OTP ${rawOtp} (valid 5 minutes) to set your own password securely.`
      );
      inviteEmailStatus = 'sent';
    } catch {
      inviteEmailStatus = 'email_unavailable';
    }

    await recordAuditEvent({
      eventType: 'admin.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: created._id,
      targetResourceId: String(created._id),
      result: 'success',
      metadata: { grantedPermissions: granted, inviteEmailStatus },
    });

    return res.status(201).json({
      success: true,
      message: 'Admin account provisioned securely. No plaintext password was created or emailed.',
      inviteEmailStatus,
      admin: projectPublicAdminUser(created),
    });
  } catch (err) {
    logger.error('POST /api/admin/admins failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to provision Admin account.' });
  }
});

router.patch('/admins/:id/permissions', requireRole(ROLES.ADMIN), requirePermission('admin.permissions.manage'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid admin id.' });
  try {
    const rawPerms = req.body?.permissions;
    if (!Array.isArray(rawPerms)) {
      return res.status(400).json({ message: 'permissions array is required.' });
    }
    const invalidPerms = rawPerms.filter((p) => !ADMIN_PERMISSIONS.includes(p));
    if (invalidPerms.length > 0) {
      return res.status(400).json({
        message: `Invalid or non-assignable permission(s): ${invalidPerms.join(', ')}`,
      });
    }

    const target = await User.findById(req.params.id).select('username email role adminPermissions adminPermissionsConfigured isSuspended');
    if (!target) return res.status(404).json({ message: 'Admin account not found.' });
    if (target.role !== ROLES.ADMIN) {
      return res.status(403).json({ message: 'Only Admin accounts can have delegated permissions modified.' });
    }
    if (hasPermission(target, 'admin.admins.manage')) {
      return res.status(403).json({ message: 'Protected governance administrator permissions cannot be modified via this endpoint.' });
    }

    const previous = getEffectivePermissions(target);
    const sanitized = sanitizeAdminPermissions(rawPerms, { allowGovernance: false });
    target.adminPermissions = sanitized;
    target.adminPermissionsConfigured = true;
    await target.save();

    await recordAuditEvent({
      eventType: 'admin.permissions.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: target._id,
      targetResourceId: String(target._id),
      result: 'success',
      metadata: { previousPermissions: previous, newPermissions: sanitized },
    });

    return res.json({
      success: true,
      message: 'Admin permissions updated.',
      admin: projectPublicAdminUser(target),
    });
  } catch (err) {
    logger.error('PATCH /api/admin/admins/:id/permissions failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update admin permissions.' });
  }
});

router.patch('/admins/:id/suspend', requireRole(ROLES.ADMIN), requirePermission('admin.admins.manage'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid admin id.' });
  if (String(req.params.id) === String(req.user.id)) {
    return res.status(400).json({ message: 'You cannot suspend your own administrator account.' });
  }
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';
  if (!reason) return res.status(400).json({ message: 'Suspension reason is required.' });

  try {
    const target = await User.findById(req.params.id).select('username email role adminPermissions adminPermissionsConfigured isSuspended tokenVersion');
    if (!target) return res.status(404).json({ message: 'Admin account not found.' });
    if (target.role !== ROLES.ADMIN) {
      return res.status(403).json({ message: 'Target account is not an Admin account.' });
    }
    if (hasPermission(target, 'admin.admins.manage')) {
      return res.status(403).json({ message: 'Protected governance administrator accounts cannot be suspended from this endpoint.' });
    }

    target.isSuspended = true;
    target.suspendedAt = new Date();
    target.suspensionReason = reason;
    target.tokenVersion = (typeof target.tokenVersion === 'number' ? target.tokenVersion : 0) + 1;
    await target.save();

    await recordAuditEvent({
      eventType: 'admin.suspended',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: target._id,
      targetResourceId: String(target._id),
      result: 'success',
      reason,
    });

    return res.json({
      success: true,
      message: 'Admin account suspended and sessions revoked.',
      admin: projectPublicAdminUser(target),
    });
  } catch (err) {
    logger.error('PATCH /api/admin/admins/:id/suspend failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to suspend Admin account.' });
  }
});

router.patch('/admins/:id/reactivate', requireRole(ROLES.ADMIN), requirePermission('admin.admins.manage'), async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid admin id.' });
  try {
    const target = await User.findById(req.params.id).select('username email role adminPermissions isSuspended suspendedAt suspensionReason');
    if (!target) return res.status(404).json({ message: 'Admin account not found.' });
    if (target.role !== ROLES.ADMIN) {
      return res.status(403).json({ message: 'Only Admin accounts can be reactivated here.' });
    }
    target.isSuspended = false;
    target.suspendedAt = null;
    target.suspensionReason = '';
    await target.save();

    await recordAuditEvent({
      eventType: 'admin.reactivated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetUserId: target._id,
      targetResourceId: String(target._id),
      result: 'success',
      reason: 'Admin account reactivated',
    });

    return res.json({
      success: true,
      message: 'Admin account reactivated with existing assigned permissions.',
      admin: projectPublicAdminUser(target),
    });
  } catch (err) {
    logger.error('PATCH /api/admin/admins/:id/reactivate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to reactivate Admin account.' });
  }
});

router.get('/roles', requireRole(ROLES.ADMIN), requirePermission('admin.roles.view'), (_req, res) => {
  return res.json({
    success: true,
    roles: ROLE_DEFINITIONS,
    assignableAdminPermissions: ADMIN_PERMISSIONS,
    governancePermissions: ADMIN_GOVERNANCE_PERMISSIONS,
  });
});

router.get('/audit', requireRole(ROLES.ADMIN), requirePermission('admin.audit.view'), async (req, res) => {
  try {
    const { page, limit } = parsePageLimit(req.query || {});
    const docs = await AuditLog.find({}).sort({ createdAt: -1 });
    const all = docs || [];
    const total = all.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    return res.json({
      success: true,
      pagination: { page: safePage, limit, total, totalPages },
      items: all.slice(start, start + limit),
    });
  } catch (err) {
    logger.error('GET /api/admin/audit failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load administrative audit logs.' });
  }
});

module.exports = router;
