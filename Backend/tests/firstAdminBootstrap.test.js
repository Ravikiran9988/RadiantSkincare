const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'first_admin_bootstrap_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const PlatformSetting = require('../models/PlatformSetting');
const AuditLog = require('../models/AuditLog');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const {
  BOOTSTRAP_LOCK_KEY,
  BOOTSTRAP_AUDIT_KEY,
  bootstrapFirstAdmin,
} = require('../scripts/bootstrapFirstAdmin');
const { createApp } = require('../server');

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (res, rej) => Promise.resolve(result).then(res, rej),
  };
}

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    issuer: 'radiant-skincare',
    audience: 'radiant-skincare-app',
    expiresIn: '1h',
  });
}

async function requestJson(baseUrl, path, { method = 'GET', token = null, body = null } = {}) {
  const url = new URL(path, baseUrl);
  const payload = body !== null ? JSON.stringify(body) : null;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (payload !== null) {
    headers['Content-Type'] = 'application/json';
    headers['Content-Length'] = Buffer.byteLength(payload);
  }
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }); }
        catch { resolve({ status: res.statusCode, data: raw }); }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

function installMocks() {
  const users = new Map();
  const settings = new Map();
  const audits = [];

  const orig = {
    findOne: User.findOne,
    findById: User.findById,
    find: User.find,
    create: User.create,
    settingFindOne: PlatformSetting.findOne,
    settingUpsert: PlatformSetting.findOneAndUpdate,
    auditCreate: AuditLog.create,
  };

  const wrapUser = (u) => ({
    ...u,
    toObject() {
      const c = { ...this };
      delete c.save;
      delete c.toObject;
      return c;
    },
    async save() {
      const clean = this.toObject();
      users.set(String(clean._id), clean);
      return this;
    },
  });

  User.findOne = (q) => {
    const email = String(q.email || '').toLowerCase();
    const hit = [...users.values()].find((u) => u.email === email) || null;
    return makeQuery(hit ? wrapUser(hit) : null);
  };
  User.findById = (id) => {
    const hit = users.get(String(id)) || null;
    return makeQuery(hit ? wrapUser(hit) : null);
  };
  User.find = (q = {}) => {
    const hits = [...users.values()].filter((u) => (!q.role || u.role === q.role));
    return makeQuery(hits.map(wrapUser));
  };
  User.create = async (data) => {
    const id = randomUUID();
    const doc = { ...data, _id: id, id };
    users.set(id, doc);
    return wrapUser(doc);
  };
  PlatformSetting.findOne = (q) => makeQuery(settings.get(q.key) || null);
  PlatformSetting.findOneAndUpdate = async (q, update) => {
    const doc = { key: q.key, ...(update.$set || {}) };
    settings.set(q.key, doc);
    return doc;
  };
  AuditLog.create = async (doc) => {
    if (doc.idempotencyKey && audits.some((a) => a.idempotencyKey === doc.idempotencyKey)) {
      const err = new Error('Duplicate audit key');
      err.code = 11000;
      throw err;
    }
    audits.push(doc);
    return doc;
  };

  return {
    users,
    settings,
    audits,
    seedUser(u) {
      const id = u._id || randomUUID();
      const doc = {
        _id: id,
        id,
        username: u.username || 'member',
        email: u.email.toLowerCase(),
        password: '$2b$10$hashedpasswordplaceholderdonotuse',
        role: u.role || 'user',
        adminPermissions: u.adminPermissions || [],
        adminPermissionsConfigured: Boolean(u.adminPermissionsConfigured),
        isVerified: Boolean(u.isVerified),
        isSuspended: Boolean(u.isSuspended),
        tokenVersion: Number(u.tokenVersion || 0),
      };
      users.set(id, doc);
      return doc;
    },
    restore() {
      User.findOne = orig.findOne;
      User.findById = orig.findById;
      User.find = orig.find;
      User.create = orig.create;
      PlatformSetting.findOne = orig.settingFindOne;
      PlatformSetting.findOneAndUpdate = orig.settingUpsert;
      AuditLog.create = orig.auditCreate;
    },
  };
}

