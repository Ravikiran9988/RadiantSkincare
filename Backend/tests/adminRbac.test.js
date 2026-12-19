const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task08a_admin_rbac_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const AuditLog = require('../models/AuditLog');
const Otp = require('../models/otp');
const { createApp } = require('../server');
const {
  ADMIN_PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
  DEFAULT_ADMIN_PERMISSIONS,
  sanitizeAdminPermissions,
  getEffectivePermissions,
  hasPermission,
} = require('../services/admin/permissions');
const { sanitizeMetadata } = require('../services/admin/auditService');

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makeDoc(plain, store) {
  return {
    ...plain,
    toObject() {
      const copy = { ...this };
      delete copy.save;
      delete copy.toObject;
      return copy;
    },
    async save() {
      const idx = store.findIndex((i) => String(i._id) === String(this._id));
      const clean = this.toObject();
      if (!clean._id) clean._id = new mongoose.Types.ObjectId();
      this._id = clean._id;
      if (idx >= 0) store[idx] = clean;
      else store.push(clean);
      return this;
    },
  };
}

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role, tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: '1h' }
  );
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

test('Task 08A: Permission registry & audit metadata sanitization', () => {
  // Never allow superadmin.* or fake perms to be assigned to Admin
  const clean = sanitizeAdminPermissions([
    'admin.users.view',
    'superadmin.admins.create',
    'fake.permission',
  ]);
  assert.deepEqual(clean, ['admin.users.view']);

  assert.equal(hasPermission({ role: 'user', isSuspended: false }, 'admin.dashboard.view'), false);
  assert.equal(hasPermission({ role: 'admin', isSuspended: true, adminPermissions: ['admin.users.view'] }, 'admin.users.view'), false);
  assert.equal(hasPermission({ role: 'super_admin', isSuspended: false }, SUPER_ADMIN_PERMISSIONS[0]), true);
  assert.equal(getEffectivePermissions({ role: 'admin', isSuspended: false, adminPermissions: ['admin.users.view'] }).length, 1);
  assert.deepEqual(
    getEffectivePermissions({ role: 'admin', isSuspended: false, adminPermissions: [], adminPermissionsConfigured: true }),
    []
  );
  assert.deepEqual(
    getEffectivePermissions({ role: 'admin', isSuspended: false, adminPermissions: [], adminPermissionsConfigured: false }),
    [...DEFAULT_ADMIN_PERMISSIONS]
  );

  // Audit sanitizer strictly strips secrets & private user notes
  const safeMeta = sanitizeMetadata({
    targetRole: 'user',
    password: 'secret',
    otp: '123456',
    token: 'jwt',
    journalNotes: 'private',
    photoUrl: 'https://private',
    grantedPermissions: ['admin.users.view'],
  });
  assert.equal('password' in safeMeta, false);
  assert.equal('otp' in safeMeta, false);
  assert.equal('token' in safeMeta, false);
  assert.equal('journalNotes' in safeMeta, false);
  assert.equal('photoUrl' in safeMeta, false);
  assert.equal(safeMeta.targetRole, 'user');
});

