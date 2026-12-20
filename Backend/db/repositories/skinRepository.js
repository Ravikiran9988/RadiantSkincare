const { eq, and, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const { skinProfiles, skinAssessments, skincarePlans } = require('../schema');

async function getSkinProfile(userId) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(skinProfiles)
    .where(eq(skinProfiles.userId, userId))
    .limit(1);
  return row || null;
}

async function upsertSkinProfile(userId, data) {
  const db = getDb();
  const existing = await getSkinProfile(userId);
  if (existing) {
    const [updated] = await db
      .update(skinProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(skinProfiles.userId, userId))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(skinProfiles)
    .values({ userId, ...data })
    .returning();
  return created;
}

async function createSkinAssessment(userId, data) {
  const db = getDb();
  const [created] = await db
    .insert(skinAssessments)
    .values({ userId, ...data })
    .returning();
  return created;
}

async function listSkinAssessments(userId, { limit = 50 } = {}) {
  const db = getDb();
  return db
    .select()
    .from(skinAssessments)
    .where(eq(skinAssessments.userId, userId))
    .orderBy(desc(skinAssessments.createdAt))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 100));
}

async function deleteSkinAssessment(userId, assessmentId) {
  const db = getDb();
  const [deleted] = await db
    .delete(skinAssessments)
    .where(and(eq(skinAssessments.id, assessmentId), eq(skinAssessments.userId, userId)))
    .returning({ id: skinAssessments.id });
  return Boolean(deleted);
}

async function saveSkincarePlan(userId, data) {
  const db = getDb();
  return db.transaction(async (tx) => {
    await tx
      .update(skincarePlans)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(skincarePlans.userId, userId));
    const [created] = await tx
      .insert(skincarePlans)
      .values({ userId, ...data, isActive: true })
      .returning();
    return created;
  });
}

async function getActiveSkincarePlan(userId) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(skincarePlans)
    .where(and(eq(skincarePlans.userId, userId), eq(skincarePlans.isActive, true)))
    .orderBy(desc(skincarePlans.createdAt))
    .limit(1);
  return row || null;
}

module.exports = {
  getSkinProfile,
  upsertSkinProfile,
  createSkinAssessment,
  listSkinAssessments,
  deleteSkinAssessment,
  saveSkincarePlan,
  getActiveSkincarePlan,
};
