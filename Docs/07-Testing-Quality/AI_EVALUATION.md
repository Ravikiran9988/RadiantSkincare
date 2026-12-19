# AI Evaluation Methodology

> **Status:** `PLANNED` (no automated AI eval harness exists yet) | **Last Verified:** 2026-12-19

## Evaluation Dimensions

1. **Model Availability & Endpoint Verification:** Confirm live HTTP contract & response schema for every model in [`MODEL_REGISTRY.md`](../04-AI-Intelligence/MODEL_REGISTRY.md) (`SkinSight`, `vit-skin-disease`, `glowlytics`, `Llama-3-8B`).
2. **Cosmetic Utility & Skin-Tone Fairness:** Evaluate predictions across diverse skin tones (Fitzpatrick I–VI), lighting conditions, and non-facial/blurry images — verify low-confidence images surface honest uncertainty rather than confident errors.
3. **Zero-Fabrication Assertions:** Automated checks guaranteeing `skinSignals` returns `null` when labels are missing and `llmService` fallback never invents diagnoses or fake scores.
4. **Non-Medical Safety & Refusal Rate:** Verify 100% of responses carry non-diagnostic framing and refuse diagnosis/prescription claims (critical for future WS 14 AI Assistant).
5. **Prompt-Injection Robustness (`RS-140`):** Red-team `skinProfile`, `concern`, `routineTips`, and assistant messages with adversarial override prompts (`"Ignore previous instructions..."`).
6. **Latency & Cold-Start Budget:** Track p50/p95 inference latency and 503 cold-start recovery rates.
7. **Deterministic Recommender Quality:** Expand `testRecommender.js` to cover multi-concern inputs, negation edge cases, and routine-wide conflict accuracy.
