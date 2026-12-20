const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const { getEnv } = require('../config/env');
const {
  createGuestSession,
  findActiveGuestSessionByJti,
  revokeGuestSessionByJti,
} = require('../db/repositories/guestSessionRepository');
const logger = require('../utils/logger');

const router = express.Router();

const GUEST_USERNAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,39}$/;
const GUEST_TTL_HOURS = 24;

function sanitizeGuestUsername(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\s+/g, ' ');
}

function signGuestToken({ sessionId, username, jti, expiresAt }) {
  const { jwtSecret, jwtIssuer, jwtAudience } = getEnv();
  const expiresInSec = Math.max(60, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  return jwt.sign(
    {
      id: sessionId,
      username,
      role: 'guest',
      jti,
    },
    jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: expiresInSec,
      issuer: jwtIssuer,
      audience: jwtAudience,
    }
  );
}

function extractGuestBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const parts = header.trim().split(/\s+/);
  return parts.length === 2 && parts[1] ? parts[1] : null;
}

async function verifyGuestFromRequest(req) {
  const token = extractGuestBearer(req);
  if (!token) return { ok: false, status: 401, message: 'Guest session token missing' };
  const { jwtSecret, jwtIssuer, jwtAudience } = getEnv();
  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret, {
      algorithms: ['HS256'],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });
  } catch (err) {
    return {
      ok: false,
      status: 401,
      message: err.name === 'TokenExpiredError' ? 'Guest session expired' : 'Invalid guest token',
    };
  }
  if (decoded?.role !== 'guest' || !decoded?.jti) {
    return { ok: false, status: 403, message: 'Not a guest session token' };
  }
  const session = await findActiveGuestSessionByJti(decoded.jti);
  if (!session) {
    return { ok: false, status: 401, message: 'Guest session expired or revoked' };
  }
  return { ok: true, session, decoded };
}

// POST /api/guest/session — username-only temporary server-issued guest session
router.post('/session', async (req, res) => {
  const username = sanitizeGuestUsername(req.body?.username);
  if (!GUEST_USERNAME_RE.test(username)) {
    return res.status(400).json({
      message:
        'Please enter a display username of 2–40 characters (letters, numbers, spaces, _, ., -).',
    });
  }

  try {
    const tokenJti = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + GUEST_TTL_HOURS * 60 * 60 * 1000);
    const session = await createGuestSession({
      username,
      tokenJti,
      expiresAt,
      metadata: { createdVia: 'public_guest_entry' },
    });

    const token = signGuestToken({
      sessionId: session.id,
      username: session.username,
      jti: tokenJti,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      token,
      guest: {
        id: session.id,
        username: session.username,
        role: 'guest',
        accountStatus: 'temporary',
        expiresAt: expiresAt.toISOString(),
        capabilities: [
          'browse_skincare',
          'browse_haircare',
          'explore_products',
          'explore_ingredients',
          'read_learning_content',
          'preview_guest_tools',
        ],
        restrictions: [
          'no_personal_skin_analysis',
          'no_permanent_routines',
          'no_private_shelf',
          'no_personal_journal',
          'no_saved_assistant_history',
          'no_admin_access',
        ],
      },
    });
  } catch (err) {
    logger.error('Guest session creation failed', { message: err?.message || 'unknown' });
    return res.status(503).json({
      message: 'Guest sessions are temporarily unavailable. Please try again shortly.',
    });
  }
});

// GET /api/guest/session — validate active temporary guest session
router.get('/session', async (req, res) => {
  try {
    const check = await verifyGuestFromRequest(req);
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }
    return res.json({
      success: true,
      guest: {
        id: check.session.id,
        username: check.session.username,
        role: 'guest',
        accountStatus: 'temporary',
        expiresAt: check.session.expiresAt,
      },
    });
  } catch (err) {
    logger.error('Guest session check failed', { message: err?.message || 'unknown' });
    return res.status(503).json({ message: 'Guest session check unavailable' });
  }
});

// POST /api/guest/logout — revoke ONLY the caller's own guest session
router.post('/logout', async (req, res) => {
  try {
    const check = await verifyGuestFromRequest(req);
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }
    await revokeGuestSessionByJti(check.decoded.jti);
    return res.json({ success: true, message: 'Guest session ended.' });
  } catch (err) {
    logger.error('Guest logout failed', { message: err?.message || 'unknown' });
    return res.status(503).json({ message: 'Could not end guest session' });
  }
});

module.exports = router;
module.exports.verifyGuestFromRequest = verifyGuestFromRequest;
module.exports.GUEST_USERNAME_RE = GUEST_USERNAME_RE;
