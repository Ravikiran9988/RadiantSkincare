const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'radiant_skincare_mongodb_integration_test_secret_32_chars';

const User = require('../models/User1');
const { createApp } = require('../server');

function createToken(user) {
  return jwt.sign(
    {
      id: String(user._id),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      issuer: 'radiant-skincare',
      audience: 'radiant-skincare-app',
      expiresIn: '5m',
    }
  );
}

async function requestJson(baseUrl, path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = await response.json();
  return { status: response.status, body: payload };
}

function assertIsTestDatabase(uri) {
  let databaseName = '';
  try {
    databaseName = decodeURIComponent(new URL(uri).pathname.replace(/^\/+/, '').split('/')[0]);
  } catch {
    throw new Error('MONGO_URI must be a valid MongoDB connection URI for integration tests.');
  }

  if (!/(^|[-_])test($|[-_])/i.test(databaseName)) {
    throw new Error(
      'Refusing to run integration tests: the MongoDB database name must contain a test segment (for example, radiant_skincare_test).'
    );
  }
}

test(
  'MongoDB-backed dashboard persistence, account isolation, and token revocation',
  { skip: process.env.RUN_MONGO_INTEGRATION !== '1' },
  async (t) => {
    assert.ok(process.env.MONGO_URI, 'MONGO_URI is required when RUN_MONGO_INTEGRATION=1');
    assertIsTestDatabase(process.env.MONGO_URI);

    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    await User.init();

    const suffix = crypto.randomUUID().replace(/-/g, '');
    const emailA = `mongo-integration-a-${suffix}@example.test`;
    const emailB = `mongo-integration-b-${suffix}@example.test`;
    let userA;
    let userB;
    let server;

    try {
      [userA, userB] = await User.create([
        {
          username: 'Mongo Integration A',
          email: emailA,
          password: 'test-only-hash-not-used-for-login',
          role: 'user',
          isVerified: true,
          tokenVersion: 0,
          routineChecklist: [{ step: 'A private routine step', done: false, timeOfDay: 'AM' }],
          analysisHistory: [
            {
              skinType: 'Oily',
              skinIssues: 'A-only observation',
              result: 'A-only screening history',
              confidence: null,
              source: 'integration-test',
              date: new Date('2026-01-01T00:00:00.000Z'),
            },
          ],
        },
        {
          username: 'Mongo Integration B',
          email: emailB,
          password: 'test-only-hash-not-used-for-login',
          role: 'user',
          isVerified: true,
          tokenVersion: 0,
          routineChecklist: [{ step: 'B private routine step', done: false, timeOfDay: 'PM' }],
          analysisHistory: [
            {
              skinType: 'Dry',
              skinIssues: 'B-only observation',
              result: 'B-only screening history',
              confidence: 0,
              source: 'integration-test',
              date: new Date('2026-01-02T00:00:00.000Z'),
            },
          ],
        },
      ]);

      const tokenA = createToken(userA);
      const tokenB = createToken(userB);
      const { app } = createApp();
      server = app.listen(0, '127.0.0.1');
      await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
      });
      const address = server.address();
      const baseUrl = `http://127.0.0.1:${address.port}`;

      await t.test('readiness reports the connected MongoDB service', async () => {
        const response = await requestJson(baseUrl, '/ready');
        assert.equal(response.status, 200);
        assert.equal(response.body.status, 'ready');
      });

      await t.test('dashboard reads only the authenticated account data', async () => {
        const response = await requestJson(
          baseUrl,
          `/api/dashboard/data?userId=${userB._id}`,
          { token: tokenA }
        );

        assert.equal(response.status, 200);
        assert.equal(String(response.body.userId), String(userA._id));
        assert.equal(response.body.user.email, emailA);
        assert.deepEqual(
          response.body.routineChecklist.map((item) => item.step),
          ['A private routine step']
        );
        assert.equal(response.body.analysisHistory.length, 1);
        assert.equal(response.body.analysisHistory[0].result, 'A-only screening history');
        assert.ok(
          !JSON.stringify(response.body).includes('B-only'),
          'another account\'s private data must not appear in the response'
        );
      });

      await t.test('the second account sees only its own stored dashboard data', async () => {
        const response = await requestJson(baseUrl, '/api/dashboard/data', { token: tokenB });

        assert.equal(response.status, 200);
        assert.equal(response.body.user.email, emailB);
        assert.equal(response.body.analysisHistory.length, 1);
        assert.equal(response.body.analysisHistory[0].result, 'B-only screening history');
        assert.ok(
          !JSON.stringify(response.body).includes('A-only'),
          'the second account must not receive the first account\'s private data'
        );
      });

      await t.test('routine checklist writes persist only for the authenticated account', async () => {
        const response = await requestJson(baseUrl, '/api/dashboard/update-checklist', {
          method: 'POST',
          token: tokenA,
          body: {
            checklist: [{ step: 'A updated routine', done: true, timeOfDay: 'PM' }],
          },
        });

        assert.equal(response.status, 200);
        const [storedA, storedB] = await Promise.all([
          User.findById(userA._id).lean(),
          User.findById(userB._id).lean(),
        ]);
        assert.deepEqual(storedA.routineChecklist.map((item) => item.step), ['A updated routine']);
        assert.deepEqual(storedB.routineChecklist.map((item) => item.step), ['B private routine step']);
      });

      await t.test('screening history writes persist only for the authenticated account', async () => {
        const response = await requestJson(baseUrl, '/api/dashboard/add-history', {
          method: 'POST',
          token: tokenA,
          body: {
            entry: {
              skinIssues: 'A new private note',
              result: 'A new integration result',
              confidence: null,
            },
          },
        });

        assert.equal(response.status, 201);
        const [storedA, storedB] = await Promise.all([
          User.findById(userA._id).lean(),
          User.findById(userB._id).lean(),
        ]);
        assert.equal(storedA.analysisHistory.length, 2);
        assert.equal(storedA.analysisHistory[0].result, 'A new integration result');
        assert.equal(storedA.analysisHistory[0].confidence, null);
        assert.equal(storedB.analysisHistory.length, 1);
        assert.equal(storedB.analysisHistory[0].result, 'B-only screening history');
      });

      await t.test('a token is rejected after its database tokenVersion is incremented', async () => {
        await User.updateOne({ _id: userA._id }, { $inc: { tokenVersion: 1 } });
        const response = await requestJson(baseUrl, '/api/dashboard/data', { token: tokenA });
        assert.equal(response.status, 401);
      });
    } finally {
      if (server?.listening) {
        await new Promise((resolve) => server.close(resolve));
      }
      const ids = [userA?._id, userB?._id].filter(Boolean);
      if (ids.length) await User.deleteMany({ _id: { $in: ids } });
      await mongoose.disconnect();
    }
  }
);
