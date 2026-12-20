process.env.JWT_SECRET = process.env.JWT_SECRET || 'radiant_skincare_test_secret_min_32_chars_10c';
process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const { createApp } = require('../server');
const { signAuthToken } = require('../routes/auth');
const User = require('../models/User1');
const Otp = require('../models/otp');
const SkinAssessment = require('../models/SkinAssessment');
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const PersonalGoal = require('../models/PersonalGoal');
const ProductExperience = require('../models/ProductExperience');

function startTestServer() {
  const { app } = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('Task 10C: X-Request-Id, data export, account deletion, history CRUD/export & journal export', async (t) => {
  const { server, baseUrl } = await startTestServer();

  const userId = '64f0000000000000000010c1';
  const adminId = '64f0000000000000000010c2';
  const passwordHash = await bcrypt.hash('ValidPass123!', 4);

  const userDoc = {
    _id: userId,
    username: 'Privacy Tester',
    email: 'privacy@example.com',
    password: passwordHash,
    role: 'user',
    isVerified: true,
    tokenVersion: 2,
    routineChecklist: [{ step: 'Cleanser', done: true, timeOfDay: 'AM' }],
    analysisHistory: [
      {
        _id: 'hist-1',
        skinType: 'Oily',
        skinIssues: '=CMD|" /C calc"!A0',
        result: 'Mild shine observed',
        confidence: 72,
        source: 'ai',
        date: new Date('2026-12-01T10:00:00.000Z'),
      },
      {
        _id: 'hist-2',
        skinType: 'Dry',
        skinIssues: 'Dryness',
        result: 'Dryness noted',
        confidence: null,
        source: 'manual',
        date: new Date('2026-12-02T10:00:00.000Z'),
      },
    ],
    async save() {
      return this;
    },
  };

  const superAdminDoc = {
    _id: adminId,
    username: 'Last Super Admin',
    email: 'super@example.com',
    password: passwordHash,
    role: 'super_admin',
    isVerified: true,
    tokenVersion: 0,
    suspendedAt: null,
  };

  const userToken = signAuthToken(userDoc);
  const superAdminToken = signAuthToken(superAdminDoc);

  // Preserve originals
  const origUserFindById = User.findById;
  const origUserDeleteOne = User.deleteOne;
  const origUserCount = User.countDocuments;
  const origOtpDeleteMany = Otp.deleteMany;
  const origAssessFind = SkinAssessment.find;
  const origJournalFind = BeautyJournalEntry.find;
  const origCheckInFind = DailyCheckIn.find;
  const origGoalFind = PersonalGoal.find;
  const origExpFind = ProductExperience.find;

  let deletedUserId = null;
  let deletedOtpQuery = null;

  User.findById = (id) => {
    const target = String(id) === userId ? userDoc : String(id) === adminId ? superAdminDoc : null;
    const obj = target ? { ...target } : null;
    return {
      select: async () => obj,
      then: (resolve, reject) => Promise.resolve(target).then(resolve, reject),
    };
  };
  User.countDocuments = async () => 0;
  User.deleteOne = async (filter) => {
    deletedUserId = String(filter?._id || '');
    return { deletedCount: 1 };
  };
  Otp.deleteMany = async (filter) => {
    deletedOtpQuery = filter;
    return { deletedCount: 1 };
  };
  SkinAssessment.find = () => ({
    select: async () => [],
    lean: async () => [
      {
        _id: 'sa-1',
        userId,
        method: 'ai',
        image: { retained: false, storageKey: 'SECRET_KEY_MUST_NOT_EXPORT' },
      },
    ],
    sort: async () => [],
  });
  BeautyJournalEntry.find = () => ({
    lean: async () => [{ _id: 'j-1', userId, dateKey: '2026-12-10', entryType: 'note', title: '=SUM(1,2)', notes: 'Calm skin', tags: ['am'] }],
    sort: async () => [{ _id: 'j-1', userId, dateKey: '2026-12-10', entryType: 'note', title: '=SUM(1,2)', notes: 'Calm skin', tags: ['am'] }],
  });
  DailyCheckIn.find = () => ({ lean: async () => [], sort: async () => [] });
  PersonalGoal.find = () => ({ lean: async () => [], sort: async () => [] });
  ProductExperience.find = () => ({ lean: async () => [], sort: async () => [] });

  t.after(() => {
    User.findById = origUserFindById;
    User.deleteOne = origUserDeleteOne;
    User.countDocuments = origUserCount;
    Otp.deleteMany = origOtpDeleteMany;
    SkinAssessment.find = origAssessFind;
    BeautyJournalEntry.find = origJournalFind;
    DailyCheckIn.find = origCheckInFind;
    PersonalGoal.find = origGoalFind;
    ProductExperience.find = origExpFind;
    server.closeAllConnections?.();
    server.close();
  });

  await t.test('X-Request-Id header is generated and echoes valid inbound values', async () => {
    const r1 = await fetch(`${baseUrl}/health`);
    assert.ok(r1.headers.get('x-request-id'));
    const r2 = await fetch(`${baseUrl}/health`, {
      headers: { 'X-Request-Id': 'req-trace-12345' },
    });
    assert.equal(r2.headers.get('x-request-id'), 'req-trace-12345');
  });

  await t.test('GET /api/user/export requires auth and redacts sensitive fields', async () => {
    const unauth = await fetch(`${baseUrl}/api/user/export`);
    assert.equal(unauth.status, 401);

    const res = await fetch(`${baseUrl}/api/user/export`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.schemaVersion, 'radiant-skincare-export-v1');
    assert.equal(body.account.email, 'privacy@example.com');
    assert.equal(body.account.password, undefined);
    assert.equal(body.account.tokenVersion, undefined);
    assert.equal(body.records.skinAssessments[0].image.storageKey, undefined);
  });

  await t.test('Dashboard history export guards CSV formulas and supports delete/clear', async () => {
    const csvRes = await fetch(`${baseUrl}/api/dashboard/history/export?format=csv`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes("'=CMD"), 'Formula-injection cell must be prefixed with single quote');

    const missingDel = await fetch(`${baseUrl}/api/dashboard/history/nonexistent`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(missingDel.status, 404);

    const delOne = await fetch(`${baseUrl}/api/dashboard/history/hist-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(delOne.status, 200);
    const delOneBody = await delOne.json();
    assert.equal(delOneBody.analysisHistory.length, 1);

    const clearRes = await fetch(`${baseUrl}/api/dashboard/history`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(clearRes.status, 200);
    const clearBody = await clearRes.json();
    assert.equal(clearBody.removed, 1);
    assert.equal(clearBody.analysisHistory.length, 0);
  });

  await t.test('GET /api/journal-hub/export supports redacted CSV with formula guard', async () => {
    const unauth = await fetch(`${baseUrl}/api/journal-hub/export`);
    assert.equal(unauth.status, 401);

    const res = await fetch(`${baseUrl}/api/journal-hub/export?format=csv`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(res.status, 200);
    const csv = await res.text();
    assert.ok(csv.includes("'=SUM(1,2)"));
  });

  await t.test('DELETE /api/user/account enforces password and protects last super_admin', async () => {
    const unauth = await fetch(`${baseUrl}/api/user/account`, { method: 'DELETE' });
    assert.equal(unauth.status, 401);

    const missingPw = await fetch(`${baseUrl}/api/user/account`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(missingPw.status, 400);

    const wrongPw = await fetch(`${baseUrl}/api/user/account`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'WrongPassword!' }),
    });
    assert.equal(wrongPw.status, 401);

    const lastAdmin = await fetch(`${baseUrl}/api/user/account`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superAdminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'ValidPass123!' }),
    });
    assert.equal(lastAdmin.status, 409);

    const okRes = await fetch(`${baseUrl}/api/user/account`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'ValidPass123!' }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(deletedUserId, userId);
    assert.equal(deletedOtpQuery?.email, 'privacy@example.com');
  });
});
