# AI Reliability Guidelines

> **Status:** `CURRENT` / `PLANNED` | **Last Verified:** 2026-12-19

## Non-Negotiable Principles

1. **Zero Fabrication:** Never invent predictions, random scores (`Math.random()`), fake confidence values, or placeholder history presented as real user data.
2. **Honest Confidence Semantics:** Confidence percentages represent **model certainty**, never skin health scores or medical improvement. Always display that disclaimer next to trend charts and screening cards.
3. **Graceful Degradation:**
   - Partial vision-model failure returns surviving model results + clear `warnings[]` (sanitize upstream raw errors before client display in WS 1).
   - LLM failure or missing `HF_TOKEN` returns a deterministic, non-diagnostic fallback summary.
   - Missing `confidence` must persist as `null` — fix `Number(null) === 0` in `dashboardRoutes.js:140`.
4. **Bounded Latency & Cost:** All upstream AI calls must have explicit timeouts (`12–20s`), bounded retries (`1×` on `503`), and per-IP/per-user rate limiting (`aiLimiter`).
5. **Conservative Mapping:** Never force unrecognized concern/medical labels into `'Sensitivity'` silently (`skinConcernService.js:16`); return explicit `'Unclassified'` / `'Consult a professional'` messaging when appropriate.
6. **Transparent Model Metadata:** Persist `source` (`huggingface`, `model1-resnet50`, `submission`) on every history record so users and evaluations know which pipeline generated each entry.
7. **Evaluation Before Swapping Models:** Any model upgrade requires benchmark evaluation in [`AI_EVALUATION.md`](../07-Testing-Quality/AI_EVALUATION.md).
8. **Deterministic Recommendation Honesty (Task 03A):**
   - Never fabricate product brands, prices, retail URLs, ratings, reviews, concentrations, or unverified claims (`fragrance-free`, `non-comedogenic`, `hypoallergenic`, `clinically tested`).
   - Do not treat uncertain AI assessments (`REQUIRES_REVIEW`, `certainty !== 'clear'`, `uncertain: true`) as confirmed skin types; prioritize user-confirmed values and expose conflicts explicitly.
   - Use plain-language suitability categories (`Good match`, `Possible match`, `Insufficient information`, `Not recommended based on known preferences or exclusions`) rather than fabricated precision percentages.
   - Missing catalog fields must surface as `Insufficient information`, never as invented positive suitability or automatic safety condemnation.
   - Core recommendation endpoints must remain 100% functional without `HF_TOKEN`, `OPENWEATHER_API_KEY`, or any external LLM.
9. **Haircare Honesty & Non-Medical Guardrails (Tasks 04A & 04B):**
   - Never derive `HairProfile.hairType` from `SkinProfile.skinType`.
   - Report empty haircare product catalogs honestly (`productCatalogAvailable: false`); never invent haircare SKUs, prices, hair-growth promises, or definitive porosity test claims.
   - Keep dandruff/flaking and shedding purely educational with explicit referral messaging for persistent or severe symptoms.
