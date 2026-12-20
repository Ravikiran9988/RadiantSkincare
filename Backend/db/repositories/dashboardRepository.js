const { eq, and, desc, asc } = require('drizzle-orm');
const { getDb } = require('../pool');
const { legacyChecklistItems, legacyAnalysisHistory } = require('../schema');

async function getChecklist(userId) {
  const db = getDb();
  return db
    .select()
    .from(legacyChecklistItems)
    .where(eq(legacyChecklistItems.userId, userId))
    .orderBy(asc(legacyChecklistItems.sortOrder), asc(legacyChecklistItems.createdAt));
}

async function replaceChecklist(userId, items = []) {
  const db = getDb();
  return db.transaction(async (tx) => {
    await tx.delete(legacyChecklistItems).where(eq(legacyChecklistItems.userId, userId));
    if (!items.length) return [];
    const values = items.slice(0, 50).map((item, idx) => ({
      userId,
      step: String(item.step || '').trim().slice(0, 140),
      done: Boolean(item.done),
      timeOfDay: ['AM', 'PM', 'AM | PM'].includes(item.timeOfDay) ? item.timeOfDay : 'AM | PM',
      productId: item.productId || null,
      productName: item.productName || null,
      sortOrder: idx,
    }));
    return tx.insert(legacyChecklistItems).values(values).returning();
  });
}

async function getAnalysisHistory(userId, { limit = 50 } = {}) {
  const db = getDb();
  return db
    .select()
    .from(legacyAnalysisHistory)
    .where(eq(legacyAnalysisHistory.userId, userId))
    .orderBy(desc(legacyAnalysisHistory.recordedAt))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 50));
}

async function addAnalysisHistoryEntry(userId, entry) {
  const db = getDb();
  const confidence =
    typeof entry.confidence === 'number' &&
    Number.isFinite(entry.confidence) &&
    entry.confidence >= 0 &&
    entry.confidence <= 100
      ? entry.confidence.toFixed(2)
      : null;
  const [created] = await db
    .insert(legacyAnalysisHistory)
    .values({
      userId,
      skinType: String(entry.skinType || '').slice(0, 60),
      skinIssues: String(entry.skinIssues || '').slice(0, 240),
      result: String(entry.result || '').slice(0, 320),
      confidence,
      source: String(entry.source || 'ai').slice(0, 40),
    })
    .returning();
  return created;
}

async function deleteAnalysisHistoryEntry(userId, entryId) {
  const db = getDb();
  const [deleted] = await db
    .delete(legacyAnalysisHistory)
    .where(
      and(eq(legacyAnalysisHistory.id, entryId), eq(legacyAnalysisHistory.userId, userId))
    )
    .returning({ id: legacyAnalysisHistory.id });
  return Boolean(deleted);
}

async function clearAnalysisHistory(userId) {
  const db = getDb();
  const deleted = await db
    .delete(legacyAnalysisHistory)
    .where(eq(legacyAnalysisHistory.userId, userId))
    .returning({ id: legacyAnalysisHistory.id });
  return deleted.length;
}

module.exports = {
  getChecklist,
  replaceChecklist,
  getAnalysisHistory,
  addAnalysisHistoryEntry,
  deleteAnalysisHistoryEntry,
  clearAnalysisHistory,
};
