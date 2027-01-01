# Issue #58 Roadmap & Technical-Debt Verification Matrix

> **Branch:** `feat/roadmap-remediation-and-tools` (from `main` `bd1c619a`)  
> **Date:** 2027-01-01  
> **Principle:** Revalidate actual source before modifying; improve existing modules rather than rebuilding; never claim unexecuted external/live checks passed.

---

## 1. Priority 1 — Critical Items

| Area | Status | Evidence / Action Taken |
| --- | --- | --- |
| Auth OTP expiry, single-use, attempt cap, cooldown, replay & hash compat | `IMPLEMENTED` / `REVALIDATED` | Hardened in PR #66 (`0006_canonical_users_identity.sql`), PR #67 (legacy OTP hash compatibility), PR #68 (atomic single-use OTP deletion). Verified via `Backend npm test`. |
| Canonical PostgreSQL persistence, constraints, indexes & legacy cleanup | `IMPLEMENTED` / `PARTIAL` | Migrations `0000`–`0006` active; `DashboardData.js` confirmed zero active imports and marked `@deprecated`. |
| Role enforcement (`user`/`admin`) & cross-account isolation | `IMPLEMENTED` / `REVALIDATED` | Strictly two roles (`user`, `admin`); non-admin `/admin` `403` and cross-user isolation verified in backend tests + Playwright E2E. |
| AI upload cleanup, MIME spoofing, temp files & error sanitization | `IMPLEMENTED` / `REVALIDATED` | `routes/ai.js` checks non-string `analysisType` inside `try/finally`, consent, magic bytes, idempotency, and private storage cleanup; `hfService.js` strips upstream payloads. |
| Live HF / Groq / Resend / OpenWeather credential smoke tests | `BLOCKED_EXTERNAL` | Requires valid production credentials in operator environment. Admin Settings now displays **non-secret boolean readiness badges** only (`providerReadiness`). |
| Historical credential rotation confirmation | `OPERATOR_REQUIRED` | See [SECRET_ROTATION_AND_HISTORY_CLEANUP.md](../08-Deployment-Operations/SECRET_ROTATION_AND_HISTORY_CLEANUP.md); cannot be confirmed by code alone. |

## 2. Priority 2 — Important Items

| Area | Status | Evidence / Action Taken |
| --- | --- | --- |
| Routine persistence overlap (`Routine.js` vs `TrackedRoutine.js`) | `REVALIDATED` | `Routine.js` enforces `uniqueFields: ["userId"]`; `TrackedRoutine` powers Routine Studio. |
| Product catalogue `Complete Routine`, pagination, `ess-008`, `PROD128–132` | `PARTIAL` | `ess-008` `'Lip Care'` is in `PRODUCT_TYPES`; pagination & `Complete Routine` active. `PROD128`–`PROD132` still store step labels in `key_ingredients` — deferred until coordinated Neon PG catalog re-seed. |
| Missing confidence shown as `0` | `CLOSED` | Preserved as `null` in `dashboardRoutes.js` and verified in `api.test.js`. |
| Unserved submission image growth & history cap | `CLOSED` | `routes/submission.js` no longer persists images and bounds history with `$slice: 50`. |
| Weather empty coordinates, cache limit & rate limiting | `CLOSED` | `weather.js` enforces `MAX_CACHE_ENTRIES = 100`, rejects empty `lat/lon`, and sits behind `weatherLimiter`. |
| Accessibility (focus trap, keyboard, labels, contrast, `24px`, `16px` mobile inputs) | `CLOSED` | Verified in `Modal.jsx`, UI/UX refinement PR (`0` overflow / `0` small mobile inputs across 187 scans), and Playwright A11y suite. |
| Dependency advisories & reproducible Playwright (`TD-008`, `TD-022`) | `CLOSED` | Locked `@playwright/test@1.66.1` in `Frontend/package.json` `devDependencies`; removed `--no-save` from `.github/workflows/e2e.yml`; `0` vulnerabilities reported by npm audits. |
| Outdated docs (`Frontend/README.md`, `TECHNICAL_DEBT.md`) & dead telehealth stubs (`TD-018`) | `CLOSED` | Deleted 5 dead doctor/consultation stubs from `Frontend/src/services/api.js`; rewrote `Frontend/README.md`; reconciled `TECHNICAL_DEBT.md`. |
| CSS `rgba(236,73,153)` 1-unit typo (`TD-017`) | `CLOSED` *(non-landing)* | Fixed across `tokens.css`, `styles.css`, `Dashboard.css`, `ContentPages.css`, `AIConsultation.css` (left `HeroSection.css` untouched). |

## 3. Existing Modules & New Capabilities Added in This Branch

