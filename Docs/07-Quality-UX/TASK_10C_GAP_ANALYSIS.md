# Task 10C — Codebase Gap Analysis & Execution Plan

> **Branch:** `feature/task-10c-remaining-features-production-readiness` (branched from `main` at `3660f9f`)  
> **Date:** 2026-12-20  
> **Scope:** Functional completeness, privacy lifecycle, security/dependency review, operational readiness, deployment configuration, and evidence-based documentation reconciliation.  
> **Excludes:** Full visual redesign (deferred to separate Beginner-Friendly UI/UX Audit), medical diagnosis/telehealth, e-commerce/checkout/payments.

---

## 1. Fresh Baseline Summary (Verified from Source)

- **Git baseline:** `main` fast-forwarded to `3660f9f` (includes Task 10A PR #15, Task 10B PR #16, and README refresh PR #17).
- **Backend tests:** `132 passed / 0 failed / 1 skipped` locally (`RUN_MONGO_INTEGRATION` enabled in CI against MongoDB 7).
- **Frontend checks:** ESLint `0` errors/warnings · `validateProducts.js` `132` products PASS · `testRecommender.js` PASS · Vite build `0` errors (`dist/assets/index-*.js` ~`660 kB` chunk warning).
- **Dependencies (`npm audit`):**
  - Backend: `9` vulnerabilities (`3 critical`, `4 high`, `2 moderate`) — `body-parser`, `jws`, `mongodb`, `mongoose`, `nodemailer`, etc.
  - Frontend: `23` vulnerabilities (`3 critical`, `13 high`, `4 moderate`, `3 low`) — `vite`, `react-router`, `react-router-dom`, `rollup`, `source-map-js`, etc.

---

## 2. Existing Implementation vs. Verified Gaps

| Module | Actual Status in `main` (`3660f9f`) | Real Gap Identified | Task 10C Action |
|---|---|---|---|
| **Auth & Account Lifecycle** | `DONE` (14 routes in `Backend/routes/auth.js`: register, verify-otp, resend-otp, login, logout, forgot/reset password, me, update-profile, privacy, onboarding, email change + OTP, change-password) | Missing **`GET /api/user/export`** and **`DELETE /api/user/account`** (`RS-114` / `RS-142`) + Profile UI controls | **Implement** |
| **Skin Profile & Assessment** | `PARTIAL` (`SkinProfile`, `SkinAssessment`, `ai.js` w/ consent + memoryStorage + `imageStorageService`, `dashboardRoutes.js`) | Missing screening history **single delete**, **clear all**, and **CSV/JSON export** (`RS-023` / `RS-024`); live HF inference unverified (no live key) | **Implement** history CRUD/export; mark live HF `BLOCKED` |
| **Skincare Intelligence** | `DONE` (`recommendations.js` 6 routes, `skincarePlan.js` 8 routes, 10 beginner modules, weather proxy w/ bounded cache) | Live OpenWeatherMap unverified (no key) | Preserve; document live key blocker |
| **Haircare Intelligence** | `DONE` (`haircare.js` 12 routes, `haircarePlan.js` 8 routes, `HairProfile`, `HaircarePlan`, 15 beginner modules) | `0` verified haircare retail SKUs in catalog (honest empty state) | Preserve; document honest catalog state |
| **Product & Ingredient Intelligence** | `DONE` (`productIntelligence.js` 19 routes, 140 formulation references, 52 ingredients, 22 compatibility rules) | URL filter sync optional; `0` verified retail brands/prices/links | Preserve; no fabricated data |
| **Routine Management** | `DONE` (`routineManagement.js` 28 routes, `TrackedRoutine`, `RoutineLog`, calendar, reminders) | Legacy `Routine.js` / `/api/routine` (2 routes) coexists for backward compatibility | Preserve both; document migration note (no destructive drop) |
| **Personal Product Shelf** | `DONE` (`ShelfProduct`, `expiryService.js`, `PatchTestRecord` inside `routineManagement.js` & `/routines`) | Live DB smoke test only via CI MongoDB 7 | Preserve |
| **Beauty Journal & Progress** | `DONE` (`journalHub.js` 15 routes, `BeautyJournalEntry`, `DailyCheckIn`, `PersonalGoal`, `ProductExperience`, Chart.js insights) | Missing **`GET /api/journal-hub/export`** (CSV/JSON); optional private photo journaling deferred pending object storage | **Implement** export; keep photo journal `DEFERRED` |
| **Discover & Learning** | `DONE` (`engagement.js` 18 routes, `/discover`, daily tips, personalized feed, 8 challenges, 8 achievements) | Live DB verification pending production | Preserve |
| **AI Beauty Assistant** | `DONE` (`assistant.js` 11 routes, `/assistant`, RAG, safetyGuard, confirmed actions, feedback) | Live HF LLM unverified (deterministic grounded local fallback active); streaming `DEFERRED` | Preserve |
| **Admin & Super-admin** | `DONE` (`admin.js` 14 routes, `adminCms.js` 17 routes, RBAC, `AuditLog`, `CmsManagementPanel.jsx`, CSV guard, XSS sanitizer) | Live production bootstrapSuperAdmin manual step | Preserve |
| **Privacy & Legal Docs** | `PARTIAL` (`DATA_PRIVACY_POLICY.md` outdated from 2026-12-19; no Terms of Use draft) | Refresh privacy policy references + add `TERMS_OF_USE_DRAFT.md` clearly marked for legal review | **Implement** drafts |
| **Deployment & SPA Config** | `NOT IMPLEMENTED` (no `vercel.json`, no `render.yaml`) | Missing SPA fallback rewrite & Render blueprint | **Implement** `Frontend/vercel.json` & `render.yaml` |
| **Observability** | `PARTIAL` (`logger.js`, `/health`, `/ready` 503 on disconnected DB) | Missing `X-Request-Id` correlation ID middleware | **Implement** lightweight middleware |
| **SEO / Crawler Hygiene** | `PARTIAL` (`Frontend/index.html` minimal) | Missing Open Graph meta, `robots.txt`, `sitemap.xml` | **Implement** |
| **Secrets & Rotation** | `BLOCKED` (manual rotation of historical `Backend/.env` at `bd8bfa8` cannot be done by agent) | Track `.env.example` safety; document manual rotation | Document clearly |

---

## 3. Execution Plan

1. **Phase A — Security & Blockers:** Inspect non-breaking `npm audit fix` dry-run, add `X-Request-Id` header middleware in `Backend/server.js`, add `Frontend/vercel.json` & `render.yaml`, add `GET /api/user/export` & `DELETE /api/user/account` with cascading cleanup + Profile UI.
2. **Phase B — Core Feature Completion:** Add screening history delete/clear/export in `dashboardRoutes.js` & `Dashboard.jsx`; add `GET /api/journal-hub/export` (JSON/CSV with OWASP formula-injection guard) in `journalHub.js`.
3. **Phase C — SEO & Legal Drafts:** Update `Frontend/index.html`, add `Frontend/public/robots.txt` & `Frontend/public/sitemap.xml`, add `Docs/05-Security-Privacy/TERMS_OF_USE_DRAFT.md` & refresh `DATA_PRIVACY_POLICY.md`.
4. **Phase D — Tests, Docs & PR:** Add `Backend/tests/task10c.privacy.test.js`, run full test/lint/build/validation suite, reconcile `IMPLEMENTATION_ROADMAP.md`, `PRODUCTION_READINESS.md`, `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, commit cleanly, push branch, and open PR without merging.
