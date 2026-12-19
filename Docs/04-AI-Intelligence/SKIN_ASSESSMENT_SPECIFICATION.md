# Skin Assessment Specification

> **Status:** `CURRENT` (base screening) / `PLANNED` (consent, quality checks, export) | **Last Verified:** 2026-12-19

## Input Contract (`POST /api/ai/analyze-skin`)

- **Auth:** `Authorization: Bearer <user JWT>` required (`401` / `403` otherwise); rate-limited (`aiLimiter`, `30 / 15 min` per IP).
- **Multipart Fields:**
  - `image` (required): JPEG, PNG, or WebP, max **5 MB**, validated by anchored ext/MIME regex **and** magic bytes (`upload.js`).
  - `analysisType` (optional, default `'Complete Skin Analysis'`): must be one of `'Complete Skin Analysis'`, `'Skin Type'`, `'Skin Concerns'`, `'Skin Health'`.
  - `skinIssues` (optional string): user notes (forwarded only to optional `MODEL1_URL` adapter today; ignored by HF vision services).

## Processing Flow & Label Mapping

1. **`skinTypeService.js`:** Sorts predictions descending by `score`, maps top label via substring match to `Oily`, `Dry`, `Combination`, `Sensitive`, or `Normal`; rounds confidence to `0.1%`.
2. **`skinConcernService.js`:** Keeps predictions with `score > 0.1`, sorts descending, takes top 3, maps raw label to `canonicalConcern` via `mapConcernToCanonical`.
   - *Known defect (`L16`):* Any unrecognized label silently maps to `'Sensitivity'`. Should map to `null` / `'General Care'` instead of mislabelling!
3. **`skinSignalsService.js`:** Extracts `hydration`, `structure`, `sunDamage`, `elasticity` percentages (`0..100`) if labels match; sets `available: false` and leaves fields `null` if unmatched.
   - *Known minor bug:* `Number(null) === 0` could misreport `0%`; keep highest score when duplicate keywords match.

## Output Schema

```json
{
  "success": true,
  "data": {
    "skinType": "Oily",
    "skinTypeConfidence": 82.4,
    "screeningConcerns": [
      {
        "rawLabel": "acne",
        "canonicalConcern": "Acne & Breakouts",
        "label": "AI screening detected visual features associated with acne",
        "confidence": 68.1
      }
    ],
    "skinSignals": { "hydration": null, "structure": null, "sunDamage": null, "elasticity": null, "available": false },
    "source": "huggingface",
    "warnings": [],
    "disclaimer": "AI screening is for informational skincare guidance only and is not a medical diagnosis. Consult a dermatologist for medical concerns."
  }
}
```

## Mandatory Disclaimers & Planned Enhancements (`PLANNED`)

- Add explicit pre-upload consent checkbox (`RS-015`).
- Fix `ai.js:16` non-string `analysisType` check inside `try/finally` so temp uploads cannot leak.
- Add copy-ready summary & record delete actions (`RS-023`, `RS-024`).
- Ensure `MODEL1_URL` fallback also includes `disclaimer` and sanitizes `originalName`.
