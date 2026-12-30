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
- **Canonical catalog seeding (`Backend/scripts/seedReferenceData.js`):** Product catalog (`210` skincare + `24` essentials + `84` haircare = **`318`**) and ingredient KB (**`231`** distinct records across `14` categories) are upserted idempotently into Neon PostgreSQL `catalog_products` and `ingredients`; stale M:N rows per product are cleared before inserting current matched **`1029`** `product_ingredients` links.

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

## 5. `HairProfile` (`Backend/models/HairProfile.js`, collection: `hairprofiles`, `timestamps: true` — Task 04A)

> Strictly separate from `SkinProfile` (skin type never drives hair type).

| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'`, `required`, `unique`, `index` |
| `hairType` | `{ value, subcategory, origin, sourceAssessmentId, updatedAt }` | `Straight`/`Wavy`/`Curly`/`Coily`/`Unknown`; optional `1A`–`4C` validated against broad type |
| `porosity` | `{ value, origin, sourceAssessmentId, updatedAt }` | `Low`/`Medium`/`High`/`Unknown` (non-definitive) |
| `scalpType` | `{ value, origin, sourceAssessmentId, updatedAt }` | `Oily`/`Dry`/`Balanced`/`Combination`/`Sensitive`/`Unknown` |
| `concerns` | `[{ value, origin, sourceAssessmentId, updatedAt }]` | 14 cosmetic hair/scalp concerns |
| `preferences` | `Object` | Optional `length`, `density`, `strandThickness`, `chemicalHistory[]`, `heatStylingFrequency`, `washFrequencyPreference`, `fragrancePreference`, `productPreferences[]`, `knownSensitivities[]`, `goals[]` |
| `notes` | `String` | Max 500 chars |
| `assessmentHistory` | `[hairManualAssessmentEntrySchema]` | Capped at 20 manual assessments (no duplicate skin assessment collection) |
| `history` | `[hairHistorySchema]` | Capped at 50 pre-change snapshots |

## 6. `HaircarePlan` (`Backend/models/HaircarePlan.js`, collection: `haircareplans`, `timestamps: true` — Task 04B)

> Stores **suggested** wash-day, between-wash, and weekly haircare plans separately from `HairProfile` (data), Task 04A recommendations, and future Task 06 tracked routines.

| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | `ref: 'User1'`, `required`, `unique`, `index` |
| `version` / `status` / `generatedAt` | `Number`/`String`/`Date` | Tracks saved versions & regeneration timestamps |
| `task06ContractVersion` | `String` | `'haircare-plan-to-routine-v1'` (shared contract pattern with `'skincare-plan-to-routine-v1'`) |
| `preferences` | `Object` | `planComplexity`, `includeOptionalSteps`, `washFrequencyPreference`, `activityLevel`, `climatePreference`, `fragrancePreference`, `knownSensitivities[]` |
| `profileSnapshot` | `Mixed` | Snapshot used by `computeHairPlanOutdated()` |
| `washingSchedule` | `Mixed` | Flexible suggested range, selected frequency, rationale, non-medical note |
| `washDaySteps` / `betweenWashSteps` | `[hairPlanStepSchema]` | Core/optional steps, `usageGuidance` (general vs unavailable manufacturer directions), `precautions[]`, `whatToLookFor` |
| `weeklySchedule` | `[weeklyActivitySchema]` | 7-day suggested outline (editable optional items) |
| `seasonalGuidance` | `Mixed` | Live weather (`updatedAt`), manual selection, or honest general fallback |
| `warnings` / `notices` / `history` | `[String]` / `[Object]` | `history` capped at 10 prior snapshots |

## 7. Product Intelligence Collections (Task 05)

> Future-admin-ready Mongoose schemas (`verificationStatus` defaults to `formulation_reference` / `unverified`; zero fake retail entries seeded). All saved-item models enforce strict `userId` (`req.user.id`) ownership.

