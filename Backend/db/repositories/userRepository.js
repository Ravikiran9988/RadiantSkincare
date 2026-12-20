const { eq, and, sql, gt } = require('drizzle-orm');
const { getDb } = require('../pool');
const { users, otpVerifications } = require('../schema');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

async function findUserByEmail(email) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1);
  return row || null;
}

async function findUserById(id) {
  const db = getDb();
  const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return row || null;
}

async function createUser({ username, email, passwordHash, role = 'user', isVerified = false }) {
  const db = getDb();
  const [created] = await db
    .insert(users)
    .values({
      username: String(username || '').trim().slice(0, 80),
      email: normalizeEmail(email),
      passwordHash,
      role,
      isVerified: Boolean(isVerified),
    })
    .returning();
  return created;
}

async function bumpTokenVersion(userId) {
  const db = getDb();
  const [updated] = await db
    .update(users)
    .set({
      tokenVersion: sql`${users.tokenVersion} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning({ id: users.id, tokenVersion: users.tokenVersion });
  return updated || null;
}

async function saveOtpRecord({ email, purpose = 'register', otpHash, expiresAt }) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);
  await db
    .delete(otpVerifications)
    .where(and(eq(otpVerifications.email, cleanEmail), eq(otpVerifications.purpose, purpose)));
  const [created] = await db
    .insert(otpVerifications)
    .values({
      email: cleanEmail,
      purpose,
      otpHash,
      attempts: 0,
      expiresAt,
      lastSentAt: new Date(),
    })
    .returning();
  return created;
}

async function incrementOtpAttempts(otpId, maxAttempts = 5) {
  const db = getDb();
  const [updated] = await db
    .update(otpVerifications)
    .set({ attempts: sql`${otpVerifications.attempts} + 1` })
    .where(
      and(
        eq(otpVerifications.id, otpId),
        gt(otpVerifications.expiresAt, new Date()),
        sql`${otpVerifications.attempts} < ${maxAttempts}`
      )
    )
    .returning();
  return updated || null;
}

module.exports = {
  normalizeEmail,
  findUserByEmail,
  findUserById,
  createUser,
  bumpTokenVersion,
  saveOtpRecord,
  incrementOtpAttempts,
};
