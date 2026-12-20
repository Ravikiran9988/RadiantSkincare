# RadiantSkincare — MongoDB to Neon PostgreSQL Migration Plan (Task 10E)

> **Status:** `BLOCKED ON EXTERNAL PREREQUISITES` (PR 1: Blueprint & Planning Complete; live schema cutover NOT started)  
> **Branch:** `feature/task-10e-neon-postgres-migration` (from `main` at `380e4da`)  
> **Date:** 2026-12-20  
> **Target Stack:** React 19 + Vite (Vercel) · Node.js + Express 5 (Render) · **Lakebase Postgres on Neon** (`pg` + Drizzle ORM in JavaScript + `drizzle-kit`)

---

## 1. Verified Prerequisites & Blockers (Honest Status)

| Prerequisite | Status | Verified Detail |
|---|---|---|
| **Official Neon Agent Skills** | `DONE` | Cloned `https://github.com/neondatabase/agent-skills` to session scratch and read `plugins/antigravity/skills/neon/SKILL.md` and `neon-postgres/SKILL.md`. |
| **Neon CLI / Auth / Credentials** | `BLOCKED` | `neon` / `neonctl` not installed; no `NEON_API_KEY`, `DATABASE_URL`, or `DATABASE_URL_UNPOOLED` present. Unattended browser login is prohibited. |
| **Existing MongoDB Data Audit** | `BLOCKED` | Read-only collection count check against `Backend/.env`'s `MONGO_URI` failed with `MongooseServerSelectionError`. Must verify deployed Atlas/production collections are empty before any cutover. |
| **Local PostgreSQL / Docker** | `BLOCKED` | Neither `psql` nor `docker` is installed locally for running real PostgreSQL integration tests before removing MongoDB. |

**Safety decision:** Do **not** remove `mongoose`, `MONGO_URI`, or working MongoDB models until (a) deployed MongoDB counts are verified, (b) Neon project + pooled/direct URLs exist, and (c) PostgreSQL 16 integration tests pass in CI.

---

## 2. Verified Current MongoDB Footprint

Inspected directly from `main` (`380e4da`):

- **`36` Mongoose models** (`Backend/models/*.js`)
- **`17` Express route modules** (`Backend/routes/*.js`)
- **`51` backend service files** (`Backend/services/**/*.js`)
- **`15` backend test files** (`Backend/tests/*.test.js`, including `mongodb.integration.test.js`)
- **`84` files** importing `mongoose` or `models/`
- **Config / Scripts / CI / Deploy referencing `MONGO_URI`:**
  - `Backend/config/db.js`, `Backend/config/env.js`, `Backend/scripts/bootstrapSuperAdmin.js`
  - `render.yaml`, `.github/workflows/ci.yml` (`mongo:7` service)

---

## 3. Recommended PostgreSQL Stack (JavaScript-Native, Zero TS Rewrite)

- **Driver:** `pg` (`node-postgres`) — matches the official `neon-postgres` skill recommendation for long-running Node/Express servers (reuses a managed connection pool across requests on Render).
- **ORM / Query Layer:** **Drizzle ORM** (`drizzle-orm/node-postgres` + `pgTable` JS definitions) — lightweight, SQL-transparent, parameterised by default, zero TypeScript rewrite required, supports transactions, joins, JSONB, and clean `UUID` keys.
- **Migrations:** **`drizzle-kit`** (version-controlled SQL migrations in `Backend/drizzle/` executed against **`DATABASE_URL_UNPOOLED`** direct connection only).
- **Connection split:**
  - Runtime traffic: `DATABASE_URL` (**pooled**, `-pooler` hostname)
  - Migrations / `pg_dump` / admin DDL: `DATABASE_URL_UNPOOLED` (**direct**, non-pooled hostname)

---

## 4. Complete Model-to-Relational Schema Map (36 Mongoose Models)

