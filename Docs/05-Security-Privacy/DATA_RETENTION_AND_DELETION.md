# Data Retention and Deletion

> **Status:** `PLANNED` (specification for WS 1 & WS 15 · `RS-142`) | **Last Verified:** 2026-12-19

## Target Retention Schedule

| Data Type | Current State (`CURRENT`) | Target Retention Policy (`PLANNED`) |
|---|---|---|
| `Otp` documents | `expires: 300` (5-min MongoDB TTL) | Keep 5-min TTL |
| AI screening uploaded images | Deleted immediately in `finally` (except `ai.js:16` bug) | Never touch disk (`memoryStorage()`) or delete in `finally` |
| Legacy `/api/submit` images | Indefinite on disk | Stop saving; purge existing files after owner confirmation |
| `User1.analysisHistory` | Last 50 (only via `/dashboard/add-history`) | User-deletable per record (`RS-024`) + clear-all + cap 50 consistently |
| `weatherCache` entries | 10-min TTL, no eviction sweep | Bounded LRU (max 500 entries) + periodic expired purge |
| `User1` account & profile | Indefinite | Self-service account deletion (`DELETE /api/user/me`) cascading across `User1`, `Otp`, `Routine`, `UserSubmission`, `ShelfItem`, `JournalEntry`, `AssistantConversation` |
| Unverified `User1` accounts | Indefinite | Auto-expire unverified accounts after 24–72 hours if OTP never completed |
| Admin Audit Logs | Not yet implemented | Retain 1–2 years immutable (anonymize user PII upon account deletion) |

## Self-Service Export & Deletion Contract (`PLANNED`)

- `GET /api/user/export` (`auth`, rate-limited) → returns JSON bundle of user profile, routines, history, shelf, and journal entries (excluding `password` hash & `otp`).
- `DELETE /api/user/me` (`auth`, requires password confirmation) → deletes user record and all owned records/media, clears session, sends confirmation email.
