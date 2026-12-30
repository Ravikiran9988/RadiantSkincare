# Database Architecture

> **Status:** Current runtime uses Neon PostgreSQL and Drizzle ORM.  
> **Last verified:** 30 December 2026.

## Database engine and connection

- **Database:** PostgreSQL 16, hosted on Neon for the deployed database environment.
- **Runtime driver:** pg connection pool.
- **ORM and migrations:** Drizzle ORM and Drizzle Kit.
- **Runtime connection:** DATABASE_URL (pooled Neon URL).
- **Migration connection:** DATABASE_URL_UNPOOLED (direct Neon URL).
- **Pool configuration:** PG_POOL_MAX, with a default pool size defined by Backend/db/pool.js.
- **Startup behavior:** Backend/server.js validates the environment and tests a PostgreSQL query before listening.
- **Readiness:** GET /ready performs a PostgreSQL readiness check and returns 503 when the database is unavailable.

MongoDB and Mongoose are not the active runtime persistence architecture. Older documents that describe MongoDB collections, Mongoose schemas, or MONGO_URI are historical and must not be used as setup instructions.

## Schema and model access

The backend contains Drizzle schema and migration definitions alongside a PostgreSQL-backed model adapter used by domain services and route handlers.

The application has two persistence patterns:

1. Typed relational tables managed through Drizzle migrations.
2. The app_records persistence adapter used by existing domain models, including User1, to preserve the current model-oriented service interfaces while storing records in PostgreSQL.

The current schema includes approximately 40 Drizzle-managed tables in addition to the app_records model store. Consult the checked-in schema and migration files for exact table names and current columns; do not infer a schema from legacy Mongoose documents.

## Important data domains

The PostgreSQL-backed application stores:
- User accounts, authentication state, preferences, and Admin permissions.
- Skin and hair profiles, assessments, plans, and screening history.
- Product and ingredient reference records and CMS-managed catalogue content.
- Routine definitions, routine logs, personal shelf entries, patch-test records, and notifications.
- Journal entries, check-ins, goals, and product-experience records.
- Discovery content, saved content, challenges, achievements, and learning records.
- Assistant conversations, feedback, and administrative audit/governance records.

## Migrations, seeding, and verification

From the Backend directory:

~~~bash
npm run db:migrate
npm run db:seed
npm run db:verify
~~~

The migration script uses DATABASE_URL_UNPOOLED when available. The runtime should use the pooled DATABASE_URL. Do not run schema changes automatically at application startup.

The CI pipeline provisions PostgreSQL 16, applies migrations, seeds deterministic reference data, checks the pool and readiness behavior, then runs unit, regression, and integration tests.

## Image handling

Skin image handling is separate from general relational records. The backend validates upload content, records consent, uses private storage handling, and supports immediate discard after inference through the default SKIN_IMAGE_RETENTION_DAYS setting of 0. Confirm the deployed storage driver and retention policy before enabling real user uploads.

## Operational safeguards

- Keep database URLs and credentials on the backend.
- Never expose either database URL through a VITE_ frontend variable.
- Use a disposable test database for integration tests.
- Never run tests, seeds, or destructive migrations against production data without an explicit release procedure.
- Configure and test automated backups and a successful restore drill before public launch.
- Use migrations for schema changes and review data migrations separately from application deployments.
