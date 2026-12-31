# RadiantSkincare Learning Hub — Product & Educational Specification

> **Status:** `CURRENT` | **Last Verified:** 2026-12-31 (`feat/learning-hub-final-readiness`) | **Scope:** Non-diagnostic cosmetic personal-care literacy

## 1. Educational Purpose & Strict Boundaries

The RadiantSkincare Learning Hub is a structured, beginner-friendly personal-care education platform covering skincare, haircare, cosmetic ingredients, product literacy, everyday routines, and consumer safety.

### Strict Non-Medical Scope & Explicit Exclusions

- Content is strictly **cosmetic and educational**: daily hygiene, moisturization, INCI & Drug Facts label reading, patch testing, photoprotection habits, and realistic routine building.
- **No medical diagnosis**, disease/cancer screening, prescription advice, or treatment claims.
- **No completion certificates**, certificate IDs, downloadable credentials, verification pages, or professional qualification terminology.
- **No video lessons**, video courses, or video visual aids.
- **No paid course subscriptions** or checkout flows.
- **No guest accounts, guest sessions, guest dashboards, or guest conversion.** Anonymous visitors may browse public published educational content directly; authenticated personalization and progress require a registered `user` or `admin` account.

## 2. Curriculum Scale (6 Academies · 9 Paths · 56 Courses · 280 Lessons · 56 Quizzes)

| Academy Slug | Title | Courses | Lessons | Difficulty Scope |
|---|---|---|---|---|
| `skincare` | Skincare Foundations | 9 | 45 | Beginner to Intermediate |
| `haircare` | Haircare Foundations | 10 | 50 | Beginner to Intermediate |
| `ingredients` | Ingredient School | 12 | 60 | Beginner to Advanced |
| `products` | Product Education | 9 | 45 | Beginner to Intermediate |
| `routines` | Routine Building & Personal Care | 8 | 40 | Beginner to Intermediate |
| `safety` | Cosmetic Safety & Evidence Literacy | 8 | 40 | Beginner to Advanced |

Plus **9 guided learning paths** (with prerequisites, objectives, completion criteria, and next-step paths), **12 flashcard decks (96 cards)**, and **14 achievement badge rules**.

See [`LEARNING_CURRICULUM_CATALOG.md`](./LEARNING_CURRICULUM_CATALOG.md) for the complete inventory.

## 3. Structured 10-Part Lesson Architecture & Visual Aids

Every lesson supports structured JSONB `sections` (plus readable plain-text `body` fallback rebuilt safely on CMS edits without raw HTML injection):

1. Introduction
2. Learning Objectives
3. Detailed Explanation
4. Practical Examples
5. Step-by-Step Guidance
6. Common Mistakes
7. Important Precautions (Non-Medical)
8. Key Takeaways
9. Related Topics
10. References & Further Reading (`title`, `publisher`, verified `http/https` URL, `reviewedDate`)

Accessible non-video visual aids (`VisualAidBlock.jsx`) include `diagram` (`skin-barrier-layers`, `hair-shaft-layers`), `routine_flow`, `comparison_table`, `myth_vs_fact`, and `scenario`.

## 4. Discovery, Interactive Tools & Knowledge Checks

- **Global search** (`GET /api/learning/search`): searches published academies, courses, lessons, flashcard decks, and live Neon PostgreSQL `ingredients`.
- **Course catalog filtering, sorting & pagination** (`GET /api/learning/courses`, 12/page).
- **Standalone Knowledge Checks pagination** (`GET /api/learning/quizzes`, 12/page across all **56** published quizzes with academy, difficulty, and search filters, page-1 reset on filter change, loading/empty/error/retry states, stale-request guards, and server-side grading).
- **Flashcards** (`FlashcardsSection.jsx`): flip-to-reveal decks, topic/academy filters, saved per-card progress (`understood` / `needs_revision`).
- **Revision Mode** (`RevisionModeSection.jsx`): revisit completed lessons, missed quiz answers, flagged flashcards, weak topics, and targeted revision lesson suggestions.
- **Personalized Learning & Honest Engine Disclosure** (`personalizationService.js`): deterministic rule-based recommendations (`engine: 'deterministic_rules'`, `aiAssisted: false`) using real interests, knowledge level, completed/in-progress courses, quiz weak topics, revision flashcards, bookmarked courses/lessons, and optional saved skin/hair profiles. Respects prerequisites and skips already-completed lessons for `nextBestLesson` (unless explicitly flagging a `revision_gap`). No fake AI claims.

## 5. Achievement Badges, Streaks & Daily Goals

- Automatically evaluated server-side from verified activity and persisted idempotently in `user_learning_badges` (duplicate awards prevented).
- Includes daily learning goals, timezone-aware current/longest streaks, 7-day weekly activity summaries, earned & upcoming badge progress, unread achievement notifications, and badge history.
- Certificates and professional credential terminology are strictly rejected across backend APIs and CMS validation.

## 6. Two-Role Access Control & Admin Learning CMS

- **Anonymous public visitors:** browse published academies, paths, courses, lessons, flashcards (untracked), quizzes (answer keys stripped), and global search.
- **Registered Users (`user` & `admin`):** `/learn/dashboard` (`My Learning`), lesson completion, server-graded quiz history, flashcard review persistence, Revision Mode, bookmarks, private notes, daily goals, streaks, badges, and recently viewed lessons.
- **Admins (`admin` with `admin.content.*` / `admin.analytics.*` permissions):** full structured 10-section lesson editor with glossary, references, and visual-aid editor + live preview; complete quiz editor (add/edit/delete/reorder questions, options, single/multi-select/true-false/scenario, explanations, randomization, preview); individual academy & path editors with publish/unpublish/archive/restore and reference validation; flashcard deck/card editor with move-between-decks, reorder, archive/restore, and flip preview preserving user progress; badge rule editor with `ruleMeta`, archive/restore, earned counts, and preview; aggregate non-PII analytics & CSV export; `ContentVersion` history & restore.
