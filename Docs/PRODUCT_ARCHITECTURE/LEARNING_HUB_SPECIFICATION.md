# Learning Hub Specification

**Status:** Implemented on `feat/prompt-8-9-learning-admin-qa`  
**Routes:** `/learn`, `/learning/courses`, `/learning/courses/:courseCode`  
**Backend API:** `Backend/routes/learning.js` mounted at `/api/learning`

## Data Model (Live Neon PostgreSQL)
- `learning_courses` (4 published beginner academies seeded: `skincare-fundamentals`, `haircare-fundamentals`, `ingredient-school`, `product-education`)
- `learning_chapters` (4 chapters)
- `learning_lessons` (8 published non-clinical lessons)
- `learning_quizzes` (4 quizzes; `correctOptionIndex` stripped from all public `GET` responses)
- `learning_quiz_attempts` (server-graded attempts persisted per `user_id`)
- `user_lesson_progress` (idempotent lesson completions persisted per `user_id`)

## Access Control
- **Guest:** Can browse courses and read published lessons; cannot save progress or submit quizzes (`401`).
- **Verified User:** Full reading, lesson completion persistence, and server-graded quiz attempts.
- **Admin:** Content governance operates through existing CMS workflows (`/api/admin/cms`).

## Honest Scope Notes
- No fabricated completion percentages, authors, accreditations, or video embeds.
- Course CMS lesson/quiz visual editor UI and dedicated `/learning/bookmarks` / `/learning/history` pages remain future enhancements.
