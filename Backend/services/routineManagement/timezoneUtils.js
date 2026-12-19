const { WEEKDAY_NAMES } = require('../../models/TrackedRoutine');

/**
 * Validates whether a string is a recognized IANA timezone identifier
 * using the runtime Intl API (no external timezone library needed).
 */
function isValidTimeZone(tz) {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

function normalizeTimeZone(tz, fallback = 'UTC') {
  if (isValidTimeZone(tz)) return tz.trim();
  return isValidTimeZone(fallback) ? fallback : 'UTC';
}

/**
 * Returns { dateKey: 'YYYY-MM-DD', weekday: 'Sun'..'Sat', timeHHMM: 'HH:mm' }
 * in the user's configured IANA timezone (DST-aware via Intl).
 */
function getLocalDateParts(date = new Date(), timeZone = 'UTC') {
  const safeTz = normalizeTimeZone(timeZone);
  const d = date instanceof Date ? date : new Date(date);
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = {};
  for (const part of formatter.formatToParts(d)) {
    parts[part.type] = part.value;
  }

  const hour = parts.hour === '24' ? '00' : parts.hour;
  const dateKey = `${parts.year}-${parts.month}-${parts.day}`;
  const weekday = WEEKDAY_NAMES.includes(parts.weekday) ? parts.weekday : WEEKDAY_NAMES[d.getUTCDay()];
  const timeHHMM = `${hour}:${parts.minute}`;

  return { dateKey, weekday, timeHHMM, timeZone: safeTz };
}

function isValidDateKey(dateKey) {
  if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function getWeekdayForDateKey(dateKey) {
  if (!isValidDateKey(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAY_NAMES[dt.getUTCDay()];
}

function addDaysToDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function listDateKeysInRange(startKey, endKey, maxDays = 45) {
  if (!isValidDateKey(startKey) || !isValidDateKey(endKey)) return [];
  const keys = [];
  let cursor = startKey;
  while (cursor <= endKey && keys.length < maxDays) {
    keys.push(cursor);
    cursor = addDaysToDateKey(cursor, 1);
  }
  return keys;
}

function compareHHMM(a, b) {
  return String(a || '00:00').localeCompare(String(b || '00:00'));
}

module.exports = {
  isValidTimeZone,
  normalizeTimeZone,
  getLocalDateParts,
  isValidDateKey,
  getWeekdayForDateKey,
  addDaysToDateKey,
  listDateKeysInRange,
  compareHHMM,
};
