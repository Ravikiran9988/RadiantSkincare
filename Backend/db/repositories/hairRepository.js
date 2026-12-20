const { eq, and, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const { hairProfiles, haircarePlans } = require('../schema');

async function getHairProfile(userId) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(hairProfiles)
    .where(eq(hairProfiles.userId, userId))
    .limit(1);
  return row || null;
}

async function upsertHairProfile(userId, data) {
  const db = getDb();
  const existing = await getHairProfile(userId);
  if (existing) {
    const [updated] = await db
      .update(hairProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(hairProfiles.userId, userId))
      .returning();
    return updated;
  }
  const [created] = await db
    .insert(hairProfiles)
    .values({ userId, ...data })
    .returning();
  return created;
}

async function saveHaircarePlan(userId, data) {
  const db = getDb();
  return db.transaction(async (tx) => {
    await tx
      .update(haircarePlans)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(haircarePlans.userId, userId));
    const [created] = await tx
      .insert(haircarePlans)
      .values({ userId, ...data, isActive: true })
      .returning();
    return created;
  });
}

async function getActiveHaircarePlan(userId) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(haircarePlans)
    .where(and(eq(haircarePlans.userId, userId), eq(haircarePlans.isActive, true)))
    .orderBy(desc(haircarePlans.createdAt))
    .limit(1);
  return row || null;
}

module.exports = {
  getHairProfile,
  upsertHairProfile,
  saveHaircarePlan,
  getActiveHaircarePlan,
};
