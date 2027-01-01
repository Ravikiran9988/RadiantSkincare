# Specialist AI Assistants — RAG V4

> **Status:** Three mode-specific assistant identities exist in the current runtime. RAG V4's strict specialist boundaries and independent acceptance gates are specified but not yet fully verified as implemented.  
> **Last verified:** 1 January 2027.

This document supersedes the MongoDB-era Workstream 14 proposal. The current product direction is three distinct, authenticated assistants:

- **Skin Assistant** — skin type, skin observations, skincare ingredients, skin-specific compatibility, skincare plans, and product-formulation education.
- **Hair Assistant** — hair pattern, porosity, density, scalp and hair-shaft care, hair ingredients, hair-specific compatibility, wash-day routines, and haircare references.
- **Beauty Assistant** — cross-domain skincare/haircare questions, everyday beauty and grooming, cosmetic label literacy, and combined routines.

The current implementation already accepts `skin`, `hair`, and `beauty` assistant modes and provides distinct role instructions. It still uses a shared retrieval engine/corpus and per-message mode input. Strict per-assistant retrieval allowlists, least-privilege profile loading, stable assistant identity bound to each conversation, and separate evaluation datasets are RAG V4 implementation requirements—not completed claims.

See [RAG V4 — Three Specialist Assistants](./RAG_V4_ARCHITECTURE.md) for the detailed target architecture, allowed knowledge scopes, personalization rules, safety contract, evaluation targets, and implementation sequence.

All three assistants remain authenticated, cosmetic-education experiences. There is no guest chat, no disease diagnosis, no prescriptions, no telehealth, and no access to another user's private data.
