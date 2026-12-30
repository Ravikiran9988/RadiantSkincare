# AI Recommendation Rules (Deterministic Engine)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-31 | **Sources:** `Backend/services/recommendations/*`, `Frontend/src/data/skincareRecommender.js`

Unlike legacy `model2` (removed), product recommendations are **100% deterministic, auditable, non-branded, and require zero LLM/external AI availability**.

## 1. Backend Modular Engine (`Backend/services/recommendations/*` — Task 03A)

| Module | Responsibility |
|---|---|
| `productCatalogService.js` | Cached dynamic `import()` of genuine `Frontend/src/data/products.js` (`210` items) and `everydayEssentials.js` (`24` items), plus `texture`, `subcategory`, `formulationType`, `usageFrequency`, `patchTestGuidance`, `limitations`, and `ingredientListNote`. Sets unavailable retail fields (`brand`, `price`, `budgetTier`, `externalUrl`, `rating`, `reviewCount`, `availability`, `ingredientConcentrations`, `hypoallergenic`, `nonComedogenic`, `clinicallyTested`) to `null` / `unavailableFields[]`. Marks `Complete Routine` entries (`PROD128`–`PROD132`, `PROD207`–`PROD210`) as `routine_steps_only` (`keyIngredients: []`). |
| `skinTypeRules.js` | Reusable rules for `Oily`, `Dry`, `Normal`, `Combination`, `Sensitive`, and `Uncertain` (`Not Sure` / missing). Includes plain-language summary, care principles, preferred categories/textures/ingredients, caution traits, and platform limitations. |
| `concernRules.js` | Non-diagnostic intelligence for 12 catalog concerns (`Oiliness`, `Dryness`, `Dehydration`, `Dullness`, `Dark Spots`, `Pores`, `Uneven Texture`, `Acne & Breakouts`, `Redness`, `Sensitivity`, `Signs of Aging`, `Barrier Support`) covering aliases, **negation guards** (e.g., `"not dry"` → `null`), **multi-concern extraction**, care guidance, suitable categories, relevant verified ingredients, precautions, and explicit `cannotDetermine` limits. |
| `ingredientKnowledge.js` | 34 verified catalog-backed cosmetic ingredients with **whole-term, longest-alias-first matching** (`"pha"` never matches `"Alpha Arbutin"`; generic `"zinc"` never blocks `"Zinc Oxide"`). Records `cosmeticPurpose`, `associatedCategories`, `usageContext`, `precautions`, `requiresCautionForSensitive`, and `isExfoliatingOrStrongActive`. Never infers concentration. |
| `recommendationEngine.js` | Pure deterministic evaluation pipeline separating 5 layers: `userReported`, `aiEstimated`, `verifiedProductData`, `ruleBasedRecommendation`, and `educationalGuidance`. |

### Input Precedence & Conflict Handling

1. Explicit validated request override (`user_override`)
2. `SkinProfile.skinType` with `origin: 'self_reported'`
3. `SkinProfile.skinType` with `origin: 'manual_estimated'`
4. Latest reliable `SkinAssessment` (`method: 'manual'`, `certainty: 'clear'`)
5. `SkinProfile.skinType` with `origin: 'ai_estimated'` (skipped if latest AI assessment is uncertain)
6. Latest reliable `SkinAssessment` (`method: 'ai'`, `certainty: 'clear'`)
7. Otherwise `Uncertain` (general educational guidance + `fallbackEssentials` labeled non-personalized)

Uncertain AI assessments (`REQUIRES_REVIEW`, `UNAVAILABLE`, `FAILED`, `certainty !== 'clear'`, or `result.skinType.uncertain: true`) are **never** treated as confirmed skin types. User-confirmed skin type always overrides conflicting AI estimates and appends a message to `conflicts[]`.

### Suitability Categories (No Arbitrary Percentages)

| Category | Assignment Rule |
|---|---|
| `Good match` | Known matching skin type + matching concern(s) (if any specified) + listed `keyIngredients` + no exclusions/conflicts + not sensitive-with-strong-active + confirmed (non-AI-only) skin type. |
| `Possible match` | Concern-only match (skin type `Uncertain`), AI-estimated skin type match, `Complete Routine` matching skin type without active exclusions, or sensitive skin paired with a strong/exfoliating active (downgraded with patch-test precaution). |
| `Insufficient information` | Missing `skinTypes` or `keyIngredients`, `fragrancePreference: 'fragrance_free'` without catalog confirmation, `Complete Routine` bundle when ingredient exclusions are set, or missing skin type + no concerns. **Missing data is never labeled unsafe or confirmed safe.** |
| `Not recommended based on known preferences or exclusions` | Listed ingredient matches an explicit user exclusion (alias-aware) OR catalog lists `skinTypes` excluding the user's effective skin type. Held in `excludedRecommendations[]`, separate from positive results. |

### Missing-Data & Fallback Behavior

- **Budget preferences (`budget`, `mid_range`, `premium`):** Never pretend to filter by price; `budgetStatus.applied` is `false` with an explanatory `dataNotices[]` message.
- **Empty results / missing profile:** Returns honest `emptyReason`, `educationalGuidance`, and (when profile lacks both skin type and concerns) `everydayEssentials` clearly tagged as general non-personalized beginner references.
- **Climate context:** Supports `humid`, `dry`, `sunny`, `cold`, and `mild` guidance offline from weather APIs.
- **Free-text profile notes:** Not auto-parsed as ingredient exclusions; explicitly noted in `dataNotices[]`.

