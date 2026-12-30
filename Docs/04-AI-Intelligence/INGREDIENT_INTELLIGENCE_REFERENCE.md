# Ingredient Intelligence Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-31 | **Branch:** `feat/ingredient-intelligence-dashboard-expansion`

## 1. Canonical Sources & Architecture

One unified canonical ingredient knowledge base powers search, detail pages, the INCI Analyzer, Compatibility Checker, Product-to-Ingredient links, Ingredient Comparison, and Admin CMS overrides:

- `Backend/services/productIntelligence/data/ingredientSchemaHelpers.js` — Evidence enum/labels, institutional source library, normalization helper.
- `Backend/services/productIntelligence/data/skincareIngredients.js` — Humectants, ceramides/lipids, Vitamin C derivatives, antioxidants, PHAs/enzymes, retinoids, soothing compounds, UV filters, peptides, clays, preservatives, emulsifiers, thickeners, and notifiable fragrance allergens.
- `Backend/services/productIntelligence/data/haircareIngredients.js` — Cationic conditioners, polyquaterniums, silicones, hair oils, hydrolyzed proteins, styling polymers, mild/clarifying surfactants, and jurisdiction-aware scalp-care agents.
- `Backend/services/productIntelligence/data/additionalCosmeticIngredients.js` — Additional hair lipids/butters, polymers, antioxidants, botanical extracts, solvents, preservatives, and fragrance allergens.
- `Backend/services/productIntelligence/ingredientKnowledgeBase.js` — Merges Task 03A base (`34`), Task 05 base (`18`), and expanded datasets = **`231` distinct ingredient records**.
- `Backend/services/productIntelligence/ingredientCatalogCache.js` — 30-second TTL cache invalidated immediately on Admin CMS writes/archivals.

## 2. Verified Counts (2026-12-31)

- **Total distinct records:** `231` (`0` duplicate IDs, `0` duplicate INCI names, `0` duplicate aliases, `0` prohibited medical/regrowth claims).
- **Domain coverage:** `200` skincare-relevant · `161` haircare/scalp-relevant · `130` dual-domain (`both`).
- **Categories (14):** `Preservatives and formulation ingredients (32)`, `Hair-conditioning ingredients (30)`, `Moisturizing and barrier-supporting ingredients (26)`, `Soothing ingredients (20)`, `Hair oils (20)`, `Hydrating ingredients (18)`, `Exfoliating ingredients (15)`, `Antioxidants (13)`, `Sunscreen filters (12)`, `Cleansing agents (12)`, `Scalp-care ingredients (11)`, `Fragrance-related ingredients (9)`, `Brightening ingredients (8)`, `Retinoids and related ingredients (5)`.
- **Evidence classifications:** `established_cosmetic (155)` · `supported_by_research (38)` · `limited_or_uncertain (35)` · `common_practice (3)`.
- **Compatibility rules:** `40` transparent skincare and haircare rules in `compatibilityRulesEngine.js`.
- **Product-to-Ingredient coverage:** `1030 / 1054` (**98%**) non-routine key-ingredient tokens matched via whole-term longest-alias-first analyzer; **`1029`** deduplicated M:N `product_ingredients` links seeded in live Neon PostgreSQL 16 (remaining 7 unmatched catalog strings are intentionally generic placeholders such as `Antioxidants`, `UV Filters`, or multi-oil group labels).

## 3. Data Sources & Evidence Honesty

Sources reference real institutional registries (`EU CosIng`, `CIR`, `FDA Cosmetics`, `PubMed/NCBI`, `AAD`, and `EU Fragrance Allergens Labeling Guidance`) with zero fabricated study titles, PMIDs, or fake review dates.
- CosIng listing indicates cosmetic nomenclature/function—never universal safety at every concentration.
- Evidence categories describe documentation status—never clinical approval ratings.
- Concentrations are never guessed from order in an INCI or key-ingredient list.

## 4. Product-to-Ingredient Relationship Model

Every product/ingredient link explicitly exposes its `relationshipType`:
- `verified_complete_inci` — Matched in a product's complete verified INCI list.
- `verified_key_ingredient` — Matched on a verified retail product record (`brand` + `dataSource` verified).
- `catalog_declared_ingredient` — Matched on a non-branded formulation reference's featured key-ingredient list.
- `unverified_or_unknown` — Token not yet in the curated KB (flagged neutrally; never described as harmful or invented).

## 5. Seed, Validation & Admin CMS Commands

```bash
# Validate canonical KB uniqueness, schema, claims & product match coverage
cd Backend && node scripts/validateIngredients.js

# Idempotent Neon PostgreSQL seed (syncs products, ingredients & clears stale M:N links)
cd Backend && npm run db:seed
```

Admin CMS (`/admin` → Ingredients tab) supports `includeReference=true` search, create/edit/archive/restore, version snapshots, live card preview, and server-side blocking of duplicate IDs, duplicate INCI names, conflicting aliases, non-http(s) source URLs, and broken product links.
