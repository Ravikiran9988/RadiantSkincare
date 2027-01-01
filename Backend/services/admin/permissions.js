const User = require('../../models/User1');

const ADMIN_PERMISSIONS = Object.freeze([
  'admin.dashboard.view',
  'admin.users.view',
  'admin.users.update',
  'admin.users.suspend',
  'admin.reports.view',
  'admin.products.view',
  'admin.products.create',
  'admin.products.update',
  'admin.products.archive',
  'admin.products.publish',
  'admin.ingredients.view',
  'admin.ingredients.create',
  'admin.ingredients.update',
  'admin.ingredients.publish',
  'admin.content.view',
  'admin.content.create',
  'admin.content.update',
  'admin.content.review',
  'admin.content.publish',
  'admin.content.archive',
  'admin.tips.manage',
  'admin.challenges.manage',
  'admin.analytics.view',
  'admin.analytics.export',
  'admin.audit.view',
  'admin.audit.export',
]);

// High-privilege governance permissions stored inside the single 'admin' role.
// These can only be granted during controlled provisioning, never escalated by another admin via standard delegation APIs.
const ADMIN_GOVERNANCE_PERMISSIONS = Object.freeze([
  'admin.admins.manage',
  'admin.roles.view',
  'admin.permissions.manage',
  'admin.settings.manage',
]);

const OPERATIONAL_PERMISSION_SET = new Set(ADMIN_PERMISSIONS);
const ALL_PERMISSIONS = Object.freeze([...ADMIN_PERMISSIONS, ...ADMIN_GOVERNANCE_PERMISSIONS]);
const ALL_PERMISSION_SET = new Set(ALL_PERMISSIONS);

const DEFAULT_ADMIN_PERMISSIONS = Object.freeze([
  'admin.dashboard.view',
  'admin.users.view',
  'admin.users.suspend',
  'admin.reports.view',
]);

const ROLE_DEFINITIONS = Object.freeze([
  {
    role: 'user',
    label: 'Registered User',
    description: 'Standard authenticated member with full access to personal skincare, haircare, routine, and journal features.',
    permissions: [],
  },
  {
    role: 'admin',
    label: 'Admin',
    description: 'Administrator restricted strictly to explicitly granted operational and governance admin.* permissions.',
    permissions: [...ALL_PERMISSIONS],
  },
]);

/**
 * Strips unknown permissions and prevents delegating governance permissions
 * unless allowGovernance is explicitly true (system provisioning only).
 */
function sanitizeAdminPermissions(rawList, { allowGovernance = false } = {}) {
  if (!Array.isArray(rawList)) return [];
  const allowedSet = allowGovernance ? ALL_PERMISSION_SET : OPERATIONAL_PERMISSION_SET;
  return [...new Set(rawList.filter((p) => typeof p === 'string' && allowedSet.has(p)))];
}

function getEffectivePermissions(user) {
  if (!user || user.isSuspended) return [];
  if (user.role === 'admin') {
    if (user.adminPermissionsConfigured === true) {
      return sanitizeAdminPermissions(user.adminPermissions, { allowGovernance: true });
    }
    if (Array.isArray(user.adminPermissions) && user.adminPermissions.length > 0) {
      return sanitizeAdminPermissions(user.adminPermissions, { allowGovernance: true });
    }
    return [...DEFAULT_ADMIN_PERMISSIONS];
  }
  return [];
}

function hasPermission(user, permission) {
  if (!permission || typeof permission !== 'string') return false;
  return getEffectivePermissions(user).includes(permission);
}

/**
 * Express middleware enforcing deny-by-default server-side permission checks.
 * Always reads live role & adminPermissions from PostgreSQL.
 */
function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.user?.id || !req.user?.role) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    try {
      const dbUser = await User.findById(req.user.id).select('role isSuspended adminPermissions adminPermissionsConfigured');
      if (!dbUser || dbUser.isSuspended || dbUser.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: account is unavailable, suspended, or lacks admin role' });
      }
      if (!hasPermission(dbUser, permission)) {
        return res.status(403).json({ message: `Forbidden: missing required permission (${permission})` });
      }
      req.user.effectivePermissions = getEffectivePermissions(dbUser);
      return next();
    } catch {
      return res.status(500).json({ message: 'Permission verification failed' });
    }
  };
}

function requireAnyPermission(...permissions) {
  const required = permissions.flat().filter((permission) => typeof permission === 'string' && permission);
  return async (req, res, next) => {
    if (!req.user?.id || !req.user?.role) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    try {
      const dbUser = await User.findById(req.user.id).select('role isSuspended adminPermissions adminPermissionsConfigured');
      if (!dbUser || dbUser.isSuspended || dbUser.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: account is unavailable, suspended, or lacks admin role' });
      }
      const effective = getEffectivePermissions(dbUser);
      const granted = required.find((permission) => effective.includes(permission));
      if (!granted) {
        return res.status(403).json({ message: `Forbidden: one of these permissions is required (${required.join(', ')})` });
      }
      req.user.effectivePermissions = effective;
      return next();
    } catch {
      return res.status(500).json({ message: 'Permission verification failed' });
    }
  };
}

module.exports = {
  ADMIN_PERMISSIONS,
  ADMIN_GOVERNANCE_PERMISSIONS,
  ALL_PERMISSIONS,
  DEFAULT_ADMIN_PERMISSIONS,
  ROLE_DEFINITIONS,
  sanitizeAdminPermissions,
  getEffectivePermissions,
  hasPermission,
  requirePermission,
  requireAnyPermission,
};
