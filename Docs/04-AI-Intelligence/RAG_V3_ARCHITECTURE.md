# RadiantSkincare — RAG V3 Architecture & Maintenance Guide

> **Branch:** `feat/rag-v3-knowledge-expansion` (branched from `main` at `2368ceff`)  
> **Assistants Covered:** Beauty Assistant (`beauty`), Skin Assistant (`skin`), Hair Assistant (`hair`)  
> **Providers Preserved:** Groq (`groqService.js`), Hugging Face Inference (`hfService.js`), local deterministic grounded fallback  
> **Database:** Neon PostgreSQL 16 (additive migration `0007_rag_v3_knowledge_fts.sql`)

---

## 1. Phase 1 Audit Summary (Before RAG V3)

| Area | Existing Asset Reused | Gap Fixed in RAG V3 |
|---|---|---|
| Ingredients | `231` curated `INGREDIENT_KB` records (`200` skincare, `161` haircare/scalp, `130` dual) | Mapped atomically (never split) with full INCI/alias/relevance/precaution context |
| Compatibility | `40` canonical `COMPATIBILITY_RULES` (skin + hair pairs) | Mapped atomically; exact pair matching boosted above lexical hits |
| Curated Guides | `15` published `CURATED_CONTENT_ITEMS` (+ `2` excluded draft/review items) | Preserved strict `published`-only filter |
| Learning Hub | `56` courses / `280` structured published lessons (`Backend/data/learning/`) | **Previously 0% retrieved** — now chunked & indexed across all 6 academies |
| Domain Prose | Only `15` short tips | Added **66** original institutional-cited Beauty (`20`), Skin (`22`), and Hair/Scalp (`24`) guides |
| Retrieval | Naive `hay.includes(tok)`, mode-blind, dropped tokens < 3 chars (`spf`, `pao`, `aha`, `bha`, `4c`, `btms`) | Replaced with hybrid BM25 + exact INCI/alias + compatibility-pair + optional PG 16 `tsvector`/GIN FTS + mode/domain reranking + follow-up resolution |
| Citations | `[R1]` markers requested in prompt V2, never validated | Added `validateCitations(content, sources)` stripping hallucinated `[R#]` markers |
| Evaluation | Basic 2-assertion test in `assistant.test.js` | Added **108-query** evaluation dataset, runner, automated report, and `ragV3.test.js` |

---

## 2. Unified Knowledge Schema (10 Domains)

Implemented in [`knowledgeSchema.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/services/assistant/knowledgeBase/knowledgeSchema.js):

- **Domains:** `beauty_general`, `skincare`, `haircare`, `ingredients`, `compatibility`, `product_formulation`, `routine_guidance`, `assessment_guidance`, `safety_guidance`, `published_education`.
- **Statuses:** `approved` (retrievable), `draft`, `review_needed`, `deprecated` (strictly excluded from retrieval).
- **Evidence levels:** `established_cosmetic`, `regulatory_guidance`, `literature_supported`, `common_practice`, `limited_evidence`, `safety_boundary`.
- **Integrity guards:** HTTPS-only or relative internal links, SHA-256 `contentHash`, deduplication by `knowledgeId`, non-clinical claim validator (with explicit exemption for clinician-referral and negation statements).
- **Chunking:** Atomic guarantee for `ing:*` and `compat:*` records (never split); paragraph/sentence chunking with overlap and preserved source metadata for longer guides and lessons.

### Verified Corpus Counts (`632` records / `879` chunks)
- `beautyKnowledge.js`: **20** records
- `skinKnowledge.js`: **22** records
- `hairKnowledge.js`: **24** records
- `INGREDIENT_KB`: **231** records
- `COMPATIBILITY_RULES`: **40** records
- `curatedContentCatalog.js` (published only): **15** records
- `LEARNING_COURSES` (56 courses): **280** structured lesson records

All external URLs in the new Beauty/Skin/Hair guides reuse live-verified HTTP 200 institutional references from [`sources.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/data/learning/sources.js) (AAD, FDA, MedlinePlus, CIR, PMC/NIH). Zero invented citations, brands, prices, or concentrations.

---

## 3. Hybrid Retrieval Engine & PG 16 / `pgvector` Decision

