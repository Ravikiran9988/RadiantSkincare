# API Endpoint Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 (All 41 mounted routes in `Backend/`)

## Root & Health (`Backend/server.js`)

| Method | Path | Auth | Rate Limit | Request | Response / Errors |
|---|---|---|---|---|---|
| `GET` | `/` | Public | None | — | `200` text `'🌟 Radiant Skincare API is running'` |
| `GET` | `/health` | Public | None | — | `200 { status: 'healthy', service: 'radiant-skincare-api', timestamp, dbState }` |
| `GET` | `/ready` | Public | None | — | `200 { status: 'ready', dbState, timestamp }` when DB connected, else `503 not_ready` |

## Authentication & Profile (`Backend/routes/auth.js`)

| Method | Path | Auth | Rate Limit | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|---|
| `POST` | `/api/register` | Public | `authLimiter` | `{ username, email, password }` (username 2–80, pwd 6–72B, email regex; ignores `role`) | `201 { success: true, message: 'OTP sent to email', email }` | `400`, `409` (pending verify), `503` (email fail), `500` |
| `POST` | `/api/verify-otp` | Public | `authLimiter` | `{ email, otp }` (6 digits) | `200 { success: true, message }` | `400` (+`attemptsRemaining`), `429` (atomic 5-attempt lock), `500` |
| `POST` | `/api/resend-otp` | Public | `authLimiter` | `{ email }` (email regex, 60s cooldown) | `200 { success: true, message: 'If an unverified account exists...' }` | `400`, `429` (`retryAfterSeconds`), `500` |
| `POST` | `/api/login` | Public | `authLimiter` | `{ email, password }` | `200 { success: true, token, user: { id, username, name, email, role, isVerified, onboarding, preferences, privacy } }` | `400`, `401`, `403` (unverified/suspended), `500` |
| `POST` | `/api/logout` | `auth` | None | — | `200 { success: true, message }` (increments `tokenVersion`) | `401`, `403`, `500` |
| `POST` | `/api/forgot-password` | Public | `authLimiter` | `{ email }` (60s cooldown) | `200 { success: true, message }` (non-enumerating) | `400`, `429`, `500` |
| `POST` | `/api/reset-password` | Public | `authLimiter` | `{ email, otp, newPassword }` | `200 { success: true, message }` (revokes sessions) | `400`, `429`, `500` |
| `GET` | `/api/user/me` | `auth` | None | — | `200 { success: true, id, username, name, email, role, isVerified, onboarding, preferences, privacy }` | `401`, `403`, `404`, `500` |
| `PUT` | `/api/user/update-profile` | `auth` | None | `{ username, preferences? }` (blocks email change, ignores `role`) | `200 { success: true, message, ...user }` | `400`, `401`, `403`, `404`, `409`, `500` |
| `PUT` | `/api/user/privacy` | `auth` | None | `{ aiConsentAcknowledged?, marketingEmails?, productUpdates? }` | `200 { success: true, message, privacy }` | `400`, `401`, `403`, `404`, `500` |
| `PUT` | `/api/user/onboarding` | `auth` | None | `{ skip?, preferences?, privacy? }` | `200 { success: true, message, ...user }` | `400`, `401`, `403`, `404`, `500` |
| `POST` | `/api/user/request-email-change` | `auth` | `authLimiter` | `{ newEmail, currentPassword }` | `200 { success: true, message, pendingEmail }` | `400`, `401`, `403`, `404`, `409`, `429`, `503`, `500` |
| `POST` | `/api/user/verify-email-change` | `auth` | `authLimiter` | `{ otp }` | `200 { success: true, message, token, ...user }` | `400`, `401`, `403`, `404`, `409`, `429`, `500` |
| `PUT` | `/api/user/change-password` | `auth` | `authLimiter` | `{ currentPassword, newPassword }` (6–72B, ≠ current) | `200 { success: true, message, token }` (revokes other sessions) | `400`, `401`, `403`, `404`, `500` |

## Dashboard, Routines & Screening History (`Backend/routes/dashboardRoutes.js`)

