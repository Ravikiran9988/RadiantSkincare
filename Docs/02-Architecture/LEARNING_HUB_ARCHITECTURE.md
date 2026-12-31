# RadiantSkincare Learning Hub — Architecture Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-31 (`feat/learning-hub-final-readiness`) | **Persistence:** Neon PostgreSQL 16 + Drizzle ORM (`62` exported Drizzle tables; `63` public base tables including `__drizzle_migrations`)

## 1. Database Schema & Migrations (`Backend/drizzle/0003_*` & `0004_learning_hub_upgrade.sql`)

The Learning Hub spans **17 PostgreSQL tables** across base curriculum, learner activity, flashcards, badges, and revision sessions:

- **Curriculum:** `learning_academies`, `learning_paths`, `learning_courses`, `learning_chapters`, `learning_lessons`, `learning_quizzes`
- **Flashcards:** `learning_flashcard_decks`, `learning_flashcards`, `user_flashcard_progress`
- **Badges & Goals:** `learning_badge_definitions`, `user_learning_badges`, `user_learning_profiles`, `learning_activity_events`
- **Progress & Workspace:** `learning_quiz_attempts`, `user_lesson_progress`, `user_course_progress`, `learning_bookmarks`, `user_lesson_notes`

### Non-Destructive Legacy Column Deprecation

- `user_course_progress.certificate_code` and `user_course_progress.certificate_issued_at` remain nullable legacy columns from `0003_learning_hub_expansion.sql`, marked `@deprecated` in [`Backend/db/schema/index.js`](../../Backend/db/schema/index.js). Application code no longer writes, reads, or exposes them in any API response or UI. Dropping them is deferred until all production environments have completed rollback windows.
- Runtime accounts reside in `app_records` (`User1`), so learning tables intentionally omit strict FKs to the shadow SQL `users(id)` table and cascade-delete in `userRepository.deleteUserAccountCascade()` (`DELETE /api/user/account`).

## 2. Backend API Surface

### Public Discovery (`Backend/routes/learning.js`)

| Endpoint | Behavior |
|---|---|
| `GET /api/learning/overview` | Live counts (`6` academies, `9` paths, `56` courses, `280` lessons, `56` quizzes, `280` questions, `12` decks, `96` flashcards, `14` active badges), academies, paths, featured courses |
| `GET /api/learning/academies` / `GET /api/learning/paths` | Published records with hydrated course counts/summaries |
| `GET /api/learning/courses` | Filterable/sortable/paginated catalog (`academy`, `search`/`q`, `difficulty`, `topic`, `maxMinutes`, `featured`, `sort`, `page`, `limit`) |
| `GET /api/learning/courses/:courseCode` | Published course, chapters, 10-section lessons, visual aids, related courses, quiz (answer keys & feedback stripped via `sanitizeQuizForPublic()`) |
| `GET /api/learning/quizzes` | Paginated published quiz directory (`academy`, `difficulty`, `search`, `page`, `limit` up to `50`) — no answer keys |
| `GET /api/learning/quizzes/:quizId` | Single published quiz prompt payload (honors `randomizeOrder`) — no answer keys |
| `GET /api/learning/search` | Global search across academies, courses, lessons, flashcard decks, and live PostgreSQL `ingredients` |
| `GET /api/learning/flashcards/decks` & `GET .../decks/:deckCode` | Published flashcard decks & cards (public preview; attaches user review state when signed in) |

### Authenticated Learner APIs (`auth` + `req.user.id`)

- `GET /api/learning/progress` (dashboard summary, active/completed courses, paths, streak, daily goal, 7-day weekly summary, earned/upcoming badges, bookmarks, notes, recently viewed, deterministic `recommendations`)
- `GET/PUT /api/learning/preferences`
- `GET /api/learning/recommendations` (returns `engine: 'deterministic_rules'`, `aiAssisted: false`, `engineNote`)
- `POST /api/learning/courses/:courseCode/visit`
- `POST /api/learning/lessons/:id/complete`
- `POST /api/learning/quizzes/:id/attempt` (server-side grading, topic breakdown, revision lesson recommendations, idempotent badge evaluation)
- `GET /api/learning/flashcards/progress` & `POST /api/learning/flashcards/:cardId/review`
- `GET /api/learning/revision` & `POST /api/learning/revision/session`
- `GET /api/learning/badges/mine` & `POST /api/learning/badges/mark-seen`
- `GET /api/learning/recently-viewed`
- `GET/POST /api/learning/bookmarks` & `DELETE /api/learning/bookmarks/:id` (owner-only, `404` across users)
- `GET /api/learning/notes`, `PUT /api/learning/lessons/:id/note`, `DELETE /api/learning/notes/:noteId` (owner-only, `404` across users)

