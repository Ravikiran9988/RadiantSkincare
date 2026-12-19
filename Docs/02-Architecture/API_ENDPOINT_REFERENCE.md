# API Endpoint Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 (All 19 mounted routes in `Backend/`)

## Root & Health (`Backend/server.js`)

| Method | Path | Auth | Rate Limit | Request | Response / Errors |
|---|---|---|---|---|---|
| `GET` | `/` | Public | None | — | `200` text `'🌟 Radiant Skincare API is running'` |
| `GET` | `/health` | Public | None | — | `200 { status: 'healthy', service: 'radiant-skincare-api', timestamp, dbState }` *(always 200 even if DB disconnected)* |

## Authentication & Profile (`Backend/routes/auth.js`)

| Method | Path | Auth | Rate Limit | Request Body | Success Response | Error Codes |
|---|---|---|---|---|---|---|
| `POST` | `/api/register` | Public | `authLimiter` | `{ username, email, password }` (pwd ≥ 6, email regex) | `201 { success: true, message: 'OTP sent to email', email }` | `400`, `503` (email fail), `500` |
| `POST` | `/api/verify-otp` | Public | `authLimiter` | `{ email, otp }` (6 digits) | `200 { success: true, message }` | `400`, `429` (≥5 attempts), `500` |
| `POST` | `/api/resend-otp` | Public | `authLimiter` | `{ email }` *(missing regex check)* | `200 { success: true, message: 'If an unverified account exists...' }` | `400`, `500` |
| `POST` | `/api/login` | Public | `authLimiter` | `{ email, password }` | `200 { success: true, token, user: { id, username, name, email } }` | `400`, `401`, `403` (unverified), `500` |
| `GET` | `/api/user/me` | `auth` | None | — | `200 { success: true, id, username, email, isVerified }` | `401`, `403`, `404`, `500` |
| `PUT` | `/api/user/update-profile` | `auth` | None | `{ username, email? }` (email change blocked) | `200 { success: true, message, username, email }` | `400`, `401`, `403`, `404`, `409`, `500` |
| `PUT` | `/api/user/change-password` | `auth` | **None** *(gap)* | `{ currentPassword, newPassword }` (≥ 6) | `200 { success: true, message }` | `400`, `401`, `403`, `404`, `500` |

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
| `GET` | `/api/weather` | `auth` | `city=<name>` OR `lat=<-90..90>&lon=<-180..180>` (`city` takes precedence) | `200 { success, cached, location, temperatureC, humidity, condition, description, climateCategory, tips, recommendedProductTypes }` | `400`, `401`, `403`, `404`, `502`, `503` (key unset) |

## Unused Frontend API Helpers (`Frontend/src/services/api.js:79-83`)

The following exported functions point to removed `DEPRECATED` backend routes and must be cleaned up in Workstream 1: `getDoctors`, `getMyConsultations`, `scheduleConsultation`, `getConsultationById`, `fetchConsultationMessages` (plus unused `submitSkinAnalysis` at `L69-72`).
