# Database Schema Reference

> **Status:** `CURRENT` (Task 01 backward-compatible additive updates applied) | **Last Verified:** 2026-12-19

## 1. `User1` (`Backend/models/User1.js`, collection: `user1s`, `timestamps: true`)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `username` | `String` | `required`, `trim`, `maxLength: 80` | — |
| `email` | `String` | `required`, `unique`, `lowercase`, `trim`, `maxLength: 160` | Auto-creates unique index |
| `password` | `String` | `required`, `select: false` | bcrypt hash (cost 10) |
| `role` | `String` | `enum: ['user','admin','super_admin']`, `default: 'user'` | Authoritative RBAC role (never client-settable) |
| `isVerified` | `Boolean` | `default: false` | Required for login & auth |
| `isSuspended` | `Boolean` | `default: false` | Blocks login & live JWTs (`403`) |
| `tokenVersion` | `Number` | `default: 0` | Incremented on logout, password change/reset, email change |
| `pendingEmail` | `String` | `lowercase`, `trim`, `default: null`, `select: false` | Holds target email during OTP change |
| `otp` | `String` | `default: null`, `select: false` | Legacy unused field (backward compat) |
| `onboarding` | `{ completed, skipped, completedAt }` | `Boolean/Boolean/Date`, default `false/false/null` | Optional welcome setup state |
| `preferences` | `{ displayName, focusAreas[], routineComplexity, fragrancePreference, budgetRange, climatePreference }` | Validated enums (`skincare/haircare/ingredients/routines`, `minimal/balanced/detailed`, `no_preference/fragrance_free`, `any/budget/mid_range/premium`, climate) | Extensible for WS 3/5 |
| `privacy` | `{ aiConsentAcknowledged, marketingEmails, productUpdates }` | Booleans, default `false` | Account privacy settings |
| `analysisHistory` | `[analysisEntrySchema]` | Preserved unchanged | `skinType`, `skinIssues`, `result`, `confidence`, `source`, `date` |
| `routineChecklist` | `[routineStepSchema]` | Preserved unchanged | `step`, `done`, `timeOfDay`, `productId`, `productName` |

## 2. `Otp` (`Backend/models/otp.js`, collection: `otps`)

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `email` | `String` | `required`, `lowercase`, `trim` | Compound indexed with `purpose`, `createdAt` |
| `purpose` | `String` | `enum: ['email_verify','password_reset','email_change']`, `default: 'email_verify'` | Separates verification flows |
| `userId` | `ObjectId` | `ref: 'User1'`, `default: null` | Links OTP to account |
| `otp` | `String` | `required` | bcrypt hash (cost 10) |
| `attempts` | `Number` | `default: 0` | Atomic `$inc` cap at 5 |
| `lastSentAt` | `Date` | `default: Date.now` | Powers 60s per-email resend cooldown |
| `createdAt` | `Date` | `default: Date.now`, `expires: 300` | 5-min MongoDB TTL |

## 3. `SkinProfile` & `SkinAssessment` (Task 02 models read by Task 03A)

- **`SkinProfile` (`Backend/models/SkinProfile.js`):** Unique `userId`, per-field origin metadata (`self_reported`, `manual_estimated`, `ai_estimated`, `unknown`) on `skinType`, `concerns[]`, `sensitivity`, `fitzpatrickType`, `undertone`, `climate`, plus `notes` and `history[]`. Read by `Backend/routes/recommendations.js` strictly using `req.user.id`.
- **`SkinAssessment` (`Backend/models/SkinAssessment.js`):** Tracks `userId`, `method` (`manual` / `ai`), `status` (`PENDING`, `PROCESSING`, `COMPLETED`, `PARTIAL`, `UNAVAILABLE`, `FAILED`, `REQUIRES_REVIEW`), `certainty` (`clear`, `uncertain`, `insufficient`, `unknown`), `result` (incl. `sensitivity` subdoc), `image`, and `consent`. Read by `Backend/routes/recommendations.js` via latest `createdAt` per `req.user.id`.
- **No schema migrations required by Task 03A:** Product catalog remains sourced from `Frontend/src/data/products.js` (132 items) and `everydayEssentials.js` (8 items) via cached dynamic ESM import. Persistent user-level `ingredientExclusions[]` storage is not yet added to `User1` / `SkinProfile` (currently enforced via `User1.preferences.fragrancePreference`, `SkinProfile.sensitivity`, and request-scoped `exclusions[]`).

## 4. `SkincarePlan` (`Backend/models/SkincarePlan.js`, collection: `skincareplans`, `timestamps: true` — Task 03B)

> Stores **suggested** AM/PM skincare plans separately from daily completion checklists (`User1.routineChecklist` / future Task 06 tracked routines).

| Field | Type | Constraints / Options | Notes |
|---|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'`, `required`, `unique`, `index` | Strict per-user ownership |
| `version` | `Number` | `min: 1`, `default: 1` | Incremented on regenerate/save update |
| `status` | `String` | `enum: ['draft','saved']`, `default: 'saved'` | — |
| `generatedAt` | `Date` | `default: Date.now` | Distinguishes old vs newly generated suggestions |
| `task06ContractVersion` | `String` | `default: 'skincare-plan-to-routine-v1'` | Stable handoff contract version |
| `preferences` | `Object` | `{ planComplexity, includeOptionalActives, fragrancePreference, budgetRange, climatePreference, exclusions[] }` | Saved customization inputs |
| `profileSnapshot` | `Mixed` | Skin type, origin, concerns, assessment ID/status/date | Powers `isOutdated` drift detection |
| `suggestedFocus` / `recommendedCategories` | `[String]` | — | High-level summary tags |
| `amSteps` / `pmSteps` | `[planStepSchema]` | `stepId`, `order`, `timeOfDay`, `category`, `stepName`, `isCore`, `isOptional`, `isCustom`, `nonPersonalized`, `purpose`, `whyRelevant`, `suggestedProductId`, `suggestedProductName`, `selectedProductUnavailable`, `selectedSuitability`, `selectedKeyIngredients[]`, `alternatives[]`, `usageGuidance`, `cautions[]`, `unavailableFields[]` | Missing catalog IDs annotated on read without crashing |
| `seasonalGuidance` | `Mixed` | Live/manual/fallback metadata + `updatedAt` + `uvIndex: null` when unavailable | Never fabricated |
| `warnings` / `conflicts` / `dataNotices` / `educationalNotes` | `[String]` | — | Safety & transparency notices |
| `history` | `[planHistoryEntrySchema]` | Capped at 10 prior snapshots | Preserves previous version metadata |

## 5. `Routine`, `UserSubmission`, `DashboardData`
Unchanged by Task 01, Task 03A, or Task 03B (see [`DATABASE_ARCHITECTURE.md`](./DATABASE_ARCHITECTURE.md) and [`DATABASE_AUDIT.md`](../09-Audit-Reports/DATABASE_AUDIT.md)).
