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

## Journey 3B — Personalized AM/PM Skincare Plan & Seasonal Guidance (`CURRENT` · Task 03B)

1. Authenticated user opens `/skincare-plan` (from Navbar **Skincare Plan** or Dashboard banner).
2. `GET /api/skincare-plan` returns their saved plan (or an honest unsaved preview built from Task 03A's deterministic engine), flags `isOutdated` if `SkinProfile` or latest `SkinAssessment` changed, and shows `nonPersonalized` starter basics if the profile is incomplete.
3. User inspects AM & PM suggested steps (core cleanser/moisturizer/AM sunscreen plus justified optional steps), expands **How to use & safety precautions** (separating catalog instructions vs general education), compares alternatives, customizes preferences (minimal/balanced, fragrance, budget, exclusions), adds/removes optional steps, and saves (`PUT /api/skincare-plan` or `POST /api/skincare-plan/generate` with `save: true`).
4. User adjusts weather via geolocation, city lookup, or manual climate mode; live weather shows real `updatedAt` and explicit `uvIndex: null` when unavailable, with general seasonal fallback if weather API is unreachable.
5. Suggested plans stay explicitly separate from daily tracked routines; **Preview Task 06 Routine Handoff** exposes `skincare-plan-to-routine-v1` (`trackingCreated: false`).

## Journey 4 — Hair Intelligence, Profile & Weekly Haircare Plan (`CURRENT` · Tasks 04A & 04B)

1. Guests or signed-in users open `/haircare` to read public education (4 hair types + optional 1A–4C, porosity, scalp care incl. non-diagnostic dandruff note, 14 cosmetic concerns, 8 ingredient groups) and run a stateless **Guided Hair Self-Check** preview (`POST /api/haircare/assessment/preview`).
2. Authenticated users save their separate `HairProfile` (`PUT /api/haircare/profile`) or apply manual assessment results (`POST /api/haircare/assessment`), keeping hair attributes strictly independent of `SkinProfile`.
3. Users open `/haircare-plan` (protected) to review flexible washing-schedule guidance, wash-day & between-wash steps, an editable 7-day suggested weekly outline, usage education (distinguishing general education vs unavailable manufacturer directions), seasonal/weather guidance, and 15 beginner haircare modules.
4. Users customize preferences (minimal/balanced, wash frequency, activity level, sensitivities), add/remove optional steps or weekly activities, save versioned plans (`PUT /api/haircare-plan`), see `isOutdated` notices after profile changes, and preview the Task 06 handoff contract (`haircare-plan-to-routine-v1`, `trackingCreated: false`).
5. *Note:* The current product catalog is skincare-only (`0` verified haircare items), so recommendations display honest category-level guidance until verified haircare entries are added.

## Journey 5 — Product Shelf, PAO Expiry & Reaction Triage (`PLANNED` · WS 10 & WS 11)

1. User adds newly opened serum to Product Shelf with open date + `6M` PAO.
2. Runs patch-test tracker before moving item from `Testing` to `Active`.
3. Logs irritation in Beauty Journal; app flags recently added actives and checks routine-wide ingredient conflicts.
4. App notifies user before expiry.

## Journey 6 — Admin Catalog Update & Assistant Grounding (`PLANNED` · WS 13 & WS 14)

1. Admin logs in with `role: 'admin'`, creates/updates an ingredient or formulation entry in MongoDB; audit log records actor & diff.
2. User asks AI Beauty Assistant: *"Can I layer salicylic acid and retinol tonight?"*
3. Assistant grounds answer in user's active routine + updated ingredient database, responds with safe alternating-night guidance and non-medical disclaimer.
