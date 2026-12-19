/**
 * Pure helpers for the authentication-aware navbar.
 * Kept framework-free so Node's built-in test runner can verify session,
 * initials, and avatar-safety behavior without a browser.
 */

export function getTokenExpiryMs(token) {
  if (typeof token !== 'string' || !token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    return typeof payload.exp === 'number' && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token, now = Date.now()) {
  if (typeof token !== 'string' || token.split('.').length !== 3) return true;
  const expiresAt = getTokenExpiryMs(token);
  if (expiresAt === null) {
    // Malformed payloads without a readable exp are treated as invalid.
    try {
      const parts = token.split('.');
      const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
      JSON.parse(atob(padded));
      return false;
    } catch {
      return true;
    }
  }
  return expiresAt <= now;
}

export function hasValidAuthSession(storage, now = Date.now()) {
  if (!storage) return false;
  const token = storage.getItem('token');
  const isLoggedIn = storage.getItem('isLoggedIn') === 'true';
  return Boolean(isLoggedIn && token && !isTokenExpired(token, now));
}

export function getCachedNavUser(storage, now = Date.now()) {
  if (!hasValidAuthSession(storage, now)) return null;
  const username = (storage.getItem('username') || '').trim();
  return username ? { username } : null;
}

export function getDisplayName(user) {
  const preferred =
    typeof user?.preferences?.displayName === 'string'
      ? user.preferences.displayName.trim()
      : '';
  const username = typeof user?.username === 'string' ? user.username.trim() : '';
  return preferred || username;
}

export function getInitials(name) {
  const clean = String(name || '').trim();
  if (!clean) return '';

  const parts = clean.split(/\s+/).filter(Boolean);
  const sources = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : [clean];

  return sources
    .map((part) => {
      const firstChar = Array.from(part).find((char) => /[\p{L}\p{N}]/u.test(char));
      return firstChar || '';
    })
    .join('')
    .toUpperCase();
}

export function getSafeAvatarUrl(user) {
  const raw = user?.avatarUrl || user?.profileImage || user?.profilePicture;
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  // Same-origin absolute path only; reject protocol-relative or escaping paths.
  if (/^\/(?!\/)[^\\]*$/.test(trimmed)) return trimmed;
  return '';
}
