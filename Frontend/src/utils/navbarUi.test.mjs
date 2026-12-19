import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCachedNavUser,
  getDisplayName,
  getInitials,
  getSafeAvatarUrl,
  getTokenExpiryMs,
  hasValidAuthSession,
  isTokenExpired,
} from './navbarUi.js';

function makeToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature`;
}

function makeStorage(values = {}) {
  const store = new Map(Object.entries(values));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
  };
}

test('valid session returns cached username', () => {
  const now = Date.now();
  const storage = makeStorage({
    token: makeToken({ exp: Math.floor(now / 1000) + 300 }),
    isLoggedIn: 'true',
    username: 'maya',
  });

  assert.equal(hasValidAuthSession(storage, now), true);
  assert.deepEqual(getCachedNavUser(storage, now), { username: 'maya' });
});

test('guest storage has no valid auth session', () => {
  const storage = makeStorage({});
  assert.equal(hasValidAuthSession(storage), false);
  assert.equal(getCachedNavUser(storage), null);
});

test('logged-out flag invalidates an existing token', () => {
  const storage = makeStorage({
    token: makeToken({ exp: Math.floor(Date.now() / 1000) + 300 }),
    isLoggedIn: 'false',
    username: 'maya',
  });
  assert.equal(hasValidAuthSession(storage), false);
  assert.equal(getCachedNavUser(storage), null);
});

test('expired or malformed tokens are rejected', () => {
  const now = Date.now();
  const expired = makeToken({ exp: Math.floor(now / 1000) - 1 });
  assert.equal(getTokenExpiryMs(expired), Math.floor(now / 1000) * 1000 - 1000);
  assert.equal(isTokenExpired(expired, now), true);
  assert.equal(isTokenExpired('not-a-jwt', now), true);
  assert.equal(isTokenExpired('a.@@@.c', now), true);

  const storage = makeStorage({ token: expired, isLoggedIn: 'true', username: 'maya' });
  assert.equal(hasValidAuthSession(storage, now), false);
  assert.equal(getCachedNavUser(storage, now), null);
});

test('display name prefers actual displayName and falls back to username', () => {
  assert.equal(getDisplayName({ username: 'maya', preferences: { displayName: 'Maya Lin' } }), 'Maya Lin');
  assert.equal(getDisplayName({ username: 'maya', preferences: { displayName: '  ' } }), 'maya');
  assert.equal(getDisplayName(null), '');
});

test('initials derive from real names without fabricated letters', () => {
  assert.equal(getInitials('Maya Lin'), 'ML');
  assert.equal(getInitials('maya'), 'M');
  assert.equal(getInitials('  Ana  Maria  Lopez '), 'AL');
  assert.equal(getInitials(''), '');
  assert.equal(getInitials('   '), '');
});

test('safe avatar URLs accept only http(s) or same-origin root paths', () => {
  assert.equal(getSafeAvatarUrl({ avatarUrl: 'https://cdn.example.com/a.png' }), 'https://cdn.example.com/a.png');
  assert.equal(getSafeAvatarUrl({ profileImage: '/uploads/avatar.png' }), '/uploads/avatar.png');
  assert.equal(getSafeAvatarUrl({ profilePicture: 'javascript:alert(1)' }), '');
  assert.equal(getSafeAvatarUrl({ avatarUrl: 'data:image/png;base64,abc' }), '');
  assert.equal(getSafeAvatarUrl({ avatarUrl: '//evil.example/a.png' }), '');
  assert.equal(getSafeAvatarUrl({ avatarUrl: '\\evil.example\\a.png' }), '');
  assert.equal(getSafeAvatarUrl({ avatarUrl: 'relative/avatar.png' }), '');
  assert.equal(getSafeAvatarUrl(null), '');
});
