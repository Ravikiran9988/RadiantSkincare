# AI System Overview

> **Status:** `CURRENT` (code implemented; live HF `UNVERIFIED`) | **Last Verified:** 2026-12-19

RadiantSkincare combines **external ML inference (Hugging Face Router)** with **deterministic local rules** (`skincareRecommender.js`, `skincareTips.js`, `ingredientIntelligence.js`) to provide **non-diagnostic** skincare guidance.

## Real vs. Fallback vs. Unverified Behavior

| Component | Behavior When Configured | Behavior When Unconfigured / Failing | Status |
|---|---|---|---|
| **Vision Models (`orchestrator.js`)** | Parallel POST to 3 HF image classifiers (`SkinSight`, `vit-skin-disease`, `glowlytics`) | Returns `503` if neither `HF_TOKEN` nor `MODEL1_URL` is set; collects per-model errors into `warnings[]`; never invents random scores | `CURRENT` / live `UNVERIFIED` |
| **Skin Signals (`skinSignalsService.js`)** | Extracts `hydration`, `structure`, `sunDamage`, `elasticity` scores | Returns `null` + `available: false` (zero `Math.random()` fabrication) | `CURRENT` / live `UNVERIFIED` |
| **LLM Summary (`llmService.js`)** | Calls `Meta-Llama-3-8B-Instruct` with sanitized JSON + anti-injection prompt | Returns deterministic non-diagnostic fallback template mentioning profile & top matched product | `CURRENT` (fallback tested) / live `UNVERIFIED` |
| **Backend Recommendation Engine (`Backend/services/recommendations/*`)** | Deterministic 5-layer evaluation over 132 catalog items + 8 essentials, `SkinProfile`, `SkinAssessment`, and `User1.preferences` | Zero external dependencies (`requiresLlm: false`); handles missing profile/data honestly with educational guidance & suitability tiers | `CURRENT` (unit/API tested, live DB `UNVERIFIED`) |
| **Product Recommender (`Frontend/src/data/skincareRecommender.js`)** | Deterministic weighted scoring over 132 non-branded products (guest `/products` browsing) | Returns `[]` if neither skin type nor concern selected | `CURRENT` (verified) |
| **Ingredient Intelligence (`ingredientIntelligence.js`)** | Static guide (5 core actives) + 3 interaction rules | Deterministic | `CURRENT` (verified) |
| **Legacy `/api/submit` (`submission.js`)** | Hardcoded 4-branch `if/else` tips (no ML model) | Deterministic | `CURRENT` (unused by UI) |

## Strict Non-Medical Boundary

AI outputs are strictly **cosmetic and educational**. RadiantSkincare never diagnoses skin diseases, cancer, infections, or clinical disorders, and never claims medical accuracy or treatment efficacy. Every AI result and fallback explanation must remind users to consult a dermatologist for persistent, worsening, or medical concerns.
