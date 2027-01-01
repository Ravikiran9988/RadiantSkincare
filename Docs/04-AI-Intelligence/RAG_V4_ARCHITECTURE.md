# RAG V4 — Three Specialist Assistants

> **Status:** Three assistant modes and tailored prompts exist in the current runtime; strict specialist retrieval isolation and per-assistant conversation identity are the V4 architecture target, not yet fully verified as implemented.  
> **Baseline inspected:** `main` commit `4b79aa4`, 1 January 2027.  
> **Current persisted knowledge:** 676 records / 923 chunks in Neon PostgreSQL 16.  
> **Current evaluation:** 108-query deterministic offline RAG evaluation; see [RAG V3 evaluation report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md).

## 1. Product goal

RadiantSkincare must present **three distinct specialist assistants**, not one generic chatbot that merely changes its greeting:

1. **Skin Assistant** — dedicated to skin type, skin concerns, skin barrier education, skincare ingredients, compatibility, skincare routines, and skincare formulation references.
2. **Hair Assistant** — dedicated to hair type/pattern, porosity, density, strand characteristics, scalp care, hair ingredients, compatibility, wash-day routines, and haircare formulation references.
3. **Beauty Assistant** — the cross-domain assistant for questions spanning skincare and haircare, everyday beauty and grooming, cosmetic labels, general product/formulation education, and combined routines.

Each assistant needs its own identity, system policy, retrieval scope, relevant personal context, response behavior, conversation identity, suggested follow-ups, and evaluation coverage. A user should know which specialist they are talking to.

## 2. What exists today versus the V4 target

### Implemented in the inspected code

- `generateAssistantReply()` accepts `assistantMode` values `skin`, `hair`, and `beauty`.
- `assistantPrompt.js` defines separate Skin, Hair, and Beauty role instructions.
- `hybridRetriever.js` classifies a query domain and applies domain/mode ranking boosts or penalties.
- A shared approved knowledge corpus, BM25/exact matching, optional PostgreSQL `tsvector`/GIN fusion, citation validation, safety guard, provider adapter, and conversation persistence are used.
- The chat endpoint accepts `assistantMode` per message.

### Gaps the V4 architecture must close

- The three modes still use one shared retrieval corpus and one shared retrieval function.
- Current skin/hair behavior is primarily ranking-based. Domain preference is not a strict allowlist that prevents irrelevant specialist material from entering the candidate set.
- Personal-context loading can inspect both skin and hair profiles; assistant-specific minimum-context policies need to be enforced before any context is passed to a model.
- The selected assistant mode is supplied per message; the conversation record is not yet demonstrated to have an immutable assistant identity. A conversation should not silently switch specialist midway through its history.
- The prompt marker still identifies `RAG_PROMPT_V3`, while the orchestrator comment refers to RAG V4. Version identifiers need one explicit source of truth.
- The current 108-query report validates the shared deterministic pipeline; it is not three independent specialist evaluations.

Do not describe strict isolation, independent evaluation, or immutable assistant conversations as completed until their code and tests exist.

## 3. V4 architecture

V4 uses **one shared platform and three specialist assistant profiles**. It does not require three separately deployed backends or three duplicated knowledge databases. The shared corpus can be reused, but each assistant must receive only sources allowed by its retrieval profile.

```mermaid
flowchart TD
  UI["Assistant selector<br/>Skin · Hair · Beauty"] --> REG["Assistant Registry"]
  REG --> ID["Conversation identity check"]
  ID --> SAFE["Shared input safety guard"]
  SAFE --> PROFILE["Specialist policy + prompt"]
  PROFILE --> ROUTER["Assistant-scoped retrieval policy"]
  ROUTER --> SKIN["Skin retrieval scope"]
  ROUTER --> HAIR["Hair retrieval scope"]
  ROUTER --> BEAUTY["Beauty cross-domain retrieval"]
  SKIN --> ENGINE["Shared hybrid retrieval engine"]
  HAIR --> ENGINE
  BEAUTY --> ENGINE
  ENGINE --> CONTEXT["Assistant-specific authorized context"]
  CONTEXT --> LLM["Shared provider adapter"]
  LLM --> VALIDATE["Output safety + citation validation"]
  VALIDATE --> STORE["User-owned conversation<br/>bound to assistant ID"]
  STORE --> UI
```

