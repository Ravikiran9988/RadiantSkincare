# RadiantSkincare Learning Hub — Architecture Reference

> **Status:** `CURRENT` | **Branch:** `feat/learning-hub-expansion` | **Persistence:** Neon PostgreSQL 16 + Drizzle ORM

## 1. Database Schema (`Backend/db/schema/index.js` & `Backend/drizzle/0003_learning_hub_expansion.sql`)

Migration `0003_learning_hub_expansion.sql` expands the PostgreSQL Learning Hub schema across **10 coordinated tables** (part of the verified 55-table Drizzle schema):

1. `learning_academies`: Stores the 6 canonical academy metadata records (`slug`, `title`, `tagline`, `description`, `icon_name`, `accent_tone`, `difficulty_range`, `sort_order`, `status`).
2. `learning_paths`: Guided multi-course tracks (`path_code`, `title`, `summary`, `target_audience`, `difficulty`, `estimated_minutes`, `course_codes` JSONB, `status`).
3. `learning_courses`: Courses expanded with `category`, `overview`, `learning_objectives`, `estimated_minutes`, `prerequisites`, `glossary_terms`, `related_course_codes`, `sources`, `topic_tags`, `key_takeaways`, `common_mistakes`, `featured`, `status`, `sort_order`.
4. `learning_chapters`: Ordered chapters per course (`course_id` FK -> `learning_courses.id` cascade delete).
5. `learning_lessons`: Lessons expanded with `summary`, `sections` JSONB (10 structured sections), plain `body`, `sources`, `glossary_terms`, `estimated_minutes`, `sort_order`, `status`.
6. `learning_quizzes`: Quizzes expanded with `quiz_code`, `description`, `difficulty`, `category`, `randomize_order`, `status`, `questions` JSONB (server-only `correctOptionIndex` and feedback), `passing_score_pct`.
7. `learning_quiz_attempts`: User quiz submissions (`user_id`, `quiz_id` FK cascade, `score_pct`, `passed`, `answers` JSONB, `attempted_at`).
8. `user_lesson_progress`: Per-user per-lesson completion & timestamps (`(user_id, lesson_id)` unique index).
9. `user_course_progress`: Per-user course progress rollup (`last_lesson_id`, `completed_lessons_count`, `total_lessons_count`, `completion_pct`, `completed_at`, `certificate_code`, `certificate_issued_at`, `last_accessed_at`).
10. `learning_bookmarks`: Owner-scoped bookmarks (`user_id`, `item_type` (`course` | `lesson`), `course_id`, optional `lesson_id`).
11. `user_lesson_notes`: Owner-scoped private notes (`(user_id, lesson_id)` unique index).

**Cascade & Runtime Registration Integrity:**

- Migration `0003` drops legacy strict FK constraints against the empty relational `users` shadow table (`learning_quiz_attempts_user_id_users_id_fk`, `user_lesson_progress_user_id_users_id_fk`) so runtime accounts (`app_records` / `User1`) can record progress smoothly while still cascading cleanup cleanly in `userRepository.deleteUserAccountCascade()` (`DELETE /api/user/account`).

## 2. Backend API Routes & Security Guards

### Public Discovery Endpoints (`Backend/routes/learning.js`)

| Method & Path | Description | Security Guarantee |
|---|---|---|
| `GET /api/learning/overview` | Live counts (`academiesCount`, `pathsCount`, `coursesCount`, `lessonsCount`, `quizzesCount`, `questionsCount`), 6 academies, 6 paths, featured courses | Published records only |
| `GET /api/learning/academies` | Published academy summaries with live counts | Published records only |
| `GET /api/learning/paths` | Published guided learning paths with hydrated course summaries | Published records only |
| `GET /api/learning/courses` | Filterable/sortable/paginated catalog (`academy`, `search`/`q`, `difficulty`, `topic`, `maxMinutes`, `featured`, `sort`, `page`, `limit`) | Published records only; popularity sorted strictly from real `user_course_progress` counts |
| `GET /api/learning/courses/:courseCode` | Full course detail with chapters, 10-section lessons, related courses, and quiz | Strips `correctOptionIndex`, `explanation`, and `incorrectExplanation` via `sanitizeQuizForPublic()` |
| `GET /api/learning/quizzes` | Filterable knowledge check directory | Published quizzes only; no answer keys |
| `GET /api/learning/quizzes/:quizId` | Single quiz prompt payload (honors `randomizeOrder`) | UUID checked (`400` invalid); strips answer keys |

