# Routine Studio Specification

**Status:** Implemented on `feat/prompt-6-7-core-modules-ecosystem`  
**Route:** `/routines` (protected; tabs: `today`, `builder`, `templates`, `calendar`, `shelf`, `patch`, `reminders`)

## Capabilities
- Create, edit, duplicate, pause/resume, and delete personal routines (`skincare`, `haircare`, `custom`).
- Step-by-step Routine Builder with product references from Product Explorer and My Shelf.
- Daily execution checklist with completion/undo logging and duplicate prevention (`POST/DELETE /api/routine-hub/logs`).
- Public PostgreSQL-backed **Routine Templates** (`GET /api/routine-templates`) seeded with 4 non-clinical educational frameworks (`skincare-simple-am`, `skincare-calm-pm`, `haircare-wash-day`, `haircare-weekly-care`) and one-click `Use Template` copy for verified users.
- History view backed by `GET /api/routine-hub/history`.

## Guardrails
- Personalized plans remain distinct from tracked routines; users must explicitly confirm/copy drafts or templates.
- Guests cannot persist personal routines; backend enforces `auth` and `req.user.id` scoping.
