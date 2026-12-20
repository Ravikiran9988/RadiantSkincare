# Database Domain Mapping (Neon PostgreSQL 16.16)

> **Status:** `CURRENT + PROMPT 2–8 EXTENSIONS` | **Verified:** 2026-12-20 (`34115677`)

## 1. Current Two-Layer PostgreSQL Architecture

1. **Normalized Relational Schema (`Backend/db/schema/index.js` — `40` live tables via `drizzle/0000_daily_sauron.sql`):**
   - Already migrated & seeded on Neon `radiantskincare` (`52` ingredients, `140` formulation references, `340` M:N `product_ingredients` links, `15` content items, `8` challenges).
   - Backed by **`9` Drizzle repositories** in `Backend/db/repositories/` (`user`, `skin`, `hair`, `dashboard`, `catalog`, `routine`, `journal`, `assistant`, `admin`).
   - Verified `5/5` live via `Backend/tests/postgres.integration.test.js`.
2. **Runtime Cutover Layer (`drizzle/0001_app_records.sql` — `app_records` GIN-indexed JSONB table):**
   - Backs the `36` converted `Backend/models/*.js` files via `Backend/db/pgModel.js` so all `186` API endpoints run **100% on PostgreSQL with zero `mongoose` dependency**.
   - **Prompt 2 Goal:** Merge `34115677` into `main` (currently `origin/main` is at `9ae6f539`), then progressively switch route handlers from `pgModel` to direct normalized Drizzle repositories so `app_records` can eventually be retired.

## 2. Domain-to-Table Mapping (Existing 40 Tables)

| Domain | Existing PostgreSQL Tables | Ownership / Key Constraint |
|---|---|---|
| **Auth & Users** | `users`, `otp_verifications`, `legacy_checklist_items`, `legacy_analysis_history` | Unique lowercase `users.email`; `token_version` revocation; TTL `otp_verifications.expires_at` |
| **Skin Care** | `skin_profiles`, `skin_assessments`, `skincare_plans`, `legacy_submissions` | `user_id -> users.id ON DELETE CASCADE`; nullable numeric confidence |
| **Hair Care** | `hair_profiles`, `haircare_plans` | Separate from skin; unique `hair_profiles.user_id` |
| **Products & Ingredients** | `catalog_products`, `ingredients`, `product_ingredients`, `saved_products`, `saved_ingredient_analyses`, `saved_product_comparisons` | Unique `product_code` & `slug`; M:N PK `(product_id, ingredient_id)` |
| **Routines** | `routines`, `routine_steps`, `routine_logs`, `legacy_routines` | Unique `(user_id, step_id, date_key)` on `routine_logs` |
| **Shelf & Patch Tests** | `shelf_products`, `patch_test_records` | Separate `opened_date`, `printed_expiry_date`, `pao_months` |
| **Journal & Progress** | `journal_entries`, `daily_check_ins`, `personal_goals`, `product_experiences` | Unique `(user_id, check_in_type, date_key)` on `daily_check_ins` |
| **AI Assistant** | `ai_conversations`, `ai_messages`, `ai_feedback` | Strict `user_id` ownership FK; cascade delete |
| **Engagement & Notifications** | `content_items`, `content_versions`, `user_content_preferences`, `saved_content_items`, `challenge_definitions`, `user_challenge_participations`, `user_achievements`, `notifications`, `reminder_preferences` | Unique `(user_id, dedupe_key)` on `notifications` |
| **Admin & Settings** | `admin_audit_logs`, `platform_settings` | Append-only audit log (`actor_id` nullable on user delete) |

## 3. Proposed Incremental Tables (Missing — Prompts 3 & 8)

| New Table | Purpose | Prompt |
|---|---|---|
| `guest_sessions` | Temporary username-only sessions (`id`, `username`, `token_jti`, `expires_at`, `created_at`, `revoked_at`) | **Prompt 3** |
| `learning_courses` | Structured Skincare/Haircare/Ingredient Academy courses | **Prompt 8** |
| `learning_chapters` | Ordered chapters FK to `learning_courses` | **Prompt 8** |
| `learning_lessons` | Lessons (markdown, illustrated/video metadata) FK to `learning_chapters` | **Prompt 8** |
| `learning_quizzes` & `learning_quiz_attempts` | Knowledge checks & genuine server-graded scores | **Prompt 8** |
| `user_lesson_progress` | Unique `(user_id, lesson_id)` completion & last-viewed state | **Prompt 8** |
| `routine_templates` | Admin-curated reusable AM/PM/wash-day templates | **Prompt 7/8** |
| `feature_flags` | Managed rollout toggles (separate from general `platform_settings`) | **Prompt 8** |

## 4. MongoDB Status

- **Mongoose removed:** `mongoose` is NOT in `Backend/package.json`. `Backend/config/db.js`, `Backend/tests/mongodb.integration.test.js`, and `Backend/scripts/migrateMongoToPostgres.js` are deleted on branch `34115677`.
- **User data:** Project owner confirmed **zero real users in MongoDB**. No external Atlas cluster was deleted automatically.
