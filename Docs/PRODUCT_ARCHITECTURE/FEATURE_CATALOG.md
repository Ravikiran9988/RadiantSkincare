# Feature Catalog & Status Matrix

> **Status:** `PARTIALLY REVALIDATED` | **Verified:** 2026-12-30. Learning Hub rows are intentionally unchanged while the Learning Hub expansion is in progress.

Status values: `EXISTING` (working & tested) · `PARTIAL` (exists with gaps) · `MISSING` (not yet built) · `PROPOSED` (planned Prompts 3–8).

| Domain | Feature | Status | Evidence / Target Prompt |
|---|---|---|---|
| **Auth** | Register/login without mandatory OTP, logout, optional email verification, OTP-based password recovery and email change | `EXISTING` | `Backend/routes/auth.js`, `auth.lifecycle.test.js` |
| **Auth** | Guest role, guest sessions, guest dashboards, and guest-to-user conversion | `OUT_OF_SCOPE` | Product decision: only registered `user` and `admin` roles are allowed. |
| **Auth** | Two-role authorization model (`user` and `admin`) with governed Admin permissions | `EXISTING` | `Backend/models/User1.js`, `Backend/middleware/auth.js`, Admin governance tests |
| **Privacy** | Data export (`GET /api/user/export`), account deletion (`DELETE /api/user/account`) | `EXISTING` | `task10c.privacy.test.js` |
| **Skin Care** | AI-assisted screening, consent, `SkinProfile`, `SkinAssessment`, `SkincarePlan` | `EXISTING` | `ai.js`, `skincarePlan.js`, `recommendations.js` (live HF `UNVERIFIED`) |
| **Skin Care** | Dedicated Skin Care overview page + Skin Dashboard | `PARTIAL` | Logic exists; standalone `/skin` + `/skin/dashboard` in **Prompt 5–6** |
| **Hair Care** | `HairProfile`, guided manual assessment, `HaircarePlan`, haircare education, and 27 non-branded formulation references | `EXISTING` | `haircare.js`, `haircarePlan.js`, unified seeded catalogue; AI image assessment is not production-verified. |
| **Hair Care** | Dedicated Hair Care overview + Hair Dashboard + Hair journal/progress integration | `PARTIAL` | Target: **Prompt 5–6** |
| **Products** | `167` unified formulation references (132 skincare + 8 essentials + 27 haircare), search/filter/sort, compare, saved references | `EXISTING` | `Products.jsx`, `ProductIntelligence.jsx`, Neon PostgreSQL seed |
| **Ingredients** | `52` curated ingredients, `22` compatibility rules, INCI decoder | `EXISTING` | `productIntelligence.js`, `product_ingredients` (`340` M:N links in Neon) |
| **Routines** | `TrackedRoutine`, builder, daily checklist, 14-day calendar, completion logs, reminders | `EXISTING` | `routineManagement.js` (`28` handlers), `RoutineHub.jsx` |
| **Shelf** | `ShelfProduct`, printed expiry vs PAO, `PatchTestRecord` | `EXISTING` | Inside `RoutineHub.jsx` |
| **Planner** | Combined Skin + Hair Personal Care Planner (`/planner`) | `MISSING` | Target: **Prompt 7** |
| **Journal** | `BeautyJournalEntry`, `DailyCheckIn`, `PersonalGoal`, `ProductExperience`, CSV/JSON export | `EXISTING` | `journalHub.js` (`16` handlers), `JournalHub.jsx` (photo journal deferred) |
| **Learning Hub** | Daily tips, feed, ingredient spotlights, `8` challenges, `8` achievements | `EXISTING` | `engagement.js` (`18` handlers), `DiscoverHub.jsx` |
| **Learning Hub** | Structured Academies, Courses, Chapters, Lessons, Quizzes & Learning Progress | `MISSING` | Target: **Prompt 8** |
| **AI Assistant** | RAG chat, citations, safety guards (blocks `DATABASE_URL`/`MONGO_URI`), confirmed actions, feedback | `EXISTING` | `assistant.js` (`11` handlers), `BeautyAssistant.jsx` (live HF LLM `UNVERIFIED`) |
| **Admin Portal** | Single Admin workspace, user management, CMS versioning, CSV export guard, XSS sanitizer, audit logs, governance settings | `EXISTING` | `admin.js`, `adminCms.js`, `AdminConsole.jsx`; role boundary is `admin` only. |
| **Admin Portal** | Guest session monitoring, Routine Templates UI, AI Config UI, Learning CMS UI, System Health UI | `MISSING` | Target: **Prompt 8** |
| **Database** | Neon PostgreSQL (`40` Drizzle tables + `app_records` model adapter), no active Mongoose persistence | `EXISTING` | `Backend/db/`, Drizzle migrations, PostgreSQL integration tests |
