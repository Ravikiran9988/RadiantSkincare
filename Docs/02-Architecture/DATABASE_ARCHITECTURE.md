# Database Architecture

> **Status:** Current runtime uses Neon PostgreSQL and Drizzle ORM.  
> **Last verified:** 1 January 2027.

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

The `users` table is the **single canonical account identity store**. It owns UUIDs, normalized unique email addresses, password hashes, roles, verification state, token versions, suspension state, onboarding, preferences, privacy settings, and admin permissions.

`Backend/models/User1.js` remains as a compatibility model for existing route/service interfaces, but it now reads and writes the same `users` table through the PostgreSQL model adapter. Non-normalized legacy profile fields are stored in `users.legacy_profile`; they are not a second user identity or a second account store.

OTP verification and recovery state is stored in the normalized `otp_verifications` table. The `Otp` compatibility model uses that same table. Email/purpose uniqueness and atomic attempt limits are enforced in PostgreSQL.

Other typed domain tables use `users.id` as their user foreign key where applicable. Existing model-oriented domain records may continue to use `app_records`, but `User1` and `Otp` are no longer stored there after migration `0006_canonical_users_identity.sql`.

The canonical identity cutover migration backfills existing `User1` and unexpired `Otp` records. It deliberately stops if legacy User1 IDs are not UUIDs or if normalized email duplicates/missing credentials are detected; resolve those records before retrying rather than silently remapping account ownership.

## Verified schema inventory (1 January 2027)

- `Backend/db/schema/index.js` exports **65 Drizzle `pgTable` declarations**.
- The connected Neon `radiantskincare` database reports **66 public base tables**.
- The extra table is `public.app_records`, which is intentionally managed by `Backend/db/pgModel.js` as the generic persistence layer for compatibility models. It is not a missing Drizzle declaration or an untracked schema migration.
- The other 65 public tables match the Drizzle declarations. The separate `drizzle.__drizzle_migrations` table is in the `drizzle` schema and is not part of the public-table count.

The inventory is a read-only snapshot. Re-run the catalog query after future schema migrations; do not drop `app_records` or alter compatibility storage merely to make the two counts equal.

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