| Method | Path | Auth | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/api/dashboard/data` | `auth` | — | `200 { success, userId, welcomeMessage, user, routineChecklist, analysisHistory }` *(auto-seeds 5 defaults if empty)* | `401`, `403`, `404`, `500` |
| `POST` | `/api/dashboard/update-checklist` | `auth` | `{ checklist: [...] }` (capped at 50) | `200 { success: true, routineChecklist }` | `400`, `401`, `403`, `404`, `500` |
| `POST` | `/api/dashboard/checklist/item` | `auth` | `{ step, timeOfDay?, productId?, productName? }` | `201` (added) or `200` (`alreadyExists: true`) `{ success, alreadyExists, routineChecklist }` | `400`, `401`, `403`, `404`, `500` |
| `POST` | `/api/dashboard/add-history` | `auth` | `{ entry: { skinType?, skinIssues?, result?, confidence?, source? } }` | `201 { success: true, analysisHistory }` *(capped at 50)* | `400`, `401`, `403`, `404`, `500` |

## Routine Legacy Endpoint (`Backend/routes/routine.js` — Unused by UI)

| Method | Path | Auth | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/api/routine` | `auth` | — | `200 { success: true, steps }` | `401`, `403`, `500` |
| `POST` | `/api/routine` | `auth` | `{ steps: [{ stepName, product?, timeOfDay }] }` (max 50) | `200 { success: true, steps }` | `400`, `401`, `403`, `500` |

## Legacy Submission (`Backend/routes/submission.js` — Unused by UI)

| Method | Path | Auth | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|
| `POST` | `/api/submit` | `auth` + `upload.single('image')` | `multipart/form-data`: `skinType`, `skinIssues`, optional `image` | `200 { success, message, Disease, disease }` *(rule-based; persists image on disk)* | `400`, `401`, `403`, `500` |

## AI Skin Analysis (`Backend/routes/ai.js`, behind `aiLimiter`)

| Method | Path | Auth | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|
| `POST` | `/api/ai/analyze-skin` | `auth` + `upload.single('image')` | `multipart/form-data`: `image` (JPEG/PNG/WebP ≤ 5 MB), `analysisType?`, `skinIssues?` | `200 { success: true, data: { skinType, skinTypeConfidence, screeningConcerns, skinSignals, source, warnings, disclaimer } }` | `400`, `401`, `403`, `429`, `503` (unconfigured), `500` |
| `POST` | `/api/ai/explain-results` | `auth` | `{ skinProfile, recommendedProducts, routineTips }` | `200 { success: true, explanation }` *(falls back safely when `HF_TOKEN` unset)* | `401`, `403`, `429`, `500` |

## Weather Proxy (`Backend/routes/weather.js`)