## 2. Legacy Client-Side Matcher (`Frontend/src/data/skincareRecommender.js`)

Retained for guest browsing on `/products` (`RS-047`–`RS-052`) until Task 03B / WS 6 unifies client-side catalog flows.

- **`normalizeSkinType(input)`:** Trims, rejects empty/`'Not Sure'`, case-insensitive exact match against `SKIN_TYPES`.
- **`normalizeConcern(input)`:** Exact match against `SKIN_CONCERNS`, else first `lower.includes(alias)` hit across 24 `CONCERN_ALIASES` entries *(negation/multi-concern edge case resolved in the new backend `concernRules.js`)*.
- **`normalizeProductType(input)`:** Maps `''`, `'Any Product'`, `'All Products'`, and `'Complete Routine'` to `''`.
- **Scoring Formula (Max `100`, Threshold `>= 50`, Default Limit `6`):** Concern `+40`, Skin type `+30` (or concern-only `+15`), Category `+15` (none `+5`), Ingredient `+10`, Skin-type-only boost `+20`, Routine timing `+5`. Labels: `>= 80` `Highly Relevant`, `>= 60` `Good Match`, `>= 50` `Also Consider`.

## 3. Skincare Tips & Legacy Ingredient Guide

- `skincareTips.js`: `29` exact `skinType|concern` keys (5 tips each), `0` dead keys; remaining `31` of `60` pairs fall back to `defaultTips[skinType]`.
- `ingredientIntelligence.js`: 5 core actives + 3 interaction rules (full routine-wide checker reserved for Task 05 / WS 7).

## 4. Personalized AM/PM Skincare Plans & Usage Guidance (`Backend/services/skincarePlan/*` — Task 03B)

Built strictly on top of Task 03A (`generateRecommendations`, `explainSingleProduct`, `getProductById`) without duplicating scoring logic:

- **AM Plan:** Core `Cleanser`, `Moisturizer`, `Sunscreen`. Optional `Serum` added only when `planComplexity === 'balanced'`, `includeOptionalActives !== false`, profile is non-uncertain, and AM-relevant concerns match an eligible non-excluded product.
- **PM Plan:** Core `Cleanser`, `Moisturizer`. Optional `Treatment` or `Essence` added when justified; **never automatically stacks two strong/exfoliating actives** across the generated plan (skips second active and appends a warning).
- **Incomplete/Uncertain Profiles:** Return a non-personalized 3-step AM / 2-step PM starter outline referencing `everydayEssentials` (`nonPersonalized: true`) with profile-update prompt.
- **Usage Guidance (`usageEducationService.js`):** Explicitly separates `generalGuidance` (*General educational guidance*) from `manufacturerInstructions` (catalog formulation reference text only, noting non-branded entries lack retail leaflet directions). `recommendedAmount` is always `null` (no invented quantities, concentrations, or SPF ratings).
- **Seasonal Guidance (`seasonalGuidanceService.js`):** Buckets live/manual/fallback into `hot`, `humid`, `dry`, `cold`, `sunny`, `mild`, or `general`. Preserves real `updatedAt` and returns `uvIndex: null` when missing. Never fabricates temperature, humidity, UV index, or location.
- **Plan Versioning & Task 06 Contract (`skincare-plan-to-routine-v1`):** Saves prior versions in `history[]` (capped at 10), detects profile/assessment drift via `computePlanOutdated()` without deleting history, re-verifies every product/exclusion on `PUT /api/skincare-plan` and `POST /api/skincare-plan/steps`, and exposes `GET /api/skincare-plan/routine-draft` (`trackingCreated: false`) for future Routine Management (Task 06) conversion.

## 5. Hair Intelligence & Weekly Haircare Plans (`Backend/services/haircare/*`, `haircarePlan/*` — Tasks 04A & 04B)

- **Strict Separation:** `HairProfile` never reads or inherits `SkinProfile.skinType`. Four layers stay distinct: (1) `HairProfile` data (self-reported / manual estimated), (2) Task 04A deterministic category/future-product recommendations (`Good match`, `Possible match`, `Insufficient information`, `Not recommended based on known preferences or exclusions` — no percentage scores), (3) Task 04B suggested wash-day/between-wash/weekly `HaircarePlan` (flexible washing schedule, 15 beginner modules, usage education separating general guidance from unavailable manufacturer directions), and (4) future Task 06 tracked daily routines (`haircare-plan-to-routine-v1`, `trackingCreated: false`).
- **Catalog Honesty:** Unified non-branded catalogue now holds **`318`** entries (`210` skincare + `24` everyday essentials + `84` haircare across all 9 haircare categories in `haircareCatalog.json`). Zero fake brands, prices, ratings, URLs, or concentrations are invented.
- **Manual Assessment (`hairManualAssessmentService.js`):** Flags low-vs-high porosity conflicts and `oily + reactive` scalp combinations as `uncertain` instead of forcing definitive labels; marks sparse inputs `insufficient`.
- **Non-Medical Boundary:** Dandruff is strictly educational (never diagnosed via questionnaire/photo; no prescription advice; refers persistent/severe symptoms to a professional). Straight hair blocks automatic `Curl-care products` addition (`400`).