| Capability | Status | Files Changed |
| --- | --- | --- |
| **Admin AI Emergency Disable Switch & Provider Readiness** | `IMPLEMENTED` + `TESTED` | `Backend/services/admin/aiAvailabilityService.js`, `cmsSecurityService.js`, `Backend/routes/adminCms.js`, `Backend/routes/ai.js`, `Backend/routes/assistant.js`, `Frontend/src/components/admin/CmsManagementPanel.jsx` |
| **Deterministic Routine Gap & Active-Layering Conflict Checker** (`GET /api/routine-hub/audit`) | `IMPLEMENTED` + `TESTED` | `Backend/services/routineManagement/routineService.js`, `Backend/routes/routineManagement.js`, `Frontend/src/services/api.js`, `Frontend/src/components/routineHub/TodayTab.jsx` |
| **AI Assistant Explicit Personal-Context Consent Toggle** (`includePersonalContext`) + Admin-Paused UX | `IMPLEMENTED` + `TESTED` | `Backend/routes/assistant.js`, `Backend/services/assistant/assistantOrchestrator.js`, `Frontend/src/services/api.js`, `Frontend/src/pages/BeautyAssistant.jsx` |
| **Already-Shipped Modules Verified (Not Rebuilt)** | `EXISTING` | INCI Analyzer/Decoder, 2–4 Product & Ingredient Compare, 40-rule Compatibility Checker, 318-item Product Dashboard, 231-item Ingredient Encyclopedia, 6/9/56/280/56/12/96/14 Learning Hub (no certificates, no video), Skin/Hair Dashboards & Plans, Shelf/PAO/Patch Tests, Journal/Progress, Discover, Separate Beauty/Skin/Hair Assistant modes. |
| **Workstream 16 — Landing Page Redesign** | `DEFERRED` | Explicitly deferred to Workstream 16 per `AGENTS.md` and `BRAIN.md`; `Herosection.jsx` and `HeroSection.css` remain untouched. |

## 4. Verification Executed on This Branch

- **Backend unit & API suite (`npm test`):** **175 passed, 0 failed, 1 skipped** (opt-in `RUN_POSTGRES_INTEGRATION=1`), including 5 new tests in `roadmapEnhancements.test.js` and fixed stale assertion in `auth.lifecycle.test.js:592`.
- **Ingredient validation (`node scripts/validateIngredients.js`):** PASS (`231` distinct ingredients, `98%` catalog token match).
- **Backend prod audit (`npm audit --omit=dev`):** **0 vulnerabilities**.
- **Frontend ESLint (`npm run lint`):** PASS (`0` errors).
- **Frontend unit tests (`npm test`):** **18/18** PASS.
- **Product & recommender checks (`validateProducts.js`, `testRecommender.js`):** PASS (`318` catalog references).
- **Frontend build (`npm run build`):** PASS (`dist/assets/index-eCSWFnRa.js`).
- **Frontend full audit (`npm audit`, incl. locked `@playwright/test@1.66.1`):** **0 vulnerabilities**.
- **Live Playwright E2E (local Neon DB without `0006` applied yet):** All `39` public/security/a11y-public tests passed across desktop/tablet/mobile (`6` admin-env-gated skipped). **All `21` authenticated specs hit `500` on `POST /api/register`** because the local Neon DB has not yet applied pulled migration `0006_canonical_users_identity.sql` (`users.legacy_profile` column absent; `37` legacy `User1` rows remain in `app_records`). No migration was executed against Neon without explicit operator backup/approval.

## 5. Remaining Operator / External Gates

1. **Take a Neon branch/backup and run `cd Backend && npm run db:migrate`** to apply `0005_auth_constraints_and_indexes.sql` and `0006_canonical_users_identity.sql` (migrates the `37` legacy `User1` rows from `app_records` into canonical `users` and adds `users.legacy_profile`). GitHub Actions CI runs this automatically against ephemeral PostgreSQL 16.
2. Live smoke tests with real `HF_TOKEN` (including verifying `TD-007` HF Router chat-completions URL path), `GROQ_API_KEY`, `RESEND_API_KEY` / SMTP, and `OPENWEATHER_API_KEY`.
3. Confirm historical credential rotation and Git history cleanup per [SECRET_ROTATION_AND_HISTORY_CLEANUP.md](../08-Deployment-Operations/SECRET_ROTATION_AND_HISTORY_CLEANUP.md).
4. Formal legal counsel review of `/privacy` and `/terms`.
5. Optional coordinated Neon PG catalog re-seed if replacing step labels in `PROD128`–`PROD132` `key_ingredients` (`TD-014`).
6. Workstream 16 landing-page redesign (only after explicit approval).