Implemented in [`hybridRetriever.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/services/assistant/hybridRetriever.js):

1. **Tokenizer:** Preserves critical short tokens (`ph`, `uv`, `uva`, `uvb`, `spf`, `pao`, `aha`, `bha`, `pha`, `sls`, `sles`, `btms`, `1a`–`4c`, `b3`, `b5`, `am`, `pm`) plus lightweight plural/stem normalization.
2. **Follow-up resolution:** Extracts concrete ingredient names or core topic terms from the last 2 non-system turns for short pronoun follow-ups (`"this ingredient"`, `"it"`, `"that pair"`). Never overrides safety rules.
3. **Hybrid fusion:**
   - Field-weighted Okapi BM25 (`title/aliases × 3.0`, `category/topic/keywords/tags × 1.8`, `body × 1.0`).
   - Exact INCI/alias phrase boosts and canonical compatibility-pair boosts (`+26`).
   - Optional PostgreSQL 16 `tsvector` + GIN FTS (`websearch_to_tsquery` + `ts_rank_cd`) fused automatically when `rag_knowledge_chunks` is populated, with graceful fallback if DB is unreachable or unmigrated.
4. **Honest confidence scoring:** `retrievalConfidence` (`high`/`medium`/`low`/`none`) and `missingKnowledge` are computed strictly from **raw lexical/exact/BM25 evidence** (`baseScore` + query term coverage ratio), never inflated by domain boosts.
5. **Mode-aware reranking:** Suppresses skin-only hits on `haircare` questions and hair-only hits on `skincare` questions; synthesizes both cleanly in `beauty` mode; deduplicates to at most 1 chunk per `knowledgeId` in the top 6.

### Why `0007_rag_v3_knowledge_fts.sql` Uses `tsvector` Instead of `CREATE EXTENSION vector`
- **Neon PostgreSQL 16.16** exposes `vector 0.8.7` (available, not installed), `pg_trgm 1.6`, and `unaccent 1.1`.
- Standard GitHub Actions `postgres:16` CI Docker images do **not** include `pgvector`.
- Therefore migration `0007` stays 100% portable using built-in PostgreSQL 16 `tsvector` + GIN index plus nullable `embedding_model`, `embedding_version`, and `embedding_json jsonb` columns. When an embedding provider key is configured later, a separate Neon-only migration can enable `pgvector` and backfill embeddings without rewriting `rag_knowledge_records`.

---

## 4. Prompt V3 & Citation Validation

Implemented in [`assistantPrompt.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/services/assistant/assistantPrompt.js):
- Marker upgraded to `[RADIANTSKINCARE_RAG_PROMPT_V3]`, preserving every V2 security and non-medical boundary rule.
- Adds mode-specific distinctions:
  - **Beauty:** cross-domain skincare + haircare synthesis.
  - **Skin:** skin type vs skin concern vs skin condition vs user observation vs AI estimate.
  - **Hair:** scalp condition vs hair-length condition, porosity vs density, strand thickness vs curl pattern.
- `validateCitations(content, sources)` validates every `[R#]` marker against the retrieved `sources` array, recording `invalidIds` and stripping ungrounded citations before returning replies.

---

## 5. Database Migration & Ingestion Runbook

Migration: [`0007_rag_v3_knowledge_fts.sql`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/drizzle/0007_rag_v3_knowledge_fts.sql) adds 3 empty tables (`rag_knowledge_records`, `rag_knowledge_chunks`, `rag_ingestion_jobs`). Zero changes to existing tables or user data.

```bash
cd Backend
# 1. Dry-run validate corpus (no DB required)
node scripts/ingestRagKnowledge.js --dry-run

# 2. Apply additive migration (requires DATABASE_URL_UNPOOLED)
npm run db:migrate

# 3. Idempotent incremental ingestion into PostgreSQL + GIN FTS
npm run rag:ingest

# 4. Run 108-query evaluation & regenerate report
npm run rag:eval
```

---

## 6. Admin CMS Knowledge Maintenance Endpoints

Mounted inside existing [`adminCms.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/routes/adminCms.js) behind `auth`, `requireRole('admin')`, operational `requirePermission(...)`, and `recordAuditEvent`:

| Endpoint | Permission | Purpose |
|---|---|---|
| `GET /api/admin/cms/rag/coverage` | `admin.analytics.view` | Domain/source/status counts, recent ingestion jobs, `vectorExtensionAvailable`, `embeddingProvider` status |
| `GET /api/admin/cms/rag/records` | `admin.content.view` | Filterable list (`domain`, `status`, `q`, `limit`, `offset`) reading PG when populated or corpus fallback |
| `POST /api/admin/cms/rag/records` | `admin.content.create` | Create new record (forced `draft`), validate non-clinical claims & HTTPS URLs |
| `PUT /api/admin/cms/rag/records/:knowledgeId` | `admin.content.update` (`admin.content.publish` for `approved`) | Edit, approve, or deprecate record; bumps `version` and refreshes weighted `tsvector` chunks |
| `POST /api/admin/cms/rag/reindex` | `admin.content.publish` | Runs incremental `ingestRagKnowledge` and refreshes retriever caches |

---

## 7. Safety & Privacy Guarantees

- Personal context remains account-scoped (`req.user.id`), opt-in (`includePersonalContext`), and read-only. Private journal entries, photos, patch-test notes, and other users' records are **never** ingested into the public RAG corpus.
- Deterministic `evaluateMessageSafety()` blocks prompt injections (including `GROQ_API_KEY` / `DATABASE_URL` / cross-user access), diagnoses (including `seborrheic`, `melanoma`, `psoriasis`, `alopecia`), and urgent allergic reactions (`swollen lips`/`trouble breathing` -> immediate stop + emergency care).
