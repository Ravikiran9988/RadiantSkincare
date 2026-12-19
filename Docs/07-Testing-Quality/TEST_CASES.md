# Test Cases Catalog

> **Status:** `PLANNED` (some covered today — marked `[DONE]`) | **Last Verified:** 2026-12-19

| ID | Domain | Scenario | Expected Result | Status |
|---|---|---|---|---|
| TC-001 | Health | `GET /health` | `200 { status: 'healthy', service: 'radiant-skincare-api' }` | `[DONE]` |
| TC-002 | Auth | `POST /api/register` invalid email | `400` | `[DONE]` |
| TC-003 | Auth | `POST /api/register` valid new user (mock email) | `201`, hashed pwd + hashed TTL `Otp`, no OTP in body, `role: 'user'` | `[DONE]` (mock DB) |
| TC-004 | Auth | `POST /api/verify-otp` non-6-digit OTP | `400` | `[DONE]` |
| TC-005 | Auth | `POST /api/verify-otp` 5 wrong guesses then 6th | Atomic `429` lock, `Otp` deleted | `[DONE]` (mock DB) |
| TC-006 | Auth | Refresh `/verify-otp` page | Email retained via `sessionStorage` | `PLANNED` (E2E) |
| TC-007 | Auth | Login unverified user | `403`, Frontend displays Verify/Resend button | `PLANNED` (E2E) |
| TC-008 | RBAC | Unauthenticated `GET /api/dashboard/data` | `401` | `[DONE]` |
| TC-009 | RBAC | `role: 'doctor'` JWT on `GET /api/dashboard/data` | `403` | `[DONE]` |
| TC-010 | Auth | `PUT /api/user/change-password` brute force | `429` after rate-limit threshold | `PLANNED` (WS 1) |
| TC-011 | AI | Unauthenticated `POST /api/ai/analyze-skin` & `explain-results` | `401` | `[DONE]` |
| TC-012 | AI | Authenticated `POST /api/ai/analyze-skin` missing image | `400` | `[DONE]` |
| TC-013 | AI | Spoofed `.jpg` containing non-JPEG bytes | `400`, temp file removed | `PLANNED` |
| TC-014 | AI | Non-string `analysisType` multipart array | `400`, temp file removed (type guard added in `ai.js:66-72`, `9414c3c`) | `PLANNED` (add test) |
| TC-015 | AI | `explain-results` with `HF_TOKEN` unset | `200`, safe non-diagnostic fallback | `[DONE]` |
| TC-016 | Weather | Unauthenticated `GET /api/weather` | `401` | `[DONE]` |
| TC-017 | Weather | Missing `OPENWEATHER_API_KEY` | `503` | `[DONE]` |
| TC-018 | Weather | `?lat=&lon=` empty params | `400` (fixed in Task 03B; returns `503` when `OPENWEATHER_API_KEY` unset) | `[DONE]` (key-unset path) |
| TC-019 | Catalog | `validateProducts.js` (132 items) | Exit `0`, zero violations | `[DONE]` |
| TC-020 | Recommender | Explicit `Cleanser`, skin-type-only, AI alias, `Not Sure` | All assertions pass | `[DONE]` |
| TC-021 | Routine | Add product from `/products` preserves existing items | Atomic push, no duplicates | `PLANNED` (E2E) |
| TC-022 | History | Save `confidence: null` | Persists `null`, NOT `0` (bug at `dashboardRoutes.js:140`) | `PLANNED` (WS 1) |
| TC-023 | A11y | Open/Tab/Escape `Modal` | Focus trapped, returns to trigger button | `PLANNED` (WS 15) |
| TC-024 | Security | Unknown API route | `404 { message: 'API route not found' }` | `[DONE]` |
| TC-025 | Recommendations | Catalog loading (132 + 8) with unavailable fields `null` & `Complete Routine` flagged | Zero invented brands/prices/URLs; `PROD128`–`PROD132` `routine_steps_only` | `[DONE]` |
| TC-026 | Recommendations | All 6 skin types & 12 concerns + aliases + negation (`"not dry"`) | Valid non-diagnostic guidance; `"not dry"` returns `null` / `400` | `[DONE]` |
| TC-027 | Recommendations | Missing profile / uncertain AI assessment / conflicting user vs AI skin type | Missing → `fallbackEssentials`; uncertain AI ignored; user wins + `conflicts[]` | `[DONE]` |
| TC-028 | Recommendations | Ingredient exclusions (alias-aware, `zinc` vs `Zinc Oxide`, `alpha-arbutin` vs `pha`), `fragrance_free` honesty, budget honesty | Excluded held in `excludedRecommendations[]`; unverified fragrance & missing fields → `Insufficient information`; `budgetStatus.applied: false` | `[DONE]` |
| TC-029 | Recommendations | Auth `401`, cross-user `userId` spoofing ignored, `/concern`, `/skin-type`, `/explain/:id` (`200`/`404`), invalid params `400` | Strict `req.user.id` isolation; deterministic output with no percentage scores; works with `HF_TOKEN`/`OPENWEATHER_API_KEY` unset | `[DONE]` (mock DB) |
| TC-030 | Skincare Plan | Missing/uncertain profile starter outline, AM/PM personalization, minimal vs balanced, exclusions & budget honesty | 3 AM / 2 PM core starter; non-personalized labels; excludes conflicted actives; honest `budgetRange` notice | `[DONE]` |
| TC-031 | Skincare Plan | Usage guidance vs catalog instructions, seasonal live/manual/fallback, `uvIndex: null`, `dry` climate, empty `?lat=&lon=` | `recommendedAmount: null`, zero invented dosage/UV/temp, `updatedAt` preserved | `[DONE]` |
| TC-032 | Skincare Plan | Save/version history, `isOutdated` drift detection, cross-user isolation, blocked excluded step, core step delete `400`, removed product annotation, Task 06 `routine-draft` | Prior version kept in `history[]`; `trackingCreated: false`; `selectedProductUnavailable: true`; `401` unauth | `[DONE]` (mock DB) |
| TC-033 | Haircare | 4 hair types + 1A–4C validation, 14 concerns, 8 ingredient groups, non-diagnostic dandruff note, empty haircare catalog honesty | Rejects invalid subcategories (`Straight`+`3B`); `productCatalogAvailable: false` with zero invented SKUs | `[DONE]` |
| TC-034 | Haircare | Manual assessment clear/conflict/insufficient, determinism, future hair product exclusion & fragrance-free rules | Porosity conflicts → `Unknown`; `Curl-care` `Not recommended` for `Straight`; `Parfum` blocked | `[DONE]` |
| TC-035 | Haircare | Guest public access & stateless preview vs private `401`/cross-user isolation, duplicate `POST /profile` `409`, `PUT` history | Guest preview never persists; `userId` spoofing ignored; `explain` `200`/`404` | `[DONE]` (mock DB) |
| TC-036 | Haircare Plan | Missing profile starter plan, wash-day/between-wash/weekly generation, wash frequency preferences, oil vs moisturizer education, seasonal fallback | 2 core steps when unknown; 15 beginner modules; `recommendedAmount: null`; `haircare-plan-to-routine-v1` (`trackingCreated: false`) | `[DONE]` |
| TC-037 | Haircare Plan | Plan save/version history, drift detection, Straight+Curl-care `400`, core delete `400`, weekly add/remove, cross-user isolation | `401` unauth; prior snapshot kept in `history[]`; `userId` spoofing ignored | `[DONE]` (mock DB) |
