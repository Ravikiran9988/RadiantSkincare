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

const SUPER_ADMIN_PERMISSIONS = Object.freeze([
  'superadmin.dashboard.view',
  'superadmin.admins.view',
  'superadmin.admins.create',
  'superadmin.admins.update',
  'superadmin.admins.suspend',
  'superadmin.roles.view',
  'superadmin.roles.manage',
  'superadmin.permissions.manage',
  'superadmin.audit.view',
  'superadmin.audit.manage',
  'superadmin.analytics.view',
  'superadmin.settings.manage',
  'superadmin.platform.settings.manage',
]);

const ALL_ADMIN_PERMISSION_SET = new Set(ADMIN_PERMISSIONS);
const ALL_PERMISSIONS = Object.freeze([...ADMIN_PERMISSIONS, ...SUPER_ADMIN_PERMISSIONS]);

const DEFAULT_ADMIN_PERMISSIONS = Object.freeze([
  'admin.dashboard.view',
  'admin.users.view',
  'admin.users.suspend',
  'admin.reports.view',
]);

const ROLE_DEFINITIONS = Object.freeze([
  {
    role: 'guest',
    label: 'Guest',
    description: 'Unauthenticated visitor with read access to public pages and published educational content.',
    permissions: [],
  },
  {
    role: 'user',
    label: 'User',
    description: 'Standard authenticated member with personal skincare, haircare, routine, and journal features.',
    permissions: [],
  },
  {
    role: 'admin',
    label: 'Admin',
    description: 'Operational administrator limited strictly to explicitly granted admin.* permissions.',
    permissions: [...ADMIN_PERMISSIONS],
  },
  {
    role: 'super_admin',
    label: 'Super-admin',
    description: 'Highest-privilege control plane for administrative accounts, permissions, and audit visibility.',
    permissions: [...ALL_PERMISSIONS],
  },
]);

/**
 * Strips unknown or superadmin.* permissions so ordinary Admins can never
 * receive elevated privileges even via manipulated payloads.
 */
function sanitizeAdminPermissions(rawList) {
  if (!Array.isArray(rawList)) return [];
  return [...new Set(rawList.filter((p) => typeof p === 'string' && ALL_ADMIN_PERMISSION_SET.has(p)))];
}

function getEffectivePermissions(user) {
  if (!user || user.isSuspended) return [];
  if (user.role === 'super_admin') return [...ALL_PERMISSIONS];
  if (user.role === 'admin') {
    if (user.adminPermissionsConfigured === true) {
      return sanitizeAdminPermissions(user.adminPermissions);
    }
    if (Array.isArray(user.adminPermissions) && user.adminPermissions.length > 0) {
      return sanitizeAdminPermissions(user.adminPermissions);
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
 * Always reads live role & adminPermissions from MongoDB.
 */
function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.user?.id || !req.user?.role) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    try {
      const dbUser = await User.findById(req.user.id).select('role isSuspended adminPermissions adminPermissionsConfigured');
      if (!dbUser || dbUser.isSuspended) {
        return res.status(403).json({ message: 'Forbidden: account is unavailable or suspended' });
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

module.exports = {
  ADMIN_PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
  ALL_PERMISSIONS,
  DEFAULT_ADMIN_PERMISSIONS,
  ROLE_DEFINITIONS,
  sanitizeAdminPermissions,
  getEffectivePermissions,
  hasPermission,
  requirePermission,
};
