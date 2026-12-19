# AI Architecture

> **Status:** `CURRENT` (HF orchestration) / `PLANNED` (Beauty Assistant RAG) | **Last Verified:** 2026-12-19

## Current AI Pipeline (`Backend/routes/ai.js`, `Backend/services/`)

```mermaid
flowchart LR
  FE["Frontend<br/>AIConsultation.jsx / Dashboard.jsx"]
  Route["POST /api/ai/analyze-skin<br/>auth + aiLimiter + Multer 2"]
  Magic["Magic-Byte Check<br/>JPEG / PNG / WebP ≤ 5 MB"]
  Orch["orchestrator.js<br/>Promise.all parallel fan-out"]
  ST["skinTypeService.js<br/>Raveem/SkinSight"]
  SC["skinConcernService.js<br/>LaurianeMD/vit-skin-disease"]
  SS["skinSignalsService.js<br/>mufasabrownie/glowlytics-skin-models"]
  M1["Optional MODEL1_URL<br/>fallback only"]
  Clean["finally: unlink temp file"]
  LLM["POST /api/ai/explain-results<br/>llmService.js (Llama-3-8B or safe fallback)"]

  FE -->|"multipart/form-data"| Route --> Magic --> Orch
  Orch --> ST
  Orch --> SC
  Orch --> SS
  Orch -.->|"if HF unset or all fail"| M1
  Orch --> Clean --> FE
  FE -->|"JSON summary"| LLM --> FE
```

## Design Safeguards (`CURRENT`)

- **Dynamic Token Reads:** `getHfToken()` reads `process.env.HF_TOKEN` at call time (not frozen at module load).
- **Resilience:** `hfService.js` enforces `15s` timeout + `1×` retry on HTTP `503` (bounded `1.5s–6s` backoff).
- **Zero Fabrication:** `skinSignalsService.js` returns `null` + `available: false` when labels are missing (no `Math.random()`). `llmService.js` returns deterministic non-diagnostic fallback prose when `HF_TOKEN` is unset or errors.
- **Canonical Label Bridge:** `skinConcernService.js` maps raw labels to `canonicalConcern` for `/products` matching. *(Watch fallback mapping unknown labels to `'Sensitivity'` — flagged in [`AI_AUDIT.md`](../09-Audit-Reports/AI_AUDIT.md).)*
- **Temp File Cleanup:** `try/finally` deletes image file after reading/processing *(fix needed for pre-`try` `analysisType.trim()` at `ai.js:16`)*.

## Endpoint Verification Risk (`UNVERIFIED`)

- `hfService.js:27` targets `${HF_INFERENCE_BASE_URL || 'https://router.huggingface.co/hf-inference/models'}/${modelName}`.
- `llmService.js:53` appends `/v1/chat/completions` to that exact same base + model path (`.../hf-inference/models/<model>/v1/chat/completions`).
- **Action required:** Verify live Hugging Face Router API paths with a real `HF_TOKEN` before launch (Hugging Face's OpenAI-compatible router path is commonly `https://router.huggingface.co/v1/chat/completions`, not per-model `/hf-inference/models/.../v1/chat/completions`).

## Future AI Beauty Assistant (`PLANNED` · WS 14)

See [`FUTURE_AI_ASSISTANT.md`](../04-AI-Intelligence/FUTURE_AI_ASSISTANT.md) for the grounded RAG design connecting user profiles, routines, shelf items, and verified INCI/education records.
