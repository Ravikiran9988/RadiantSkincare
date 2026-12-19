# Database Architecture

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Database Engine & Connection (`Backend/config/db.js`)

- **Engine:** MongoDB (compatible with local MongoDB or MongoDB Atlas; live connectivity `UNVERIFIED` — no `MONGO_URI` on disk).
- **ODM:** Mongoose `^8.13.2` (clean connect without deprecated `useNewUrlParser`/`useUnifiedTopology` options).
- **Connection Behavior:** Throws at startup if `MONGO_URI` is missing; logs host name on connect. No automatic retry/backoff wrapper or disconnect/error event listeners exist yet.

## Active Collections Overview

| Model | Collection | Purpose | Status |
|---|---|---|---|
| `User1` | `user1s` | User accounts, auth state, embedded `analysisHistory[]` and `routineChecklist[]` | `CURRENT` (active) |
| `Otp` | `otps` | Hashed 6-digit email verification OTPs with 5-minute TTL index (`expires: 300`) | `CURRENT` (active) |
| `Routine` | `routines` | Standalone structured morning/evening routine steps | `CURRENT` (mounted API, **unused by UI**) |
| `UserSubmission` | `usersubmissions` | Legacy rule-based skin submission audit log | `CURRENT` (write-only via `POST /api/submit`) |
| `DashboardData` | `dashboarddatas` | Pre-refactor checklist model | `DEPRECATED` (**completely unused**) |

## Design Observations & Schema Drift (`CURRENT`)

1. **Dual Routine Models:** `User1.routineChecklist` (`AM`/`PM`/`AM | PM`, used by UI) conflicts with `Routine.steps` (`morning`/`evening`, unused by UI). Plan: unify into a single Routine model in **Workstream 9 (`RS-085`)**.
2. **Embedded Array Growth Risks:** `User1.analysisHistory` is capped at 50 entries by `/api/dashboard/add-history`, **but** `/api/submit` uses `$push` with no `$slice: 50`. `User1.routineChecklist` is capped at 50 by `/api/dashboard/update-checklist`, **but** `/api/dashboard/checklist/item` has no cap.
3. **Missing Unique Constraint:** `Routine.userId` lacks `unique: true` (race condition on concurrent first POST).
4. **Unused Legacy Field:** `User1.otp` is no longer written or read (OTP moved to `Otp` collection) and is **not** marked `select: false`.
5. **Reference Integrity:** All `ref` values in active models now point to `'User1'` (legacy `'User'` mismatch is fixed).

## Planned Schema Evolution (`PLANNED`)

- `SkinProfile` & `HairProfile` (WS 3, WS 5)
- `Product` & `Ingredient` & `InteractionRule` collections for Admin CRUD & third-party references (WS 6, WS 7, WS 13)
- `Routine` (unified with cycling/frequency/multiple named routines, WS 9)
- `ShelfItem` (PAO, open date, status, patch tests, WS 10)
- `JournalEntry` & `AdherenceLog` (WS 11)
- `Article` / `Tip` CMS content (WS 12, WS 13)
- `AdminAuditLog` & `FeatureFlag` (WS 13)
- `AssistantConversation` & `AssistantMessage` (WS 14)
- `PhotoConsent` / `ConsentLog` (WS 3 / WS 15)
