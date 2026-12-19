const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User1');
const { getEnv } = require('../config/env');

const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
});

const ALLOWED_ROLES = new Set(Object.values(ROLES));

/**
 * Verifies Bearer JWT (HS256, issuer, audience) and checks live account status
 * and tokenVersion against MongoDB so logout, suspension, and password changes
 * revoke tokens immediately.
 */
const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing or malformed' });
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || !parts[1]) {
    return res.status(401).json({ message: 'Authorization token missing or malformed' });
  }

  const { jwtSecret, jwtIssuer, jwtAudience } = getEnv();
  if (!jwtSecret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  const token = parts[1];
  let decoded;

  try {
    decoded = jwt.verify(token, jwtSecret, {
      algorithms: ['HS256'],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }

  if (!decoded?.id || !decoded?.role || typeof decoded.id !== 'string') {
    return res.status(401).json({ message: 'Invalid token claims' });
  }

  if (!ALLOWED_ROLES.has(decoded.role)) {
    return res.status(403).json({ message: 'Forbidden: unrecognized role' });
  }

  if (!mongoose.Types.ObjectId.isValid(decoded.id)) {
    return res.status(401).json({ message: 'Invalid token claims' });
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Authentication service temporarily unavailable' });
  }

  try {
    const user = await User.findById(decoded.id).select('role tokenVersion isVerified isSuspended');
    if (!user) {
      return res.status(401).json({ message: 'Session is no longer valid' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ message: 'Account is suspended' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email verification required' });
    }

    const tokenVer = typeof decoded.tokenVersion === 'number' ? decoded.tokenVersion : 0;
    const currentVer = typeof user.tokenVersion === 'number' ? user.tokenVersion : 0;
    if (tokenVer !== currentVer) {
      return res.status(401).json({ message: 'Session expired or revoked. Please log in again.' });
    }

    if (!ALLOWED_ROLES.has(user.role)) {
      return res.status(403).json({ message: 'Forbidden: invalid account role' });
    }

    // Always trust the role from the database, never solely from token/client payload
    req.user = { id: user._id.toString(), role: user.role };
    return next();
  } catch {
    return res.status(500).json({ message: 'Authentication verification failed' });
  }
};

/**
 * Reusable RBAC guard. Denies by default if role is missing or not permitted.
 */
function requireRole(...allowedRoles) {
  const validAllowed = new Set(allowedRoles.filter((r) => ALLOWED_ROLES.has(r)));
  return (req, res, next) => {
    if (!req.user?.id || !req.user?.role) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (validAllowed.size === 0 || !validAllowed.has(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    return next();
  };
}

/**
 * Ensures the authenticated user owns the target resource.
 * Never trusts client-supplied roles or IDs to bypass ownership.
 */
function requireOwnership(getOwnerId) {
  return (req, res, next) => {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const ownerId = getOwnerId(req);
    if (!ownerId || String(ownerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden: resource access denied' });
    }
    return next();
  };
}

const requireAdmin = requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN);
const requireSuperAdmin = requireRole(ROLES.SUPER_ADMIN);

/**
 * Allows guest access when no Authorization header is supplied.
 * When an Authorization header IS present, enforces full JWT + live DB checks
 * so invalid/expired tokens fail with 401 rather than silently degrading.
 */
const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) {
    req.user = null;
    return next();
  }
  return auth(req, res, next);
};

module.exports = auth;
module.exports.authenticate = auth;
module.exports.optionalAuth = optionalAuth;
module.exports.requireRole = requireRole;
module.exports.requireOwnership = requireOwnership;
module.exports.requireAdmin = requireAdmin;
module.exports.requireSuperAdmin = requireSuperAdmin;
module.exports.ROLES = ROLES;
module.exports.ALLOWED_ROLES = ALLOWED_ROLES;
