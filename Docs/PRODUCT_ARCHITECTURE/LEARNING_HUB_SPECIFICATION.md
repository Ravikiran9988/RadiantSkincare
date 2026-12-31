# Learning Hub Specification (Redirect Summary)

> **Canonical Specification:** See [`Docs/01-Product/LEARNING_HUB_SPECIFICATION.md`](../01-Product/LEARNING_HUB_SPECIFICATION.md), [`Docs/01-Product/LEARNING_CURRICULUM_CATALOG.md`](../01-Product/LEARNING_CURRICULUM_CATALOG.md), and [`Docs/02-Architecture/LEARNING_HUB_ARCHITECTURE.md`](../02-Architecture/LEARNING_HUB_ARCHITECTURE.md).

**Status:** Current (`feat/learning-hub-final-readiness`, updated 2026-12-31)  
**Routes:** `/learn`, `/learn/dashboard`, `/learning/courses`, `/learning/courses/:courseCode`, `/admin` (`Learning Hub` CMS tab)  
**Backend API:** `Backend/routes/learning.js` (`/api/learning`) & `Backend/routes/adminCms.js` (`/api/admin/cms/learning`)

## Current Verified Scale (Neon PostgreSQL)
- **6** published academies, **9** guided learning paths, **56** published courses, **112** chapters, **280** structured 10-part lessons
- **56** server-graded quizzes (**280** questions; answer keys stripped on all public `GET` endpoints; paginated 12/page in the frontend)
- **12** flashcard decks (**96** flashcards) with flip interactions and persisted revision progress
- **14** server-computed achievement badge definitions (learning milestones only — idempotent, zero duplicate awards)

## Access Model
- **Public anonymous visitors:** Browse published academies, paths, courses, lessons, flashcards (untracked), quizzes (no answer keys), and global search without signing in. **No guest accounts, guest sessions, or guest dashboards exist.**
- **Registered Users (`user` & `admin`):** Full progress tracking, server-graded quiz history, Revision Mode, flashcard persistence, bookmarks, private notes, daily goals, streaks, badges, and deterministic personalized recommendations (`engine: 'deterministic_rules'`, `aiAssisted: false`).
- **Authorized Admins (`admin`):** Full CMS editors for structured 10-section lessons, visual aids, quizzes, academies, learning paths, flashcard decks/cards (edit/move/reorder/archive), badges, versions/restore, and aggregate non-PII analytics.

## Explicit Exclusions
- No completion certificates, certificate IDs, verification pages, or credential claims.
- No video lessons, video courses, or video visual aids.
- No paid subscriptions, medical diagnosis, or clinical treatment claims.
