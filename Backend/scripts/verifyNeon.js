require('dotenv').config();
const { Client } = require('pg');
const { getPostgresPool, closePostgresPool, shouldUseSsl } = require('../db/pool');
const schema = require('../db/schema');

async function verifyNeon() {
  const pooledUrl = (process.env.DATABASE_URL || '').trim();
  const directUrl = (process.env.DATABASE_URL_UNPOOLED || '').trim();

  if (!pooledUrl || !directUrl) {
    throw new Error('Both DATABASE_URL and DATABASE_URL_UNPOOLED are required.');
  }

  console.log('DATABASE_URL is pooled (-pooler):', pooledUrl.includes('-pooler'));
  console.log('DATABASE_URL_UNPOOLED is direct:', !directUrl.includes('-pooler'));

  // 1. Pooled runtime check
  const pool = getPostgresPool();
  const poolRes = await pool.query('SELECT current_database() AS db, version() AS pg_version');
  console.log('Pooled connection OK. Database:', poolRes.rows[0].db);
  console.log('Postgres version:', String(poolRes.rows[0].pg_version).split(' ').slice(0, 2).join(' '));

  // 2. Verify all schema tables exist
  const expectedCount = Object.keys(schema).length;
  const tableRes = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name"
  );
  console.log(`Tables in public schema: ${tableRes.rows.length} (Drizzle exports: ${expectedCount})`);

  // 3. Transactional insert + rollback smoke test (leaves zero stray rows)
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ins = await client.query(
      "INSERT INTO users (username, email, password_hash, role, is_verified) VALUES ($1, $2, $3, 'user', false) RETURNING id",
      ['Neon Smoke Check', 'neon-smoke-check@invalid.local', 'not-a-real-hash']
    );
    if (!ins.rows[0]?.id) throw new Error('Transactional insert returned no UUID');
    await client.query('ROLLBACK');
    console.log('Transactional INSERT + ROLLBACK smoke test OK (zero rows persisted).');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  // 4. Direct connection check
  const direct = new Client({
    connectionString: directUrl,
    ssl: shouldUseSsl(directUrl),
    connectionTimeoutMillis: 15000,
  });
  await direct.connect();
  try {
    await direct.query('SELECT 1 AS ok');
    console.log('Direct connection OK.');
  } finally {
    await direct.end();
  }

  await closePostgresPool();
}

verifyNeon().catch(async (err) => {
  await closePostgresPool().catch(() => {});
  console.error('Neon verification failed:', err?.code || '', err?.message || 'Unknown error');
  process.exit(1);
});
