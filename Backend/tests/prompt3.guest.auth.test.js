const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const crypto = require('crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'prompt3_guest_rbac_test_secret_min_32_chars';
process.env.NODE_ENV = 'test';

const { createApp } = require('../server');
const { closePostgresPool } = require('../db/pool');
const { purgeExpiredGuestSessions } = require('../db/repositories/guestSessionRepository');

const RUN_PG = process.env.RUN_POSTGRES_INTEGRATION === '1';

function startServer() {
  const { app } = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test(
  'Prompt 3: Guest session lifecycle, revocation & backend RBAC isolation (Live Postgres)',
  { skip: !RUN_PG ? 'Set RUN_POSTGRES_INTEGRATION=1 with DATABASE_URL to run' : false },
  async (t) => {
    const { server, baseUrl } = await startServer();
    const guestName = `Guest_${crypto.randomBytes(3).toString('hex')}`;

    t.after(async () => {
      await purgeExpiredGuestSessions(new Date(Date.now() + 48 * 60 * 60 * 1000)).catch(() => {});
      await closePostgresPool().catch(() => {});
      server.closeAllConnections?.();
      server.close();
    });

    await t.test('rejects invalid guest usernames with 400', async () => {
      for (const bad of ['', 'a', '<script>alert(1)</script>']) {
        const res = await fetch(`${baseUrl}/api/guest/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: bad }),
        });
        assert.equal(res.status, 400);
      }
    });

    await t.test('issues temporary guest session, blocks personal/admin APIs (403), and revokes cleanly', async () => {
      const createRes = await fetch(`${baseUrl}/api/guest/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: guestName }),
      });
      assert.equal(createRes.status, 201);
      const created = await createRes.json();
      assert.equal(created.guest.role, 'guest');
      assert.equal(created.guest.accountStatus, 'temporary');
      assert.ok(created.token);

      // Active guest check passes
      const checkOk = await fetch(`${baseUrl}/api/guest/session`, {
        headers: { Authorization: `Bearer ${created.token}` },
      });
      assert.equal(checkOk.status, 200);

      // Guest MUST be rejected (403) on ALL personal & admin APIs
      for (const blockedPath of [
        '/api/dashboard/data',
        '/api/user/export',
        '/api/journal-hub/entries',
        '/api/admin/dashboard',
      ]) {
        const blocked = await fetch(`${baseUrl}${blockedPath}`, {
          headers: { Authorization: `Bearer ${created.token}` },
        });
        assert.equal(blocked.status, 403, `Guest must be denied (403) on ${blockedPath}`);
      }

      // Logout revokes the guest session immediately
      const logoutRes = await fetch(`${baseUrl}/api/guest/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${created.token}` },
      });
      assert.equal(logoutRes.status, 200);

      const checkAfter = await fetch(`${baseUrl}/api/guest/session`, {
        headers: { Authorization: `Bearer ${created.token}` },
      });
      assert.equal(checkAfter.status, 401);
    });
  }
);
