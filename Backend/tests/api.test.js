const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_unit_tests_32chars';
process.env.NODE_ENV = 'test';

const { getEnv } = require('../config/env');
const User = require('../models/User1');
const { closePostgresPool } = require('../db/pool');
const { createApp } = require('../server');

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

function makeQuery(doc) {
  return {
    select: async () => doc,
    then: (resolve, reject) => Promise.resolve(doc).then(resolve, reject),
  };
}

test('Backend API Security, RBAC, AI, Weather & Health Suite', async (t) => {
  const { server, baseUrl } = await startTestServer();
  const originalFindById = User.findById;

  const env = getEnv();
  const fakeUserId = randomUUID();
  const userDoc = {
    _id: { toString: () => fakeUserId },
    role: 'user',
    tokenVersion: 0,
    isVerified: true,
    isSuspended: false,
    analysisHistory: [],
    async save() {},
  };

  
  User.findById = (id) => makeQuery(String(id) === fakeUserId ? userDoc : null);

  t.after(async () => {
    User.findById = originalFindById;
    await closePostgresPool().catch(() => {});
    server.close();
  });

  const signOpts = { algorithm: 'HS256', issuer: env.jwtIssuer, audience: env.jwtAudience };
  const userToken = jwt.sign({ id: fakeUserId, role: 'user', tokenVersion: 0 }, env.jwtSecret, signOpts);
  const nonUserToken = jwt.sign({ id: '507f1f77bcf86cd799439012', role: 'doctor', tokenVersion: 0 }, env.jwtSecret, signOpts);

  await t.test('GET /health returns healthy JSON', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'healthy');
    assert.equal(body.service, 'radiant-skincare-api');
  });

  await t.test('GET /ready returns 200 when DB connected', async () => {
    const res = await fetch(`${baseUrl}/ready`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ready');
  });

  await t.test('GET /api/dashboard/data rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/data`);
    assert.equal(res.status, 401);
  });

  await t.test('POST /api/dashboard/add-history preserves missing confidence as null', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/add-history`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entry: { skinIssues: 'Dryness', confidence: null } }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.analysisHistory[0].confidence, null);
  });

  await t.test('POST /api/dashboard/add-history preserves a genuine zero confidence value', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/add-history`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entry: { skinIssues: 'Dryness', confidence: 0 } }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.analysisHistory[0].confidence, 0);
  });

  await t.test('DELETE /api/dashboard/history supports owner-scoped single delete and clear-all', async () => {
    const addRes = await fetch(`${baseUrl}/api/dashboard/add-history`, {
      method: 'POST',
      headers: {
        Authorization: `${'Bearer '}${userToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entry: { skinType: 'Combination', skinIssues: 'Texture', result: 'Test summary' } }),
    });
    const addBody = await addRes.json();
    assert.equal(addRes.status, 201);
    const entryId = addBody.analysisHistory[0]._id;
    assert.ok(entryId);

    const deleteRes = await fetch(`${baseUrl}/api/dashboard/history/${encodeURIComponent(entryId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const deleteBody = await deleteRes.json();
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteBody.analysisHistory.some((entry) => String(entry._id || entry.id) === String(entryId)), false);

    const missingRes = await fetch(`${baseUrl}/api/dashboard/history/${randomUUID()}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(missingRes.status, 404);

    const clearRes = await fetch(`${baseUrl}/api/dashboard/history`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const clearBody = await clearRes.json();
    assert.equal(clearRes.status, 200);
    assert.equal(clearBody.success, true);
    assert.equal(clearBody.analysisHistory.length, 0);
    assert.ok(clearBody.removed >= 2);
  });

  await t.test('RBAC: unrecognized role JWT (doctor) is rejected with 403', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/data`, {
      headers: { Authorization: `Bearer ${nonUserToken}` },
    });
    assert.equal(res.status, 403);
  });

  await t.test('GET /api/weather requires auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/weather?lat=19.07&lon=72.87`);
    assert.equal(res.status, 401);
  });

  await t.test('GET /api/weather returns 503 when OPENWEATHER_API_KEY is unset (no leaked key)', async () => {
    const prev = process.env.OPENWEATHER_API_KEY;
    delete process.env.OPENWEATHER_API_KEY;
    try {
      const res = await fetch(`${baseUrl}/api/weather?lat=19.07&lon=72.87`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(res.status, 503);
    } finally {
      if (prev !== undefined) process.env.OPENWEATHER_API_KEY = prev;
    }
  });

  await t.test('POST /api/ai/analyze-skin requires auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/analyze-skin`, { method: 'POST' });
    assert.equal(res.status, 401);
  });

  await t.test('POST /api/ai/analyze-skin rejects missing image with 400 when authenticated', async () => {
    const res = await fetch(`${baseUrl}/api/ai/analyze-skin`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(res.status, 400);
  });

  await t.test('POST /api/ai/analyze-skin requires photo-processing consent when an image is uploaded', async () => {
    const form = new FormData();
    form.append('image', new Blob([Buffer.from('test-image-placeholder')], { type: 'image/png' }), 'skin.png');
    form.append('analysisType', 'Skin Type');
    const res = await fetch(`${baseUrl}/api/ai/analyze-skin`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.code, 'CONSENT_REQUIRED');
  });

  await t.test('POST /api/ai/explain-results requires auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/explain-results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 401);
  });

  await t.test('POST /api/ai/explain-results returns safe non-diagnostic fallback when HF_TOKEN unset', async () => {
    const prev = process.env.HF_TOKEN;
    delete process.env.HF_TOKEN;
    try {
      const res = await fetch(`${baseUrl}/api/ai/explain-results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          skinProfile: { skinType: 'Oily', canonicalConcern: 'Acne & Breakouts' },
          recommendedProducts: [{ product: { product_name: 'Salicylic Acid Cleansing Gel' } }],
        }),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.match(body.explanation, /not a medical diagnosis/i);
      assert.match(body.explanation, /Salicylic Acid Cleansing Gel/);
    } finally {
      if (prev !== undefined) process.env.HF_TOKEN = prev;
    }
  });

  await t.test('POST /api/register rejects invalid email format with 400', async () => {
    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'TestUser', email: 'not-an-email', password: 'password123' }),
    });
    assert.equal(res.status, 400);
  });

  await t.test('POST /api/verify-otp rejects non-6-digit OTP with 400', async () => {
    const res = await fetch(`${baseUrl}/api/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@example.com', otp: 'abc' }),
    });
    assert.equal(res.status, 400);
  });

  await t.test('Malformed JSON body returns 400', async () => {
    const res = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(res.status, 400);
  });

  await t.test('Unknown API route returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
  });
});