| Method | Path | Auth | Query Params | Success Response | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/api/weather` | `auth` | `city=<name>` OR `lat=<-90..90>&lon=<-180..180>` (`city` takes precedence; empty `lat`/`lon` rejected `400`) | `200 { success, cached, location, temperatureC, humidity, uvIndex: null, uvNote, condition, description, source, isLiveWeather, updatedAt, climateCategory, tips, recommendedProductTypes }` | `400`, `401`, `403`, `404`, `502`, `503` (key unset) |

## Skincare Intelligence & Recommendations (`Backend/routes/recommendations.js` — Task 03A)

> All endpoints require `auth`, key profile lookups strictly on `req.user.id` (ignoring client-supplied `userId`), and run deterministically without external AI/LLM providers.

| Method | Path | Auth | Request / Query Params | Success Response | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/api/recommendations/metadata` | `auth` | — | `200 { success, skinTypes, concerns, productTypes, climates, suitabilityCategories, verifiedIngredientCount, ingredientSourceNote }` | `401`, `403`, `500` |
| `GET` | `/api/recommendations` | `auth` | Query: `skinType?`, `concerns?`, `productType?`, `sensitivity?`, `fragrancePreference?`, `exclusions?`, `budgetRange?`, `climate?`, `limit?` (`1..24`), `includeUncertainAi?` | `200 { success, runtime, profileSummary, layers, conflicts, dataNotices, recommendations, insufficientInformation, excludedRecommendations, emptyReason, fallbackEssentials, educationalGuidance, suitabilityCategories }` | `400`, `401`, `403`, `500` |
| `POST` | `/api/recommendations/generate` | `auth` | Body: same validated override fields as `GET /api/recommendations` | Same structured 5-layer deterministic response | `400`, `401`, `403`, `500` |
| `GET` | `/api/recommendations/concern/:concern` | `auth` | Path: canonical concern or alias (negated strings rejected `400`); same optional query params | Same structured response + `concernIntelligence` rule object | `400`, `401`, `403`, `500` |
| `GET` | `/api/recommendations/skin-type/:skinType` | `auth` | Path: `Oily`, `Dry`, `Normal`, `Combination`, `Sensitive`, `Uncertain` / `Not Sure`; same optional query params | Same structured response + `skinTypeRule` object | `400`, `401`, `403`, `500` |
| `GET` | `/api/recommendations/explain/:productId` | `auth` | Path: catalog (`PROD001`–`PROD132`) or essentials (`ess-001`–`ess-008`) ID; optional override query params | `200 { success, runtime, profileSummary, layers, conflicts, dataNotices, evaluation, educationalGuidance }` | `400`, `401`, `403`, `404`, `500` |

## Personalized Skincare Plans & Guidance (`Backend/routes/skincarePlan.js` — Task 03B)

> All endpoints require `auth` and scope queries strictly to `req.user.id`. Suggested plans stay separate from tracked daily routines (`User1.routineChecklist` / Task 06).

| Method | Path | Auth | Request / Body | Success Response | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/api/skincare-plan` | `auth` | — | `200 { success, hasSavedPlan, plan, isOutdated, outdatedReasons, profileOverview, allowedCategories, beginnerEducation }` *(returns unsaved preview if none saved)* | `401`, `403`, `500` |
| `POST` | `/api/skincare-plan/generate` | `auth` | `{ preferences?, weatherData?, save? }` | `200 { success, saved, plan, beginnerEducation }` | `400`, `401`, `403`, `500` |
| `PUT` | `/api/skincare-plan` | `auth` | `{ preferences?, amSteps[], pmSteps[], suggestedFocus?, profileSnapshot?, weatherData? }` *(re-verifies catalog IDs & exclusions)* | `200 { success, message, plan }` | `400`, `401`, `403`, `500` |
| `PATCH` | `/api/skincare-plan/preferences` | `auth` | `{ planComplexity?, includeOptionalActives?, fragrancePreference?, budgetRange?, climatePreference?, exclusions? }` | `200 { success, message, plan }` | `400`, `401`, `403`, `404`, `500` |
| `POST` | `/api/skincare-plan/steps` | `auth` | `{ timeOfDay: 'AM'\|'PM', category, stepName, suggestedProductId?, purpose? }` | `201 { success, warnings, plan }` | `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/skincare-plan/steps/:stepId` | `auth` | Path: optional `stepId` (blocks deleting `isCore` steps) | `200 { success, plan }` | `400`, `401`, `403`, `404`, `500` |
| `GET` | `/api/skincare-plan/education` | `auth` | — | `200 { success, allowedCategories, modules[10], task06ContractVersion }` | `401`, `403` |
| `GET` | `/api/skincare-plan/routine-draft` | `auth` | — | `200 { success, routineDraft }` *(Task 06 contract `skincare-plan-to-routine-v1`, `trackingCreated: false`)* | `401`, `403`, `404`, `500` |

## Unused Frontend API Helpers (`Frontend/src/services/api.js`)

The following exported functions point to removed `DEPRECATED` backend routes and must be cleaned up in Workstream 1: `getDoctors`, `getMyConsultations`, `scheduleConsultation`, `getConsultationById`, `fetchConsultationMessages` (`L118-122`), plus unused `submitSkinAnalysis` (`L85-88`).
