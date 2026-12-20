# Personal Care Planner Specification

**Status:** Implemented on `feat/prompt-6-7-core-modules-ecosystem`  
**Route:** `/planner` (protected dedicated workspace reusing `CalendarTab`, `TodayTab`, `RemindersHistoryTab`)

## Capabilities
- Unified skincare and haircare calendar view (`GET /api/routine-hub/calendar`).
- Today's checklist integrated with Routine Studio completion logs (`GET /api/routine-hub/today`).
- Timezone-aware in-app reminder preferences and deduplicated sync (`GET/PUT /api/routine-hub/reminders/preferences`, `POST /api/routine-hub/notifications/sync`, `GET/PATCH /api/routine-hub/notifications`).
- Cross-module quick navigation to `/routines`, `/shelf`, `/progress`, and `/journal`.

## Honest Delivery Scope
- In-app notifications are implemented and persisted in PostgreSQL.
- External email, SMS, and push reminder delivery providers are **not** currently enabled and are explicitly disclosed in the UI.
