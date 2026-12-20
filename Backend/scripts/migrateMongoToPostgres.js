/**
 * Safe, repeatable, dry-run-by-default MongoDB -> Neon PostgreSQL migration utility.
 *
 * - Never prints passwords, OTPs, tokens, connection strings, or personal journal text.
 * - Maintains an explicit MongoDB _id -> PostgreSQL UUID mapping inside a single run.
 * - Supports --dry-run (default) and --execute flags.
 * - Never deletes or modifies MongoDB collections.
 *
 * Usage:
 *   node scripts/migrateMongoToPostgres.js             # dry-run count check
 *   node scripts/migrateMongoToPostgres.js --execute   # apply idempotent inserts
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { eq } = require('drizzle-orm');
const { getDb, closePostgresPool } = require('../db/pool');
const { users } = require('../db/schema');

const EXECUTE = process.argv.includes('--execute');

async function run() {
  const mongoUri = (process.env.MONGO_URI || '').trim();
  const pgUrl = (process.env.DATABASE_URL || '').trim();

  if (!mongoUri) {
    console.log('MONGO_URI not set — no source MongoDB database to inspect. Exiting cleanly.');
    return;
  }
  if (!pgUrl) {
    throw new Error('DATABASE_URL is required.');
  }

  console.log(`Mode: ${EXECUTE ? 'EXECUTE (idempotent inserts)' : 'DRY-RUN (read-only)'}`);

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
  } catch (err) {
    console.log('Source MongoDB unreachable:', err?.name || 'ConnectionError');
    console.log('No changes made to PostgreSQL.');
    return;
  }

  const db = mongoose.connection.db;
  const cols = await db.listCollections().toArray();
  const summary = [];
  for (const c of cols.sort((a, b) => a.name.localeCompare(b.name))) {
    const count = await db.collection(c.name).countDocuments();
    summary.push({ collection: c.name, sourceCount: count });
  }

  console.log('Source MongoDB collection counts:');
  for (const row of summary) {
    console.log(`  - ${row.collection}: ${row.sourceCount}`);
  }

  const userCol = cols.find((c) => c.name.toLowerCase() === 'user1s' || c.name.toLowerCase() === 'users');
  const userDocs = userCol ? await db.collection(userCol.name).find({}).toArray() : [];

  if (userDocs.length === 0) {
    console.log('No user documents found in MongoDB. Data transfer skipped safely.');
    return;
  }

  if (!EXECUTE) {
    console.log(`Dry-run complete. Re-run with --execute to migrate ${userDocs.length} user record(s).`);
    return;
  }

  const pgDb = getDb();
  const idMap = new Map();
  let insertedUsers = 0;
  let skippedUsers = 0;

  for (const doc of userDocs) {
    const email = String(doc.email || '').trim().toLowerCase();
    if (!email || !doc.password) {
      skippedUsers += 1;
      continue;
    }
    const [existing] = await pgDb.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      idMap.set(String(doc._id), existing.id);
      skippedUsers += 1;
      continue;
    }
    const [created] = await pgDb
      .insert(users)
      .values({
        username: String(doc.username || 'Member').slice(0, 80),
        email,
        passwordHash: String(doc.password),
        role: ['user', 'admin', 'super_admin'].includes(doc.role) ? doc.role : 'user',
        adminPermissions: Array.isArray(doc.adminPermissions) ? doc.adminPermissions : [],
        isVerified: Boolean(doc.isVerified),
        tokenVersion: Number.isInteger(doc.tokenVersion) ? doc.tokenVersion : 0,
        onboarding: doc.onboarding || { completed: false, skipped: false, completedAt: null },
        preferences: doc.preferences || {},
        privacy: doc.privacy || {},
      })
      .returning({ id: users.id });
    idMap.set(String(doc._id), created.id);
    insertedUsers += 1;
  }

  console.log('Migration summary:', {
    mappedUsers: idMap.size,
    insertedUsers,
    skippedUsers,
  });
}

run()
  .catch((err) => {
    console.error('Data migration failed:', err?.code || '', err?.message || 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
    await closePostgresPool().catch(() => {});
  });
