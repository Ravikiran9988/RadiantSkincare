# User Journeys

> **Status:** `CURRENT` (Journeys 1–3) / `PLANNED` (Journeys 4–6) | **Last Verified:** 2026-12-19

## Journey 1 — New User Signup & OTP Verification (`CURRENT`)

1. Guest opens `/register`, enters username, email, password (≥ 6 chars), clicks **Send OTP**.
2. `POST /api/register` validates input, hashes password & 6-digit OTP (`bcryptjs`), stores `User1` (`isVerified: false`) and `Otp` (5-min TTL), sends email via Resend API (or SMTP fallback).
3. Browser stores `pendingVerifyEmail` in `sessionStorage` and navigates to `/verify-otp` (safe to refresh).
4. User enters 6-digit OTP → `POST /api/verify-otp` marks `isVerified: true`, deletes `Otp` docs, clears `sessionStorage`, redirects to `/login`.
5. If user closed tab early and tries `/login`, `403` surfaces **Verify Email / Resend OTP** button linking back to `/verify-otp`.

## Journey 2 — AI Skin Screening to Routine Addition (`CURRENT`)

1. Signed-in user opens `/ai-consultation` (or Dashboard AI Screening card).
2. Chooses analysis focus (`Complete Skin Analysis`, `Skin Type`, `Skin Concerns`, `Skin Health`), uploads JPEG/PNG/WebP ≤ 5 MB, reviews preview, optionally adds notes, clicks **Run AI Screening**.
3. `POST /api/ai/analyze-skin` validates magic bytes, runs HF Router vision models in parallel (with 1× 503 retry), deletes temp file in `finally`, returns non-diagnostic result + real confidence values (never fabricated).
4. Frontend calls `getRecommendations`, `getSkincareTips`, `POST /api/ai/explain-results`, and `POST /api/dashboard/add-history`.
5. User clicks **View Matched Products** → `/products` pre-populates `skinType` and `concern` via `location.state`.
6. User opens Product Detail Modal (reads usage, safety, layering warnings) and clicks **+ Add to Routine** → atomic `POST /api/dashboard/checklist/item`.

## Journey 3 — Daily Routine & Climate Guidance (`CURRENT`)

1. User opens `/dashboard` → `GET /api/dashboard/data` loads saved checklist (seeds 5 defaults if empty) and newest-first screening history.
2. Browser requests geolocation → calls `GET /api/weather?lat=...&lon=...` (proxied securely with 10-min cache); if denied, user enters a city or picks manual climate (`sunny`, `humid`, `cold`, `mild`).
3. User filters routine by `All Steps`, `Morning (AM)`, or `Evening (PM)`, checks off steps (optimistic update with rollback on failure), or adds custom steps.
4. User checks **Screening History** filter and views confidence trend line chart when ≥ 2 records carry numeric confidence.

## Journey 4 — First-Time Haircare Routine Setup (`PLANNED` · WS 5 & WS 9)

1. User completes Hair & Scalp profile (type, porosity, scalp, concerns).
2. Receives wash-day cadence + third-party non-branded hair product categories.
3. Saves Wash Day routine alongside AM/PM skincare routines; logs scalp comfort in Beauty Journal.

## Journey 5 — Product Shelf, PAO Expiry & Reaction Triage (`PLANNED` · WS 10 & WS 11)

1. User adds newly opened serum to Product Shelf with open date + `6M` PAO.
2. Runs patch-test tracker before moving item from `Testing` to `Active`.
3. Logs irritation in Beauty Journal; app flags recently added actives and checks routine-wide ingredient conflicts.
4. App notifies user before expiry.

## Journey 6 — Admin Catalog Update & Assistant Grounding (`PLANNED` · WS 13 & WS 14)

1. Admin logs in with `role: 'admin'`, creates/updates an ingredient or formulation entry in MongoDB; audit log records actor & diff.
2. User asks AI Beauty Assistant: *"Can I layer salicylic acid and retinol tonight?"*
3. Assistant grounds answer in user's active routine + updated ingredient database, responds with safe alternating-night guidance and non-medical disclaimer.
