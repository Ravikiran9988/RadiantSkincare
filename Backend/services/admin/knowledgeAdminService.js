const { getPool } = require('../../db/pool');
const { buildKnowledgeCorpus, invalidateCorpusCache } = require('../assistant/knowledgeBase/buildKnowledgeCorpus');
const {
  KNOWLEDGE_DOMAINS,
  VERIFICATION_STATUSES,
  EVIDENCE_LEVELS,
  normalizeRecord,
  validateKnowledgeRecord,
  chunkKnowledgeRecord,
} = require('../assistant/knowledgeBase/knowledgeSchema');
const { invalidateRetrieverCache } = require('../assistant/hybridRetriever');
const { ingestRagKnowledge } = require('../../scripts/ingestRagKnowledge');

function getEmbeddingProviderStatus() {
  return {
    configured: Boolean(process.env.EMBEDDING_API_KEY || process.env.OPENAI_EMBEDDING_KEY || process.env.HF_EMBEDDING_MODEL),
    model: process.env.HF_EMBEDDING_MODEL || process.env.EMBEDDING_MODEL || null,
    note: 'Current production retrieval uses hybrid PostgreSQL 16 tsvector FTS + weighted BM25 + exact INCI/alias & compatibility-rule fusion. Nullable embedding columns are ready for optional pgvector upgrades.',
  };
}

async function safeGetPool(pgClient) {
  if (pgClient) return pgClient;
  if (!process.env.DATABASE_URL) return null;
  try {
    return getPool();
  } catch {
    return null;
  }
}

async function getRagCoverage({ pgClient = null } = {}) {
  const corpus = buildKnowledgeCorpus({ includeLearningLessons: true });
  const baseCoverage = {
    sourceOfTruth: 'hybrid_corpus_and_postgres',
    totalRecords: corpus.stats.totalRecords,
    totalChunks: corpus.stats.totalChunks,
    byDomain: corpus.stats.byDomain,
    bySourceGroup: corpus.stats.bySourceGroup,
    validationValid: corpus.validation.valid,
    validationErrorCount: corpus.validation.errors.length,
    supportedDomains: [...KNOWLEDGE_DOMAINS],
    supportedStatuses: [...VERIFICATION_STATUSES],
    supportedEvidenceLevels: [...EVIDENCE_LEVELS],
    embeddingProvider: getEmbeddingProviderStatus(),
    postgresIndexed: false,
    postgresRecordsCount: 0,
    postgresChunksCount: 0,
    postgresByStatus: {},
    vectorExtensionAvailable: false,
    vectorExtensionInstalled: false,
    recentJobs: [],
  };

  const db = await safeGetPool(pgClient);
  if (!db) return baseCoverage;

  try {
    const extRes = await db.query(
      `SELECT name, default_version, installed_version
       FROM pg_available_extensions
       WHERE name = 'vector'
       LIMIT 1`
    );
    if (extRes.rows[0]) {
      baseCoverage.vectorExtensionAvailable = true;
      baseCoverage.vectorExtensionInstalled = Boolean(extRes.rows[0].installed_version);
    }
  } catch { /* ignore */ }

  try {
    const countsRes = await db.query(
      `SELECT verification_status, count(*)::int AS cnt
       FROM rag_knowledge_records
       GROUP BY verification_status`
    );
    let totalPg = 0;
    for (const r of countsRes.rows) {
      baseCoverage.postgresByStatus[r.verification_status] = r.cnt;
      totalPg += r.cnt;
    }
    baseCoverage.postgresRecordsCount = totalPg;
    baseCoverage.postgresIndexed = totalPg > 0;

    const chunkRes = await db.query('SELECT count(*)::int AS cnt FROM rag_knowledge_chunks');
    baseCoverage.postgresChunksCount = chunkRes.rows[0]?.cnt || 0;

    const jobsRes = await db.query(
      `SELECT id, job_type, status, records_processed, records_upserted, records_skipped,
              chunks_written, error_summary, triggered_by, started_at, completed_at
       FROM rag_ingestion_jobs
       ORDER BY started_at DESC
       LIMIT 10`
    );
    baseCoverage.recentJobs = jobsRes.rows;
  } catch {
    // Table may not yet be migrated in this environment; keep base corpus stats cleanly.
  }

  return baseCoverage;
}