test('Task 08A: HTTP RBAC separation, suspension revocation, provisioning & audit logging', async () => {
  const ordinaryUser = { _id: new mongoose.Types.ObjectId(), username: 'Alice', email: 'alice@example.com', role: 'user', isVerified: true, isSuspended: false, tokenVersion: 0 };
  const adminUser = { _id: new mongoose.Types.ObjectId(), username: 'OpsAdmin', email: 'ops@example.com', role: 'admin', adminPermissions: ['admin.dashboard.view', 'admin.users.view', 'admin.users.suspend'], isVerified: true, isSuspended: false, tokenVersion: 0 };
  const superAdminUser = { _id: new mongoose.Types.ObjectId(), username: 'RootSA', email: 'root@example.com', role: 'super_admin', isVerified: true, isSuspended: false, tokenVersion: 0 };

  const usersStore = [ordinaryUser, adminUser, superAdminUser];
  const auditStore = [];

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

  const originals = {
    userFindById: User.findById,
    userFindOne: User.findOne,
    userFind: User.find,
    userCount: User.countDocuments,
    userCreate: User.create,
    auditCreate: AuditLog.create,
    auditFind: AuditLog.find,
    otpCreate: Otp.create,
  };

  User.findById = (id) => {
    const hit = usersStore.find((u) => String(u._id) === String(id));
    return makeQuery(hit ? makeDoc(hit, usersStore) : null);
  };
  User.findOne = (q) => {
    const hit = usersStore.find((u) => u.email === q.email);
    return makeQuery(hit ? makeDoc(hit, usersStore) : null);
  };
  User.find = (q) => {
    let list = usersStore;
    if (q?.role) {
      if (typeof q.role === 'string') list = list.filter((u) => u.role === q.role);
      else if (Array.isArray(q.role.$in)) list = list.filter((u) => q.role.$in.includes(u.role));
    }
    if (q?.isSuspended !== undefined) list = list.filter((u) => Boolean(u.isSuspended) === Boolean(q.isSuspended));
    return makeQuery(list.map((u) => makeDoc(u, usersStore)));
  };
  User.countDocuments = async (q) => {
    let list = usersStore;
    if (q?.role) {
      if (typeof q.role === 'string') list = list.filter((u) => u.role === q.role);
      else if (Array.isArray(q.role.$in)) list = list.filter((u) => q.role.$in.includes(u.role));
    }
    if (q?.isSuspended !== undefined) list = list.filter((u) => Boolean(u.isSuspended) === Boolean(q.isSuspended));
    return list.length;
  };
  User.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() };
    usersStore.push(rec);
    return makeDoc(rec, usersStore);
  };
  AuditLog.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() };
    auditStore.push(rec);
    return rec;
  };
  AuditLog.find = () => makeQuery([...auditStore].reverse());
  Otp.create = async (data) => ({ ...data, _id: new mongoose.Types.ObjectId() });

  const userToken = signToken(ordinaryUser);
  const adminToken = signToken(adminUser);
  const superToken = signToken(superAdminUser);

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Guests & ordinary users blocked
    assert.equal((await requestJson(baseUrl, '/api/admin/dashboard')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/admin/dashboard', { token: userToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/super/dashboard', { token: userToken })).status, 403);

    // Admin allowed on /admin/*, BLOCKED on /admin/super/*
    assert.equal((await requestJson(baseUrl, '/api/admin/dashboard', { token: adminToken })).status, 200);
    assert.equal((await requestJson(baseUrl, '/api/admin/super/dashboard', { token: adminToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/super/admins', { method: 'POST', token: adminToken, body: { username: 'X', email: 'x@e.com' } })).status, 403);

    // Admin CANNOT inspect or suspend Super-admin
    assert.equal((await requestJson(baseUrl, `/api/admin/users/${superAdminUser._id}`, { token: adminToken })).status, 403);
    assert.equal(
      (await requestJson(baseUrl, `/api/admin/users/${superAdminUser._id}/suspend`, { method: 'PATCH', token: adminToken, body: { reason: 'Nope' } })).status,
      403
    );
    assert.ok(auditStore.some((a) => a.eventType === 'admin.user.suspend.denied' && a.result === 'denied'));

    // Admin suspends ordinary user -> increments tokenVersion -> old JWT revoked immediately
    const susp = await requestJson(baseUrl, `/api/admin/users/${ordinaryUser._id}/suspend`, {
      method: 'PATCH',
      token: adminToken,
      body: { reason: 'Policy violation' },
    });
    assert.equal(susp.status, 200);
    assert.equal(usersStore.find((u) => u.email === 'alice@example.com').isSuspended, true);
    assert.equal(usersStore.find((u) => u.email === 'alice@example.com').tokenVersion, 1);
    assert.ok(auditStore.some((a) => a.eventType === 'user.suspended'));

    // Reactivate ordinary user
    const react = await requestJson(baseUrl, `/api/admin/users/${ordinaryUser._id}/reactivate`, {
      method: 'PATCH',
      token: adminToken,
      body: { reason: 'Resolved' },
    });
    assert.equal(react.status, 200);
    assert.equal(usersStore.find((u) => u.email === 'alice@example.com').isSuspended, false);

    // Super-admin provisions new Admin securely & rejects superadmin.* permission escalation
    const prov = await requestJson(baseUrl, '/api/admin/super/admins', {
      method: 'POST',
      token: superToken,
      body: { username: 'NewAdmin', email: 'newadmin@example.com', permissions: ['admin.users.view'] },
    });
    assert.equal(prov.status, 201);
    assert.equal(prov.data.admin.role, 'admin');
    assert.ok(auditStore.some((a) => a.eventType === 'admin.created'));

    const escalate = await requestJson(baseUrl, `/api/admin/super/admins/${adminUser._id}/permissions`, {
      method: 'PATCH',
      token: superToken,
      body: { permissions: ['superadmin.admins.create'] },
    });
    assert.equal(escalate.status, 400);

    // Super-admin updates valid Admin permissions & audits it
    const permOk = await requestJson(baseUrl, `/api/admin/super/admins/${adminUser._id}/permissions`, {
      method: 'PATCH',
      token: superToken,
      body: { permissions: [...ADMIN_PERMISSIONS] },
    });
    assert.equal(permOk.status, 200);
    assert.ok(auditStore.some((a) => a.eventType === 'admin.permissions.updated'));

    // An explicitly empty permission list revokes every Admin capability.
    const removeAllPerms = await requestJson(baseUrl, `/api/admin/super/admins/${adminUser._id}/permissions`, {
      method: 'PATCH',
      token: superToken,
      body: { permissions: [] },
    });
    assert.equal(removeAllPerms.status, 200);
    assert.equal(usersStore.find((u) => String(u._id) === String(adminUser._id)).adminPermissionsConfigured, true);
    assert.equal((await requestJson(baseUrl, '/api/admin/dashboard', { token: adminToken })).status, 403);

    // Super-admin cannot suspend self
    assert.equal(
      (await requestJson(baseUrl, `/api/admin/super/admins/${superAdminUser._id}/suspend`, { method: 'PATCH', token: superToken, body: { reason: 'Self' } })).status,
      400
    );

    // Super-admin audit log readable
    const auditRes = await requestJson(baseUrl, '/api/admin/super/audit', { token: superToken });
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.data.items.length >= 4);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = originals.userFindById;
    User.findOne = originals.userFindOne;
    User.find = originals.userFind;
    User.countDocuments = originals.userCount;
    User.create = originals.userCreate;
    AuditLog.create = originals.auditCreate;
    AuditLog.find = originals.auditFind;
    Otp.create = originals.otpCreate;
  }
});
