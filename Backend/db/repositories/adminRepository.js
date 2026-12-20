const { eq, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  adminAuditLogs,
  platformSettings,
  contentItems,
  challengeDefinitions,
} = require('../schema');

async function recordAuditLog({
  actorId = null,
  actorRole = null,
  action,
  targetType = null,
  targetId = null,
  metadata = {},
}) {
  const db = getDb();
  const [row] = await db
    .insert(adminAuditLogs)
    .values({ actorId, actorRole, action, targetType, targetId, metadata })
    .returning();
  return row;
}

async function listAuditLogs({ limit = 50 } = {}) {
  const db = getDb();
  return db
    .select()
    .from(adminAuditLogs)
    .orderBy(desc(adminAuditLogs.createdAt))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 200));
}

async function upsertPlatformSetting(key, value, updatedBy = null) {
  const db = getDb();
  const [row] = await db
    .insert(platformSettings)
    .values({ key, value, updatedBy, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: platformSettings.key,
      set: { value, updatedBy, updatedAt: new Date() },
    })
    .returning();
  return row;
}

async function getPlatformSetting(key) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(platformSettings)
    .where(eq(platformSettings.key, key))
    .limit(1);
  return row || null;
}

async function upsertContentItem(data) {
  const db = getDb();
  const [row] = await db
    .insert(contentItems)
    .values(data)
    .onConflictDoUpdate({
      target: contentItems.contentCode,
      set: {
        title: data.title,
        category: data.category,
        summary: data.summary,
        body: data.body,
        status: data.status,
        updatedAt: new Date(),
      },
    })
    .returning();
  return row;
}

async function upsertChallengeDefinition(data) {
  const db = getDb();
  const [row] = await db
    .insert(challengeDefinitions)
    .values(data)
    .onConflictDoUpdate({
      target: challengeDefinitions.challengeCode,
      set: {
        title: data.title,
        description: data.description,
        category: data.category,
        durationDays: data.durationDays,
        status: data.status,
      },
    })
    .returning();
  return row;
}

module.exports = {
  recordAuditLog,
  listAuditLogs,
  upsertPlatformSetting,
  getPlatformSetting,
  upsertContentItem,
  upsertChallengeDefinition,
};
