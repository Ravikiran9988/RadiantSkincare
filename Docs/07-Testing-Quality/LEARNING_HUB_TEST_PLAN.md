# RadiantSkincare Learning Hub — Testing & Quality Verification Plan

> **Status:** `CURRENT` | **Branch:** `feat/learning-hub-expansion`

## 1. Automated Verification Matrix

| Layer | Suite / Script | What Is Verified |
|---|---|---|
| **Curriculum & Reference Integrity** | [`Backend/tests/learningHub.test.js`](../../Backend/tests/learningHub.test.js) | Exact counts (`6` academies, `6` paths, `50` courses, `100` chapters, `250` lessons, `50` quizzes, `250` questions), all 10 structured lesson sections, word-count threshold (`>= 120` words/lesson), zero missing/unverified citations, legacy courseCode & lessonCode preservation, no raw HTML script tags |
| **PostgreSQL Schema & Seed Idempotency** | [`postgres.schema.test.js`](../../Backend/tests/postgres.schema.test.js) & [`seedLearningHub.js`](../../Backend/scripts/seedLearningHub.js) | 55 Drizzle tables match schema index; running `seedLearningHub.js` twice consecutively completes idempotently at `6/6/50/100/250/50` without altering user records |
| **Live Neon PostgreSQL Integration** | [`postgres.integration.test.js`](../../Backend/tests/postgres.integration.test.js) (`RUN_POSTGRES_INTEGRATION=1`) | Live SQL filtering/pagination, `sanitizeQuizForPublic` stripping, course visit + lesson completion + quiz pass -> deterministic certificate generation, owner-only bookmark & note isolation (`404` on cross-user delete), and cascade account deletion cleanup across all learning tables |
| **Security & RBAC Controls** | [`learningHub.test.js`](../../Backend/tests/learningHub.test.js) & [`route-and-api-guards.spec.js`](../../Frontend/e2e/security/route-and-api-guards.spec.js) | `401` on all private `/api/learning/*` mutations/reads when unauthenticated; `403` for non-admins hitting `/api/admin/cms/learning/*`; `403` for limited admins lacking `admin.content.publish`; `400` on invalid UUID params and blank study notes; zero leaked `correctOptionIndex` keys on public API responses |
| **Frontend Utilities, Lint & Build** | [`learningUtils.test.mjs`](../../Frontend/src/utils/learningUtils.test.mjs) | Academy lookup helpers, study duration formatting, learning path progress math, chapter-to-lesson ordering, course/lesson bookmark map separation; ESLint clean, catalog scripts (`validateProducts.js`, `testRecommender.js`), and Vite build |
| **End-to-End Browser Verification** | [`Frontend/e2e/learning/learning-hub.spec.js`](../../Frontend/e2e/learning/learning-hub.spec.js) + Full Playwright Suite | Public `/learn` overview & search filtering, 10-part lesson navigation, signed-in student bookmarks, study notes persistence across page reload, 5-lesson completion + backend quiz submission -> `/learn/dashboard`, cross-user isolation check, and live Admin Learning CMS draft -> hidden from public -> publish -> archive lifecycle across Desktop/Tablet/Mobile viewports |

## 2. Release Gate Criteria

All of the following must exit `0` after the final code change before pushing:

1. `Backend`: `npm test` (`0` failed) & `RUN_POSTGRES_INTEGRATION=1 node -r dotenv/config --test tests/postgres.integration.test.js` (`0` failed, `0` skipped).
2. `Frontend`: `npm run lint`, `npm test`, `npm run build`, `node scripts/validateProducts.js`, and `node scripts/testRecommender.js` (`0` errors).
3. `Playwright`: Full E2E suite across Chromium desktop, tablet, and mobile viewports against freshly started local Backend (`:5000`) & Vite Preview (`:4173`) backed by Neon PostgreSQL with synthetic E2E accounts/courses cleaned up afterwards.
