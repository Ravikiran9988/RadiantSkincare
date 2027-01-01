-- RAG V3 Structured Knowledge Base & PostgreSQL 16 Full-Text Search
-- Additive and idempotent. Intentionally does NOT require CREATE EXTENSION vector
-- so standard PostgreSQL 16 CI images succeed. Nullable embedding metadata columns
-- are included to support future pgvector/embedding upgrades cleanly.

CREATE TABLE IF NOT EXISTS rag_knowledge_records (
  knowledge_id varchar(120) PRIMARY KEY,
  domain varchar(48) NOT NULL CHECK (
    domain IN (
      'beauty_general',
      'skincare',
      'haircare',
      'ingredients',
      'compatibility',
      'product_formulation',
      'routine_guidance',
      'assessment_guidance',
      'safety_guidance',
      'published_education'
    )
  ),
  category varchar(160) NOT NULL DEFAULT 'General',
  topic varchar(120) NOT NULL DEFAULT 'general',
  title varchar(260) NOT NULL,
  aliases jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary text NOT NULL DEFAULT '',
  content text NOT NULL,
  keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_name varchar(320) NOT NULL DEFAULT 'RadiantSkincare Curated Library',
  source_url text NOT NULL DEFAULT '',
  source_type varchar(48) NOT NULL DEFAULT 'curated_library',
  internal_link varchar(240) NOT NULL DEFAULT '/learn',
  evidence_level varchar(48) NOT NULL DEFAULT 'common_practice',
  verification_status varchar(32) NOT NULL DEFAULT 'draft' CHECK (
    verification_status IN ('approved', 'draft', 'review_needed', 'deprecated')
  ),
  published_at varchar(32),
  last_reviewed_at varchar(32),
  version integer NOT NULL DEFAULT 1,
  content_hash varchar(64) NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rag_records_domain_status_idx
  ON rag_knowledge_records (domain, verification_status);

CREATE INDEX IF NOT EXISTS rag_records_status_updated_idx
  ON rag_knowledge_records (verification_status, updated_at DESC);

CREATE TABLE IF NOT EXISTS rag_knowledge_chunks (
  chunk_id varchar(140) PRIMARY KEY,
  knowledge_id varchar(120) NOT NULL REFERENCES rag_knowledge_records(knowledge_id) ON DELETE CASCADE,
  chunk_index integer NOT NULL DEFAULT 0,
  domain varchar(48) NOT NULL,
  verification_status varchar(32) NOT NULL DEFAULT 'draft',
  section_title varchar(300) NOT NULL DEFAULT '',
  chunk_text text NOT NULL,
  search_tsv tsvector,
  embedding_model varchar(120),
  embedding_version varchar(40),
  embedding_json jsonb,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rag_chunks_knowledge_idx
  ON rag_knowledge_chunks (knowledge_id);

CREATE INDEX IF NOT EXISTS rag_chunks_domain_status_idx
  ON rag_knowledge_chunks (domain, verification_status);

CREATE INDEX IF NOT EXISTS rag_chunks_search_tsv_gin_idx
  ON rag_knowledge_chunks USING GIN (search_tsv);

CREATE TABLE IF NOT EXISTS rag_ingestion_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type varchar(48) NOT NULL DEFAULT 'full_reindex',
  status varchar(24) NOT NULL DEFAULT 'running' CHECK (
    status IN ('running', 'completed', 'failed')
  ),
  records_processed integer NOT NULL DEFAULT 0,
  records_upserted integer NOT NULL DEFAULT 0,
  records_skipped integer NOT NULL DEFAULT 0,
  chunks_written integer NOT NULL DEFAULT 0,
  error_summary text,
  triggered_by varchar(120) DEFAULT 'script',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS rag_ingestion_jobs_started_idx
  ON rag_ingestion_jobs (started_at DESC);
