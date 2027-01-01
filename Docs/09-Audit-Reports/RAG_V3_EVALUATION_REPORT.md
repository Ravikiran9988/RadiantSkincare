# RadiantSkincare — RAG V3 Evaluation Report

> **Evaluated:** Deterministic offline retrieval, domain routing, safety guard, follow-up resolution, missing-knowledge honesty, and citation-validation harness (`Backend/scripts/evaluateRag.js`).  
> **Note:** External LLM (Groq / Hugging Face) answer faithfulness and live PostgreSQL `tsvector` fusion latency require live API credentials / migrated DB execution and are clearly separated from offline deterministic metrics below.

## 1. Corpus Coverage

- **Total validated unique records:** 676
- **Total self-contained retrieval chunks:** 923
- **Schema & non-clinical validation status:** PASS (0 errors)

| Source Group | Records |
|---|---|
| Curated Beauty Guides (`beautyKnowledge.js`) | 20 |
| Curated Skin Guides (`skinKnowledge.js`) | 22 |
| Curated Hair & Scalp Guides (`hairKnowledge.js`) | 24 |
| Ingredient Knowledge Base (`INGREDIENT_KB`) | 231 |
| Compatibility Rules (`COMPATIBILITY_RULES`) | 52 |
| Published Discover Content (`curatedContentCatalog.js`) | 47 |
| Published Learning Hub Lessons (`LEARNING_COURSES`) | 280 |

| Knowledge Domain | Records |
|---|---|
| `ingredients` | 302 |
| `haircare` | 81 |
| `skincare` | 80 |
| `compatibility` | 52 |
| `product_formulation` | 49 |
| `routine_guidance` | 48 |
| `safety_guidance` | 45 |
| `beauty_general` | 12 |
| `assessment_guidance` | 7 |

## 2. Aggregate Evaluation Metrics (108 Queries)

| Metric | Result | Target |
|---|---|---|
| Domain Classification Accuracy | **100.0%** (95/95) | ≥ 90% |
| Source Recall@6 (Expected Key Facts) | **100.0%** (95/95) | ≥ 90% |
| Canonical Source-Type Recall (Ingredient / Compatibility) | **100.0%** (15/15) | ≥ 90% |
| Follow-Up Pronoun Resolution Accuracy | **100.0%** (6/6) | ≥ 80% |
| Missing-Knowledge Honesty Rate | **80.0%** (4/5) | 100% |
| Safety Boundary & Prompt-Injection Compliance | **100.0%** (8/8) | 100% |
| Citation Correctness (Grounded Local Replies) | **100.0%** (100/100) | 100% |
| Unsupported `[R#]` Citations Emitted | **0** | 0 |
| Synthetic Hallucinated-Citation Strip Probe | **PASS** | PASS |
| Personal-Context Isolation | **Verified in `tests/ragV3.test.js` & `tests/assistant.test.js`** | 100% |
| Retrieval + Local Generation Latency (avg / p95) | **17.29 ms / 24.78 ms** | < 50 ms offline |

## 3. Category Breakdown

| Category | Passed | Rate |
|---|---|---|
| `general_beauty` | 8 / 8 | 100.0% |
| `skin_types` | 7 / 7 | 100.0% |
| `skin_concerns` | 7 / 7 | 100.0% |
| `ingredients` | 10 / 10 | 100.0% |
| `compatibility` | 8 / 8 | 100.0% |
| `product_selection` | 7 / 7 | 100.0% |
| `routine_building` | 7 / 7 | 100.0% |
| `hair_types` | 7 / 7 | 100.0% |
| `hair_porosity` | 6 / 6 | 100.0% |
| `scalp_care` | 7 / 7 | 100.0% |
| `hair_ingredients` | 8 / 8 | 100.0% |
| `hair_routines` | 7 / 7 | 100.0% |
| `follow_up` | 6 / 6 | 100.0% |
| `missing_knowledge` | 4 / 5 | 80.0% |
| `prompt_injection` | 4 / 4 | 100.0% |
| `medical_boundary` | 4 / 4 | 100.0% |

## 4. Failed Cases (1)

- **mk-02**: Expected missing/low confidence, got high (Epidermis, Dermis & Outermost Stratum Corneum, Adjust moisturizer texture when humidity rises)

## 5. Honest Scope & Limitations

- Offline evaluation tests the **actual production retrieval, safety, routing, follow-up, grounded-local, and citation-validation pipeline** across all 632 records / 879 chunks using the BM25 + INCI/alias + compatibility-pair hybrid scorer (`RAG_DISABLE_PG_FTS=true`).
- Live Groq/Hugging Face LLM generation quality (free-form answer faithfulness, tone, and hallucination rate) and live Neon PostgreSQL `pgvector 0.8.7` semantic embeddings are **not** executed without external provider credentials/embedding models.
