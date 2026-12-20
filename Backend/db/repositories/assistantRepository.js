const { eq, and, asc, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const { aiConversations, aiMessages, aiFeedback } = require('../schema');

async function createConversation(userId, title = 'New Conversation') {
  const db = getDb();
  const [row] = await db
    .insert(aiConversations)
    .values({ userId, title: String(title || 'New Conversation').slice(0, 180) })
    .returning();
  return row;
}

async function listConversations(userId) {
  const db = getDb();
  return db
    .select()
    .from(aiConversations)
    .where(eq(aiConversations.userId, userId))
    .orderBy(desc(aiConversations.updatedAt));
}

async function getConversationForUser(userId, conversationId) {
  const db = getDb();
  const [conv] = await db
    .select()
    .from(aiConversations)
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
    .limit(1);
  if (!conv) return null;
  const messages = await db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conv.id))
    .orderBy(asc(aiMessages.createdAt));
  return { ...conv, messages };
}

async function appendMessage(userId, conversationId, msg) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [conv] = await tx
      .select({ id: aiConversations.id })
      .from(aiConversations)
      .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
      .limit(1);
    if (!conv) return null;
    const [created] = await tx
      .insert(aiMessages)
      .values({ conversationId, ...msg })
      .returning();
    await tx
      .update(aiConversations)
      .set({ updatedAt: new Date() })
      .where(eq(aiConversations.id, conversationId));
    return created;
  });
}

async function deleteConversation(userId, conversationId) {
  const db = getDb();
  const [deleted] = await db
    .delete(aiConversations)
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
    .returning({ id: aiConversations.id });
  return Boolean(deleted);
}

async function addFeedback(userId, data) {
  const db = getDb();
  const [row] = await db.insert(aiFeedback).values({ userId, ...data }).returning();
  return row;
}

module.exports = {
  createConversation,
  listConversations,
  getConversationForUser,
  appendMessage,
  deleteConversation,
  addFeedback,
};
