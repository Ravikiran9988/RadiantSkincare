# AI Recommendation Rules (Deterministic Engine)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 | **Source:** `Frontend/src/data/skincareRecommender.js`

Unlike legacy `model2` (removed), product recommendations are **100% deterministic, auditable, and non-branded**.

## Normalization Rules

- **`normalizeSkinType(input)`:** Trims, rejects empty/`'Not Sure'`, case-insensitive exact match against `SKIN_TYPES`.
- **`normalizeConcern(input)`:** Exact match against `SKIN_CONCERNS`, else first `lower.includes(alias)` hit across 24 `CONCERN_ALIASES` entries.
  - *Known edge case:* First-hit substring matching cannot detect negation (e.g., `"not dry"` matches `Dryness`) and drops secondary concerns (e.g., `"acne and rosacea"` returns only `Acne & Breakouts`).
- **`normalizeProductType(input)`:** Maps `''`, `'Any Product'`, `'All Products'`, and `'Complete Routine'` to `''`.
  - *Known UI mismatch:* On `/products`, selecting `Complete Routine` filters catalog grid to 5 routines while `recommendedMatches` ignores the filter.

## Exact Scoring Formula (Max `100`, Threshold `>= 50`, Default Limit `6`)

| Factor | Condition | Points |
|---|---|---:|
| Concern match | `concern && product.concerns.includes(concern)` | `+40` |
| Skin type match | `skinType && product.skin_types.includes(skinType)` | `+30` |
| Concern-only fallback | `!skinType && concern && product.concerns.includes(concern)` | `+15` |
| Category match | Explicit `productType && product.product_type === productType` (hard-filtered first) | `+15` |
| No category bonus | `!productType` | `+5` |
| Key ingredient relevance | `key_ingredients` substring matches `CONCERN_INGREDIENT_MAP[concern]` | `+10` |
| Skin-type-only boost | `!concern && skinType && product.skin_types.includes(skinType)` | `+20` |
| Routine timing bonus | `!concern`, OR AM-suited (`Signs of Aging`, `Dark Spots`, `Dullness`) with `AM`, OR PM-suited (`Acne & Breakouts`, `Uneven Texture`) with `PM` | `+5` |

- **Match Labels (`getScoreLabel`):** `>= 80` → `Highly Relevant` (`#6B46C1`), `>= 60` → `Good Match` (`#EC4899`), `>= 50` → `Also Consider` (`#64748B`).

## Skincare Tips Lookup (`skincareTips.js`)

- `29` exact `skinType|concern` keys (5 tips each), `0` dead keys. Remaining `31` of `60` pairs fall back to `defaultTips[skinType]` (5 defaults × 5 tips).

## Ingredient Intelligence Rules (`ingredientIntelligence.js`)

- 5 active entries: `Niacinamide` (33 matches*), `Salicylic Acid` (7), `Hyaluronic Acid` (39), `Ceramides` (29*), `Vitamin C` (3). *(`PROD131`/`PROD132` Complete Routine step strings match accidentally — fix in `RS-053`.)*
- `checkIngredientInteractions()`:
  1. `Salicylic Acid / BHA` + (`Retinol` or `AHA`) → alternate-nights warning.
  2. `Vitamin C` + `Benzoyl Peroxide` → AM/PM separation warning.
  3. `Salicylic Acid` / `Retinol` / `AHA` → daily SPF 30+ reminder.
  - *Gap (`RS-062`):* Add `Vitamin C + Salicylic Acid` same-layer rule listed in `INGREDIENT_GUIDE` and evaluate across the user's entire saved routine (`RS-063`).
