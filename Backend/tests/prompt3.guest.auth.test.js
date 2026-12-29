const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'guest_routes_removed_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const { createApp } = require('../server');

test('Guest session and trial endpoints remain disabled', async (t) => {
  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(async () => {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  });

  const disabledRequests = [
    { method: 'POST', path: '/api/guest/session', body: { username: 'Temporary Visitor' } },
    { method: 'GET', path: '/api/guest/session' },
    { method: 'POST', path: '/api/guest/logout' },
    { method: 'POST', path: '/api/guest/trial' },
  ];

  for (const request of disabledRequests) {
    const response = await fetch(`${baseUrl}${request.path}`, {
      method: request.method,
      headers: request.body ? { 'Content-Type': 'application/json' } : undefined,
      body: request.body ? JSON.stringify(request.body) : undefined,
    });
    assert.equal(response.status, 404, `Expected removed endpoint ${request.method} ${request.path} to return 404`);
  }
});