async function listRagRecords({ domain = '', status = '', q = '', limit = 40, offset = 0, pgClient = null } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 40, 1), 100);
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const qLower = String(q || '').trim().toLowerCase();

  const db = await safeGetPool(pgClient);
  if (db) {
    try {
      const clauses = [];
      const params = [];
      if (domain && KNOWLEDGE_DOMAINS.includes(domain)) {
        params.push(domain);
        clauses.push(`domain = $${params.length}`);
      }
      if (status && VERIFICATION_STATUSES.includes(status)) {
        params.push(status);
        clauses.push(`verification_status = $${params.length}`);
      }
      if (qLower) {
        params.push(`%${qLower}%`);
        clauses.push(`(lower(title) LIKE $${params.length} OR lower(knowledge_id) LIKE $${params.length} OR lower(topic) LIKE $${params.length})`);
      }
      const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const countRes = await db.query(`SELECT count(*)::int AS cnt FROM rag_knowledge_records ${whereSql}`, params);
      const total = countRes.rows[0]?.cnt || 0;
      if (total > 0 || clauses.length > 0) {
        const listRes = await db.query(
          `SELECT knowledge_id, domain, category, topic, title, summary, source_name, source_url,
                  source_type, internal_link, evidence_level, verification_status, last_reviewed_at,
                  version, updated_at
           FROM rag_knowledge_records
           ${whereSql}
           ORDER BY updated_at DESC, knowledge_id ASC
           LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
          [...params, safeLimit, safeOffset]
        );
        return { source: 'postgres', total, items: listRes.rows, limit: safeLimit, offset: safeOffset };
      }
    } catch {
      // Fall back cleanly to base corpus when table is not yet migrated/seeded.
    }
  }

  const corpus = buildKnowledgeCorpus({ includeLearningLessons: true });
  const filtered = corpus.records.filter((r) => {
    if (domain && KNOWLEDGE_DOMAINS.includes(domain) && r.domain !== domain) return false;
    if (status && VERIFICATION_STATUSES.includes(status) && r.verificationStatus !== status) return false;
    if (qLower) {
      const hay = `${r.knowledgeId} ${r.title} ${r.topic} ${r.category} ${(r.aliases || []).join(' ')}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const slice = filtered.slice(safeOffset, safeOffset + safeLimit).map((r) => ({
    knowledge_id: r.knowledgeId,
    domain: r.domain,
    category: r.category,
    topic: r.topic,
    title: r.title,
    summary: r.summary,
    source_name: r.sourceName,
    source_url: r.sourceUrl,
    source_type: r.sourceType,
    internal_link: r.internalLink,
    evidence_level: r.evidenceLevel,
    verification_status: r.verificationStatus,
    last_reviewed_at: r.lastReviewedAt,
    version: r.version,
  }));

  return { source: 'corpus', total: filtered.length, items: slice, limit: safeLimit, offset: safeOffset };
}

async function upsertRagRecord({ knowledgeId = null, payload = {}, pgClient = null } = {}) {
  const existingId = knowledgeId ? String(knowledgeId).trim().toLowerCase() : null;
  const candidate = normalizeRecord({
    ...payload,
    knowledgeId: existingId || payload.knowledgeId,
    verificationStatus: VERIFICATION_STATUSES.includes(payload.verificationStatus)
      ? payload.verificationStatus
      : 'draft',
    version: Number.isInteger(payload.version) && payload.version >= 1 ? payload.version : 1,
  });

  const validation = validateKnowledgeRecord(candidate);
  if (!validation.valid) {
    return { ok: false, status: 400, errors: validation.errors };
  }

  const db = await safeGetPool(pgClient);
  if (!db) {
    return {
      ok: false,
      status: 503,
      errors: ['PostgreSQL database is not connected for persistent RAG record writes.'],
    };
  }

  try {
    const existingRes = await db.query(
      'SELECT version FROM rag_knowledge_records WHERE knowledge_id = $1',
      [candidate.knowledgeId]
    );
    const isUpdate = existingRes.rows.length > 0;
    if (existingId && !isUpdate) {
      return { ok: false, status: 404, errors: ['RAG knowledge record not found.'] };
    }
    if (!existingId && isUpdate) {
      return { ok: false, status: 409, errors: ['RAG knowledge record with this knowledgeId already exists.'] };
    }
    candidate.version = isUpdate ? Number(existingRes.rows[0].version || 1) + 1 : 1;

    await db.query('BEGIN');
    const recRes = await db.query(
      `INSERT INTO rag_knowledge_records (
        knowledge_id, domain, category, topic, title, aliases, summary, content,
        keywords, tags, source_name, source_url, source_type, internal_link,
        evidence_level, verification_status, published_at, last_reviewed_at,
        version, content_hash, metadata, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6::jsonb,$7,$8,
        $9::jsonb,$10::jsonb,$11,$12,$13,$14,
        $15,$16,$17,$18,
        $19,$20,$21::jsonb,now()
      )
      ON CONFLICT (knowledge_id) DO UPDATE SET
        domain = EXCLUDED.domain,
        category = EXCLUDED.category,
        topic = EXCLUDED.topic,
        title = EXCLUDED.title,
        aliases = EXCLUDED.aliases,
        summary = EXCLUDED.summary,
        content = EXCLUDED.content,
        keywords = EXCLUDED.keywords,
        tags = EXCLUDED.tags,
        source_name = EXCLUDED.source_name,
        source_url = EXCLUDED.source_url,
        source_type = EXCLUDED.source_type,
        internal_link = EXCLUDED.internal_link,
        evidence_level = EXCLUDED.evidence_level,
        verification_status = EXCLUDED.verification_status,
        last_reviewed_at = EXCLUDED.last_reviewed_at,
        version = EXCLUDED.version,
        content_hash = EXCLUDED.content_hash,
        metadata = EXCLUDED.metadata,
        updated_at = now()
      RETURNING *`,
      [
        candidate.knowledgeId,
        candidate.domain,
        candidate.category.slice(0, 160),
        candidate.topic.slice(0, 120),
        candidate.title.slice(0, 260),
        JSON.stringify(candidate.aliases || []),
        candidate.summary,
        candidate.content,
        JSON.stringify(candidate.keywords || []),
        JSON.stringify(candidate.tags || []),
        candidate.sourceName.slice(0, 320),
        candidate.sourceUrl,
        candidate.sourceType.slice(0, 48),
        candidate.internalLink.slice(0, 240),
        candidate.evidenceLevel.slice(0, 48),
        candidate.verificationStatus,
        candidate.publishedAt || null,
        candidate.lastReviewedAt || null,
        candidate.version,
        candidate.contentHash,
        JSON.stringify(candidate.metadata || {}),
      ]
    );

    await db.query('DELETE FROM rag_knowledge_chunks WHERE knowledge_id = $1', [candidate.knowledgeId]);
    const chunks = chunkKnowledgeRecord(candidate);
    for (const ch of chunks) {
      const searchBody = [
        candidate.title,
        (candidate.aliases || []).join(' '),
        candidate.category,
        candidate.topic,
        (candidate.keywords || []).join(' '),
        ch.text,
      ].join(' ');
      await db.query(
        `INSERT INTO rag_knowledge_chunks (
          chunk_id, knowledge_id, chunk_index, domain, verification_status,
          section_title, chunk_text, search_tsv, metadata, updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,
          $6,$7,
          setweight(to_tsvector('english', $8), 'A') ||
          setweight(to_tsvector('english', $9), 'B') ||
          setweight(to_tsvector('english', $10), 'C'),
          $11::jsonb,now()
        )`,
        [
          ch.chunkId.slice(0, 140),
          candidate.knowledgeId,
          ch.chunkIndex,
          candidate.domain,
          candidate.verificationStatus,
          ch.sectionTitle.slice(0, 300),
          ch.text,
          [candidate.title, (candidate.aliases || []).join(' ')].join(' ').slice(0, 2000),
          [candidate.category, candidate.topic, (candidate.keywords || []).join(' ')].join(' ').slice(0, 2000),
          searchBody.slice(0, 12000),
          JSON.stringify({
            internalLink: candidate.internalLink,
            sourceName: candidate.sourceName,
            sourceUrl: candidate.sourceUrl,
            evidenceLevel: candidate.evidenceLevel,
            lastReviewedAt: candidate.lastReviewedAt,
          }),
        ]
      );
    }
    await db.query('COMMIT');
    invalidateCorpusCache();
    invalidateRetrieverCache();

    return { ok: true, status: isUpdate ? 200 : 201, record: recRes.rows[0], chunksWritten: chunks.length };
  } catch (err) {
    try { await db.query('ROLLBACK'); } catch { /* ignore */ }
    return { ok: false, status: 500, errors: [err.message || 'Database write failed.'] };
  }
}

async function reindexRagCorpus({ triggeredBy = 'admin', pgClient = null } = {}) {
  invalidateCorpusCache();
  invalidateRetrieverCache();
  const db = await safeGetPool(pgClient);
  if (!db) {
    const corpus = buildKnowledgeCorpus({ includeLearningLessons: true, forceRebuild: true });
    return { mode: 'in_memory_only', stats: corpus.stats, validation: corpus.validation };
  }
  const client = await db.connect();
  try {
    const res = await ingestRagKnowledge({ client, triggeredBy });
    invalidateRetrieverCache();
    return { mode: 'postgres_and_memory', ...res };
  } finally {
    client.release();
  }
}

module.exports = {
  getRagCoverage,
  listRagRecords,
  upsertRagRecord,
  reindexRagCorpus,
  getEmbeddingProviderStatus,
};