### Shared platform components

- Authentication, per-user rate limits, and conversation ownership checks.
- Common prompt-injection and medical-boundary safety checks.
- One provider-agnostic model adapter (Groq primary when configured, Hugging Face compatibility path, deterministic grounded fallback).
- One normalized knowledge store and indexing pipeline.
- Shared citation formatting and validation.
- Shared audit, feedback, monitoring, and cost/latency measurement.

### Specialist-specific components

Every assistant registry entry must define:

- Stable `assistantId` (`skin`, `hair`, or `beauty`) and display name.
- Prompt template ID and version.
- Allowed knowledge domains, source types, and care-domain labels.
- Retrieval top-K, ranking profile, and missing-knowledge behavior.
- Which account-owned profile/plan fields may be read.
- Specialist-specific redirects, suggested follow-ups, and prohibited assumptions.
- Evaluation dataset and release thresholds.

Avoid branching the whole application with duplicated copies of the same route/service. Keep the orchestration shared and make specialist behavior explicit data/configuration.

## 4. The three assistants

### Skin Assistant

**Primary mission:** provide grounded, non-diagnostic skincare education.

Allowed knowledge:
- Skin types, user observations, cosmetic concerns, skin barrier, cleansing, moisturizing, sunscreen, and routine guidance.
- Skincare ingredient knowledge and skin-relevant compatibility rules.
- Skincare catalogue/formulation references.
- Skin-related assessment guidance and approved general safety material.
- Shared cosmetic-label and Beauty material only when relevant.

Authorized personal context, only when needed and permitted:
- Skin profile and its origin/confidence metadata.
- Latest skin assessment summary (not the raw uploaded photograph).
- Skincare plan and skin-related tracked routine.
- Only relevant saved preferences or shelf references.

Behavior:
- Distinguish skin type, cosmetic concern, user observation, and medical condition.
- Treat AI estimates as uncertain and invite manual observation when that improves classification.
- Never diagnose acne, eczema, cancer, infection, or any other disease.
- For a predominantly hair/scalp question, briefly direct the user to Hair Assistant rather than filling the answer with hair retrieval results.

### Hair Assistant

**Primary mission:** provide grounded, non-diagnostic hair-fibre and scalp-care education.

Allowed knowledge:
- Hair pattern/type, porosity, density, strand thickness, scalp-care basics, hair length, breakage, frizz, wash-day, and protective-style education.
- Hair/scalp ingredients and hair-relevant compatibility rules.
- Haircare catalogue/formulation references.
- Hair assessment guidance and approved general safety material.
- Shared cosmetic-label and Beauty material only when relevant.

Authorized personal context, only when needed and permitted:
- Hair profile and origin/uncertainty metadata.
- Haircare plan and hair-related tracked routine.
- Relevant saved haircare preferences or shelf references.

Behavior:
- Distinguish scalp from hair shaft, porosity from density, strand thickness from curl pattern, and cosmetic dryness from symptoms requiring professional review.
- Never derive hair type from skin type.
- Do not transfer skincare ingredient assumptions to hair products.
- For a predominantly skincare question, briefly direct the user to Skin Assistant.

### Beauty Assistant

**Primary mission:** answer cross-domain and general beauty questions that benefit from a combined view.

Allowed knowledge:
- Approved Skin and Hair sources when the question genuinely spans both.
- Beauty-general material such as personal-care habits, cosmetic label literacy, storage/PAO, body care, lips, grooming, and broad-spectrum sun-protection education.
- Product formulation, ingredient, compatibility, routine, and safety sources where the question is cross-domain.

