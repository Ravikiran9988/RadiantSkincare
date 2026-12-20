const { eq, and, gt, isNull, lte } = require('drizzle-orm');
const { getDb } = require('../pool');
const { guestSessions } = require('../schema');

async function createGuestSession({ username, tokenJti, expiresAt, metadata = {} }) {
  const db = getDb();
  const cleanName = String(username || '').trim().slice(0, 40);
  if (cleanName.length < 2) {
    throw new Error('Guest username must be at least 2 characters.');
  }
  const [row] = await db
    .insert(guestSessions)
    .values({ username: cleanName, tokenJti, expiresAt, metadata })
    .returning();
  return row;
}

async function findActiveGuestSessionByJti(tokenJti) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(guestSessions)
    .where(
      and(
        eq(guestSessions.tokenJti, String(tokenJti || '')),
        isNull(guestSessions.revokedAt),
        gt(guestSessions.expiresAt, new Date())
      )
    )
    .limit(1);
  return row || null;
}

async function revokeGuestSessionByJti(tokenJti) {
  const db = getDb();
  const [updated] = await db
    .update(guestSessions)
    .set({ revokedAt: new Date() })
    .where(eq(guestSessions.tokenJti, String(tokenJti || '')))
    .returning({ id: guestSessions.id });
  return Boolean(updated);
}

async function purgeExpiredGuestSessions(now = new Date()) {
  const db = getDb();
  const deleted = await db
    .delete(guestSessions)
    .where(lte(guestSessions.expiresAt, now))
    .returning({ id: guestSessions.id });
  return deleted.length;
}

module.exports = {
  createGuestSession,
  findActiveGuestSessionByJti,
  revokeGuestSessionByJti,
  purgeExpiredGuestSessions,
};
