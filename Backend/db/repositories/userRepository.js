const { eq, and, sql, gt, desc, ilike, or } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  users,
  otpVerifications,
  learningQuizAttempts,
  userLessonProgress,
  userCourseProgress,
  learningBookmarks,
  userLessonNotes,
} = require('../schema');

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

async function createUser({
  username,
  email,
  passwordHash,
  role = 'user',
  isVerified = false,
  adminPermissions = [],
}) {
  const db = getDb();
  const cleanUsername = String(username || '').trim().slice(0, 80);
  const cleanEmail = normalizeEmail(email);
  if (!cleanUsername || !cleanEmail || !passwordHash) {
    throw new Error('User account requires username, email, and password hash.');
  }
  if (!['user', 'admin'].includes(role)) {
    throw new Error('Unsupported account role. Only user and admin are allowed.');
  }
  const [created] = await db
    .insert(users)
    .values({
      username: String(username || '').trim().slice(0, 80),
      email: normalizeEmail(email),
      passwordHash,
      role,
      adminPermissions,
      isVerified: Boolean(isVerified),
    })
    .returning();
  return created;
}

async function updateUserById(id, patch) {
  const db = getDb();
  const safePatch = { ...patch };
  if (safePatch.email !== undefined) safePatch.email = normalizeEmail(safePatch.email);
  if (safePatch.role !== undefined && !['user', 'admin'].includes(safePatch.role)) {
    throw new Error('Unsupported account role. Only user and admin are allowed.');
  }
  const [updated] = await db
    .update(users)
    .set({ ...safePatch, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return updated || null;
}

async function listUsers({ q = '', role = '', limit = 50, offset = 0 } = {}) {
  const db = getDb();
  const conditions = [];
  if (role) conditions.push(eq(users.role, role));
  if (q && q.trim()) {
    const pattern = `%${q.trim()}%`;
    conditions.push(or(ilike(users.username, pattern), ilike(users.email, pattern)));
  }
  const baseQuery = db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      adminPermissions: users.adminPermissions,
      isVerified: users.isVerified,
      suspendedAt: users.suspendedAt,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
    })
    .from(users);

  const filtered = conditions.length > 0 ? baseQuery.where(and(...conditions)) : baseQuery;
  return filtered
    .orderBy(desc(users.createdAt))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 100))
    .offset(Math.max(Number(offset) || 0, 0));
}

async function countActiveAdmins(excludeUserId = null) {
  const db = getDb();
  const conditions = [
    eq(users.role, 'admin'),
    sql`${users.suspendedAt} IS NULL`,
  ];
  if (excludeUserId) {
    conditions.push(sql`${users.id} <> ${excludeUserId}`);
  }
  const [row] = await db
    .select({ count: sql`count(*)::int` })
    .from(users)
    .where(and(...conditions));
  return row?.count ?? 0;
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

async function deleteUserAccountCascade(userId, email) {
  const db = getDb();
  return db.transaction(async (tx) => {
    if (email) {
      await tx.delete(otpVerifications).where(eq(otpVerifications.email, normalizeEmail(email)));
    }
    await tx.delete(learningBookmarks).where(eq(learningBookmarks.userId, userId));
    await tx.delete(userLessonNotes).where(eq(userLessonNotes.userId, userId));
    await tx.delete(userCourseProgress).where(eq(userCourseProgress.userId, userId));
    await tx.delete(userLessonProgress).where(eq(userLessonProgress.userId, userId));
    await tx.delete(learningQuizAttempts).where(eq(learningQuizAttempts.userId, userId));
    const [deleted] = await tx.delete(users).where(eq(users.id, userId)).returning({ id: users.id });
    return Boolean(deleted);
  });
}

async function saveOtpRecord({ email, purpose = 'register', otpHash, expiresAt }) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);
  return db.transaction(async (tx) => {
    await tx
      .delete(otpVerifications)
      .where(and(eq(otpVerifications.email, cleanEmail), eq(otpVerifications.purpose, purpose)));
    const [created] = await tx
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
  });
}

async function findActiveOtp(email, purpose = 'register') {
  const db = getDb();
  const [row] = await db
    .select()
    .from(otpVerifications)
    .where(
      and(
        eq(otpVerifications.email, normalizeEmail(email)),
        eq(otpVerifications.purpose, purpose),
        gt(otpVerifications.expiresAt, new Date())
      )
    )
    .limit(1);
  return row || null;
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

async function deleteOtpById(otpId) {
  const db = getDb();
  await db.delete(otpVerifications).where(eq(otpVerifications.id, otpId));
}

module.exports = {
  normalizeEmail,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserById,
  listUsers,
  countActiveAdmins,
  bumpTokenVersion,
  deleteUserAccountCascade,
  saveOtpRecord,
  findActiveOtp,
  incrementOtpAttempts,
  deleteOtpById,
};
