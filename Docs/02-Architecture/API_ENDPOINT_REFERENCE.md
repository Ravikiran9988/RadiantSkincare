# API Endpoint Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-20 (All 180 `router.*` handlers + 3 root/health routes in `Backend/`)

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

## Hair Intelligence & Hair Profiles (`Backend/routes/haircare.js` — Task 04A)

> Strictly separate from `SkinProfile`. Public guest routes perform zero personal persistence; private routes require `auth` and scope strictly to `req.user.id`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/haircare/education` | Public | 4 broad types + 1A–4C, porosity, scalp types + 9 scalp guides (incl. non-diagnostic dandruff note), 14 concerns, 8 ingredient groups |
| `GET` | `/api/haircare/questionnaire` | Public | Guided manual hair self-check questions & disclaimer |
| `GET` | `/api/haircare/catalog-status` | Public | Honest status (`productCatalogAvailable: false`, `haircareProductCount: 0`) |
| `POST` | `/api/haircare/assessment/preview` | Public | Stateless guest trial preview (never persists) |
| `GET` | `/api/haircare/profile` | `auth` | Returns saved `HairProfile` (`hasHairProfile: false` if none) |
| `POST` | `/api/haircare/profile` | `auth` | Creates `HairProfile` (`409` if already exists; validates subcategory match) |
| `PUT` | `/api/haircare/profile` | `auth` | Creates or updates `HairProfile` preserving pre-change snapshots |
| `PATCH` | `/api/haircare/preferences` | `auth` | Updates optional length/density/thickness/chemical/heat/wash/fragrance/sensitivities/goals |
| `POST` | `/api/haircare/assessment` | `auth` | Saves manual assessment history & optionally applies results to `HairProfile` |
| `GET` | `/api/haircare/recommendations` | `auth` | Deterministic category-level recommendations (`independentFromSkinProfile: true`) |
| `POST` | `/api/haircare/recommendations/generate` | `auth` | Generates deterministic recommendations from validated overrides |
| `GET` | `/api/haircare/recommendations/explain/:category` | `auth` | Single-category suitability explanation (`404` unknown) |

## Personalized Haircare Plans & Weekly Care (`Backend/routes/haircarePlan.js` — Task 04B)

> All endpoints require `auth` and scope strictly to `req.user.id`. Suggested plans stay separate from tracked daily routines (Task 06).

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/haircare-plan/education` | `auth` | 15 beginner modules, usage defaults, allowed categories/activities/weekdays |

## Product Intelligence (`Backend/routes/productIntelligence.js` — Task 05)