### Admin Learning CMS (`Backend/routes/adminCms.js`)

Protected by `auth`, `cmsLimiter`, `requirePermission('admin.content.*' | 'admin.analytics.*')`, audit logging, and `ContentVersion` snapshotting:

- Courses: `GET/POST /learning/courses`, `GET/PUT /learning/courses/:id`, `POST .../status`, `POST .../review-flag`
- Chapters & Lessons: `POST .../chapters`, `PUT .../chapters/reorder`, `POST /learning/lessons`, `PUT /learning/lessons/:id` (rejects `contentType: 'video'` and `visualAid.type === 'video'`, validates `http/https` reference URLs, merges `sections` non-destructively, rebuilds plain `body`)
- Quizzes: `PUT /learning/courses/:id/quiz` (validates prompts, >= 2 options, index bounds, `multi_select`)
- Academies & Paths: `GET/POST /learning/academies`, `PUT /learning/academies/:slug` (`iconName`, `sortOrder`, `status`), `GET/POST /learning/paths`, `PUT /learning/paths/:pathCode` (validates courseCodes, prerequisites, nextPathCodes, blocks self-references)
- Flashcards: `GET /learning/flashcards`, `POST/PUT /learning/flashcards/decks`, `POST/PUT /learning/flashcards/decks/:deckCode/cards[/:cardCode]` (supports `targetDeckCode` move preserving `user_flashcard_progress`), `PUT /learning/flashcards/decks/:deckCode/reorder`
- Badges: `GET/POST/PUT /learning/badges` (blocks certificate/credential/license/diploma terms, validates `ruleType`, exposes `earnedCount`)
- Analytics: `GET /learning/analytics` & `GET /learning/analytics/export` (aggregate non-PII CSV)

## 3. Production Neon PostgreSQL & Render Deployment Workflow

`render.yaml` keeps `autoDeploy: false`, `buildCommand: npm ci`, `startCommand: node server.js`, and `healthCheckPath: /ready` (does NOT run destructive steps on startup).

To safely migrate, idempotently seed, and verify a target database (`DATABASE_URL_UNPOOLED` direct URL required for migrations; pooled `DATABASE_URL` for runtime/seeds):

```bash
cd Backend
npm run db:release
```

`db:release` executes sequentially:
1. `node scripts/migratePostgres.js` (requires `DATABASE_URL_UNPOOLED`, refuses `-pooler`)
2. `node scripts/seedReferenceData.js` (318 products, 231 ingredients, M:N links)
3. `node scripts/seedRoutineTemplates.js`
4. `node scripts/seedLearningHub.js` (idempotent upsert preserving row IDs & all user activity records; note that canonical seeded content fields/statuses reset to source-of-truth on re-run)
5. `node scripts/verifyCatalogCounts.js` (read-only aggregate table & count verification — exits non-zero if any required table or minimum count is missing; never prints secrets or PII)

Read-only check anytime: `cd Backend && npm run db:verify-catalog`.

## 4. Frontend Components

- [`LearningHub.jsx`](../../Frontend/src/pages/LearningHub.jsx): Overview & Academies, Learning Paths, Browse Courses (global search + pagination), Flashcards, Revision Mode, paginated Knowledge Checks (12/page across all 56 quizzes), and My Learning dashboard (`LearnerDashboardSection.jsx` with active/recommended paths + honest deterministic engine disclosure).
- [`LearningCourseDetail.jsx`](../../Frontend/src/pages/LearningCourseDetail.jsx): 10-section lesson reader, `<VisualAidBlock />`, bookmarks, private notes, server-graded quiz, attempt history, revision suggestions.
- [`LearningCmsPanel.jsx`](../../Frontend/src/components/admin/LearningCmsPanel.jsx), [`LearningLessonAndQuizEditors.jsx`](../../Frontend/src/components/admin/LearningLessonAndQuizEditors.jsx), and [`LearningCmsExtraTabs.jsx`](../../Frontend/src/components/admin/LearningCmsExtraTabs.jsx): Complete Admin CMS for courses, chapters, structured 10-section lessons, visual aids, quizzes, academies, paths, flashcards (edit/move/reorder/archive/preview), badges (edit/archive/ruleMeta/preview), and aggregate analytics.
