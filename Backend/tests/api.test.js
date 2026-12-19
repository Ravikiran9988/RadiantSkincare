const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_unit_tests_32chars';
process.env.NODE_ENV = 'test';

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

test('Backend API Security, RBAC, AI, Weather & Health Suite', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => server.close());

  const userToken = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'user' }, process.env.JWT_SECRET);
  const nonUserToken = jwt.sign({ id: '507f1f77bcf86cd799439012', role: 'doctor' }, process.env.JWT_SECRET);

  await t.test('GET /health returns healthy JSON', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'healthy');
    assert.equal(body.service, 'radiant-skincare-api');
  });

  await t.test('GET /api/dashboard/data rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/data`);
    assert.equal(res.status, 401);
  });

  await t.test('RBAC: non-user role JWT is rejected by user dashboard endpoint with 403', async () => {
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

  await t.test('Unknown API route returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
  });
});