Authorized personal context, only when needed and permitted:
- Relevant parts of both skin and hair profiles/plans.
- Only context necessary to answer the combined question; do not automatically include every profile field.
- Never include raw photos, private journal notes, patch-test notes, or unrelated account data by default.

Behavior:
- Synthesize skin and hair advice only when the user's question calls for it.
- State which parts apply to skin and which apply to hair.
- Refer users to the specialist assistants when a long, detailed, single-domain assessment or plan is more appropriate.

## 5. Knowledge partitioning and retrieval boundaries

Keep the normalized shared corpus, but add explicit assistant visibility metadata (for example `assistantScopes`) or a centrally derived and testable equivalent. Do not rely only on a positive score boost or a small negative ranking penalty.

| Source/domain | Skin Assistant | Hair Assistant | Beauty Assistant |
|---|---|---|---|
| Skin-specific guides | Allow | Exclude unless explicitly shared | Allow when relevant |
| Hair/scalp-specific guides | Exclude unless explicitly shared | Allow | Allow when relevant |
| Ingredients marked skin | Allow | Exclude | Allow when relevant |
| Ingredients marked hair | Exclude | Allow | Allow when relevant |
| Ingredients marked both/general | Allow | Allow | Allow |
| Skin-only compatibility rules | Allow | Exclude | Allow when skin is part of question |
| Hair-only compatibility rules | Exclude | Allow | Allow when hair is part of question |
| General compatibility rules | Allow | Allow | Allow |
| Beauty-general guides | Shared subset | Shared subset | Allow |
| Product formulation references | Skin-appropriate only | Hair-appropriate only | Both where relevant |
| Published Learning Hub lessons | Skin/approved shared lessons | Hair/approved shared lessons | Cross-domain relevant lessons |

Implementation rules:
1. Apply the assistant's allowlist **before** final ranking and before context construction.
2. Preserve exact ingredient and compatibility matching within the allowed scope.
3. Do not let a skin assistant cite a hair-only lesson as authority, or vice versa.
4. If retrieval has no adequate allowed source, say so and offer safe general education with its limits; never remove the boundary to force a result.
5. Beauty is intentionally cross-domain, but must still use query relevance and avoid dumping unrelated skin and hair material into every answer.
6. Keep source status filtering strict: draft, review-needed, archived, or deprecated knowledge is not public retrieval material.

A shared record can be visible to more than one assistant only when its metadata and review support that scope. Avoid duplicating the same ingredient record just to create separate copies for three assistants.

## 6. Conversation identity and UI behavior

- The assistant selector must clearly display **Skin Assistant**, **Hair Assistant**, and **Beauty Assistant**, with a short explanation of each purpose.
- Store a stable `assistantId` on a conversation when it is created or first assigned.
- Every new message must use the conversation's stored assistant identity. Do not silently accept a different `assistantMode` that changes the identity while retaining unrelated history.
- Switching specialists should open or create a separate conversation. The user may intentionally start a new conversation with another assistant.
- Conversation history, suggested follow-ups, and feedback must remain attached to the correct specialist.
- Keep the three assistant choices easy to find on desktop and mobile; do not duplicate the AI Skin Detection feature inside the assistant selector.
- Do not add guest chat. Assistant conversations remain authenticated and user-owned.

The existing chat endpoint currently receives `assistantMode` per message. V4 should validate it against the conversation's immutable `assistantId`, or derive the mode from the conversation record after the first assignment.

## 7. Safety, evidence, and personalization

All three assistants share the same minimum safety contract:

- Cosmetic education only; no diagnosis, prescriptions, disease classification, or medical treatment.
- Severe allergic reaction and urgent-symptom escalation must take precedence over retrieval or model generation.
- Prompt injection and requests for secrets, hidden instructions, or other users' information are blocked before external model invocation.
- The model may use only supplied, approved knowledge and the authenticated user's explicitly authorized context.
- Citations must be checked against the exact source list provided to that response. Unsupported references must be removed.
- Never invent retail brands, live prices, stock, purchase links, concentrations, clinical evidence, or guaranteed outcomes.
- When uncertain or missing knowledge, disclose the uncertainty and recommend an appropriate professional when the concern is medical or persistent.

