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
    // Apply incremental idempotent SQL extensions in order
    for (const file of [
      '0001_app_records.sql',
      '0002_prompt2_domains.sql',
      '0003_learning_hub_expansion.sql',
      '0004_learning_hub_upgrade.sql',
      '0005_auth_constraints_and_indexes.sql',
      '0006_canonical_users_identity.sql',
      '0007_rag_v3_knowledge_fts.sql',
      '0008_rag_v4_assistant_identity.sql',
    ]) {
      const sqlPath = path.join(migrationsFolder, file);
      if (fs.existsSync(sqlPath)) {
        await client.query(fs.readFileSync(sqlPath, 'utf8'));
      }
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
