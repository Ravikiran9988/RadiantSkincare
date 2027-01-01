require('dotenv').config();
const { Client } = require('pg');
const { shouldUseSsl } = require('../db/pool');
const { buildKnowledgeCorpus } = require('../services/assistant/knowledgeBase/buildKnowledgeCorpus');
const { chunkKnowledgeRecord } = require('../services/assistant/knowledgeBase/knowledgeSchema');

async function ingestRagKnowledge({ client = null, triggeredBy = 'script', dryRun = false } = {}) {
  const corpus = buildKnowledgeCorpus({ includeLearningLessons: true, forceRebuild: true });
  if (!corpus.validation.valid) {
    throw new Error(`RAG corpus validation failed (${corpus.validation.errors.length} error(s)): ${corpus.validation.errors.slice(0, 5).join('; ')}`);
  }

  if (dryRun) {
    return { dryRun: true, stats: corpus.stats, validation: corpus.validation };
  }

  const ownsClient = !client;
  const connUrl = (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '').trim();
  if (ownsClient && !connUrl) {
    throw new Error('DATABASE_URL or DATABASE_URL_UNPOOLED is required to ingest RAG knowledge.');
  }
  const pgClient = client || new Client({
    connectionString: connUrl,
    ssl: shouldUseSsl(connUrl),
    connectionTimeoutMillis: 15000,
  });

  if (ownsClient) await pgClient.connect();

  let jobId = null;
  let recordsUpserted = 0;
  let recordsSkipped = 0;
  let chunksWritten = 0;

  try {
    const jobRes = await pgClient.query(
      `INSERT INTO rag_ingestion_jobs (job_type, status, triggered_by, metadata)
       VALUES ('full_reindex', 'running', $1, $2::jsonb)
       RETURNING id`,
      [
        String(triggeredBy || 'script').slice(0, 120),
        JSON.stringify({
          byDomain: corpus.stats.byDomain,
          targetRecords: corpus.stats.totalRecords,
          targetChunks: corpus.stats.totalChunks,
        }),
      ]
    );
    jobId = jobRes.rows[0]?.id || null;

    // Fetch existing content hashes for incremental idempotent upserts
    const existingRes = await pgClient.query(
      'SELECT knowledge_id, content_hash FROM rag_knowledge_records'
    );
    const hashMap = new Map(existingRes.rows.map((r) => [r.knowledge_id, r.content_hash]));

    await pgClient.query('BEGIN');
    for (const rec of corpus.records) {
      if (hashMap.get(rec.knowledgeId) === rec.contentHash) {
        recordsSkipped += 1;
        continue;
      }

      await pgClient.query(
        `INSERT INTO rag_knowledge_records (
          knowledge_id, domain, category, topic, title, aliases, summary, content,
          keywords, tags, source_name, source_url, source_type, internal_link,
          evidence_level, verification_status, published_at, last_reviewed_at,
          version, content_hash, metadata, assistant_scopes, updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6::jsonb,$7,$8,
          $9::jsonb,$10::jsonb,$11,$12,$13,$14,
          $15,$16,$17,$18,
          $19,$20,$21::jsonb,$22::jsonb,now()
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
          published_at = EXCLUDED.published_at,
          last_reviewed_at = EXCLUDED.last_reviewed_at,
          version = EXCLUDED.version,
          content_hash = EXCLUDED.content_hash,
          metadata = EXCLUDED.metadata,
          assistant_scopes = EXCLUDED.assistant_scopes,
          updated_at = now()`,
        [
          rec.knowledgeId,
          rec.domain,
          rec.category.slice(0, 160),
          rec.topic.slice(0, 120),
          rec.title.slice(0, 260),
          JSON.stringify(rec.aliases || []),
          rec.summary,
          rec.content,
          JSON.stringify(rec.keywords || []),
          JSON.stringify(rec.tags || []),
          rec.sourceName.slice(0, 320),
          rec.sourceUrl,
          rec.sourceType.slice(0, 48),
          rec.internalLink.slice(0, 240),
          rec.evidenceLevel.slice(0, 48),
          rec.verificationStatus,
          rec.publishedAt || null,
          rec.lastReviewedAt || null,
          rec.version || 1,
          rec.contentHash,
          JSON.stringify(rec.metadata || {}),
          JSON.stringify(rec.assistantScopes || []),
        ]
      );

      await pgClient.query('DELETE FROM rag_knowledge_chunks WHERE knowledge_id = $1', [rec.knowledgeId]);
      const recChunks = chunkKnowledgeRecord(rec);
      for (const ch of recChunks) {
        const searchBody = [
          rec.title,
          (rec.aliases || []).join(' '),
          rec.category,
          rec.topic,
          (rec.keywords || []).join(' '),
          (rec.tags || []).join(' '),
          ch.text,
        ].join(' ');
        await pgClient.query(
          `INSERT INTO rag_knowledge_chunks (
            chunk_id, knowledge_id, chunk_index, domain, verification_status,
            section_title, chunk_text, search_tsv, metadata, assistant_scopes, updated_at
          ) VALUES (
            $1,$2,$3,$4,$5,
            $6,$7,
            setweight(to_tsvector('english', $8), 'A') ||
            setweight(to_tsvector('english', $9), 'B') ||
            setweight(to_tsvector('english', $10), 'C'),
            $11::jsonb,$12::jsonb,now()
          )`,
          [
            ch.chunkId.slice(0, 140),
            rec.knowledgeId,
            ch.chunkIndex,
            rec.domain,
            rec.verificationStatus,
            ch.sectionTitle.slice(0, 300),
            ch.text,
            [rec.title, (rec.aliases || []).join(' ')].join(' ').slice(0, 2000),
            [rec.category, rec.topic, (rec.keywords || []).join(' ')].join(' ').slice(0, 2000),
            searchBody.slice(0, 12000),
            JSON.stringify({
              internalLink: rec.internalLink,
              sourceName: rec.sourceName,
              sourceUrl: rec.sourceUrl,
              evidenceLevel: rec.evidenceLevel,
              lastReviewedAt: rec.lastReviewedAt,
            }),
            JSON.stringify(ch.assistantScopes || rec.assistantScopes || []),
          ]
        );
        chunksWritten += 1;
      }
      recordsUpserted += 1;
    }
    await pgClient.query('COMMIT');

    if (jobId) {
      await pgClient.query(
        `UPDATE rag_ingestion_jobs
         SET status = 'completed',
             records_processed = $2,
             records_upserted = $3,
             records_skipped = $4,
             chunks_written = $5,
             completed_at = now()
         WHERE id = $1`,
        [jobId, corpus.records.length, recordsUpserted, recordsSkipped, chunksWritten]
      );
    }

    return {
      jobId,
      stats: corpus.stats,
      recordsProcessed: corpus.records.length,
      recordsUpserted,
      recordsSkipped,
      chunksWritten,
    };
  } catch (err) {
    try { await pgClient.query('ROLLBACK'); } catch { /* ignore */ }
    if (jobId) {
      try {
        await pgClient.query(
          `UPDATE rag_ingestion_jobs SET status = 'failed', error_summary = $2, completed_at = now() WHERE id = $1`,
          [jobId, String(err.message || 'Unknown error').slice(0, 500)]
        );
      } catch { /* ignore */ }
    }
    throw err;
  } finally {
    if (ownsClient) await pgClient.end();
  }
}

if (require.main === module) {
  const dryRun = process.argv.includes('--dry-run');
  ingestRagKnowledge({ dryRun, triggeredBy: 'cli:rag:ingest' })
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error('RAG ingestion failed:', err?.code || '', err?.message || 'Unknown error');
      process.exit(1);
    });
}

module.exports = { ingestRagKnowledge };
