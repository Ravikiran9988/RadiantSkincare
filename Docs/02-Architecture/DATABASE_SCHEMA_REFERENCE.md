# Database Schema Reference

> **Status:** Current PostgreSQL schema reference.  
> **Last verified:** 1 January 2027 against `main` commit `4b79aa4` and the connected Neon `radiantskincare` database.

## Source of truth

The active runtime uses Neon PostgreSQL 16, the `pg` driver, and Drizzle ORM. The source files are:

- Drizzle table declarations: [`Backend/db/schema/index.js`](../../Backend/db/schema/index.js).
- Ordered SQL migrations: [`Backend/drizzle/`](../../Backend/drizzle/).
- Generic compatibility persistence: [`Backend/db/pgModel.js`](../../Backend/db/pgModel.js).
- Pool and Drizzle initialization: [`Backend/db/pool.js`](../../Backend/db/pool.js).

MongoDB collection names, Mongoose schemas, ObjectId field definitions, and MONGO_URI examples in older task documents are historical; they are not the active database schema.

## Verified table inventory

The active Drizzle schema exports **65** `pgTable` declarations. The Neon database contains **66 public base tables**. The difference is intentional:

| Inventory | Count | Explanation |
|---|---:|---|
| Public tables declared with Drizzle | 65 | Typed relational schema in `Backend/db/schema/index.js` |
| Additional public table | 1 | `app_records`, managed by the generic PostgreSQL model adapter |
| Total public base tables | 66 | Verified on Neon, 1 January 2027 |

The migration bookkeeping table `drizzle.__drizzle_migrations` is in the separate `drizzle` schema, so it is not included in the 66 public-table count. Do not add an artificial Drizzle declaration or drop `app_records` just to equalize these numbers.

## Identity, authentication, and authorization

### `users`

The `users` table is the single canonical account identity store. Its principal fields include:

- UUID primary key, username, normalized-unique email, and bcrypt password hash.
- Role constrained to `user` or `admin`.
- Admin permission data, verification and suspension state, and `token_version`.
- Pending email, last login, onboarding, preferences, and privacy settings.
- Created/updated timestamps.

The browser cannot assign its own role or admin permissions. Authentication validates the JWT (HS256, issuer, audience, expiry), reloads the account from PostgreSQL, checks suspension and token version, and uses the database role as authoritative.

### `otp_verifications`

Stores OTP hashes by email and purpose with expiry, attempt count, resend timestamp, and a unique email/purpose constraint. OTP is not a mandatory registration gate; it is used by optional verification and protected account flows such as password recovery and email changes.

### Compatibility models

`Backend/models/User1.js` and the OTP compatibility model preserve route/service interfaces while reading and writing the canonical PostgreSQL tables. They do not imply MongoDB or a second account store.

## Domain tables

The typed schema is grouped by product domain. The table names below are the PostgreSQL names, not historical Mongoose collection names.

| Domain | Representative tables |
|---|---|
| Skin assessment and plans | `skin_profiles`, `skin_assessments`, `skincare_plans`, `legacy_analysis_history` |
| Hair assessment and plans | `hair_profiles`, `haircare_plans` |
| Product and ingredient intelligence | `catalog_products`, `ingredients`, `product_ingredients`, `saved_products`, `saved_ingredient_analyses`, `saved_product_comparisons` |
| Routines and personal tracking | `routines`, `routine_steps`, `routine_logs`, `shelf_products`, `patch_test_records` |
| Journal and wellbeing tracking | `journal_entries`, `daily_check_ins`, `personal_goals`, `product_experiences` |
| Discovery and engagement | `content_items`, `content_versions`, `saved_content_items`, `challenge_definitions`, `user_challenge_participations`, `user_achievements`, `notifications` |
| Learning Hub | `learning_academies`, `learning_paths`, `learning_courses`, `learning_chapters`, `learning_lessons`, `learning_quizzes`, `learning_flashcards`, progress/bookmark/note/badge/activity tables |
| AI assistant | `ai_conversations`, `ai_messages`, `ai_feedback` |
| Administration and platform controls | `admin_audit_logs`, `platform_settings`, `feature_flags`, `migration_audit_records` |
| Generic compatibility storage | `app_records` (managed by `pgModel.js`) |

The schema also contains `guest_sessions` as a compatibility table. It does not create a third authenticated application role or override the product's current User/Admin account model.

## RAG V3 tables

The active RAG persistence layer is composed of:

- `rag_knowledge_records`: canonical knowledge records, domain, source/evidence metadata, verification status, version, and content hash.
- `rag_knowledge_chunks`: retrieval chunks, domain/status, text, and PostgreSQL `search_tsv` (`tsvector`) field with a GIN search index.
- `rag_ingestion_jobs`: full-reindex job status, processed/upserted/skipped counts, chunk counts, metadata, timestamps, and error summary.

The optional embedding metadata fields are `embedding_model`, `embedding_version`, and `embedding_json` (`jsonb`). The active schema does not define a PostgreSQL `vector` column; pgvector semantic retrieval must not be described as deployed.

**Verified Neon snapshot (1 January 2027):** 676 knowledge records, 923 chunks, and 2 recorded full-reindex jobs; the latest job completed successfully. See [RAG V3 Architecture](../04-AI-Intelligence/RAG_V3_ARCHITECTURE.md) and [RAG V3 Evaluation Report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md).

## Reference data snapshot

The verified Neon catalogue contained:

- 318 catalogue/formulation-reference entries: 210 skincare, 24 everyday essentials, and 84 haircare.
- 231 ingredient records and 1,029 product/ingredient links.
- Learning Hub: 6 academies, 9 paths, 56 courses, 112 chapters, 280 lessons, 56 quizzes, 12 flashcard decks, 96 flashcards, and 14 badge definitions.

These are snapshots from 1 January 2027, not hard-coded schema constraints. The seed scripts and verification scripts are the operational source of truth.

## Migrations and safe verification

From `Backend`:

~~~bash
npm run db:migrate
npm run db:seed
npm run db:verify
npm run db:verify-catalog
~~~

Use `DATABASE_URL_UNPOOLED` (direct Neon connection) for migrations and `DATABASE_URL` (pooled connection) for runtime requests. The Render service does not run migrations automatically at application startup; follow the controlled release procedure in [Production Readiness](../08-Deployment-Operations/PRODUCTION_READINESS.md).

Integration tests must run against a disposable PostgreSQL database or a dedicated Neon branch. Never run test suites, seeds, or destructive migrations against production user data without an explicit release procedure.
