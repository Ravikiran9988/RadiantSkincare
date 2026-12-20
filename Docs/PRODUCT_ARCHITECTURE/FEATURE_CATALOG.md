# Feature Catalog & Status Matrix

> **Status:** `CURRENT + PROPOSED` | **Verified:** 2026-12-20

Status values: `EXISTING` (working & tested) · `PARTIAL` (exists with gaps) · `MISSING` (not yet built) · `PROPOSED` (planned Prompts 3–8).

| Domain | Feature | Status | Evidence / Target Prompt |
|---|---|---|---|
| **Auth** | Register, 6-digit OTP, resend cooldown, login, logout, forgot/reset password, email change OTP | `EXISTING` | `Backend/routes/auth.js` (`16` handlers), `auth.lifecycle.test.js` |
| **Auth** | Username-only Guest session (`guest` role, 24h TTL, Guest Dashboard) | `MISSING` | Target: **Prompt 3 & 5** |
| **Auth** | Unify `admin`/`super_admin` + `accountStatus` (`temporary`/`pending_verification`/`verified`/`suspended`) | `PARTIAL` | `adminPermissions[]` exists; full unification in **Prompt 3** |
| **Privacy** | Data export (`GET /api/user/export`), account deletion (`DELETE /api/user/account`) | `EXISTING` | `task10c.privacy.test.js` |
| **Skin Care** | AI-assisted screening, consent, `SkinProfile`, `SkinAssessment`, `SkincarePlan` | `EXISTING` | `ai.js`, `skincarePlan.js`, `recommendations.js` (live HF `UNVERIFIED`) |
| **Skin Care** | Dedicated Skin Care overview page + Skin Dashboard | `PARTIAL` | Logic exists; standalone `/skin` + `/skin/dashboard` in **Prompt 5–6** |
| **Hair Care** | `HairProfile`, guided manual quiz, guest preview, `HaircarePlan`, 15 beginner modules | `EXISTING` | `haircare.js`, `haircarePlan.js` (`0` verified haircare SKUs) |
| **Hair Care** | Dedicated Hair Care overview + Hair Dashboard + Hair journal/progress integration | `PARTIAL` | Target: **Prompt 5–6** |
| **Products** | `132` validated formulation references (`140` unified), search/filter/sort, compare, bookmarks | `EXISTING` | `Products.jsx`, `ProductIntelligence.jsx`, seeded in Neon |
| **Ingredients** | `52` curated ingredients, `22` compatibility rules, INCI decoder | `EXISTING` | `productIntelligence.js`, `product_ingredients` (`340` M:N links in Neon) |
| **Routines** | `TrackedRoutine`, builder, daily checklist, 14-day calendar, completion logs, reminders | `EXISTING` | `routineManagement.js` (`28` handlers), `RoutineHub.jsx` |
| **Shelf** | `ShelfProduct`, printed expiry vs PAO, `PatchTestRecord` | `EXISTING` | Inside `RoutineHub.jsx` |
| **Planner** | Combined Skin + Hair Personal Care Planner (`/planner`) | `MISSING` | Target: **Prompt 7** |
| **Journal** | `BeautyJournalEntry`, `DailyCheckIn`, `PersonalGoal`, `ProductExperience`, CSV/JSON export | `EXISTING` | `journalHub.js` (`16` handlers), `JournalHub.jsx` (photo journal deferred) |
| **Learning Hub** | Daily tips, feed, ingredient spotlights, `8` challenges, `8` achievements | `EXISTING` | `engagement.js` (`18` handlers), `DiscoverHub.jsx` |
| **Learning Hub** | Structured Academies, Courses, Chapters, Lessons, Quizzes & Learning Progress | `MISSING` | Target: **Prompt 8** |
| **AI Assistant** | RAG chat, citations, safety guards (blocks `DATABASE_URL`/`MONGO_URI`), confirmed actions, feedback | `EXISTING` | `assistant.js` (`11` handlers), `BeautyAssistant.jsx` (live HF LLM `UNVERIFIED`) |
| **Admin Portal** | RBAC consoles, user mgmt, CMS versioning, CSV export guard, XSS sanitizer, audit logs, settings | `EXISTING` | `admin.js` (`14`), `adminCms.js` (`17`), `AdminConsole.jsx`, `SuperAdminConsole.jsx` |
| **Admin Portal** | Guest session monitoring, Routine Templates UI, AI Config UI, Learning CMS UI, System Health UI | `MISSING` | Target: **Prompt 8** |
| **Database** | Neon PostgreSQL `16.16` (`40` Drizzle tables + `app_records`), zero Mongoose | `EXISTING` | Branch `feature/task-10e-neon-postgres-migration` (`34115677`) |
