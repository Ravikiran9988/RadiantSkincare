# Model Registry

> **Status:** `CURRENT` / `DEPRECATED` / `PROPOSED` | **Last Verified:** 2026-12-30

## Active Configured Models (`CURRENT` — Live Availability `UNVERIFIED`)

| Role | Service File | Env Override | Default Model ID | Endpoint | Timeout / Retry |
|---|---|---|---|---|---|
| Skin Type Classification | `Backend/services/ai/skinTypeService.js` | `HF_SKIN_TYPE_MODEL` | `Raveem/SkinSight` | `${HF_INFERENCE_BASE_URL \|\| https://router.huggingface.co/hf-inference/models}/${model}` | `15s`, `1×` 503 retry (`1.5–6s`) |
| Skin Concern Screening | `Backend/services/ai/skinConcernService.js` | `HF_SKIN_CONCERN_MODEL` | `null` (`none-configured`) | Unconfigured unless a validated cosmetic-only model is provided (`LaurianeMD/vit-skin-disease` & clinical disease classifiers blocked in `modelRegistry.js`) | Returns `HF_MODEL_UNCONFIGURED` (`UNAVAILABLE`) -> manual assessment fallback |
| Skin Health Signals | `Backend/services/ai/skinSignalsService.js` | `HF_SKIN_SIGNALS_MODEL` | `mufasabrownie/glowlytics-skin-models` | Same HF base URL | `15s`, `1×` 503 retry |
| Summary Explanation LLM | `Backend/services/ai/llmService.js` | `HF_LLM_MODEL` | `meta-llama/Meta-Llama-3-8B-Instruct` | `${HF_INFERENCE_BASE_URL \|\| .../hf-inference/models}/${model}/v1/chat/completions` *(verify live path!)* | `12s`, no retry, safe fallback |

> **Cosmetic Boundary & Safety Policy (Phase 1 Verified):** `LaurianeMD/vit-skin-disease` and clinical skin-disease classifier IDs/labels are permanently blocked via `BLOCKED_DISEASE_MODEL_PATTERNS` / `isBlockedDiseaseModel()` (`Backend/services/ai/modelRegistry.js`) and `BLOCKED_DISEASE_TERMS` (`Backend/services/ai/skinConcernService.js`). When a role's HF model is unconfigured or unserved, `orchestrator.js` returns an honest `UNAVAILABLE` or `PARTIAL` response with notice banners and a direct Manual Skin Assessment fallback — never fabricated scores or disease diagnoses.

## Optional External Fallback (`DEPRECATED` In-Repo)

| Role | Status | Notes |
|---|---|---|
| `model1` PyTorch ResNet50 (23 classes, 94.5 MB `.pth`) | `DEPRECATED` (removed from active tree) | Adapter `callLocalResNetModel1` remains in `orchestrator.js:14-50` if `MODEL1_URL` is configured externally. |
| `model2` scikit-learn RandomForest + `test.csv` | `DEPRECATED` (removed from active tree) | Permanently retired due to clinically unsafe synthetic pairings in historical `test.csv`. |

## Future Model Proposals (`PROPOSED`)

- Cosmetic-specific multi-label concern & texture vision model (non-clinical taxonomy).
- Hair/scalp visual type helper (optional, WS 5).
- Grounded RAG embedding + chat LLM for AI Beauty Assistant (WS 14).