| Model / File | Collection | Key Fields / Indexes |
|---|---|---|
| `CatalogProduct` (`Backend/models/CatalogProduct.js`) | `catalogproducts` | `productId` (unique), `domain` (`skincare`/`haircare`), `category`, `skinTypes[]`/`hairTypes[]`/`porosities[]`/`scalpTypes[]`, optional verified `brand`, `price`, `currency`, `officialUrl`, `verificationStatus`, text index |
| `IngredientRecord` (`Backend/models/IngredientRecord.js`) | `ingredientrecords` | `id` (unique), `name`, `aliases[]`, `category`, `domain`, `evidenceLevel`, `sourceReference`, `lastReviewedAt` |
| `SavedProductItem` (`Backend/models/SavedProductItem.js`) | `savedproductitems` | Unique compound index `{ userId, productId }`, `domain`, `note` (max 300) |
| `SavedIngredientAnalysis` (`Backend/models/SavedIngredientAnalysis.js`) | `savedingredientanalyses` | `userId`, `label`, `domain`, `rawIngredientList` (max 5000), `analysisSnapshot` |
| `SavedProductComparison` (`Backend/models/SavedProductComparison.js`) | `savedproductcomparisons` | `userId`, `label`, `productIds[]` (validated 2–4), `domain` |
| `RecentlyViewedProduct` (`Backend/models/RecentlyViewedProduct.js`) | `app_records` (PG model `RecentlyViewedProduct`) | `userId`, `productId`, `viewedAt` (capped at 12 per authenticated user; owner-scoped) |
| `SavedIngredient` (`Backend/models/SavedIngredient.js`) | `app_records` (PG model `SavedIngredient`) | Compound unique `[['userId', 'ingredientId']]`, `note` (max 300 chars; owner-scoped) |
| `RecentlyViewedIngredient` (`Backend/models/RecentlyViewedIngredient.js`) | `app_records` (PG model `RecentlyViewedIngredient`) | Compound unique `[['userId', 'ingredientId']]`, `viewedAt` (capped at 12 per user; owner-scoped) |
| `SavedIngredientComparison` (`Backend/models/SavedIngredientComparison.js`) | `app_records` (PG model `SavedIngredientComparison`) | `userId`, `label`, `ingredientIds[]` (validated 2–4; owner-scoped) |

## 8. Routine & Product Management Collections (Task 06)

> All collections enforce strict `userId` (`req.user.id`) ownership and clean indexes. Legacy `Routine` model remains untouched.

| Model / File | Collection | Key Fields / Indexes |
|---|---|---|
| `TrackedRoutine` (`Backend/models/TrackedRoutine.js`) | `trackedroutines` | `userId`, `name`, `type` (`skincare`/`haircare`/`custom`), `status` (`active`/`paused`/`archived`), `scheduledDays[]`, `timeOfDay`, `preferredTime`, `steps[]`, `sourcePlanType`/`Id`/`Version`/`ContractVersion` |
| `RoutineLog` (`Backend/models/RoutineLog.js`) | `routinelogs` | Unique compound `{ userId, routineId, stepId, dateKey }`, `status` (`completed`/`skipped`), `reason`, `note`, `timezone`, `completedAt` |
| `ShelfProduct` (`Backend/models/ShelfProduct.js`) | `shelfproducts` | `userId`, `sourceType` (`catalog`/`custom`), `catalogProductId`, `name`, `brand`, `domain`, `openedDate`, `expiryDate`, `paoMonths`, `status` |
| `PatchTestRecord` (`Backend/models/PatchTestRecord.js`) | `patchtestrecords` | `userId`, `shelfItemId`, `productName`, `status`, `startedAt`, `followUpAt`, `instructions`, `observations[]`, `decision` |
| `ReminderPreference` (`Backend/models/ReminderPreference.js`) | `reminderpreferences` | Unique `userId`, `timezone` (IANA), `globalPaused`, `expiryLeadDays`, `emailEnabled`, `categorySettings`, `rules[]` |
| `InAppNotification` (`Backend/models/InAppNotification.js`) | `inappnotifications` | Unique `{ userId, dedupeKey }`, `category`, `title`, `message`, `status`, `snoozedUntil`, TTL `expiresAt` (90 days) |

## 9. Beauty Journal, Check-ins, Goals & Experiences (Task 07A)

> Private per-user collections enforcing strict `userId` (`req.user.id`) ownership.

| Model / File | Collection | Key Fields / Indexes |
|---|---|---|
| `BeautyJournalEntry` (`Backend/models/BeautyJournalEntry.js`) | `beautyjournalentries` | `userId`, `title`, `entryType`, `entryDate`, `skinObservations`, `hairObservations`, `notes`, `mood`, `tags[]`, `productNames[]`, optional refs |
| `DailyCheckIn` (`Backend/models/DailyCheckIn.js`) | `dailycheckins` | Unique `{ userId, type, dateKey }`, subjective skincare/haircare levels & notes |
| `PersonalGoal` (`Backend/models/PersonalGoal.js`) | `personalgoals` | `userId`, `title`, `category`, `status`, `startDate`, `targetDate`, `targetFrequency`, `history[]` |
| `ProductExperience` (`Backend/models/ProductExperience.js`) | `productexperiences` | `userId`, `productName`, `domain`, `startedDate`, `stoppedDate`, `perceivedSuitability`, `discomfortReported`, `discontinued`, `notes` |

## 10. Engagement, Content, Challenges & Achievements (Task 07B)

> Future-admin-ready content/challenge schemas plus strictly owner-scoped preference, bookmark, participation, and achievement collections.