> 19 routes mounted at `/api/product-intelligence`. Public/guest routes use `optionalAuth` (guest passes when no `Authorization` header; invalid/expired Bearer token returns `401`). Saved-item routes require strict `auth` and scope exclusively to `req.user.id`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/product-intelligence/metadata` | Public | Categories, `subcategoriesByDomain`, `textures`, `routineTimings`, `topIngredients`, 52 ingredient count, suitability/compatibility levels, 22 rules, catalog summary (`318` total: `234` skincare incl. `24` essentials, `84` haircare) |
| `GET` | `/api/product-intelligence/products` | `optionalAuth` | Search/filter/sort/paginate unified catalog (`domain=essentials`, `collection`, `subcategory`, `texture`, `formulationType`, `sort=relevance|recommended|name|newest|category|suitability|price_asc|price_desc`, honest `sortNotices`) |
| `GET` | `/api/product-intelligence/recommendations` | `optionalAuth` | 5-tier grouped profile recommendations (`goodMatches`, `possibleMatches`, `useWithCare`, `notRecommended`, `insufficientInfo`), skin/hair profile isolation |
| `GET` | `/api/product-intelligence/products/:productId` | `optionalAuth` | Detail view + `ingredientLinks` (reusing unified KB; flags unrecognized as `recognized: false`) + ingredient analysis + internal pairing check + optional profile suitability |
| `GET` | `/api/product-intelligence/products/:productId/alternatives` | `optionalAuth` | Category/formulation `groupedAlternatives` (similar, simpler, different ingredients, different profiles, complementary steps, strict matching-currency budget deltas) |
| `GET` / `POST` | `/api/product-intelligence/recently-viewed` | `auth` | Owner-scoped recently viewed product history (capped at 12 per user) |
| `GET` | `/api/product-intelligence/ingredients/metadata` | Public | Live counts (`231` total: `200` skincare, `161` haircare/scalp, `130` both), categories, functions, ingredient types, evidence metadata, featured spotlights, and catalog link stats |
| `GET` | `/api/product-intelligence/ingredients` | Public | Search/filter/sort/paginate `231`-ingredient KB (`domain`, `category`, `fn`, `ingredientType`, `evidenceLevel`, `skinType`, `hairType`, `scalpType`, `hasCaution`, `sort=relevance|name|category|recently_reviewed|evidence`) |
| `POST` | `/api/product-intelligence/ingredients/compare` | Public | Side-by-side 2–4 ingredient comparison (`overallWinner: null`, substitutability note, sample product links) |
| `GET` | `/api/product-intelligence/ingredients/:ingredientId` | Public | 19-section record + collision-safe related products (`relationshipType`: `verified_complete_inci` / `verified_key_ingredient` / `catalog_declared_ingredient`), skincare/haircare splits, compatibility rules, sources |
| `GET` / `POST` / `DELETE` | `/api/product-intelligence/saved-ingredients` (`/:ingredientId`) | `auth` | Owner-scoped saved ingredients |
| `GET` / `POST` | `/api/product-intelligence/recently-viewed-ingredients` | `auth` | Owner-scoped recently viewed ingredients (capped at 12 per user) |
| `GET` / `POST` / `DELETE` | `/api/product-intelligence/saved-ingredient-comparisons` (`/:id`) | `auth` | Owner-scoped saved 2–4 ingredient comparisons |
| `POST` | `/api/product-intelligence/ingredients/analyze` | `optionalAuth` | Normalize & classify pasted list (`recognized` / `ambiguous` / `unknown`, `safetyScore: null`, exclusion alerts) |
| `GET` | `/api/product-intelligence/compatibility-rules` | Public | Data-driven 22-rule compatibility library |
| `POST` | `/api/product-intelligence/ingredients/compatibility` | `optionalAuth` | Pairwise evaluation for 2–12 ingredients (non-medical, sensitivity-aware) |
| `POST` | `/api/product-intelligence/compare` | `optionalAuth` | Side-by-side comparison for 2–4 products (missing ≠ 0, unit-price only when currency+sizeUnit match, `overallWinner: null`) |
| `GET` | `/api/product-intelligence/saved-products` | `auth` | List user's saved products (annotates unavailable items gracefully) |
| `POST` | `/api/product-intelligence/saved-products` | `auth` | Save/update note for product (`req.user.id` only) |
| `DELETE` | `/api/product-intelligence/saved-products/:productId` | `auth` | Remove user's saved product (`404` if missing/other user) |
| `GET` | `/api/product-intelligence/saved-analyses` | `auth` | List user's saved ingredient analyses |
| `POST` | `/api/product-intelligence/saved-analyses` | `auth` | Re-run & persist analysis snapshot (`req.user.id` only) |
| `DELETE` | `/api/product-intelligence/saved-analyses/:id` | `auth` | Delete user's saved analysis (`400` invalid ObjectId, `404` other user) |
| `GET` | `/api/product-intelligence/saved-comparisons` | `auth` | List user's saved comparisons |
| `POST` | `/api/product-intelligence/saved-comparisons` | `auth` | Persist 2–4 product comparison (`req.user.id` only) |
| `DELETE` | `/api/product-intelligence/saved-comparisons/:id` | `auth` | Delete user's saved comparison (`400` invalid ObjectId, `404` other user) |

## Routine & Product Management Hub (`Backend/routes/routineManagement.js` — Task 06)

> 28 routes mounted at `/api/routine-hub`. Every route requires `auth` and enforces strict `req.user.id` ownership. Legacy `/api/routine` remains untouched.

| Group | Routes | Notes |
|---|---|---|
| Plan Drafts | `GET /drafts/skincare`, `GET /drafts/haircare` | Consumes `skincare-plan-to-routine-v1` & `haircare-plan-to-routine-v1` contracts (review before activating) |
| Routines Builder | `GET /routines`, `POST /routines`, `GET /routines/:id`, `PUT /routines/:id`, `PATCH /routines/:id/status`, `POST /routines/:id/duplicate`, `DELETE /routines/:id` | Full CRUD, active/paused/archived status, outdated source-plan flag, Task 05 compatibility check reuse |
| Today / Calendar / Logs | `GET /today`, `GET /calendar`, `POST /logs`, `DELETE /logs`, `GET /history` | User IANA timezone, idempotent `{ userId, routineId, stepId, dateKey }` completion/skip upsert, 7d/30d history |
| Personal Shelf & Expiry | `GET /shelf`, `GET /shelf/expiry-overview`, `POST /shelf`, `PUT /shelf/:id`, `DELETE /shelf/:id` | Catalog-linked or private custom products; separate printed expiry & estimated PAO |
| Patch Tests | `GET /patch-tests`, `POST /patch-tests`, `PUT /patch-tests/:id`, `DELETE /patch-tests/:id` | Statuses, observations, reaction flag, non-medical safety guidance |
| Reminders & Notifications | `GET /reminders/preferences`, `PUT /reminders/preferences`, `POST /notifications/sync`, `GET /notifications`, `PATCH /notifications/:id` | IANA timezone validation, global pause, expiry lead days, idempotent `dedupeKey` in-app alerts, read/snooze/dismiss |

## Beauty Journal, Check-ins & Progress Insights (`Backend/routes/journalHub.js` — Task 07A)

> 15 routes mounted at `/api/journal-hub`. Every route requires `auth` and enforces strict `req.user.id` ownership.

| Group | Routes | Notes |
|---|---|---|
| Journal Entries | `GET /entries`, `POST /entries`, `PUT /entries/:id`, `DELETE /entries/:id` | Text-based private journal (search/type/tag/date filters); photo journaling deferred pending secure object storage |
| Daily Check-ins | `GET /check-ins`, `POST /check-ins`, `DELETE /check-ins/:id` | Upsert unique per `{ userId, type, dateKey }`; subjective observations only |
| Personal Goals | `GET /goals`, `POST /goals`, `PUT /goals/:id`, `DELETE /goals/:id` | Flexible skincare/haircare/custom goals with status history |
| Product Experiences | `GET /product-experiences`, `POST /product-experiences`, `DELETE /product-experiences/:id` | Private personal notes (never public reviews/ratings) |
| Progress Insights | `GET /insights?days=7\|14\|30\|90` | Descriptive summaries from actual saved records across Tasks 02–07A (`insufficientData` when empty) |

## Daily Tips, Personalized Feed, Challenges & Achievements (`Backend/routes/engagement.js` — Task 07B)

> 18 routes mounted at `/api/engagement`. Public/guest routes use `optionalAuth` and expose `publicationStatus: 'published'` content only; user-specific routes require `auth` and enforce strict `req.user.id` ownership.

| Group | Routes | Notes |
|---|---|---|
| Public Content & Spotlights | `GET /content`, `GET /content/:contentId`, `GET /ingredient-spotlights` | Paginated published guides only (`404` on drafts/review_needed); reuses Task 05 Ingredient KB |
| Daily Tip & Feed | `GET /daily-tip`, `GET /feed` | Explainable rule-based ranking using profile/interests/climate; avoids dismissed/viewed items |
| Preferences & Interactions | `GET /preferences`, `PUT /preferences`, `POST /interactions` | Interests, climate pref, `hideAchievements`, `view`/`read`/`dismiss`/`undismiss` |
| Saved Content | `GET /saved`, `POST /saved`, `DELETE /saved/:itemType/:itemId` | Unified bookmarks across tips, articles, guides, spotlights, FAQs, and challenges |
| Challenges | `GET /challenges`, `GET /challenges/:challengeId`, `POST /challenges/:challengeId/join`, `POST /challenges/:challengeId/activity`, `PATCH /challenges/:challengeId/status` | Optional habit challenges; duplicate-safe participation; never alters tracked routines |
| Achievements | `GET /achievements`, `POST /achievements/evaluate` | Idempotent server-side evaluation against real Tasks 06–07B records |

## Admin & Super-admin Workspaces (`Backend/routes/admin.js` — Task 08A)

> 14 routes mounted at `/api/admin` behind `auth` + `adminActionLimiter` + deny-by-default `requirePermission()` middleware. Super-admin routes additionally enforce `requireRole('super_admin')`.

| Group | Routes | Required Permission |
|---|---|---|
| Shared Identity | `GET /me/permissions` | `admin` or `super_admin` role |
| Admin Workspace | `GET /dashboard`, `GET /users`, `GET /users/:id`, `PATCH /users/:id/suspend`, `PATCH /users/:id/reactivate` | `admin.dashboard.view`, `admin.users.view`, `admin.users.suspend` (ordinary users only) |
| Super-admin Workspace | `GET /super/dashboard`, `GET /super/admins`, `POST /super/admins`, `PATCH /super/admins/:id/permissions`, `PATCH /super/admins/:id/suspend`, `PATCH /super/admins/:id/reactivate`, `GET /super/roles`, `GET /super/audit` | `super_admin` role + `superadmin.*` permission |

## Admin CMS, Product/Ingredient Management, Analytics & Audit Explorer (`Backend/routes/adminCms.js` — Task 08B)

> 17 routes mounted at `/api/admin/cms` behind `auth` + `cmsLimiter` + deny-by-default `requirePermission()`. Settings endpoints additionally require `super_admin` role.

| Group | Routes | Required Permission |
|---|---|---|
| CMS Content & Versions | `GET /content`, `POST /content`, `PUT /content/:contentId`, `POST /content/:contentId/status`, `GET /versions/:resourceType/:resourceId` | `admin.content.view`/`create`/`update`/`publish` |
| Product Management | `GET /products` (`includeReference=true&q=...`), `POST /products`, `PUT /products/:productId`, `POST /products/:productId/verify` | `admin.products.view`/`create`/`update`/`publish` (brand + `dataSource` required to verify) |
| Ingredient KB Management | `GET /ingredients` (`includeReference=true&q=...`), `POST /ingredients`, `PUT /ingredients/:id`, `POST /ingredients/:id/archive` | `admin.ingredients.view`/`create`/`update` (blocks dup ID/INCI/alias, bad URLs, broken product refs; invalidates cache) |
| Challenges & Achievements | `GET /challenges`, `GET /achievements` (read-only) | `admin.challenges.manage`, `admin.content.view` |
| Aggregate Analytics | `GET /analytics`, `GET /analytics/export` (formula-safe CSV, audited) | `admin.analytics.view`/`export` |
| Audit Explorer | `GET /audit`, `GET /audit/export` (formula-safe CSV, audited) | `admin.audit.view`/`export` |
| Platform Settings | `GET /settings`, `PUT /settings` (strict non-secret allowlist) | `super_admin` + `superadmin.platform.settings.manage` |

## AI Beauty Assistant (`Backend/routes/assistant.js` — Task 09)

> 11 routes mounted at `/api/assistant`. Public `/status` & `/guest-chat` (stateless, public knowledge only); persistent conversation, action confirmation, and feedback routes require `auth` and enforce strict `req.user.id` ownership.

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/assistant/status` | Public | Reports `externalProviderConfigured`, mode (`huggingface_rag` / `grounded_local_rag`), `streamingSupported: false`, privacy & non-medical notices |
| `POST` | `/api/assistant/guest-chat` | Public (`assistantLimiter`) | Stateless public-knowledge reply (`ephemeral: true`, `personalized: false`) |
| `GET` / `POST` | `/api/assistant/conversations` | `auth` | List (up to 40) / create persistent user conversation |
| `GET` / `PATCH` / `DELETE` | `/api/assistant/conversations/:id` | `auth` | Load / rename / delete owner-scoped conversation |
| `POST` | `/api/assistant/conversations/:id/clear` | `auth` | Clear messages inside owner-scoped conversation |
| `POST` | `/api/assistant/conversations/:id/messages` | `auth` (`assistantLimiter`) | Run safety guard → RAG → minimal context → HF LLM or grounded local reply (`max 1500` chars) |
| `POST` | `/api/assistant/conversations/:id/actions/confirm` | `auth` | Requires `confirm: true`; executes allowlisted `save_content`, `save_product`, or `create_goal` once |
| `POST` | `/api/assistant/conversations/:id/feedback` | `auth` | Upsert rating (`helpful`/`not_helpful`/`incorrect`/`missing_info`/`outdated`/`other`) |
| `GET` | `/api/haircare-plan` | `auth` | Saved plan (or unsaved preview), `isOutdated`, `outdatedReasons`, `profileOverview` |
| `POST` | `/api/haircare-plan/generate` | `auth` | Generates (and optionally saves w/ `save: true`) with version history |
| `PUT` | `/api/haircare-plan` | `auth` | Saves customized wash-day, between-wash & weekly plan (enforces rules) |
| `PATCH` | `/api/haircare-plan/preferences` | `auth` | Updates wash frequency, complexity, activity, climate, fragrance, sensitivities |
| `POST` | `/api/haircare-plan/steps` | `auth` | Adds optional `wash_day`, `between_wash`, or `weekly` activity (blocks Curl-care on Straight hair) |
| `DELETE` | `/api/haircare-plan/steps/:stepId` | `auth` | Removes optional step/activity (`400` if `isCore`) |
| `GET` | `/api/haircare-plan/routine-draft` | `auth` | Task 06 handoff contract `haircare-plan-to-routine-v1` (`trackingCreated: false`) |

## Unused Frontend API Helpers (`Frontend/src/services/api.js`)

The following exported functions point to removed `DEPRECATED` backend routes and must be cleaned up in Workstream 1: `getDoctors`, `getMyConsultations`, `scheduleConsultation`, `getConsultationById`, `fetchConsultationMessages` (`L118-122`), plus unused `submitSkinAnalysis` (`L85-88`).
