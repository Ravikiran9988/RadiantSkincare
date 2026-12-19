# AI Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Live HF API Status:** `UNVERIFIED`

## Key Findings

1. **Major Improvements Over Legacy V1:**
   - Removed clinically unsafe `model2/test.csv` and heavy `model1/`/`model2/` Flask servers from active tree.
   - Eliminated V2's `Math.random()` fabricated skin signals — `skinSignalsService.js` now returns `null` / `available: false`.
   - Protected both `/api/ai/analyze-skin` and `/api/ai/explain-results` with JWT `auth` + `aiLimiter`.
   - Added magic-byte validation, `15s` timeout + `1×` 503 retry, score sorting, dynamic `HF_TOKEN` reading, prompt sanitization, and verified safe non-diagnostic fallback (`api.test.js:89-112`).

2. **Open AI Reliability & Safety Defects:**
   - **Endpoint verification (`llmService.js:53`, `UNVERIFIED`):** Appends `/v1/chat/completions` to `/hf-inference/models/<model>` — verify live Hugging Face Router API format with a real `HF_TOKEN`.
   - **Non-string `analysisType` (`ai.js:16`):** Throws before `try/finally`, leaking temp file on disk.
   - **Over-broad concern fallback (`skinConcernService.js:16`):** Maps every unrecognized label (including potential serious medical labels) silently to `'Sensitivity'`.
   - **Missing output guardrails (`llmService.js:86-87`):** Returns LLM completion verbatim without length/safety phrase checks; `String(t)` on non-string tips produces `'[object Object]'`.
   - **Raw error disclosure (`orchestrator.js`, `ai.js:47-48`):** Leaks upstream provider errors in `warnings[]` and env var names in `503` response.
   - **`skinSignalsService.js`:** `Number(null) === 0` edge case; later duplicate keyword overwrites higher score.
   - **`MODEL1_URL` adapter (`orchestrator.js:22`):** Forwards unsanitized `originalName` and omits `disclaimer` field in return object.
   - **Recommender & Ingredient Gaps:** `Complete Routine` mismatch on `/products`, `CONCERN_ALIASES` first-hit negation edge case, missing `Vitamin C + Salicylic Acid` interaction check, `PROD131`/`PROD132` accidental ingredient matches.
   - **Undocumented Env Var:** `HF_INFERENCE_BASE_URL` missing from `Backend/.env.example`.