| Domain | Existing Mongoose Models | Proposed PostgreSQL Tables | Key Normalization Notes |
|---|---|---|---|
| **A. Users, Auth & RBAC** | `User1`, `Otp` | `users`, `user_preferences`, `user_privacy_settings`, `user_onboarding`, `user_admin_permissions`, `otp_verifications`, `legacy_analysis_history`, `legacy_checklist_items` | Normalized lowercase unique email; `token_version` int for revocation; hashed OTPs w/ `expires_at` + atomic `attempts` update; role enum (`user`, `admin`, `super_admin`). |
| **B. Skin Intelligence** | `SkinProfile`, `SkinAssessment`, `SkincarePlan`, `UserSubmission` *(legacy)* | `skin_profiles`, `skin_assessments`, `skincare_plans`, `legacy_submissions` | FK `user_id -> users.id ON DELETE CASCADE`; nullable numeric confidence (`NUMERIC`, never coerced to `0`); JSONB for semi-structured model metadata & warnings. |
| **C. Haircare Intelligence** | `HairProfile`, `HaircarePlan` | `hair_profiles`, `haircare_plans` | Separate from skin tables; FK `user_id -> users.id ON DELETE CASCADE`. |
| **D. Product & Ingredient Catalog** | `CatalogProduct`, `IngredientRecord`, `SavedProductItem`, `SavedIngredientAnalysis`, `SavedProductComparison` | `catalog_products`, `ingredients`, `product_ingredients` *(M:N)*, `saved_products`, `saved_ingredient_analyses`, `saved_product_comparisons` | Supports Admin CMS curation while keeping non-branded `formulation_reference` seed reproducible; unique `(user_id, product_id)` bookmarks. |
| **E. Routine Management** | `TrackedRoutine`, `RoutineLog`, `Routine` *(legacy)* | `routines`, `routine_steps`, `routine_logs`, `legacy_routines` | Consolidate active tracking on `routines` + `routine_steps` (`step_order`) + unique `(user_id, step_id, date_key)` in `routine_logs`; keep `legacy_routines` read/compat only until deprecated. |
| **F. Product Shelf & Patch Tests** | `ShelfProduct`, `PatchTestRecord` | `shelf_products`, `patch_test_records` | Separate `printed_expiry_date` and `opened_date` + `pao_months` (never invent expiry). |
| **G. Journal & Progress** | `BeautyJournalEntry`, `DailyCheckIn`, `PersonalGoal`, `ProductExperience` | `journal_entries`, `daily_check_ins`, `personal_goals`, `product_experiences` | Unique `(user_id, check_in_type, date_key)` on `daily_check_ins`; no image blobs in Postgres. |
| **H. AI Beauty Assistant** | `AssistantConversation`, `AssistantFeedback` | `ai_conversations`, `ai_messages`, `ai_feedback` | Strict `user_id` ownership FK; cascade delete messages/feedback when conversation or account deletes. |
| **I. Engagement & Notifications** | `ContentItem`, `ContentVersion`, `UserContentPreference`, `SavedContentItem`, `ChallengeDefinition`, `UserChallengeParticipation`, `UserAchievement`, `InAppNotification`, `ReminderPreference` | `content_items`, `content_versions`, `user_content_preferences`, `saved_content_items`, `challenge_definitions`, `user_challenge_participations`, `user_achievements`, `notifications`, `reminder_preferences` | Unique `(user_id, dedupe_key)` on `notifications` for idempotent reminders; `content_versions` FK to `content_items`. |
| **J. Admin & Settings** | `AuditLog`, `PlatformSetting` | `admin_audit_logs`, `platform_settings` | Immutable append-only audit log (`actor_id` nullable on user deletion); strict settings key allowlist. |
| **Unused / Audit** | `DashboardData` | *(verify unused before dropping)* | Confirm zero runtime references in PR 2 before omitting. |

**API Compatibility Rule:** Use `UUID` primary keys internally (`gen_random_uuid()`), expose opaque string `id` (and alias `_id` only if a frontend caller strictly requires it during transition), preserve every HTTP method, route path, status code, error shape, JWT claim (`id`, `role`, `tokenVersion`), and pagination contract.

---

## 5. Multi-PR Execution Strategy (Safe & Reviewable)

Because `84` files touch Mongoose, execute as **6 reviewable, independently testable PRs**:

1. **PR 1 (Current — Task 10E):** `POSTGRESQL_MIGRATION_PLAN.md` + `NEON_POSTGRESQL_SETUP.md` (no runtime break).
2. **PR 2 — Postgres Foundation & Auth/RBAC:** Add `pg`, `drizzle-orm`, `drizzle-kit`; create `Backend/db/pool.js`, `Backend/db/schema/index.js`, initial SQL migrations (`0001_init.sql`), `db:migrate` / `db:seed` scripts; migrate `users`, `otp_verifications`, `admin_audit_logs`, `auth.js`, `middleware/auth.js`, `bootstrapSuperAdmin.js`, `/ready` (`SELECT 1`).
3. **PR 3 — Core Skin, Hair & Dashboard Modules:** Migrate `skin_*`, `hair_*`, `dashboardRoutes.js` (checklist, history CRUD/export), `submission.js`.
4. **PR 4 — Catalog, Ingredients, Routines & Shelf:** Migrate `catalog_products`, `ingredients`, `saved_*`, `routines`, `routine_steps`, `routine_logs`, `shelf_products`, `patch_test_records`, idempotent catalog/ingredient seed script.
5. **PR 5 — Journal, Engagement, CMS & AI Assistant:** Migrate `journal_*`, `daily_check_ins`, `personal_goals`, `content_*`, `challenges`, `achievements`, `notifications`, `ai_conversations`, `ai_messages`, `ai_feedback`, `platform_settings`.
6. **PR 6 — Test Suite, CI Cutover & MongoDB Removal:** Replace `mongo:7` with `postgres:16` in `.github/workflows/ci.yml`, replace `mongodb.integration.test.js` with `postgres.integration.test.js` (testing migrations from clean DB, auth, isolation across all domains, transactions/rollbacks, `/ready` 503 when disconnected), update `render.yaml` (`DATABASE_URL` + `DATABASE_URL_UNPOOLED`), remove `mongoose` from `Backend/package.json`, update `README.md` / `PRODUCTION_READINESS.md`.

---

## 6. Rollback & Cutover Sequence

1. Verify deployed MongoDB collections are empty (or export backup snapshot) — **never drop MongoDB automatically**.
2. Create Neon project + `dev` branch, run `drizzle-kit migrate` on `dev` using `DATABASE_URL_UNPOOLED`.
3. Run full CI suite against fresh PostgreSQL 16 + staging smoke tests against Neon `dev`.
4. Configure `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) on Render; run migration release step; deploy backend; verify `/ready` returns `200` and auth/skin/routine/journal/assistant flows work end-to-end.
5. **Rollback:** Restore the previous Render deployment commit + `MONGO_URI` env var (no destructive MongoDB operation performed).
