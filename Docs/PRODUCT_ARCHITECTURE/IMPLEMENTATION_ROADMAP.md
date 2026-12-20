# Nine-Prompt Implementation Roadmap

> **Status:** `CURRENT BLUEPRINT` | **Date:** 2026-12-20

| Prompt | Title | Status | Scope & Key Deliverables |
|---|---|---|---|
| **Prompt 1** | Architecture & Planning | **`DONE` (Current)** | Full repo inspection + 10 documents in `Docs/PRODUCT_ARCHITECTURE/`. |
| **Prompt 2** | Complete PostgreSQL Migration | **`MOSTLY DONE`** (`34115677`) | Merge `feature/task-10e-neon-postgres-migration` into `main` (PR currently ahead of `origin/main` `9ae6f539`). Progressively replace `pgModel`/`app_records` calls in the 17 routes with direct normalized Drizzle repository calls; verify live Render deployment `/ready` = `200` (`"postgres": "ready"`). |
| **Prompt 3** | Authentication & Access Control | **`PENDING`** | Add `guest_sessions` table + `POST /api/guest/session` (username-only, 24h TTL, cleanup); separate `role` (`guest`/`user`/`admin`), `accountStatus`, `verification`; guest→verified upgrade path; full permission matrix tests. |
| **Prompt 4** | Design System & Navigation | **`PENDING`** | Align public/guest/verified/admin navbars (`Skin Care`, `Hair Care`, `Explore`, `My Care`, `Learning Hub`, `AI Assistant`); accessible mobile drawer; remove unused `Frontend/src/pages/Home.jsx`; preserve V1 tokens + `"Glow with AI"` + `"Care made simple"`. |
| **Prompt 5** | Dashboards & User Experiences | **`PENDING`** | Implement Guest Dashboard (`/guest/dashboard`), enhanced Main User Dashboard (`/dashboard`), dedicated Skin Dashboard (`/skin/dashboard`), and Hair Dashboard (`/haircare/dashboard`) using only real data (no fabricated metrics). |
| **Prompt 6** | Skin, Hair & Discovery | **`PENDING`** | Public `/skin` & `/haircare/overview` pages; complete Skin/Hair assessment & profile UX polish; Product Explorer & Ingredient Intelligence URL filter sync & cross-links. |
| **Prompt 7** | Personal Care Workspaces | **`PENDING`** | Complete Routine Studio (`/routines` + `/routines/overview`), My Shelf, combined Personal Care Planner (`/planner`), Journal & Progress enhancements, dedicated `/notifications` center. |
| **Prompt 8** | Learning, AI & Administration | **`PENDING`** | Dedicated Learning Hub (`learning_courses`, `chapters`, `lessons`, `quizzes`, `user_lesson_progress`), AI Assistant context controls, Admin Portal UI completions (guest session monitor, routine templates, Learning CMS, AI config, feature flags, system health). |
| **Prompt 9** | Impeccable Audit & Final QA | **`PENDING`** | Run full `pbakaus/impeccable` design critique across every route, live Playwright browser E2E at `390px / 768px / 1024px / 1440px`, automated `axe-core` accessibility audit, regression tests, secret-rotation check, backup/restore drill, and final production-readiness sign-off. |

## Cross-Prompt Acceptance Gates

- Every prompt runs on a dedicated feature branch from `main` — never auto-merged.
- Every prompt preserves existing API contracts, RBAC, and V1 design identity.
- Every prompt verifies: `Backend npm test`, `postgres.integration.test.js`, `Frontend npm run lint`, `validateProducts.js`, `testRecommender.js`, `Frontend npm run build`.
- No feature is marked `DONE` without verified source code and test evidence.