| Model / File | Collection | Key Fields / Indexes |
|---|---|---|
| `ContentItem` (`Backend/models/ContentItem.js`) | `contentitems` | `contentId` (unique), `contentType`, `domain`, `publicationStatus` (`published`/`draft`/`review_needed`), `reviewStatus`, `evidenceLevel`, `lastReviewedAt` |
| `UserContentPreference` (`Backend/models/UserContentPreference.js`) | `usercontentpreferences` | Unique `userId`, `interests[]`, `climatePreference`, `dismissedContentIds[]`, `viewedContentIds[]`, `readContentIds[]`, `hideAchievements` |
| `SavedContentItem` (`Backend/models/SavedContentItem.js`) | `savedcontentitems` | Unique `{ userId, itemType, itemId }`, `title`, `category`, `domain` |
| `ChallengeDefinition` (`Backend/models/ChallengeDefinition.js`) | `challengedefinitions` | `challengeId` (unique), `category`, `durationDays`, `activities[]`, `publicationStatus` |
| `UserChallengeParticipation` (`Backend/models/UserChallengeParticipation.js`) | `userchallengeparticipations` | Unique `{ userId, challengeId }`, `status`, `activityLogs[]` |
| `UserAchievement` (`Backend/models/UserAchievement.js`) | `userachievements` | Unique `{ userId, achievementId }`, `title`, `category`, `evidenceSummary`, `unlockedAt` |

## 11. Admin RBAC & Audit Foundation (Task 08A)

- **`User1` additive fields:** `adminPermissions: [String]` (validated strictly against `ADMIN_PERMISSIONS`), `adminPermissionsConfigured: Boolean` (default `false`, distinguishes an explicitly configured empty permission set from an unconfigured legacy Admin), `suspendedAt: Date`, `suspensionReason: String`, `lastLoginAt: Date`, compound index `{ role: 1, isSuspended: 1, createdAt: -1 }`.
- **Permission semantics:** New Admins and any Admin whose permissions are explicitly edited set `adminPermissionsConfigured: true`. An explicitly empty `adminPermissions: []` grants no Admin permissions. Only legacy Admins whose permission set has never been explicitly configured retain the backwards-compatible default permission set.
- **`AuditLog` (`Backend/models/AuditLog.js`, collection: `auditlogs`):** `eventType`, `actorId`, `actorRole`, `targetUserId`, `targetResourceType`, `targetResourceId`, `result` (`success`/`denied`/`failed`), `reason`, sanitized `metadata`, optional unique sparse `idempotencyKey`. Indexed on `{ createdAt: -1 }` and `{ eventType: 1, createdAt: -1 }`.

## 12. CMS Versioning & Platform Settings (Task 08B)

- **`ContentVersion` (`Backend/models/ContentVersion.js`, collection: `contentversions`):** `resourceType` (`content`/`product`/`ingredient`/`challenge`), `resourceId`, `versionNumber`, `editorId`, `editorRole`, `changeSummary`, `publicationState`, `snapshot` (`Mixed`). Indexed on `{ resourceType: 1, resourceId: 1, versionNumber: -1 }`.
- **`PlatformSetting` (`Backend/models/PlatformSetting.js`, collection: `platformsettings`):** `key` (unique, default `'global'`), `publicPlatformName`, `supportEmail`, `requireContentReview`, `maintenanceBanner`, `featureFlags` (`enableChallenges`, `enableIngredientSpotlights`, `enableProductComparison`), `updatedBy`. Non-secret allowlist only; credentials/secrets are rejected server-side.
- **Reused collections:** `ContentItem`, `CatalogProduct`, `IngredientRecord`, `ChallengeDefinition`, `AuditLog` (no duplicate schemas created).

## 13. AI Beauty Assistant Conversations & Feedback (Task 09)

- **`AssistantConversation` (`Backend/models/AssistantConversation.js`, collection: `assistantconversations`):** `userId` (indexed), `title`, `messages[]` (`messageId`, `role`, `content`, `sources[]`, optional `proposedAction`, `status`, `providerMode`, `safetyFlag`, `personalized`, `createdAt`). Compound index `{ userId: 1, updatedAt: -1 }`.
- **`AssistantFeedback` (`Backend/models/AssistantFeedback.js`, collection: `assistantfeedbacks`):** `userId`, `conversationId`, `messageId`, `rating`, `comment`. Unique compound index `{ userId: 1, conversationId: 1, messageId: 1 }`.

## 14. `Routine`, `UserSubmission`, `DashboardData`
Unchanged by Tasks 01–09 (see [`DATABASE_ARCHITECTURE.md`](./DATABASE_ARCHITECTURE.md) and [`DATABASE_AUDIT.md`](../09-Audit-Reports/DATABASE_AUDIT.md)).
