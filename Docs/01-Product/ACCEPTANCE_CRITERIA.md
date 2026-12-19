# Acceptance Criteria

> **Status:** `CURRENT` / `PLANNED` | **Last Verified:** 2026-12-19

## Auth & OTP (`RS-001`–`RS-011`)
- **Given** a valid new username, email, and password (≥ 6 chars), **When** `POST /api/register` runs, **Then** a hashed password and bcrypt-hashed 6-digit OTP (5-min TTL) are saved, an email is sent via Resend (or SMTP), and HTTP `201` returns without exposing the OTP.
- **Given** an invalid email or non-6-digit OTP, **When** submitted, **Then** backend returns HTTP `400` with a clear validation message.
- **Given** 5 incorrect OTP attempts, **When** a 6th attempt occurs, **Then** OTP doc is deleted and HTTP `429` is returned atomically (race-free in WS 1).
- **Given** a user refreshes `/verify-otp`, **Then** email persists from `sessionStorage` until verified or cleared.
- **Given** an unauthenticated request to `/api/dashboard/*`, `/api/ai/*`, `/api/weather`, `/api/routine`, `/api/submit`, or `/api/user/*`, **Then** backend returns HTTP `401`.
- **Given** a token whose `role !== 'user'`, **Then** user endpoints return HTTP `403`.

## AI Skin Screening (`RS-014`–`RS-024`)
- **Given** a non-image file or spoofed `.jpg` containing non-JPEG bytes, **When** uploaded, **Then** server rejects with HTTP `400` and deletes any temp file inside `finally`.
- **Given** a valid photo with `HF_TOKEN` configured, **When** inference completes, **Then** real scores/labels are returned; missing/unmatched signals are `null` (never random numbers).
- **Given** `HF_TOKEN` is unset or upstream fails, **Then** safe non-diagnostic fallback explanation mentions `"not a medical diagnosis"` and never fabricates a skin prediction.
- **Given** a non-string `analysisType`, **Then** route returns HTTP `400` and deletes `req.file` (`PLANNED` fix in WS 1).

## Catalog, Recommender & Ingredients (`RS-047`–`RS-063`)
- **Given** an explicit category filter (e.g., `Cleanser`), **When** `getRecommendations` runs, **Then** 100% of returned items match `product_type === 'Cleanser'`.
- **Given** a skin-type-only query (`Oily`, blank concern), **Then** ≥ 1 relevant match is returned.
- **Given** `Not Sure`, **Then** `everydayEssentials` displays safely with zero runtime errors.
- **Given** `Complete Routine` is selected on `/products`, **Then** both top matches and catalog grid reflect `Complete Routine` (`PLANNED` fix in WS 6).
- **Given** `checkIngredientInteractions(['Vitamin C', 'Salicylic Acid'])`, **Then** a same-layer warning is emitted (`PLANNED` fix in WS 7).

## Routines, History & Weather (`RS-028`–`RS-030`, `RS-081`–`RS-106`)
- **Given** a user adds a product from `/products` to their routine, **When** the request completes, **Then** existing routine steps remain intact (atomic push) and duplicates are avoided.
- **Given** a user saves a screening entry with `confidence: null`, **Then** DB persists `confidence: null` — NOT `0` (`PLANNED` fix in WS 1).
- **Given** ≥ 2 history records with numeric `confidence`, **Then** Chart.js renders the trend line with explicit note that confidence ≠ medical improvement.
- **Given** a client views production JS bundle (`Frontend/dist/`), **Then** zero OpenWeatherMap, Resend, Hugging Face, MongoDB, or JWT secrets appear.

## Accessibility & Quality (`RS-143`–`RS-147`)
- Every modal traps Tab focus, binds `aria-labelledby`, uses a React ref for focus management, and restores focus on close.
- Every input has a visible `<label>` or `aria-label`; no bare clickable `<img>` or `<div>`.
- `Backend npm test`, `Frontend npm run lint`, `Frontend npm run build`, `validateProducts.js`, and `testRecommender.js` all exit `0` with zero warnings.
