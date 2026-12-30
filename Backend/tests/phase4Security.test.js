const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'phase4_security_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';
process.env.FRONTEND_URL = 'http://localhost:5173';

const bcrypt = require('bcryptjs');
const User = require('../models/User1');
const AuditLog = require('../models/AuditLog');
const { bootstrapAdmin } = require('../scripts/bootstrapSuperAdmin');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { createApp } = require('../server');

async function startTestServer() {
  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: async () => {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

test('Phase 4 Security: Helmet headers, strict CORS denial, malformed JSON & /api/weather limiter', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  // Security headers present via Helmet
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(healthRes.headers.get('referrer-policy'));

  // Untrusted origin denied strictly with 403 JSON (never echoed)
  const badOriginRes = await fetch(`${baseUrl}/api/learning/courses`, {
    headers: { Origin: 'https://malicious.example.com' },
  });
  assert.equal(badOriginRes.status, 403);
  assert.equal(badOriginRes.headers.get('access-control-allow-origin'), null);
  const badOriginBody = await badOriginRes.json();
  assert.equal(badOriginBody.message, 'CORS origin denied');

  // Trusted FRONTEND_URL origin is explicitly reflected
  const goodOriginRes = await fetch(`${baseUrl}/api/learning/courses`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(goodOriginRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');

  // Malformed JSON payload returns controlled 400 without stack leakage
  const badJsonRes = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": "broken-json',
  });
  assert.equal(badJsonRes.status, 400);
  const badJsonBody = await badJsonRes.json();
  assert.equal(badJsonBody.message, 'Invalid JSON request payload');
  assert.equal(badJsonBody.stack, undefined);

  // /api/weather applies weatherLimiter headers and enforces authentication
  const weatherRes = await fetch(`${baseUrl}/api/weather?city=London`);
  assert.equal(weatherRes.status, 401);
  assert.equal(weatherRes.headers.get('ratelimit-limit'), '60');
});

test('Phase 4 Security: POST /api/register rejects role/privilege mass assignment', async (t) => {
  const { baseUrl, close } = await startTestServer();
  const origFindOne = User.findOne;
  const origCreate = User.create;
  let capturedCreatePayload = null;

  User.findOne = async () => null;
  User.create = async (payload) => {
    capturedCreatePayload = payload;
    return {
      _id: '507f1f77bcf86cd799439099',
      id: '507f1f77bcf86cd799439099',
      username: payload.username,
      email: payload.email,
      role: payload.role,
      adminPermissions: [],
      isVerified: payload.isVerified,
      isSuspended: false,
      tokenVersion: 0,
      preferences: {},
      privacy: {},
    };
  };

  t.after(async () => {
    User.findOne = origFindOne;
    User.create = origCreate;
    await close();
  });

  const res = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Escalation Test',
      email: 'escalation.test@example.com',
      password: 'Password123!',
      role: 'admin',
      isVerified: true,
      adminPermissions: ['admin.admins.manage'],
    }),
  });

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.ok(capturedCreatePayload);
  assert.equal(capturedCreatePayload.role, 'user');
  assert.equal(capturedCreatePayload.isVerified, false);
  assert.equal(body.user.role, 'user');

  const decoded = jwt.verify(body.token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: 'radiant-skincare',
    audience: 'radiant-skincare-app',
  });
  assert.equal(decoded.role, 'user');
});

test('Phase 4 Admin Bootstrap: bootstrapAdmin writes via User1 store and records audit event', async (t) => {
  const origFindOne = User.findOne;
  const origCreate = User.create;
  const origAuditCreate = AuditLog.create;
  let storedUser = null;
  let storedAudit = null;

  User.findOne = async () => null;
  User.create = async (payload) => {
    storedUser = {
      ...payload,
      _id: '507f1f77bcf86cd799439012',
      id: '507f1f77bcf86cd799439012',
    };
    return storedUser;
  };
  AuditLog.create = async (entry) => {
    storedAudit = entry;
    return entry;
  };

  t.after(() => {
    User.findOne = origFindOne;
    User.create = origCreate;
    AuditLog.create = origAuditCreate;
  });

  const out = await bootstrapAdmin({
    DATABASE_URL: 'postgresql://example:test@localhost:5432/db',
    ADMIN_EMAIL: 'Bootstrap.Admin@Example.com',
    ADMIN_USERNAME: 'Bootstrap Admin',
    ADMIN_PASSWORD: 'StrongAdminPassword!2026',
  });

  assert.equal(out.status, 'created');
  assert.ok(storedUser);
  assert.equal(storedUser.email, 'bootstrap.admin@example.com');
  assert.equal(storedUser.role, 'admin');
  assert.equal(storedUser.isVerified, true);
  assert.deepEqual(storedUser.adminPermissions, ALL_PERMISSIONS);
  assert.equal(await bcrypt.compare('StrongAdminPassword!2026', storedUser.password), true);
  assert.ok(storedAudit);
  assert.equal(storedAudit.eventType, 'admin.bootstrapped');
});
