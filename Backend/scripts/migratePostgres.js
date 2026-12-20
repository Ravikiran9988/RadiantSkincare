require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { drizzle } = require('drizzle-orm/node-postgres');
const { migrate } = require('drizzle-orm/node-postgres/migrator');
const { shouldUseSsl } = require('../db/pool');

async function runMigrations() {
  const directUrl = (process.env.DATABASE_URL_UNPOOLED || '').trim();
  if (!directUrl) {
    throw new Error('DATABASE_URL_UNPOOLED is required to run schema migrations.');
  }
  if (directUrl.includes('-pooler')) {
    throw new Error(
      'Refusing to run migrations against a pooled (-pooler) Neon connection. Use DATABASE_URL_UNPOOLED.'
    );
  }

  const client = new Client({
    connectionString: directUrl,
    ssl: shouldUseSsl(directUrl),
    connectionTimeoutMillis: 15000,
  });

  await client.connect();
  try {
    const db = drizzle(client);
    const migrationsFolder = path.join(__dirname, '..', 'drizzle');
    await migrate(db, { migrationsFolder });
    // Ensure app_records runtime table is also present idempotently
    const appRecordsSql = path.join(migrationsFolder, '0001_app_records.sql');
    if (fs.existsSync(appRecordsSql)) {
      await client.query(fs.readFileSync(appRecordsSql, 'utf8'));
    }
    console.log('PostgreSQL migrations applied successfully.');
  } finally {
    await client.end();
  }
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err?.code || '', err?.message || 'Unknown error');
  process.exit(1);
});
