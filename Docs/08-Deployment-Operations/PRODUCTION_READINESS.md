# Production Readiness Assessment

> **Status:** `CURRENT` — **MAIN CI BASELINE PASSED / LEARNING HUB FINAL READINESS VERIFIED LOCALLY / OPS DRILL & LEGAL REVIEW PENDING** | **Last Verified:** 2026-12-31 (`feat/learning-hub-final-readiness`)

| Domain | Status | Readiness | Key Blockers / Current Posture |
|---|---|---|---|
| **Credentials & Secrets** | 🔴 Blocker | Low | Confirm rotation of historical `Backend/.env` (`bd8bfa8`) and old OpenWeather key before public launch |
| **Dependencies (`npm audit`)** | 🟢 Good | High | Backend and Frontend `npm audit --omit=dev`: `0` production vulnerabilities; `ci.yml` enforces production dependency audit gates on both workspaces |
| **Email & AI Live Verification** | 🔴 Blocker | `UNVERIFIED` | Live Resend/SMTP delivery, OpenWeatherMap responses, live Hugging Face Inference Router responses, and deployed production smoke tests remain unverified locally/in CI (CI verifies against ephemeral PostgreSQL 16 only) |
| **Backend Reliability & Security** | 🟢 Good | High | Helmet headers, strict `FRONTEND_URL` CORS allowlist, auth/AI/assistant/weather rate limits, UUIDv4-safe durable/ephemeral `PrivateSkinImage` storage, registration role-escalation protection, and `User1`-aligned admin bootstrap are implemented; PR #42 adds an admin-bootstrap/audit regression test that must pass on the merged head |
| **Privacy & Legal** | 🟡 Partial | Medium | Explicit opt-in AI photo consent, account JSON/CSV export and self-deletion, [`DataHandlingNotice.jsx`](../../Frontend/src/pages/DataHandlingNotice.jsx) (`/privacy`) and [`TermsOfService.jsx`](../../Frontend/src/pages/TermsOfService.jsx) (`/terms`) are implemented; formal legal review remains pending |
| **Accessibility** | 🟢 Good | High | Shared `Modal.jsx` focus trap and `aria-labelledby`, semantic landmarks, accessible form controls/live regions, improved placeholder contrast, and `accessibility-and-layout.spec.js` checks across desktop, tablet, and mobile viewports |
| **Testing & CI/CD** | 🟡 Partial | Medium | Main CI baseline (PR #40): Backend `159/159` including PostgreSQL 16 integration, Playwright `51/51` across desktop/tablet/mobile; Frontend tests, lint, catalogue/recommender checks, production build, and production dependency audit passed. PR #42 adds one bootstrap persistence/audit regression test; this merged head still requires CI revalidation |
| **Observability & Backups** | 🔴 Blocker | Low | Structured logging, `X-Request-Id`, and `/ready` `503` readiness behavior exist; external error tracking, documented Neon backup runbook, and a verified restore drill remain |
| **SPA Routing & Deploy Config** | 🟢 Good | High | `Frontend/vercel.json` SPA fallback rewrite + security headers active; `render.yaml` configured with `healthCheckPath: /ready`, `SKIN_IMAGE_RETENTION_DAYS: 0`, and `SKIN_IMAGE_STORAGE_DRIVER: database` |
| **Core UX & Catalog Integrity** | 🟢 Good | Good | V1 identity intact, `318` validated catalog references (`210` skincare + `24` essentials + `84` haircare), `231` distinct ingredients (`1029` synced links), Learning Hub `6` academies / `9` paths / `56` courses / `280` lessons / `56` quizzes / `12` flashcard decks (`96` cards) / `14` badges, ESLint `0` errors/warnings, Vite production build clean |

## Neon PostgreSQL & Render Safe Release Procedure

`render.yaml` keeps `autoDeploy: false`, `buildCommand: npm ci`, `startCommand: node server.js`, and `healthCheckPath: /ready` (no destructive startup migrations or resets). Before serving a release that introduces schema or curriculum updates:

1. Verify `DATABASE_URL` (pooled runtime URL) and `DATABASE_URL_UNPOOLED` (direct migration URL — never `-pooler`) are configured in the release environment (never print secrets).
2. Run the repeatable, non-destructive release script:
   ```bash
   cd Backend && npm run db:release
   ```
   This runs `migratePostgres.js` → `seedReferenceData.js` → `seedRoutineTemplates.js` → `seedLearningHub.js` → `verifyCatalogCounts.js` (`npm run db:verify-catalog`).
3. Legacy nullable columns `user_course_progress.certificate_code` and `certificate_issued_at` remain deprecated (`@deprecated`) and unused by application code; do **not** drop them before rollback windows close.
4. Note: `seedLearningHub.js` preserves row IDs and all learner activity records (`user_course_progress`, `user_lesson_progress`, `learning_quiz_attempts`, `learning_bookmarks`, `user_lesson_notes`, `user_learning_badges`), while resetting canonical seeded curriculum definitions' fields/status to source-of-truth on re-run. Custom admin courses with distinct codes remain untouched.
5. Confirm `GET /ready` returns HTTP `200` with `"postgres":"ready"`.

**Go-Live Rule:** Resolve remaining 🔴 blockers (historical credential rotation confirmation, live Resend/HF/OpenWeather production smoke verification, external error tracking, Neon backup/restore drill, and formal legal review) before opening public registration. Re-run GitHub Actions CI and the Playwright release gate (including Admin CMS specs with `PLAYWRIGHT_ADMIN_*`) on the PR head before merging.
