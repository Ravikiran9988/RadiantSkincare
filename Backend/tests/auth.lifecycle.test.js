const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'task01_lifecycle_test_secret_at_least_32_characters_long';
process.env.NODE_ENV = 'test';

// Stub sendEmail BEFORE loading auth routes so no real email calls ever occur
const sendEmailPath = require.resolve('../utils/sendEmail');
const sentEmails = [];
let sendEmailShouldFail = false;
require.cache[sendEmailPath] = {
  id: sendEmailPath,
  filename: sendEmailPath,
  loaded: true,
  exports: async (to, subject, text, html) => {
    if (sendEmailShouldFail) {
      throw new Error('Mock SMTP outage');
    }
    sentEmails.push({ to, subject, text, html });
    return { provider: 'mock' };
  },
};

const { validateEnv } = require('../config/env');
const logger = require('../utils/logger');
const User = require('../models/User1');
const Otp = require('../models/otp');
const auth = require('../middleware/auth');
const { requireRole, requireOwnership, requireAdmin, ROLES } = auth;
const { createApp } = require('../server');

function extractOtpFromEmail(emailEntry) {
  const match = String(emailEntry?.text || '').match(/(\d{6})/);
  return match ? match[1] : null;
}

function makeQuery(result) {
  return {
    select: async () => result,
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function cloneDoc(store, record) {
  return {
    ...record,
    toObject() {
      return { ...this };
    },
    async save() {
      const idx = store.findIndex((item) => String(item._id) === String(this._id));
      if (idx >= 0) {
        const plain = { ...this };
        delete plain.save;
        delete plain.toObject;
        store[idx] = plain;
      }
      return this;
    },
  };
}

test('Task 01: Env, Logger, Auth Lifecycle, Onboarding, Profile & RBAC', async (t) => {
  const users = [];
  const otps = [];

  const origUserMethods = {
    findOne: User.findOne,
    findById: User.findById,
    create: User.create,
    deleteOne: User.deleteOne,
    findByIdAndUpdate: User.findByIdAndUpdate,
  };
  const origOtpMethods = {
    findOne: Otp.findOne,
    create: Otp.create,
    deleteMany: Otp.deleteMany,
    deleteOne: Otp.deleteOne,
    findOneAndUpdate: Otp.findOneAndUpdate,
    consumeAttempt: Otp.consumeAttempt,
  };

  

  User.findOne = (query) => {
    const found = users.find((u) => !query.email || u.email === query.email);
    return makeQuery(found ? cloneDoc(users, found) : null);
  };
  User.findById = (id) => {
    const found = users.find((u) => String(u._id) === String(id));
    return makeQuery(found ? cloneDoc(users, found) : null);
  };
  User.create = async (data) => {
    if (users.some((u) => u.email === data.email)) {
      const err = new Error('Duplicate key');
      err.code = 11000;
      throw err;
    }
    const id = randomUUID();
    const record = {
      _id: id,
      username: data.username,
      email: data.email.toLowerCase().trim(),
      password: data.password,
      role: data.role || 'user',
      isVerified: Boolean(data.isVerified),
      isSuspended: Boolean(data.isSuspended),
      tokenVersion: data.tokenVersion || 0,
      pendingEmail: null,
      otp: null,
      onboarding: { completed: false, skipped: false, completedAt: null },
      preferences: {
        displayName: '',
        focusAreas: [],
        routineComplexity: 'balanced',
        fragrancePreference: 'no_preference',
        budgetRange: 'any',
        climatePreference: '',
        selfReportedSkinType: '',
        selfReportedSkinConcerns: [],
        selfReportedHairPattern: '',
        selfReportedHairPorosity: '',
        selfReportedScalpType: '',
        selfReportedHairConcerns: [],
      },
      privacy: {
        aiConsentAcknowledged: false,
        marketingEmails: false,
        productUpdates: false,
      },
    };
    users.push(record);
    return cloneDoc(users, record);
  };
  User.deleteOne = async (query) => {
    const idx = users.findIndex(
      (u) => (!query._id || String(u._id) === String(query._id)) && (query.isVerified === undefined || u.isVerified === query.isVerified)
    );
    if (idx >= 0) users.splice(idx, 1);
    return { deletedCount: idx >= 0 ? 1 : 0 };
  };
  User.findByIdAndUpdate = async (id, update) => {
    const idx = users.findIndex((u) => String(u._id) === String(id));
    if (idx < 0) return null;
    if (update.$inc?.tokenVersion) {
      users[idx].tokenVersion = (users[idx].tokenVersion || 0) + update.$inc.tokenVersion;
    }
    return cloneDoc(users, users[idx]);
  };

  Otp.findOne = (query) => {
    const matches = otps
      .filter((o) => (!query.email || o.email === query.email) && (!query.purpose || o.purpose === query.purpose))
      .sort((a, b) => b.createdAt - a.createdAt);
    const top = matches[0] ? cloneDoc(otps, matches[0]) : null;
    return makeQuery(top);
  };
  Otp.create = async (data) => {
    const rec = {
      _id: randomUUID(),
      email: data.email,
      purpose: data.purpose || 'email_verify',
      userId: data.userId || null,
      otp: data.otp,
      attempts: data.attempts || 0,
      lastSentAt: data.lastSentAt || new Date(),
      createdAt: new Date(),
      expiresAt: data.expiresAt || new Date(Date.now() + 5 * 60 * 1000),
    };
    otps.push(rec);
    return cloneDoc(otps, rec);
  };
  Otp.deleteMany = async (query) => {
    for (let i = otps.length - 1; i >= 0; i--) {
      const o = otps[i];
      if ((!query.email || o.email === query.email) && (!query.purpose || o.purpose === query.purpose)) {
        otps.splice(i, 1);
      }
    }
    return { deletedCount: 1 };
  };

  Otp.deleteOne = async (query) => {
    const idx = otps.findIndex((o) => String(o._id) === String(query._id));
    if (idx >= 0) otps.splice(idx, 1);
    return { deletedCount: idx >= 0 ? 1 : 0 };
  };
  Otp.consumeAttempt = async ({ email, purpose, maxAttempts }) => {
    const latest = [...otps].filter((o) => o.email === email && o.purpose === purpose)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
    const expiry = latest?.expiresAt || (latest?.createdAt ? new Date(new Date(latest.createdAt).getTime() + 5 * 60 * 1000) : null);
    if (!latest || !expiry || new Date(expiry) <= new Date() || Number(latest.attempts || 0) >= maxAttempts) return null;
    latest.attempts = Number(latest.attempts || 0) + 1;
    return cloneDoc(otps, latest);
  };

  Otp.findOneAndUpdate = async (filter, update) => {
    const idx = otps.findIndex(
      (o) =>
        String(o._id) === String(filter._id) &&
        (filter.attempts?.$lt === undefined || o.attempts < filter.attempts.$lt)
    );
    if (idx < 0) return null;
    if (update.$inc?.attempts) {
      otps[idx].attempts += update.$inc.attempts;
    }
    return cloneDoc(otps, otps[idx]);
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(() => {
    Object.assign(User, origUserMethods);
    Object.assign(Otp, origOtpMethods);
    server.close();
  });

  // Helper to run RBAC mini-app
  const rbacApp = express();
  rbacApp.get('/admin-only', auth, requireAdmin, (_req, res) => res.json({ ok: true }));
  rbacApp.get('/owner/:userId', auth, requireOwnership((req) => req.params.userId), (_req, res) =>
    res.json({ ok: true })
  );
  rbacApp.get('/deny-default', auth, requireRole(), (_req, res) => res.json({ ok: true }));
  const rbacServer = http.createServer(rbacApp);
  await new Promise((resolve) => rbacServer.listen(0, '127.0.0.1', resolve));
  const rbacUrl = `http://127.0.0.1:${rbacServer.address().port}`;
  t.after(() => rbacServer.close());

  await t.test('validateEnv rejects missing/short JWT_SECRET and missing DATABASE_URL', () => {
    const savedJwt = process.env.JWT_SECRET;
    const savedDbUrl = process.env.DATABASE_URL;
    try {
      process.env.JWT_SECRET = 'too-short';
      delete process.env.DATABASE_URL;
      assert.throws(() => validateEnv({ requireDb: true }), /JWT_SECRET.*DATABASE_URL/s);
    } finally {
      process.env.JWT_SECRET = savedJwt;
      if (savedDbUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = savedDbUrl;
    }
  });

  await t.test('logger redacts sensitive fields and masks email', () => {
    const cleaned = logger.sanitizeMeta({
      email: 'alice@example.com',
      password: 'superSecretPassword',
      otp: '123456',
      token: 'jwt.abc.def',
      nested: { apiKey: 'secret-key' },
    });
    assert.equal(cleaned.email, 'a***@example.com');
    assert.equal(cleaned.password, '[REDACTED]');
    assert.equal(cleaned.otp, '[REDACTED]');
    assert.equal(cleaned.token, '[REDACTED]');
    assert.equal(cleaned.nested.apiKey, '[REDACTED]');
  });

  await t.test('registration validates input, hashes password, defaults role to user and does not require OTP', async () => {
    const resShort = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'A', email: 'alice@example.com', password: '123' }),
    });
    assert.equal(resShort.status, 400);

    const sentEmailsBeforeRegistration = sentEmails.length;
    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Alice',
        email: 'Alice@Example.com',
        password: 'password123',
        role: 'super_admin',
        isVerified: true,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.user.email, 'alice@example.com');
    assert.equal(body.accountStatus, undefined);
    assert.equal(body.otp, undefined);

    const storedUser = users.find((u) => u.email === 'alice@example.com');
    assert.equal(storedUser.role, ROLES.USER);
    assert.equal(storedUser.isVerified, false);
    assert.notEqual(storedUser.password, 'password123');
    assert.equal(await bcrypt.compare('password123', storedUser.password), true);

    assert.equal(otps.some((o) => o.email === 'alice@example.com'), false);
    assert.equal(sentEmails.length, sentEmailsBeforeRegistration, 'Registration must not send a verification email or require OTP.');
    assert.equal(body.user.accountStatus, 'active');
  });

  await t.test('duplicate registration returns 409 without overwriting password', async () => {
    const storedBefore = users.find((u) => u.email === 'alice@example.com').password;
    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Attacker', email: 'alice@example.com', password: 'hackedPassword' }),
    });
    assert.equal(res.status, 409);
    assert.equal(users.find((u) => u.email === 'alice@example.com').password, storedBefore);
  });

  await t.test('OTP attempt lockout (5 max), resend cooldown (60s), and successful verification', async () => {
    // Cooldown enforced immediately after register email sent
    const resendSoon = await fetch(`${baseUrl}/api/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com' }),
    });
    assert.equal(resendSoon.status, 200, 'Optional email verification can be requested after registration.');
    const resendBlocked = await fetch(`${baseUrl}/api/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com' }),
    });
    assert.equal(resendBlocked.status, 429, 'A second OTP request must respect the resend cooldown.');

    // 4 wrong attempts -> 400, 5th -> 429 and deleted
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`${baseUrl}/api/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'alice@example.com', otp: '000000' }),
      });
      assert.equal(r.status, 400);
    }
    const lockRes = await fetch(`${baseUrl}/api/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', otp: '000000' }),
    });
    assert.equal(lockRes.status, 429);
    assert.equal(otps.filter((o) => o.email === 'alice@example.com').length, 0);

    // Resend works after lockout cleared
    const resendOk = await fetch(`${baseUrl}/api/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com' }),
    });
    assert.equal(resendOk.status, 200);
    const freshOtp = extractOtpFromEmail(sentEmails[sentEmails.length - 1]);

    // Verify succeeds
    const verifyOk = await fetch(`${baseUrl}/api/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', otp: freshOtp }),
    });
    assert.equal(verifyOk.status, 200);
    assert.equal(users.find((u) => u.email === 'alice@example.com').isVerified, true);

    // Duplicate verified registration rejected
    const dupVerified = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Alice2', email: 'alice@example.com', password: 'password123' }),
    });
    assert.equal(dupVerified.status, 409);
  });

  await t.test('login, onboarding, profile update (no privilege escalation), privacy, RBAC & cross-user isolation', async () => {
    const badLogin = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', password: 'wrongpassword' }),
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', password: 'password123' }),
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.ok(loginBody.token);
    const aliceToken = loginBody.token;

    // Onboarding
    const onbRes = await fetch(`${baseUrl}/api/user/onboarding`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({
        preferences: {
          displayName: 'Ali',
          focusAreas: ['skincare', 'ingredients'],
          routineComplexity: 'minimal',
          fragrancePreference: 'fragrance_free',
          budgetRange: 'budget',
          climatePreference: 'humid',
          selfReportedSkinType: 'combination',
          selfReportedSkinConcerns: ['dark_spots', 'sensitivity'],
          selfReportedHairPattern: 'wavy',
          selfReportedHairPorosity: 'medium',
          selfReportedScalpType: 'oily',
          selfReportedHairConcerns: ['frizz', 'breakage'],
        },
        privacy: { aiConsentAcknowledged: true },
      }),
    });
    const onbBody = await onbRes.json();
    assert.equal(onbRes.status, 200);
    assert.equal(onbBody.onboarding.completed, true);
    assert.equal(onbBody.preferences.budgetRange, 'budget');
    assert.equal(onbBody.preferences.selfReportedSkinType, 'combination');
    assert.deepEqual(onbBody.preferences.selfReportedSkinConcerns, ['dark_spots', 'sensitivity']);
    assert.equal(onbBody.preferences.selfReportedHairPattern, 'wavy');
    assert.equal(onbBody.preferences.selfReportedHairPorosity, 'medium');
    assert.equal(onbBody.preferences.selfReportedScalpType, 'oily');
    assert.deepEqual(onbBody.preferences.selfReportedHairConcerns, ['frizz', 'breakage']);

    const meRes = await fetch(`${baseUrl}/api/user/me`, {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.preferences.selfReportedSkinType, 'combination');
    assert.deepEqual(meBody.preferences.selfReportedHairConcerns, ['frizz', 'breakage']);

    const invalidPreferenceRes = await fetch(`${baseUrl}/api/user/update-profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({
        username: 'AliceUpdated',
        preferences: { selfReportedSkinType: 'eczema' },
      }),
    });
    assert.equal(invalidPreferenceRes.status, 400);
    assert.equal(users.find((u) => u.email === 'alice@example.com').preferences.selfReportedSkinType, 'combination');

    // Attempted role escalation & direct email change blocked
    const escRes = await fetch(`${baseUrl}/api/user/update-profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ username: 'AliceUpdated', role: 'super_admin' }),
    });
    assert.equal(escRes.status, 200);
    assert.equal(users.find((u) => u.email === 'alice@example.com').role, 'user');

    const directEmailRes = await fetch(`${baseUrl}/api/user/update-profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ username: 'AliceUpdated', email: 'hijack@example.com' }),
    });
    assert.equal(directEmailRes.status, 400);

    // Privacy update
    const privRes = await fetch(`${baseUrl}/api/user/privacy`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ productUpdates: true }),
    });
    assert.equal(privRes.status, 200);
    assert.equal(users.find((u) => u.email === 'alice@example.com').privacy.productUpdates, true);

    // RBAC checks
    assert.equal(
      (await fetch(`${rbacUrl}/admin-only`, { headers: { Authorization: `Bearer ${aliceToken}` } })).status,
      403
    );
    assert.equal(
      (await fetch(`${rbacUrl}/deny-default`, { headers: { Authorization: `Bearer ${aliceToken}` } })).status,
      403
    );
    assert.equal(
      (await fetch(`${rbacUrl}/owner/${randomUUID()}`, {
        headers: { Authorization: `Bearer ${aliceToken}` },
      })).status,
      403
    );
    const aliceId = users.find((u) => u.email === 'alice@example.com')._id.toString();
    assert.equal(
      (await fetch(`${rbacUrl}/owner/${aliceId}`, { headers: { Authorization: `Bearer ${aliceToken}` } })).status,
      200
    );

    // Password change revokes old token and returns fresh valid token
    const cpRes = await fetch(`${baseUrl}/api/user/change-password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aliceToken}` },
      body: JSON.stringify({ currentPassword: 'password123', newPassword: 'newPassword456' }),
    });
    const cpBody = await cpRes.json();
    assert.equal(cpRes.status, 200);
    assert.ok(cpBody.token);

    assert.equal(
      (await fetch(`${baseUrl}/api/user/me`, { headers: { Authorization: `Bearer ${aliceToken}` } })).status,
      401
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/user/me`, { headers: { Authorization: `Bearer ${cpBody.token}` } })).status,
      200
    );

    // Logout revokes active session immediately
    const outRes = await fetch(`${baseUrl}/api/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cpBody.token}` },
    });
    assert.equal(outRes.status, 200);
    assert.equal(
      (await fetch(`${baseUrl}/api/user/me`, { headers: { Authorization: `Bearer ${cpBody.token}` } })).status,
      401
    );
  });

  await t.test('forgot-password & reset-password flow revokes sessions cleanly', async () => {
    const forgotRes = await fetch(`${baseUrl}/api/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com' }),
    });
    assert.equal(forgotRes.status, 200);
    const resetOtp = extractOtpFromEmail(sentEmails[sentEmails.length - 1]);

    // Non-existent email returns same generic 200
    const ghostRes = await fetch(`${baseUrl}/api/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@example.com' }),
    });
    assert.equal(ghostRes.status, 200);

    const resetRes = await fetch(`${baseUrl}/api/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alice@example.com',
        otp: resetOtp,
        newPassword: 'resetPassword789',
      }),
    });
    assert.equal(resetRes.status, 200);

    // A 30-day-old password reset code must be rejected even if its bcrypt hash matches.
    const staleCreatedAt = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    otps.push({
      _id: randomUUID(),
      email: 'alice@example.com',
      purpose: 'password_reset',
      userId: users.find((u) => u.email === 'alice@example.com')._id,
      otp: await bcrypt.hash('123456', 10),
      attempts: 0,
      createdAt: staleCreatedAt,
      expiresAt: staleCreatedAt,
    });
    const staleReset = await fetch(`${baseUrl}/api/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alice@example.com',
        otp: '123456',
        newPassword: 'staleAttemptPassword123',
      }),
    });
    assert.equal(staleReset.status, 400, 'A 30-day-old reset code must be expired');
    
    const loginAfter = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', password: 'resetPassword789' }),
    });
    assert.equal(loginAfter.status, 200);
    const { token } = await loginAfter.json();

    // Email change flow w/ OTP
    const reqChange = await fetch(`${baseUrl}/api/user/request-email-change`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ newEmail: 'alice.new@example.com', currentPassword: 'resetPassword789' }),
    });
    assert.equal(reqChange.status, 200);
    const changeOtp = extractOtpFromEmail(sentEmails[sentEmails.length - 1]);

    const verifyChange = await fetch(`${baseUrl}/api/user/verify-email-change`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ otp: changeOtp }),
    });
    const verifyBody = await verifyChange.json();
    assert.equal(verifyChange.status, 200);
    assert.equal(verifyBody.email, 'alice.new@example.com');
    assert.ok(verifyBody.token);
  });

  await t.test('a valid OTP is single-use under concurrent verification requests', async () => {
    const reg = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'ConcurrentOtp', email: 'concurrent-otp@example.com', password: 'password123' }),
    });
    assert.equal(reg.status, 201);
    const user = users.find((u) => u.email === 'concurrent-otp@example.com');
    const code = '654321';
    otps.push({
      _id: randomUUID(),
      email: user.email,
      purpose: 'email_verify',
      userId: user._id,
      otp: await bcrypt.hash(code, 10),
      attempts: 0,
      createdAt: new Date(),
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const responses = await Promise.all([1, 2].map(() => fetch(`${baseUrl}/api/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, otp: code }),
    })));
    const statuses = responses.map((response) => response.status).sort();
    assert.deepEqual(statuses, [200, 400], 'Exactly one concurrent request may consume a valid OTP');
    const updatedUser = users.find((u) => u.email === 'concurrent-otp@example.com');
    assert.equal(updatedUser?.isVerified, true);
  });

  await t.test('expired JWT token is rejected with 401', async () => {
    const expired = jwt.sign(
      { id: users[0]._id.toString(), role: 'user', tokenVersion: users[0].tokenVersion },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: -10 }
    );
    const res = await fetch(`${baseUrl}/api/user/me`, {
      headers: { Authorization: `Bearer ${expired}` },
    });
    assert.equal(res.status, 401);
  });

  await t.test('admin role guard allows authorized admin role only and rejects legacy super_admin JWTs', async () => {
    const adminUser = await User.create({
      username: 'AdminUser',
      email: 'admin@example.com',
      password: await bcrypt.hash('adminPass123', 10),
      role: 'admin',
      isVerified: true,
    });
    const adminToken = jwt.sign(
      { id: adminUser._id.toString(), role: 'admin', tokenVersion: 0 },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app' }
    );
    assert.equal(
      (await fetch(`${rbacUrl}/admin-only`, { headers: { Authorization: `Bearer ${adminToken}` } })).status,
      200
    );
    const forgedLegacyToken = jwt.sign(
      { id: adminUser._id.toString(), role: 'super_admin', tokenVersion: 0 },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app' }
    );
    assert.equal(
      (await fetch(`${rbacUrl}/admin-only`, { headers: { Authorization: `Bearer ${forgedLegacyToken}` } })).status,
      403
    );
  });

  await t.test('password-only (unverified) non-suspended user can reset forgotten password while suspended user cannot', async () => {
    const regRes = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'UnverifiedReset', email: 'resetunverified@example.com', password: 'initialPassword123' }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(users.find((u) => u.email === 'resetunverified@example.com').isVerified, false);

    const forgotRes = await fetch(`${baseUrl}/api/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'resetunverified@example.com' }),
    });
    assert.equal(forgotRes.status, 200);
    const otpCode = extractOtpFromEmail(sentEmails[sentEmails.length - 1]);
    assert.ok(otpCode, 'Forgot password must email OTP even when optional isVerified is false');

    const resetRes = await fetch(`${baseUrl}/api/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'resetunverified@example.com', otp: otpCode, newPassword: 'updatedPassword456' }),
    });
    assert.equal(resetRes.status, 200);

    // Prior JWT revoked on password reset
    assert.equal(
      (await fetch(`${baseUrl}/api/user/me`, { headers: { Authorization: `Bearer ${regBody.token}` } })).status,
      401
    );

    // Suspended user cannot complete reset even if a stale OTP existed
    const suspUser = users.find((u) => u.email === 'resetunverified@example.com');
    suspUser.isSuspended = true;
    const emailsBeforeSusp = sentEmails.length;
    const suspForgot = await fetch(`${baseUrl}/api/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'resetunverified@example.com' }),
    });
    assert.equal(suspForgot.status, 200);
    assert.equal(sentEmails.length, emailsBeforeSusp);
  });

  await t.test('password-based registration succeeds without depending on email delivery', async () => {
    sendEmailShouldFail = true;
    try {
      const res = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'FailUser', email: 'fail@example.com', password: 'password123' }),
      });
      assert.equal(res.status, 201);
      assert.equal(users.some((u) => u.email === 'fail@example.com'), true);
      assert.equal(otps.some((o) => o.email === 'fail@example.com'), false);
    } finally {
      sendEmailShouldFail = false;
    }
  });
});
