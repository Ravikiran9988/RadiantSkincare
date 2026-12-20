const { eq, and, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  journalEntries,
  dailyCheckIns,
  personalGoals,
  productExperiences,
} = require('../schema');

async function createJournalEntry(userId, data) {
  const db = getDb();
  const [row] = await db.insert(journalEntries).values({ userId, ...data }).returning();
  return row;
}

async function listJournalEntries(userId, { limit = 50 } = {}) {
  const db = getDb();
  return db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId))
    .orderBy(desc(journalEntries.createdAt))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 100));
}

async function deleteJournalEntry(userId, entryId) {
  const db = getDb();
  const [deleted] = await db
    .delete(journalEntries)
    .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)))
    .returning({ id: journalEntries.id });
  return Boolean(deleted);
}

async function upsertDailyCheckIn(userId, { checkInType, dateKey, observations = {}, notes = null }) {
  const db = getDb();
  const [row] = await db
    .insert(dailyCheckIns)
    .values({ userId, checkInType, dateKey, observations, notes })
    .onConflictDoUpdate({
      target: [dailyCheckIns.userId, dailyCheckIns.checkInType, dailyCheckIns.dateKey],
      set: { observations, notes, updatedAt: new Date() },
    })
    .returning();
  return row;
}

async function createGoal(userId, data) {
  const db = getDb();
  const [row] = await db.insert(personalGoals).values({ userId, ...data }).returning();
  return row;
}

async function listGoals(userId) {
  const db = getDb();
  return db
    .select()
    .from(personalGoals)
    .where(eq(personalGoals.userId, userId))
    .orderBy(desc(personalGoals.createdAt));
}

async function addProductExperience(userId, data) {
  const db = getDb();
  const [row] = await db.insert(productExperiences).values({ userId, ...data }).returning();
  return row;
}

module.exports = {
  createJournalEntry,
  listJournalEntries,
  deleteJournalEntry,
  upsertDailyCheckIn,
  createGoal,
  listGoals,
  addProductExperience,
};
