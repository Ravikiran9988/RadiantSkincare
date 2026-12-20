const { Pool } = require('pg');
const { drizzle } = require('drizzle-orm/node-postgres');
const schema = require('./schema');

let pool = null;
let dbInstance = null;

function shouldUseSsl(connectionString) {
  const lower = String(connectionString || '').toLowerCase();
  if (lower.includes('sslmode=disable')) return false;
  if (lower.includes('sslmode=require') || lower.includes('neon.tech')) {
    return { rejectUnauthorized: true };
  }
  return false;
}

/**
 * Returns the singleton pooled pg.Pool configured from DATABASE_URL.
 * Never logs or exposes connection string credentials.
 */
function getPostgresPool(connectionStringOverride) {
  if (pool && !connectionStringOverride) return pool;

  const connectionString = (
    connectionStringOverride ||
    process.env.DATABASE_URL ||
    ''
  ).trim();

  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required for PostgreSQL.');
  }

  const max = Number(process.env.PG_POOL_MAX);
  const poolConfig = {
    connectionString,
    ssl: shouldUseSsl(connectionString),
    max: Number.isInteger(max) && max > 0 && max <= 50 ? max : 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };

  const created = new Pool(poolConfig);
  created.on('error', (err) => {
    // Emit only error name/code so credentials cannot leak into logs
    console.error('PostgreSQL pool idle error:', err?.code || err?.name || 'Error');
  });

  if (!connectionStringOverride) {
    pool = created;
  }
  return created;
}

function getDb() {
  if (!dbInstance) {
    dbInstance = drizzle(getPostgresPool(), { schema });
  }
  return dbInstance;
}

async function checkPostgresReady() {
  if (!(process.env.DATABASE_URL || '').trim()) {
    return { configured: false, ready: false };
  }
  try {
    const activePool = getPostgresPool();
    await activePool.query('SELECT 1 AS ok');
    return { configured: true, ready: true };
  } catch (err) {
    return {
      configured: true,
      ready: false,
      code: err?.code || err?.name || 'CONNECTION_ERROR',
    };
  }
}

async function closePostgresPool() {
  if (pool) {
    const closing = pool;
    pool = null;
    dbInstance = null;
    await closing.end();
  }
}

module.exports = {
  shouldUseSsl,
  getPostgresPool,
  getDb,
  checkPostgresReady,
  closePostgresPool,
};
