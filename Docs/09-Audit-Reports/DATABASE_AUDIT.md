# Database Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Live MongoDB Status:** `UNVERIFIED`

## Collection Health Summary

| Model | Collection | Active? | Findings |
|---|---|---|---|
| `User1` | `user1s` | Yes | `password` properly `select: false`; `email` unique/lowercase/trim. **Debt:** unused `otp` field is not `select: false`; `analysisHistory` & `routineChecklist` have inconsistent size caps across routes. |
| `Otp` | `otps` | Yes | Bcrypt-hashed OTP, `expires: 300` TTL index active. **Debt:** `email` lacks non-TTL index; `attempts` updated non-atomically. |
| `Routine` | `routines` | Mounted API, unused UI | `ref: 'User1'` fixed. **Debt:** `userId` lacks `unique: true` & `required: true`; duplicates `User1.routineChecklist` with incompatible enums (`morning`/`evening` vs `AM`/`PM`/`AM \| PM`). |
| `UserSubmission` | `usersubmissions` | Write-only via `/api/submit` | `ref: 'User1'` fixed. **Debt:** legacy capitalized `Disease` key; `userId` not `required`; never read back; `imagePath` references unserved disk files. |
| `DashboardData` | `dashboarddatas` | **NO (unused)** | Safe to remove in WS 1 cleanup after confirming no legacy production records depend on it. |

## Missing Future Collections (`PLANNED`)

`SkinProfile`, `HairProfile`, `Product`, `Ingredient`, `InteractionRule`, `ShelfItem`, `JournalEntry`, `AdherenceLog`, `Article`, `AdminAuditLog`, `FeatureFlag`, `AssistantConversation`, `AssistantMessage`, `PhotoConsent`.
