require('dotenv').config();

// Schema migrations MUST use the direct (unpooled) connection string.
const directUrl = (process.env.DATABASE_URL_UNPOOLED || '').trim();
if (!directUrl) {
  console.warn('Warning: DATABASE_URL_UNPOOLED is not set. Set it before running drizzle-kit migrate.');
}

/** @type {import("drizzle-kit").Config} */
module.exports = {
  schema: './db/schema/index.js',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: directUrl,
  },
  strict: true,
  verbose: false,
};
