# MongoDB to Neon PostgreSQL Cutover Audit (Task 10E Phase 0)

> **Branch:** `feature/task-10e-neon-postgres-migration` (continuing from `486010e`)  
> **Neon Database:** `radiantskincare` (`PostgreSQL 16.16`, 40 tables live)  
> **Date:** 2026-12-20

---

## 1. Verified Source-Code Inventory

| Layer | Count | Notes |
|---|---|---|
| Mongoose Models (`Backend/models/*.js`) | `36` | `DashboardData` verified unused candidate; `Routine`, `UserSubmission`, `User1.routineChecklist`, `User1.analysisHistory` retained as compat tables |
| Express Route Files (`Backend/routes/*.js`) | `17` | `16` import Mongoose models; `weather.js` has `0` DB imports |
| Services importing models | `18` | `analyticsService`, `auditService`, `permissions`, `orchestrator`, `assistantOrchestrator`, `knowledgeRetrievalService`, `hairManualAssessmentService`, `hairProfileService`, `haircarePlanService`, `catalogSchema`, `reminderService`, `routineService`, `timezoneUtils`, `imageStorageService`, `skinAssessmentSerializer`, `skinManualAssessmentService`, `skinProfileService`, `skincarePlanService` |
| Backend Tests | `15` | `14` unit/mock tests + `mongodb.integration.test.js` (to be replaced by `postgres.integration.test.js`) |
| PostgreSQL Foundation (`Backend/db/`) | Live | `pool.js`, `schema/index.js` (`40` tables), `drizzle/0000_daily_sauron.sql`, `migratePostgres.js`, `verifyNeon.js` |

---

## 2. Complete Collection-to-Table Mapping

- **Auth / Users / RBAC:** `User1` → `users` + `legacy_checklist_items` + `legacy_analysis_history` · `Otp` → `otp_verifications`
- **Skin:** `SkinProfile` → `skin_profiles` · `SkinAssessment` → `skin_assessments` · `SkincarePlan` → `skincare_plans` · `UserSubmission` → `legacy_submissions`
- **Hair:** `HairProfile` → `hair_profiles` · `HaircarePlan` → `haircare_plans`
- **Catalog / Ingredients:** `CatalogProduct` → `catalog_products` · `IngredientRecord` → `ingredients` (+ `product_ingredients` M:N) · `SavedProductItem` → `saved_products` · `SavedIngredientAnalysis` → `saved_ingredient_analyses` · `SavedProductComparison` → `saved_product_comparisons`
- **Routines:** `TrackedRoutine` → `routines` + `routine_steps` · `RoutineLog` → `routine_logs` · `Routine` → `legacy_routines`
- **Shelf / Patch Tests:** `ShelfProduct` → `shelf_products` · `PatchTestRecord` → `patch_test_records`
- **Journal / Progress:** `BeautyJournalEntry` → `journal_entries` · `DailyCheckIn` → `daily_check_ins` · `PersonalGoal` → `personal_goals` · `ProductExperience` → `product_experiences`
- **AI Assistant:** `AssistantConversation` → `ai_conversations` + `ai_messages` · `AssistantFeedback` → `ai_feedback`
- **Engagement / Notifications:** `ContentItem` → `content_items` · `ContentVersion` → `content_versions` · `UserContentPreference` → `user_content_preferences` · `SavedContentItem` → `saved_content_items` · `ChallengeDefinition` → `challenge_definitions` · `UserChallengeParticipation` → `user_challenge_participations` · `UserAchievement` → `user_achievements` · `InAppNotification` → `notifications` · `ReminderPreference` → `reminder_preferences`
- **Admin / Settings:** `AuditLog` → `admin_audit_logs` · `PlatformSetting` → `platform_settings`

---

## 3. Data Migration, API & Security Risk Review

- **User Data Status:** Confirmed by project owner: **no users in MongoDB**. Reusable dry-run migration script `Backend/scripts/migrateMongoToPostgres.js` is still provided for safety & auditability.
- **API Compatibility:** Expose UUID PKs as opaque string `id` (and mirror `_id` where existing frontend callers read `item._id`). Preserve all paths, status codes, JWT claims (`id`, `role`, `tokenVersion`), pagination, and error shapes.
- **Security:** Parameterized Drizzle SQL throughout (SQL injection safe); unique lowercase emails; bcrypt password hashes; hashed OTPs with atomic `$lt maxAttempts` SQL guard; transactional account deletion cascading across all user-owned FKs (`ON DELETE CASCADE`); no credentials logged.
- **Rollback Strategy:** Do **not** delete MongoDB resources. Keep previous pre-cutover commit tag/PR available for immediate Render rollback if needed.