### Authenticated User Learning Endpoints (`auth` + `req.user.id`)

| Method & Path | Description | Validation & Ownership |
|---|---|---|
| `GET /api/learning/progress` | Full personal workspace payload (`completedLessonIds`, `attempts`, `summary`, `recentCourse`, `coursesInProgress`, `completedCourses`, `bookmarks`, `notes`, `milestones`) | Strictly `req.user.id` |
| `POST /api/learning/courses/:courseCode/visit` | Logs course/lesson resume point (`lastLessonId`) | Rate limited; published course check |
| `POST /api/learning/lessons/:id/complete` | Marks lesson completed and updates `user_course_progress` (+ issues `certificateCode` once 100% lessons & quiz pass) | UUID validated (`400`); rate limited |
| `POST /api/learning/quizzes/:id/attempt` | Grades answers server-side, records `learning_quiz_attempts`, syncs completion/certificate | UUID validated (`400`); rate limited |
| `GET /api/learning/bookmarks` / `POST /bookmarks` / `DELETE /bookmarks/:id` | Owner-only course & lesson bookmark CRUD | Ownership enforced on delete (`404` across users) |
| `GET /api/learning/notes` / `PUT /lessons/:id/note` / `DELETE /notes/:noteId` | Owner-only private personal note CRUD | Non-empty sanitized text (`<= 4000` chars); cross-user delete rejected `404` |

### Admin Learning CMS Endpoints (`Backend/routes/adminCms.js`)

Protected behind `auth`, `cmsLimiter`, `requirePermission('admin.content.*')`, audit logging, and `ContentVersion` snapshotting (`learning_course` & `learning_lesson`):

- `GET /api/admin/cms/learning/courses` (`admin.content.view`)
- `GET /api/admin/cms/learning/courses/:courseIdOrCode` — returns unpublished drafts & draft lessons for preview (`admin.content.view`)
- `POST /api/admin/cms/learning/courses` — creates new `draft` course (`admin.content.create`)
- `PUT /api/admin/cms/learning/courses/:courseIdOrCode` — edits course metadata + records `ContentVersion` (`admin.content.update`)
- `POST /api/admin/cms/learning/courses/:courseIdOrCode/status` — transitions `draft` / `review_needed` / `published` / `archived` (requires `admin.content.publish` for `published`)
- `POST /learning/courses/:courseIdOrCode/chapters` & `PUT .../chapters/reorder` (`admin.content.update`)
- `POST /api/admin/cms/learning/lessons` & `PUT /api/admin/cms/learning/lessons/:lessonIdOrCode` (`admin.content.create` / `admin.content.update` / `admin.content.publish`)
- `PUT /api/admin/cms/learning/courses/:courseIdOrCode/quiz` (`admin.content.update`)
- `POST /api/admin/cms/versions/learning_course|learning_lesson/:id/:ver/restore`

## 3. Frontend Architecture (`Frontend/src/pages/` & `Frontend/src/components/admin/`)

- [`LearningHub.jsx`](../../Frontend/src/pages/LearningHub.jsx) (`/learn`, `/learn/dashboard`, `/learning/courses`): Uses V1 [`WorkspaceHeader`](../../Frontend/src/components/ui/WorkspaceHeader.jsx) and `LearningHub.css` tokens to deliver Search Hero, live Curriculum Stats, Continue Learning banner, 6 Academy cards, 6 Learning Paths, Featured Courses, Filterable/Paginated Course Catalog, standalone Knowledge Checks, and My Learning Dashboard (`/learn/dashboard`).
- [`LearningCourseDetail.jsx`](../../Frontend/src/pages/LearningCourseDetail.jsx) (`/learning/courses/:courseCode`): Sticky curriculum sidebar grouped by chapters, progress bar & verified completion ID badge, 10-section declarative React reader (`no dangerouslySetInnerHTML`), Previous/Next navigation, course/lesson bookmarks, owner-private study notes form, backend-graded Quiz UI with feedback & attempt history, and related courses.
- [`LearningCmsPanel.jsx`](../../Frontend/src/components/admin/LearningCmsPanel.jsx): Embedded in `/admin` (`AdminConsole.jsx` -> `Learning Hub` tab via `CmsManagementPanel.jsx`) supporting draft creation, unpublished preview/editing, chapter/lesson authoring, quiz tuning, publish/unpublish/archive transitions, and version history restoration.
