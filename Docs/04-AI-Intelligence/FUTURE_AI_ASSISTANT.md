# Future AI Beauty Assistant (`PLANNED` · Workstream 14)

> **Status:** `PLANNED` | **Feature IDs:** `RS-133`–`RS-140` | **Last Verified:** 2026-12-19

## Purpose

A conversational, grounded **AI Beauty Assistant** that answers everyday skincare, haircare, ingredient, and routine questions using the user's own profile, routine, product shelf, and RadiantSkincare's curated knowledge base — strictly **non-medical** and **non-commerce**.

## Target Architecture (`PROPOSED`)

```mermaid
flowchart LR
  UI["Assistant Chat UI<br/>(V1 Design Identity)"] --> API["POST /api/assistant/chat<br/>auth + quota limiter"]
  API --> Safety["Input Safety & Injection Filter"]
  Safety --> Ret["Retrieval Layer (RAG)<br/>User Profile · Routine · Shelf<br/>Product/INCI DB · Guides"]
  Ret --> LLM["Provider-Agnostic LLM Adapter<br/>(strict system policy)"]
  LLM --> Out["Output Safety Guardrail<br/>+ Source Citations"]
  Out --> DB["AssistantConversation /<br/>AssistantMessage (user-owned)"]
  Out --> UI
```

## Non-Negotiable Safety Boundaries

- Never diagnose medical conditions, prescribe drugs, recommend stopping prescribed treatment, or interpret biopsies/lesions.
- When a user describes severe symptoms (spreading rash, bleeding mole, infection, severe allergic reaction), immediately respond with a calm escalation advising qualified medical care.
- Cite internal RadiantSkincare product/ingredient entries whenever recommending a category or active (`RS-138`).
- Enforce per-user daily message/token quotas (`RS-137`) and let users delete any conversation permanently (`RS-136`).

## Prerequisites Before Building WS 14

- `SkinProfile` (`RS-013`) & `HairProfile` (`RS-035`)
- MongoDB `Product` & expanded `Ingredient` dictionary (`RS-054`, `RS-064`)
- Unified `Routine` (`RS-085`) & `Product Shelf` (`RS-093`)
- Verified live LLM endpoint & prompt-injection test harness (`RS-140`)
