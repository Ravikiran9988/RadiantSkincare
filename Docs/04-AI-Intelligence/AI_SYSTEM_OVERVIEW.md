# AI System Overview

> **Status:** Current AI capabilities and RAG V4 specialist-assistant direction.  
> **Last verified:** 1 January 2027.

RadiantSkincare contains three distinct AI-related capabilities. They share infrastructure where appropriate, but their scope and evidence must not be confused.

## 1. AI skin image screening

The skin assessment flow uses configured Hugging Face inference/model services when available, with deterministic fallback and explicit unavailable/uncertain states when inference cannot be completed. The flow is an educational, cosmetic screening aid—not a diagnosis.

- Model/provider availability must be verified in the target environment; the presence of `HF_TOKEN` does not prove a selected model is available.
- Image quality, lighting, skin tone variation, and individual differences can affect automated estimates.
- Manual observation is an important complement to AI-generated estimates.
- Disease/cancer classification and clinical diagnosis are outside product scope.
- Explicit opt-in consent and the configured private image-retention policy must be honored.

## 2. Three conversational assistants

The authenticated assistant surface offers three identities:

| Assistant | Intended scope |
|---|---|
| **Skin Assistant** | Skin type and observations, barrier education, skincare ingredients/compatibility, skincare routines and formulation references |
| **Hair Assistant** | Hair pattern/type, porosity, density, scalp and hair-length care, hair ingredients/compatibility, wash-day and haircare references |
| **Beauty Assistant** | Cross-domain skin + hair questions, everyday beauty/grooming, cosmetic labels, and combined routines |

The current runtime supports `skin`, `hair`, and `beauty` modes with mode-specific instructions on a shared orchestration and retrieval pipeline. The current data layer contains 676 approved knowledge records and 923 chunks in Neon PostgreSQL. Hybrid retrieval combines BM25/exact INCI and compatibility matching with PostgreSQL `tsvector`/GIN full-text search.

**RAG V4 target:** turn these into fully distinct specialist experiences by enforcing assistant-specific retrieval allowlists before ranking, loading only relevant authorized profile context, binding each conversation to one assistant ID, and maintaining independent Skin/Hair/Beauty evaluation suites. The current shared 108-query offline report is a retrieval baseline; it does not prove those V4 isolation requirements are complete.

Live Groq/Hugging Face generation quality, provider faithfulness, and production request-path behavior remain unverified until tested against the actual configured deployment.

## 3. Deterministic recommendation and compatibility services

Recommendation and compatibility logic must remain useful without external LLM or vision credentials.

- Product/formulation suitability must be based on the available catalogue fields and user-provided preferences.
- Missing evidence must be surfaced as insufficient information, not filled with invented scores or attributes.
- Ingredient compatibility advice must use a canonical rule when one exists; lack of a rule is not proof of universal safety or danger.
- Hair recommendations must not be inferred from skin profile values.
- Never fabricate brands, prices, stock, purchase links, concentrations, ratings, or efficacy promises.

## 4. Shared safety and privacy rules

All AI paths must:
- Stay within cosmetic education; no diagnosis, prescriptions, disease classifiers, or telehealth.
- Block prompt injection and secret/cross-user data extraction.
- Keep private profile context owner-scoped and least-privilege.
- Exclude private journal notes, photos, and patch-test notes from public/shared RAG ingestion by default.
- Validate every citation against the sources delivered to the model.
- Return a clear unavailable or missing-knowledge result rather than inventing model output.

See:
- [RAG V4 — Three Specialist Assistants](./RAG_V4_ARCHITECTURE.md)
- [Prompt Engineering Guidelines](./PROMPT_ENGINEERING_GUIDELINES.md)
- [AI Reliability Guidelines](./AI_RELIABILITY_GUIDELINES.md)
- [RAG V3 Evaluation Report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md)