test('First-admin bootstrap validates env, account existence, suspension, and one-time lock', async () => {
  const m = installMocks();
  try {
    // Missing DATABASE_URL
    await assert.rejects(
      () => bootstrapFirstAdmin({ INITIAL_ADMIN_EMAIL: 'owner@example.com' }),
      /DATABASE_URL is required/
    );

    // Missing / invalid INITIAL_ADMIN_EMAIL
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local' }),
      /INITIAL_ADMIN_EMAIL/
    );
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local', INITIAL_ADMIN_EMAIL: 'not-an-email' }),
      /INITIAL_ADMIN_EMAIL/
    );

    // Unregistered email must fail and NEVER create an account
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local', INITIAL_ADMIN_EMAIL: 'missing@example.com' }),
      /No registered account/
    );
    assert.equal(m.users.size, 0);

    // Suspended account must fail
    m.seedUser({ email: 'suspended@example.com', isSuspended: true });
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local', INITIAL_ADMIN_EMAIL: 'suspended@example.com' }),
      /suspended/
    );

    // Successful promotion of existing registered user
    const owner = m.seedUser({ email: 'medicharlaravikiran88@gmail.com', username: 'ravikiran', role: 'user', tokenVersion: 0 });
    const res1 = await bootstrapFirstAdmin({
      DATABASE_URL: 'postgresql://local',
      INITIAL_ADMIN_EMAIL: '  MEDICHARLARAVIKIRAN88@GMAIL.COM  ',
    });
    assert.equal(res1.status, 'promoted');
    assert.equal(res1.previousRole, 'user');
    assert.equal(res1.newRole, 'admin');
    assert.equal(res1.verifiedInDatabase, true);
    assert.equal(res1.reauthRequired, true);
    assert.equal(res1.tokenVersion, 1);

    const saved = m.users.get(owner._id);
    assert.equal(saved.role, 'admin');
    assert.equal(saved.adminPermissionsConfigured, true);
    assert.equal(saved.adminPermissions.length, ALL_PERMISSIONS.length);
    assert.equal(m.settings.get(BOOTSTRAP_LOCK_KEY)?.value?.completed, true);
    assert.equal(m.audits.length, 1);
    assert.equal(m.audits[0].eventType, 'admin.initial_bootstrapped');
    assert.equal(m.audits[0].idempotencyKey, BOOTSTRAP_AUDIT_KEY);

    // Repeated execution with SAME email is strictly idempotent no-op
    const res2 = await bootstrapFirstAdmin({
      DATABASE_URL: 'postgresql://local',
      INITIAL_ADMIN_EMAIL: 'medicharlaravikiran88@gmail.com',
    });
    assert.equal(res2.status, 'already_bootstrapped');
    assert.equal(m.users.get(owner._id).tokenVersion, 1);
    assert.equal(m.audits.length, 1);

    // Repeated execution with DIFFERENT email is permanently blocked
    m.seedUser({ email: 'attacker@example.com', role: 'user' });
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local', INITIAL_ADMIN_EMAIL: 'attacker@example.com' }),
      /already been completed/
    );
    assert.equal([...m.users.values()].find((u) => u.email === 'attacker@example.com').role, 'user');

    // Even if lock row were missing, presence of an existing admin blocks promoting a second user
    m.settings.delete(BOOTSTRAP_LOCK_KEY);
    await assert.rejects(
      () => bootstrapFirstAdmin({ DATABASE_URL: 'postgresql://local', INITIAL_ADMIN_EMAIL: 'attacker@example.com' }),
      /Admin account already exists/
    );
  } finally {
    m.restore();
  }
});

test('HTTP security: register ignores role, forged JWT blocked, stale pre-promotion JWT revoked, no public bootstrap route', async () => {
  const m = installMocks();
  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Public bootstrap endpoints must NOT exist
    const b1 = await requestJson(baseUrl, '/api/admin/bootstrap', { method: 'POST' });
    assert.ok([401, 403, 404].includes(b1.status));
    const b2 = await requestJson(baseUrl, '/api/auth/bootstrap', { method: 'POST' });
    assert.equal(b2.status, 404);

    // 2. Normal registration ignores client-supplied role/permissions
    const reg = await requestJson(baseUrl, '/api/register', {
      method: 'POST',
      body: {
        username: 'RegularUser',
        email: 'normal@example.com',
        password: 'ValidPassword123!',
        role: 'admin',
        adminPermissions: ALL_PERMISSIONS,
      },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'user');
    const createdUser = [...m.users.values()].find((u) => u.email === 'normal@example.com');
    assert.equal(createdUser.role, 'user');

    // 3. Forged JWT claiming role='admin' for a DB role='user' account gets 403
    const forgedToken = signToken({
      id: createdUser._id,
      role: 'admin',
      tokenVersion: 0,
    });
    for (const adminPath of ['/api/admin/dashboard', '/api/admin/admins', '/api/admin/cms/content']) {
      const r = await requestJson(baseUrl, adminPath, { token: forgedToken });
      assert.equal(r.status, 403, `Expected 403 for forged admin JWT on ${adminPath}`);
    }

    // 4. Promote account via CLI bootstrap -> old user JWT (tokenVersion 0) is rejected with 401
    const prePromotionJwt = reg.data.token;
    await bootstrapFirstAdmin({
      DATABASE_URL: 'postgresql://local',
      INITIAL_ADMIN_EMAIL: 'normal@example.com',
    });
    const staleRes = await requestJson(baseUrl, '/api/admin/me/permissions', { token: prePromotionJwt });
    assert.equal(staleRes.status, 401);

    // 5. Re-login issues token with tokenVersion=1 and role='admin' -> full admin access works
    const freshAdminJwt = signToken({
      id: createdUser._id,
      role: 'admin',
      tokenVersion: 1,
    });
    const okAdmin = await requestJson(baseUrl, '/api/admin/me/permissions', { token: freshAdminJwt });
    assert.equal(okAdmin.status, 200);
    assert.equal(okAdmin.data.account.role, 'admin');
    assert.equal(okAdmin.data.effectivePermissions.length, ALL_PERMISSIONS.length);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    m.restore();
  }
});
