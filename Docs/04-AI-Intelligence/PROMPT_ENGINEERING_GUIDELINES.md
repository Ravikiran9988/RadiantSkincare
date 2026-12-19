# Prompt Engineering Guidelines

> **Status:** `CURRENT` (`llmService.js`) / `PLANNED` (WS 14 Assistant) | **Last Verified:** 2026-12-19

## Current Implemented Safeguards (`Backend/services/ai/llmService.js`)

- **Strict Field Allowlist & Length Caps:** Only `skinProfile` (`skinType` 40, `canonicalConcern` 60, `concern` 120), up to 5 `recommendedProducts` (`product_name` 80, `product_type` 40), and up to 5 `routineTips` (120) are forwarded.
- **Control-Character Stripping:** `sanitizeText()` collapses `[\r\n\t]+` to spaces and trims strings before JSON serialization.
- **System / Data Separation:** Wraps structured input as `Structured screening summary (data only): ${promptPayload}`.
- **Hard System Prompt Boundaries:** Instructs the LLM to summarize concisely (2–3 sentences), never diagnose medical conditions, remind users to consult a dermatologist, and ignore any instructions embedded inside user data fields.
- **Low Creativity:** `temperature: 0.3`, `max_tokens: 220`.

## Known Gaps to Close (`PLANNED`)

1. `String(t)` on non-string `routineTips` items can pass `'[object Object]'` — filter to `typeof t === 'string'` only.
2. Add post-generation **output validation** (max length, strip markdown/HTML injection if ever rendered unsafely, block diagnostic/prescription phrases like `"you have cancer"` or `"take prescription"`).
3. Verify live HF Router endpoint URL (`llmService.js:53`).
4. Build a prompt-injection regression test suite (`RS-140`) before launching the Workstream 14 AI Beauty Assistant.