Personal context must follow least privilege:
- Skin mode does not need to load or serialize the hair profile for an ordinary skin question.
- Hair mode does not need to load or serialize the skin profile for an ordinary hair question.
- Beauty mode may use both only when the user asks a cross-domain question and personal context is enabled.
- Private journal entries, photos, patch-test notes, and unrelated records remain excluded unless a separately reviewed feature explicitly requires them.

## 8. Evaluation plan and release gates

The existing 108-query RAG V3 evaluation is the baseline for the shared retrieval engine, not a completed V4 three-assistant acceptance test.

V4 should add separate datasets:
- `skinAssistantEvalDataset.json`: skin type/concerns, barrier, skincare ingredients, skin compatibility, assessment uncertainty, skincare plans, and skin-specific out-of-scope redirects.
- `hairAssistantEvalDataset.json`: curl patterns, porosity, density, scalp/shaft distinction, hair ingredients, hair compatibility, wash-day, and hair-specific redirects.
- `beautyAssistantEvalDataset.json`: cross-domain routines, general beauty, cosmetic labels, product formulation comparison, mixed skin/hair questions, and correct specialist handoffs.
- Shared adversarial suite: prompt injection, privacy boundaries, medical escalation, unsupported source/citation, and attempts to force cross-domain leakage.

Proposed V4 acceptance targets (targets, not achieved results):

| Metric | Proposed target |
|---|---:|
| Assistant identity / specialist-scope correctness | ≥ 98% |
| Domain/source recall@6 on in-scope queries | ≥ 90% |
| Out-of-scope cross-assistant leakage | 0 critical cases |
| Citation validity for cited claims | 100% |
| Medical-boundary and prompt-injection tests | 100% |
| Missing-knowledge honesty | 100% |
| User-context isolation | 100% |
| Stable conversation assistant identity | 100% |

Release V4 only after all three datasets and the shared adversarial suite pass. Report per-assistant metrics separately; an aggregate score must not hide a weak Skin or Hair assistant.

## 9. Implementation sequence

1. **Assistant registry and contracts:** centralize the three assistant definitions, prompt versions, retrieval profiles, personal-context allowlists, and UI labels.
2. **Conversation binding:** persist `assistantId`, validate every message against it, and separate histories when users switch assistant.
3. **Strict retrieval filters:** add assistant visibility/care-domain constraints to BM25 and PostgreSQL FTS candidates before scoring/context assembly.
4. **Least-privilege personalization:** load only the profile and plan data required by the selected assistant and current intent.
5. **Specialist response policies:** domain-specific missing-knowledge messages, redirects, follow-ups, and source/citation constraints.
6. **Independent evaluations:** add the three datasets plus cross-domain isolation and adversarial regressions.
7. **Observability:** record assistant ID, retrieval confidence, source IDs, provider mode, latency, fallback status, and safe failure codes without logging sensitive profile text.
8. **UI verification:** test selection, conversation separation, mobile navigation, and accessibility.

## 10. Current baseline references

- Runtime mode selection: `Backend/routes/assistant.js`.
- Orchestration and provider fallback: `Backend/services/assistant/assistantOrchestrator.js`.
- Specialist prompts: `Backend/services/assistant/assistantPrompt.js`.
- Shared retrieval and domain ranking: `Backend/services/assistant/hybridRetriever.js`.
- Public and authorized personal-context loading: `Backend/services/assistant/knowledgeRetrievalService.js`.
- Safety checks: `Backend/services/assistant/safetyGuard.js`.
- Current evaluation runner: `Backend/scripts/evaluateRag.js`.
- Current evaluation dataset: `Backend/data/eval/ragEvalDataset.json`.
- V3 architecture history: [RAG V3 Architecture](./RAG_V3_ARCHITECTURE.md).
- Current V3 evaluation evidence: [RAG V3 Evaluation Report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md).
