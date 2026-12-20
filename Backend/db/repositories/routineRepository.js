const { eq, and, asc, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  routines,
  routineSteps,
  routineLogs,
  shelfProducts,
  patchTestRecords,
  notifications,
} = require('../schema');

async function createRoutineWithSteps(userId, routineData, steps = []) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [routine] = await tx
      .insert(routines)
      .values({ userId, ...routineData })
      .returning();
    let createdSteps = [];
    if (steps.length > 0) {
      createdSteps = await tx
        .insert(routineSteps)
        .values(
          steps.map((s, idx) => ({
            routineId: routine.id,
            stepOrder: typeof s.stepOrder === 'number' ? s.stepOrder : idx,
            stepName: String(s.stepName || '').slice(0, 160),
            category: s.category || null,
            productRef: s.productRef || null,
            instructions: s.instructions || null,
            frequency: s.frequency || null,
            precautions: s.precautions || null,
          }))
        )
        .returning();
    }
    return { routine, steps: createdSteps };
  });
}

async function listRoutines(userId) {
  const db = getDb();
  return db
    .select()
    .from(routines)
    .where(eq(routines.userId, userId))
    .orderBy(desc(routines.createdAt));
}

async function getRoutineSteps(routineId) {
  const db = getDb();
  return db
    .select()
    .from(routineSteps)
    .where(eq(routineSteps.routineId, routineId))
    .orderBy(asc(routineSteps.stepOrder));
}

async function toggleRoutineLog(userId, { routineId, stepId, dateKey, completed, notes = null }) {
  const db = getDb();
  const [row] = await db
    .insert(routineLogs)
    .values({ userId, routineId, stepId, dateKey, completed: Boolean(completed), notes })
    .onConflictDoUpdate({
      target: [routineLogs.userId, routineLogs.stepId, routineLogs.dateKey],
      set: { completed: Boolean(completed), notes, loggedAt: new Date() },
    })
    .returning();
  return row;
}

async function addShelfProduct(userId, data) {
  const db = getDb();
  const [row] = await db.insert(shelfProducts).values({ userId, ...data }).returning();
  return row;
}

async function listShelfProducts(userId) {
  const db = getDb();
  return db
    .select()
    .from(shelfProducts)
    .where(eq(shelfProducts.userId, userId))
    .orderBy(desc(shelfProducts.createdAt));
}

async function addPatchTest(userId, data) {
  const db = getDb();
  const [row] = await db.insert(patchTestRecords).values({ userId, ...data }).returning();
  return row;
}

async function createNotificationIdempotent(userId, data) {
  const db = getDb();
  const [row] = await db
    .insert(notifications)
    .values({ userId, ...data })
    .onConflictDoNothing()
    .returning();
  return row || null;
}

module.exports = {
  createRoutineWithSteps,
  listRoutines,
  getRoutineSteps,
  toggleRoutineLog,
  addShelfProduct,
  listShelfProducts,
  addPatchTest,
  createNotificationIdempotent,
};
