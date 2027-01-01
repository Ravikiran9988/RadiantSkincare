# RadiantSkincare — RAG V3 Architecture & Maintenance Guide

> **Version note:** This document records the shared-corpus RAG V3 baseline. The current runtime has Skin, Hair, and Beauty assistant modes, while the stricter three-specialist isolation design is specified in [RAG V4 — Three Specialist Assistants](./RAG_V4_ARCHITECTURE.md). Do not use this V3 document alone as evidence that V4 specialist isolation is complete.


> **Status:** Implemented and ingested into the connected Neon database; live external-provider response quality remains unverified.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`).  
> **Assistants:** Beauty (`beauty`), Skin (`skin`), Hair (`hair`).  
> **Providers:** Groq when configured, Hugging Face inference where configured, and a deterministic source-grounded local fallback.  
> **Persistence:** Neon PostgreSQL 16; migration `0007_rag_v3_knowledge_fts.sql`.

## 1. Current verified corpus

The current corpus contains **676 knowledge records and 923 retrieval chunks**.

| Source group | Records |
|---|---:|
| Beauty guides (`beautyKnowledge.js`) | 20 |
| Skin guides (`skinKnowledge.js`) | 22 |
| Hair/scalp guides (`hairKnowledge.js`) | 24 |
| Ingredient knowledge base | 231 |
| Ingredient compatibility rules | 52 |
| Published Discover content | 47 |
| Published Learning Hub lessons | 280 |
| **Total** | **676** |

| Domain | Records |
|---|---:|
| `ingredients` | 302 |
| `haircare` | 81 |
| `skincare` | 80 |
| `compatibility` | 52 |
| `product_formulation` | 49 |
| `routine_guidance` | 48 |
| `safety_guidance` | 45 |
| `beauty_general` | 12 |
| `assessment_guidance` | 7 |
| **Total** | **676** |

### Neon ingestion state

Read-only verification of the connected `radiantskincare` database on 1 January 2027 found:

- `rag_knowledge_records`: **676** rows.
- `rag_knowledge_chunks`: **923** rows.
- All **923/923** chunks have a populated `search_tsv` field and `approved` verification status.
- `embedding_json`: **0** chunks populated.
- `rag_ingestion_jobs`: 2 completed full-reindex jobs; the latest job on 1 January 2027 completed successfully.

The deployed record/chunk counts match the current source corpus. Re-run the read-only coverage endpoint or ingestion verification after future corpus changes; do not infer successful ingestion from the source-code count alone.

## 2. Knowledge validation and chunking

The corpus builder and schema validator are maintained under:

- `Backend/services/assistant/knowledgeBase/buildKnowledgeCorpus.js`
- `Backend/services/assistant/knowledgeBase/knowledgeSchema.js`
- `Backend/services/assistant/knowledgeBase/` (domain knowledge modules)

The corpus includes beauty, skincare, haircare/scalp, ingredients, compatibility, product formulation, routine guidance, assessment guidance, safety guidance, published Discover entries, and Learning Hub lesson content.

Validation controls include:
- Stable `knowledgeId` identifiers and SHA-256 content hashes for idempotent synchronization.
- Domain, evidence-level, verification-status, source-link, and non-clinical claim validation.
- Strict exclusion of draft, review-needed, or deprecated material from public retrieval.
- Atomic chunking for ingredient and compatibility records so critical ingredient definitions and canonical pairs are not split.
- Paragraph/sentence chunking for longer educational material with source metadata retained.

## 3. Retrieval architecture

The hybrid retriever is implemented in `Backend/services/assistant/hybridRetriever.js`.

1. **Tokenization:** Preserves short but meaningful terms such as `pH`, `UV`, `SPF`, `PAO`, `AHA`, `BHA`, `PHA`, `SLS`, `SLES`, `BTMS`, curl-pattern labels, and common vitamin shorthand.
2. **Lexical scoring:** Field-weighted BM25 across titles, aliases, categories, topics, keywords, tags, and body text.
3. **Exact-match boosts:** INCI/alias phrases and canonical compatibility pairs receive stronger matches than broad lexical overlap.
4. **PostgreSQL full-text search:** PostgreSQL 16 `tsvector` matching is fused with lexical results when available. The deployed `rag_knowledge_chunks.search_tsv` column is populated for all 923 chunks and has a GIN index.
5. **Domain/mode reranking:** Skin and Hair modes prioritize their own domain; Beauty mode can combine both. Duplicate chunks for the same knowledge record are suppressed in the top results.
6. **Follow-up resolution:** Short follow-ups can reuse recent conversation context without overriding safety rules.
7. **Honest confidence:** Retrieval confidence and missing-knowledge signals use retrieval evidence rather than being inflated solely by domain boosts.

### Embeddings and pgvector status

The current schema has optional `embedding_model`, `embedding_version`, and `embedding_json` (`jsonb`) metadata columns. The live database currently has **zero populated embedding JSON values**, and the schema does not define a PostgreSQL `vector` column. Therefore **pgvector semantic retrieval is not enabled or claimed as deployed**. The implemented and populated search path is BM25/exact matching with PostgreSQL `tsvector`/GIN full-text search.

## 4. Prompt and citation validation

Prompt and citation handling are implemented in `Backend/services/assistant/assistantPrompt.js`.

- The system prompt preserves the cosmetic-only, non-diagnostic boundary.
- Beauty, Skin, and Hair modes have domain-specific terminology and guidance.
- Retrieved source markers are validated against the sources actually supplied to the answer.
- Unsupported `[R#]` citation markers are stripped rather than shown as grounded evidence.
- Personal context is kept separate from the public knowledge corpus and must remain scoped to the authenticated user.

Private journal entries, photos, profile data, patch-test notes, and other account records must never be added to the shared/public RAG corpus.

## 5. Evaluation evidence and limitations

The current [RAG V3 Evaluation Report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md) records 108 offline evaluation queries passing. It covers deterministic retrieval, domain routing, expected fact recall, follow-up resolution, missing-knowledge honesty, safety/prompt-injection checks, and citation validation.

This offline evaluation does **not** establish:
- Live Groq or Hugging Face answer faithfulness, tone, or hallucination rate.
- Production response-path behavior under real provider credentials and traffic.
- pgvector semantic search or vector quality.
- Production latency, rate-limit behavior, or provider uptime.

Those require live staging/production smoke tests with approved credentials and representative test prompts. Do not use real user photos or private user records as an evaluation corpus.

## 6. Migration and ingestion runbook

From the `Backend` directory:

~~~bash
# Validate corpus locally without writing to the database
node scripts/ingestRagKnowledge.js --dry-run

# Apply pending migrations (use the direct DATABASE_URL_UNPOOLED connection)
npm run db:migrate

# Incrementally upsert approved source knowledge and rebuild affected chunks
npm run rag:ingest

# Run the offline 108-query evaluation and refresh its report
npm run rag:eval
~~~

Ingestion is hash-aware and idempotent. It records a job in `rag_ingestion_jobs`, upserts knowledge records by `knowledge_id`, and refreshes chunks for changed records. Verify the completed job and record/chunk parity after ingestion.

Do not run schema migrations or content seeding against production without the release procedure in [Production Readiness](../08-Deployment-Operations/PRODUCTION_READINESS.md).

## 7. Admin CMS knowledge maintenance

The RAG knowledge-management endpoints are mounted under the existing Admin CMS API and protected by authentication, Admin role, permission checks, and audit events.

| Endpoint | Permission | Purpose |
|---|---|---|
| `GET /api/admin/cms/rag/coverage` | `admin.analytics.view` | Corpus, source, status, and ingestion-job coverage |
| `GET /api/admin/cms/rag/records` | `admin.content.view` | Filterable knowledge record listing |
| `POST /api/admin/cms/rag/records` | `admin.content.create` | Create a validated draft record |
| `PUT /api/admin/cms/rag/records/:knowledgeId` | `admin.content.update` / publish permission when approving | Edit, approve, or deprecate a knowledge record |
| `POST /api/admin/cms/rag/reindex` | `admin.content.publish` | Trigger incremental ingestion/re-indexing |

New material should be reviewed for evidence quality, source validity, cosmetic-only scope, and clarity before it is approved for retrieval.

## 8. Safety boundaries

- No diagnosis, disease/cancer classification, clinical treatment plan, or telehealth output.
- Medical or urgent symptoms must be redirected to appropriate professional or emergency care rather than interpreted as routine cosmetic concerns.
- Prompt injection, secret-exfiltration requests, and cross-user data requests must be blocked by the safety layer.
- Missing knowledge must be disclosed; an unsupported answer must not be invented.
- Product brands, prices, purchase links, ingredient concentrations, and efficacy claims must not be fabricated.
