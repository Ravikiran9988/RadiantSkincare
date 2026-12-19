# Implementation Roadmap (Workstreams 0–16)

> **Status:** `PLANNED` (execution plans only — no implementation started under Task 00) | **Last Verified:** 2026-12-19

Each workstream specifies objective, scope, dependencies, existing code, planned changes, relevant files, testing requirements, acceptance criteria, and docs affected.

---

### WS 0 — Repository Audit and Documentation (`DONE` — Task 00)
- **Objective:** Establish verified baseline audit and permanent 11-area `Docs/` ecosystem + root `AGENTS.md`.
- **Existing / Output:** `Docs/00-Project-Brain` through `Docs/10-AI-Agent-Instructions`, root `AGENTS.md`, retained `Docs/DESIGN.md`, `ARCHITECTURE_AUDIT.md`, `SECURITY_AUDIT.md`.
- **Verification:** Link check, feature ID uniqueness, zero secrets, zero app code edits.

### WS 1 — Baseline Validation and Architecture Cleanup (`NEXT RECOMMENDED`)
- **Objective:** Fix all verified bugs, dead code, stale docs, and quick security/reliability issues before adding new features.
- **Dependencies:** WS 0.
- **Existing:** Commit `173547e` (`sendEmail.js:35`, `ai.js:16`, `dashboardRoutes.js:140`, `weather.js:7`, `api.js:34,79-83`, unused `Home.jsx`, `DashboardData.js`, empty `controllers/`, stale `README.md`, `.gitignore` `model1/model2` lines).
- **Planned Changes:** Fix `sendEmail.js` placeholder guard + Resend→SMTP error fallback & email regex on `/resend-otp`; move `ai.js:16` inside `try/finally`; fix `Number(null) === 0` confidence bug + `$slice: 50` in `submission.js`; bound `weatherCache` Map + rate limit; raise `JWT_SECRET` min to 32 + pin `HS256`; atomic `Otp.attempts`; add `authLimiter` on `change-password`; cap `checklist/item` at 50; add `HF_INFERENCE_BASE_URL` to `.env.example`; clean dead `Home.jsx`, `DashboardData.js`, empty `controllers/`, unused consultation API stubs (`api.js:79-83`), stale `.gitignore` lines; fix `Herosection.jsx:12,28` swapped links & missing copy button; update root `README.md`; align `Complete Routine` `PROD128`–`PROD132` & `Lip Care`.
- **Testing:** Expand `Backend/tests/api.test.js` (non-string `analysisType`, invalid `?lat=&lon=`, `HS256` alg pin, rate-limit `429`), `validateProducts.js`, `testRecommender.js`.
- **Acceptance:** All existing + new tests pass; zero known `BROKEN` items in `FEATURE_STATUS.md`.
- **Docs Affected:** `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, `TECHNICAL_DEBT.md`, `API_ENDPOINT_REFERENCE.md`, `ENVIRONMENT_CONFIGURATION.md`, `README.md`.

### WS 2 — Authentication and Onboarding (`RS-001`–`RS-012`)
- **Objective:** Complete account security, password reset, email re-verification, and first-time onboarding quiz.
- **Dependencies:** WS 1.
- **Existing:** Register/OTP/Resend/Login/Profile/Change-Password implemented (`auth.js`, `Login.jsx`, `RegisterWithOTP.jsx`, `VerifyOTP.jsx`, `OTPVerification.jsx`, `Profile.jsx`).
- **Planned Changes:** Forgot-password reset flow (`RS-010`), email change OTP re-verification (`RS-011`), onboarding quiz (`RS-012`), confirm-password + strength meter + client OTP resend cooldown, protect pending unverified accounts from silent overwrite, session revocation (`tokenVersion`) & optional `HttpOnly` cookie migration.
- **Files:** `Backend/routes/auth.js`, `Backend/models/User1.js`, `Frontend/src/pages/{Login,RegisterWithOTP,Profile,Onboarding}.jsx`.
- **Testing:** MongoDB integration tests covering OTP expiry, atomic 5-attempt lock, password reset, email re-verify, session revocation.
- **Acceptance:** Full lifecycle verified E2E with Resend test mode/mock.
- **Docs Affected:** `AUTHENTICATION_SPECIFICATION.md`, `USER_JOURNEYS.md`, `TEST_CASES.md`.

### WS 3 — Skin Profile and Assessment (`RS-013`–`RS-024`)
- **Objective:** Persist structured Skin Profile, add explicit photo consent, harden live HF inference, and add summary export + record deletion.
- **Dependencies:** WS 1, WS 2.
- **Existing:** `AIConsultation.jsx`, `Backend/routes/ai.js`, `Backend/services/ai/*`.
- **Planned Changes:** `SkinProfile` model & CRUD API (`RS-013`), pre-upload consent checkbox (`RS-015`), verify live HF Router URLs (`hfService.js`, `llmService.js`), `multer.memoryStorage()`, stop mapping unrecognized labels to `'Sensitivity'`, copy/export summary (`RS-023`), delete history item / clear all (`RS-024`), photo remove button in `Dashboard.jsx`.
- **Testing:** Mocked HF success/503/timeout/partial-failure tests; upload spoofing tests.
- **Acceptance:** Verified consent UX, zero disk temp leaks, honest non-diagnostic output.
- **Docs Affected:** `SKIN_ASSESSMENT_SPECIFICATION.md`, `MODEL_REGISTRY.md`, `IMAGE_HANDLING_AND_CONSENT.md`, `DATABASE_SCHEMA_REFERENCE.md`.

### WS 4 — Skincare Intelligence (`RS-025`–`RS-034`)
- **Objective:** Expand tips to all 60 combinations, show all 8 beginner tips, add seasonal/UV/barrier-reset/concern deep-dive guides.
- **Dependencies:** WS 3.
- **Existing:** `skincareTips.js` (29/60), `beginnerTips.js` (4/8 shown), `weather.js` proxy.
- **Planned Changes:** Author remaining 31 `tipsByProfile` combos + normalize US spelling; show all 8 beginner tips; seasonal guide, UV/SPF reminders, barrier-reset protocol, concern pages.
- **Testing:** Unit test guaranteeing 60/60 profile coverage.
- **Docs Affected:** `AI_RECOMMENDATION_RULES.md`, `BRAND_GUIDELINES.md`, `FEATURE_STATUS.md`.

### WS 5 — Haircare (`RS-035`–`RS-046`)
- **Objective:** Expand RadiantSkincare into a full Skincare & Haircare companion.
- **Dependencies:** WS 2, WS 6 (shared catalog pattern).
- **Existing:** None (`MISSING`).
- **Planned Changes:** `HairProfile` schema/API, hair concerns taxonomy, porosity guide, non-branded haircare catalog, deterministic hair recommender, wash-day scheduler, scalp care, humidity/frizz tips, hair ingredient guide.
- **Files:** `Backend/models/HairProfile.js`, `Backend/routes/hair.js`, `Frontend/src/data/hairProducts.js`, `Frontend/src/pages/Haircare.jsx`.
- **Testing:** Hair validator + recommender unit tests + API ownership tests.
- **Docs Affected:** `DATABASE_SCHEMA_REFERENCE.md`, `API_ENDPOINT_REFERENCE.md`, `NAVIGATION_STRUCTURE.md`.

### WS 6 — Product Library (`RS-047`–`RS-058`)
- **Objective:** Upgrade static 132-product file into backend-backed library with third-party references, bookmarks, URL filters, and category fixes.
- **Dependencies:** WS 1 (clean `PROD128`–`PROD132` & `Lip Care`).
- **Existing:** `products.js` (132 items), `everydayEssentials.js` (8), `Products.jsx`, `validateProducts.js`.
- **Planned Changes:** Fix `Complete Routine` matcher filter bug + `visibleCount` reset on filter change; URL query-param sync (`RS-057`); MongoDB `Product` model + seed script + read API; user bookmarks (`RS-056`); non-commerce third-party references (`RS-055`); fragrance-free/cruelty-free tags.
- **Testing:** API pagination/search tests, E2E filter-URL reload test.
- **Docs Affected:** `DATABASE_SCHEMA_REFERENCE.md`, `API_ENDPOINT_REFERENCE.md`, `FRONTEND_ARCHITECTURE.md`.

### WS 7 — Ingredient Intelligence (`RS-059`–`RS-070`)
- **Objective:** Build full INCI dictionary, missing `Vit C + Salicylic` rule, routine-wide conflict analyzer, and `/ingredients` route.
- **Dependencies:** WS 6.
- **Existing:** `ingredientIntelligence.js` (5 actives, 3 rules).
- **Planned Changes:** Expand to 50–200+ skincare & haircare ingredients (`RS-064`); function categories, fragrance/alcohol/allergen/concentration/caution flags; routine-wide conflict checker (`RS-063`); dedicated `/ingredients` explorer (`RS-070`).
- **Testing:** Comprehensive interaction rule matrix unit tests.
- **Docs Affected:** `AI_RECOMMENDATION_RULES.md`, `NAVIGATION_STRUCTURE.md`.

### WS 8 — Smart Product Tools (`RS-071`–`RS-080`)
- **Objective:** Add utility tools powered by the INCI dictionary & user profiles.
- **Dependencies:** WS 3, WS 6, WS 7.
- **Planned Changes:** Paste-INCI decoder (`RS-071`), side-by-side comparison (`RS-072`), similar-formula finder (`RS-073`), personal "Avoid Ingredients" filter (`RS-074`), Routine Gap Checker (`RS-075`), suitability estimator, active escalation planner.
- **Testing:** Unit tests for parser normalization, edge delimiters, comparison logic.

### WS 9 — Routine Management (`RS-081`–`RS-092`)
- **Objective:** Unify dual routine models and support weekly schedules, skin cycling, layering order, multiple routines, and daily adherence reset.
- **Dependencies:** WS 1, WS 6.
- **Existing:** `User1.routineChecklist` (active) + `models/Routine.js` / `routes/routine.js` (unused overlap).
- **Planned Changes:** Backward-compatible migration to single `Routine` model (`RS-085`); multiple named routines (`AM`, `PM`, `Wash Day`, `Travel`); skin cycling & frequency rules; thin-to-thick reordering; starter templates; daily reset preserving `AdherenceLog`.
- **Testing:** Migration test, ownership test, cycling logic unit test.
- **Docs Affected:** `DATABASE_ARCHITECTURE.md`, `DATABASE_SCHEMA_REFERENCE.md`, `API_ENDPOINT_REFERENCE.md`.

### WS 10 — Product Shelf & Tracking (`RS-093`–`RS-102`)
- **Objective:** Track owned products, PAO/expiry dates, status tags, patch tests, and personal notes.
- **Dependencies:** WS 6, WS 9.
- **Planned Changes:** `ShelfItem` model/API, open-date & PAO calculator, expiring-soon alerts, status tags (`Active`, `Testing`, `Paused`, `Finished`, `Emptied`), patch-test log, link shelf items to routines, reaction flagging.
- **Testing:** Expiry boundary date tests, ownership enforcement tests.

### WS 11 — Beauty Journal & Progress (`RS-103`–`RS-114`)
- **Objective:** Expand screening history into a complete daily skin/hair diary with adherence heatmap, trigger insights, and full data export.
- **Dependencies:** WS 3, WS 9, WS 10.
- **Existing:** `User1.analysisHistory`, filter, Chart.js confidence line chart (`Dashboard.jsx`).
- **Planned Changes:** `JournalEntry` model/API, mood/sleep/stress/tags, optional consented private photo timeline (EXIF stripped!), adherence calendar heatmap, trigger correlation summaries, monthly report, JSON/CSV export (`RS-114`).
- **Testing:** Privacy/ownership tests, export redaction test (no password/OTP hashes).

### WS 12 — Engagement & Personalized Content (`RS-115`–`RS-122`)
- **Objective:** Build calming educational hub, myths vs facts, streaks, in-app notifications, glossary, and opt-in reminders.
- **Dependencies:** WS 9, WS 10, WS 13 (CMS).
- **Planned Changes:** `/learn` hub, myths vs facts, non-punitive streaks, in-app notification center, optional opt-in email digests, glossary, bookmarks.
- **Testing:** Opt-in preference respected, notification unread/read state persistence.

### WS 13 — Admin & Super Admin (`RS-123`–`RS-132`)
- **Objective:** Safe role-gated platform administration with immutable audit logs.
- **Dependencies:** WS 2, WS 6, WS 7.
- **Planned Changes:** `requireRole('admin', 'super_admin')`, `/admin` UI (V1 identity), catalog/ingredient/content CRUD, user directory & suspend, super-admin role grant/revoke, `AdminAuditLog`, AI model/prompt policy & kill-switch, aggregate anonymized analytics, feature flags.
- **Testing:** Strict RBAC negative tests (`user` → `403`, `admin` → `403` on super-admin routes), audit log written on every mutation.
- **Docs Affected:** `AUTHORIZATION_AND_RBAC.md`, `USER_ROLES_AND_PERMISSIONS.md`, `API_ENDPOINT_REFERENCE.md`.

### WS 14 — AI Beauty Assistant (`RS-133`–`RS-140`)
- **Objective:** Launch grounded, non-medical conversational Beauty Assistant.
- **Dependencies:** WS 3, WS 5, WS 6, WS 7, WS 9, WS 10, WS 13.
- **Planned Changes:** See [`FUTURE_AI_ASSISTANT.md`](../04-AI-Intelligence/FUTURE_AI_ASSISTANT.md) — RAG over profile/routine/shelf/INCI/guides, strict safety filter, escalation rules, citations, per-user quotas, conversation delete, prompt-injection harness.
- **Testing:** Prompt-injection suite, medical-refusal suite, citation accuracy checks.

### WS 15 — Security, Accessibility & Quality (`RS-141`–`RS-149`)
- **Objective:** Production-grade hardening, WCAG 2.2 AA compliance, dependency upgrades, CI/CD, E2E suite, observability, and backups.
- **Dependencies:** Runs incrementally across WS 1–14, closes before WS 16 launch.
- **Planned Changes:** Fix `Modal.jsx` focus trap/ref/`aria-labelledby`, remove `⚠️`/`✕` text glyphs, add missing Dashboard labels/`aria-live`/loading states, remove dead CSS & `tokens.css` pink RGB typo, align favicon/logo gradient, upgrade Backend (9) & Frontend (23) vulnerable deps, add GitHub Actions CI, Playwright E2E (`390`/`768`/`1440px`), structured logging, `/ready` DB probe, backup/restore drill.
- **Testing:** Full CI matrix + axe-core a11y audit + load smoke test.

### WS 16 — Landing Page & Production Launch (`RS-150`)
- **Objective:** Only **after** core WS 1–15 are verified, refresh the V1-identity landing page to reflect full Skincare + Haircare + Beauty Companion capabilities and execute production launch.
- **Dependencies:** WS 1–15.
- **Planned Changes:** Replace fictional `PureGlow`/`NeutroCare`/`SunSafe` cards, showcase real modules, finalize legal Privacy/Terms, run [`RELEASE_CHECKLIST.md`](../07-Testing-Quality/RELEASE_CHECKLIST.md), tag `v2.0.0`.
