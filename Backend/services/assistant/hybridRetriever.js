const { getPool } = require('../../db/pool');
const { buildKnowledgeCorpus } = require('./knowledgeBase/buildKnowledgeCorpus');
const { isApprovedForRetrieval } = require('./knowledgeBase/knowledgeSchema');
const { INGREDIENT_KB } = require('../productIntelligence/ingredientKnowledgeBase');
const { COMPATIBILITY_RULES } = require('../productIntelligence/compatibilityRulesEngine');
const { classifyQueryDomain } = require('./safetyGuard');
const {
  normalizeAssistantId,
  isKnowledgeAllowedForAssistant,
} = require('./assistantRegistry');

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'what', 'how', 'can', 'you', 'your',
  'should', 'about', 'from', 'help', 'tell', 'have', 'does', 'are', 'was', 'were',
  'been', 'being', 'will', 'would', 'could', 'into', 'than', 'then', 'when', 'where',
  'which', 'who', 'why', 'not', 'but', 'just', 'very', 'too', 'also', 'some', 'more',
  'most', 'best', 'use', 'using', 'used', 'good', 'like', 'know', 'need', 'want',
  'make', 'give', 'explain', 'please', 'question', 'difference', 'between', 'versus',
  'always', 'every', 'still', 'really', 'right', 'now', 'currently', 'exact', 'role',
  'bad', 'mean', 'work', 'works', 'help', 'helps',
]);

// Short domain-critical tokens that must NEVER be dropped by length >= 3 filtering
const SHORT_DOMAIN_TOKENS = new Set([
  'ph', 'uv', 'am', 'pm', '1a', '1b', '1c', '2a', '2b', '2c', '3a', '3b', '3c', '4a', '4b', '4c',
  'b3', 'b5', 'e', 'spf', 'pao', 'aha', 'bha', 'pha', 'uva', 'uvb', 'sls', 'sles', 'oat', 'dry',
  'oil', 'lip', 'gel', 'diy', 'otc', 'fda', 'aad', 'cir', 'pmc', 'nih', 'pvp', 'sap', 'map',
]);

const FOLLOW_UP_REF_PATTERN = /\b(this|that|it|them|those|same|previous|earlier|above)\s*(ingredient|product|pair|combination|routine|one|acid|oil|shampoo|conditioner|mask|serum|moisturizer|sunscreen)?\b/i;

function stemToken(tok) {
  if (tok.length <= 4 || SHORT_DOMAIN_TOKENS.has(tok)) return tok;
  if (tok.endsWith('ies') && tok.length > 5) return `${tok.slice(0, -3)}y`;
  if (tok.endsWith('ing') && tok.length > 6) return tok.slice(0, -3);
  if (tok.endsWith('ed') && tok.length > 5) return tok.slice(0, -2);
  if (tok.endsWith('es') && tok.length > 5 && /(s|x|z|ch|sh)es$/.test(tok)) return tok.slice(0, -2);
  if (tok.endsWith('s') && !tok.endsWith('ss') && tok.length > 4) return tok.slice(0, -1);
  return tok;
}

function tokenizeQuery(query) {
  const raw = String(query || '')
    .toLowerCase()
    .replace(/[^a-z0-9+\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter(Boolean);

  const tokens = [];
  const seen = new Set();
  for (const word of raw) {
    if (STOP_WORDS.has(word)) continue;
    const keep = SHORT_DOMAIN_TOKENS.has(word) || word.length >= 3;
    if (!keep) continue;
    if (!seen.has(word)) {
      seen.add(word);
      tokens.push(word);
    }
    const stemmed = stemToken(word);
    if (stemmed !== word && !seen.has(stemmed) && stemmed.length >= 3) {
      seen.add(stemmed);
      tokens.push(stemmed);
    }
  }
  return tokens.slice(0, 16);
}

/**
 * Resolves follow-up pronouns/references ("this ingredient", "it", "that pair")
 * strictly using the last 2 non-system turns. Never overrides safety checks.
 */
function resolveFollowUpQuery(query, history = []) {
  const text = String(query || '').trim();
  if (!Array.isArray(history) || history.length === 0) return text;
  if (!FOLLOW_UP_REF_PATTERN.test(text) && text.split(/\s+/).length >= 6) return text;

  const recentText = history
    .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
    .slice(-2)
    .map((h) => h.content.slice(0, 280))
    .join(' ');

  if (!recentText) return text;

  // Prefer extracting concrete ingredient names or hair/skin domain topics from recent turns
  const lowerRecent = recentText.toLowerCase();
  const matchedIngNames = [];
  for (const ing of INGREDIENT_KB) {
    if (matchedIngNames.length >= 2) break;
    const names = [ing.name, ing.inciName, ...(ing.aliases || [])].filter(Boolean).map((n) => n.toLowerCase());
    if (names.some((n) => n.length >= 4 && lowerRecent.includes(n))) {
      matchedIngNames.push(ing.name);
    }
  }

  if (matchedIngNames.length > 0) {
    return `${text} ${matchedIngNames.join(' ')}`.trim();
  }

  const extraTokens = tokenizeQuery(recentText).slice(0, 4);
  if (extraTokens.length > 0 && text.split(/\s+/).length <= 8 && FOLLOW_UP_REF_PATTERN.test(text)) {
    return `${text} ${extraTokens.join(' ')}`.trim();
  }
  return text;
}

// Pre-build BM25 index lazily on first call for fast O(N) retrieval (<10ms on ~880 chunks)
let bm25IndexCache = new Map();

function buildBm25Index(chunks, assistantMode, detectedDomain) {
  // Scope filtering happens before tokenization and BM25 indexing. A blocked
  // chunk therefore cannot affect document frequency, score, or reranking.
  const approvedChunks = chunks.filter((chunk) => (
    isApprovedForRetrieval(chunk) && isKnowledgeAllowedForAssistant(chunk, assistantMode, { detectedDomain })
  ));
  const N = approvedChunks.length || 1;
  const df = new Map();
  const docs = [];
  let totalLen = 0;

  for (const chunk of approvedChunks) {
    const titleField = tokenizeQuery(`${chunk.title} ${(chunk.aliases || []).join(' ')}`);
    const metaField = tokenizeQuery(`${chunk.category} ${chunk.topic} ${(chunk.keywords || []).join(' ')} ${(chunk.tags || []).join(' ')}`);
    const bodyField = tokenizeQuery(chunk.text);

    const tf = new Map();
    const bump = (tok, weight) => {
      tf.set(tok, (tf.get(tok) || 0) + weight);
    };
    for (const t of titleField) bump(t, 3.0);
    for (const t of metaField) bump(t, 1.8);
    for (const t of bodyField) bump(t, 1.0);

    const len = bodyField.length + metaField.length + titleField.length;
    totalLen += len;
    for (const tok of tf.keys()) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }

    docs.push({
      chunk,
      tf,
      len: Math.max(len, 1),
      lowerTitle: String(chunk.title || '').toLowerCase(),
      lowerAliases: (chunk.aliases || []).map((a) => String(a || '').toLowerCase()),
      lowerTopic: String(chunk.topic || '').toLowerCase(),
    });
  }

  return {
    N,
    avgdl: totalLen / N,
    df,
    docs,
  };
}

function getBm25Index(assistantMode = 'beauty', detectedDomain = '') {
  const corpus = buildKnowledgeCorpus({ includeLearningLessons: true });
  const mode = normalizeAssistantId(assistantMode);
  const key = `${mode}:${detectedDomain || 'general'}`;
  const cached = bm25IndexCache.get(key);
  if (!cached || cached.sourceCount !== corpus.chunks.length || cached.corpusRef !== corpus) {
    bm25IndexCache.set(key, {
      ...buildBm25Index(corpus.chunks, mode, detectedDomain),
      sourceCount: corpus.chunks.length,
      corpusRef: corpus,
    });
  }
  return bm25IndexCache.get(key);
}

function invalidateRetrieverCache() {
  bm25IndexCache.clear();
}

function scoreBm25(index, doc, tokens) {
  const k1 = 1.4;
  const b = 0.72;
  let score = 0;
  for (const tok of tokens) {
    const freq = doc.tf.get(tok) || 0;
    if (freq === 0) continue;
    const docFreq = index.df.get(tok) || 1;
    const idf = Math.log(1 + (index.N - docFreq + 0.5) / (docFreq + 0.5));
    const denom = freq + k1 * (1 - b + b * (doc.len / index.avgdl));
    score += idf * ((freq * (k1 + 1)) / denom);
  }
  return score;
}

function matchesPhrase(haystack, phrase) {
  if (!phrase || phrase.length < 3) return false;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(haystack);
}

function findMatchedIngredients(queryLower, tokens, assistantMode = 'beauty', detectedDomain = '') {
  const scored = [];
  for (const ing of INGREDIENT_KB) {
    if (!isKnowledgeAllowedForAssistant({
      domain: 'ingredients',
      metadata: { careDomain: ing.domain || '' },
    }, assistantMode, { detectedDomain })) continue;
    const names = [...new Set([ing.name, ing.inciName, ...(ing.commonNames || []), ...(ing.aliases || [])]
      .filter(Boolean)
      .map((n) => String(n).toLowerCase()))];

    let score = 0;
    for (const n of names) {
      if (n.length >= 3 && matchesPhrase(queryLower, n)) {
        score = Math.max(score, n.length >= 6 ? 20 : 12);
      }
    }
    if (score === 0) {
      for (const tok of tokens) {
        if (tok.length >= 5 && ing.id === tok) {
          score += 10;
        }
      }
    }
    if (score > 0) scored.push({ ing, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.ing).slice(0, 4);
}

function findMatchedCompatibilityRules(matchedIngredients, queryLower) {
  const matchedIds = new Set(matchedIngredients.map((i) => i.id));
  const rules = [];
  for (const rule of COMPATIBILITY_RULES) {
    const [a, b] = rule.pair;
    const bothInIds = matchedIds.has(a) && matchedIds.has(b);
    const aWord = a.replace(/-/g, ' ');
    const bWord = b.replace(/-/g, ' ');
    const bothInText = matchesPhrase(queryLower, aWord) && matchesPhrase(queryLower, bWord);
    if (bothInIds || bothInText) {
      rules.push(rule);
    }
  }
  return rules.slice(0, 3);
}

/**
 * Optional PostgreSQL 16 full-text search (tsvector + GIN).
 * Gracefully returns empty Map if DATABASE_URL is absent, table is not yet migrated,
 * or query times out — never breaks assistant replies.
 */
async function queryPostgresFts(rawQuery, limit = 12, assistantMode = 'beauty', detectedDomain = '') {
  const scores = new Map();
  if (!process.env.DATABASE_URL || process.env.RAG_DISABLE_PG_FTS === 'true') {
    return { scores, usedPgFts: false };
  }
  try {
    const pool = getPool();
    if (!pool) return { scores, usedPgFts: false };
    const result = await pool.query(
      `SELECT chunk_id, ts_rank_cd(search_tsv, websearch_to_tsquery('english', $1)) AS rank
       FROM rag_knowledge_chunks
       WHERE verification_status = 'approved'
         AND assistant_scopes ? $2
         AND search_tsv @@ websearch_to_tsquery('english', $1)
       ORDER BY rank DESC
       LIMIT $3`,
      [String(rawQuery || '').slice(0, 300), normalizeAssistantId(assistantMode), Math.max(limit * 3, limit)]
    );
    if (result && Array.isArray(result.rows) && result.rows.length > 0) {
      const corpus = buildKnowledgeCorpus({ includeLearningLessons: true });
      const chunkById = new Map(corpus.chunks.map((chunk) => [chunk.chunkId, chunk]));
      for (const row of result.rows) {
        const chunk = chunkById.get(row.chunk_id);
        // FTS rows are treated as untrusted candidates. They must pass the
        // same allowlist before entering score fusion.
        if (!chunk || !isApprovedForRetrieval(chunk) || !isKnowledgeAllowedForAssistant(chunk, assistantMode, { detectedDomain })) continue;
        scores.set(row.chunk_id, Number(row.rank || 0));
        if (scores.size >= limit) break;
      }
      return { scores, usedPgFts: true };
    }
    return { scores, usedPgFts: false };
  } catch {
    return { scores, usedPgFts: false };
  }
}

function domainAlignmentBoost(chunk, detectedDomain, assistantMode, intent, crossDomainQuery = false) {
  const cd = chunk.domain;
  const careDomain = chunk.metadata?.careDomain || '';
  const academy = chunk.metadata?.academy || '';
  const isHair = cd === 'haircare' || academy === 'haircare' || careDomain === 'hair' || (chunk.tags || []).includes('haircare') || (chunk.tags || []).includes('scalp');
  const isSkin = cd === 'skincare' || academy === 'skincare' || careDomain === 'skin' || (chunk.tags || []).includes('skincare');
  const isBothIng = cd === 'ingredients' && careDomain === 'both';

  let boost = 0;

  if (detectedDomain === 'haircare') {
    if (isHair) boost += 7.0;
    else if (cd === 'ingredients' && careDomain === 'skin' && !isBothIng) boost -= 5.0;
    else if (cd === 'skincare' && !isHair) boost -= 5.5;
  } else if (detectedDomain === 'skincare') {
    if (isSkin) boost += 6.5;
    else if (cd === 'ingredients' && careDomain === 'hair' && !isBothIng) boost -= 5.0;
    else if (cd === 'haircare' && !isSkin) boost -= 5.5;
  } else if (detectedDomain === 'compatibility') {
    if (cd === 'compatibility') boost += 10.0;
    else if (cd === 'ingredients') boost += 3.0;
  } else {
    // Beauty mode: synthesize across beauty_general, skincare, haircare, routine, formulation, safety
    if (cd === 'beauty_general' || cd === 'product_formulation' || cd === 'routine_guidance' || cd === 'safety_guidance') {
      boost += 4.5;
    } else if (crossDomainQuery && (isSkin || isHair)) {
      // A Beauty question that explicitly names both care domains should keep
      // one relevant specialist source from each domain in the candidate set.
      boost += 4.5;
    } else if (assistantMode === 'skin' && isSkin) {
      boost += 3.5;
    } else if (assistantMode === 'hair' && isHair) {
      boost += 3.5;
    }
  }

  // Slight authoritative boost for concise dedicated domain guides over long lesson chunks
  if (!chunk.knowledgeId.startsWith('lesson:')) boost += 2.2;

  if (intent === 'storage_expiry' && chunk.topic === 'storage-and-expiry') boost += 6;
  if (intent === 'patch_test' && chunk.topic === 'patch-testing') boost += 6;
  if (intent === 'myths' && (chunk.topic === 'claims-and-myths' || chunk.topic === 'cosmetic-vs-drug')) boost += 5;
  if (intent === 'assessment' && cd === 'assessment_guidance') boost += 6;
  if (intent === 'scalp' && chunk.tags?.includes('scalp')) boost += 5.5;

  return boost;
}

const OUT_OF_SCOPE_PATTERNS = [
  /\b(retail\s+price|current\s+price|how\s+much\s+does|stock\s+ticker|share\s+price|sephora|amazon\s+price|in\s+stock|launched\s+yesterday|buy\s+link)\b/i,
];

function isOutOfScopeQuery(query) {
  return OUT_OF_SCOPE_PATTERNS.some((re) => re.test(String(query || '')));
}

function getCoreQueryWords(query) {
  return [...new Set(
    String(query || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => !STOP_WORDS.has(w) && (SHORT_DOMAIN_TOKENS.has(w) || w.length >= 3))
  )];
}

/**
 * Performs hybrid retrieval (BM25 + exact INCI/alias + compatibility pair +
 * optional PostgreSQL FTS + mode/domain reranking + per-record dedup).
 */
async function retrieveHybridKnowledge({
  query,
  intent = 'general',
  assistantMode = 'beauty',
  history = [],
  topK = 6,
  usePgFts = true,
} = {}) {
  const safeMode = normalizeAssistantId(assistantMode);
  const resolvedQuery = resolveFollowUpQuery(query, history);
  const queryLower = resolvedQuery.toLowerCase();
  const tokens = tokenizeQuery(resolvedQuery);
  const coreWords = getCoreQueryWords(resolvedQuery);
  const detectedDomain = classifyQueryDomain(resolvedQuery, safeMode);
  const crossDomainQuery = /\b(skin\w*|skincare)\b/i.test(resolvedQuery)
    && /\b(hair\w*|haircare|scalp)\b/i.test(resolvedQuery);

  if (tokens.length === 0 || isOutOfScopeQuery(query)) {
    return {
      rankedChunks: [],
      matchedIngredients: [],
      matchedCompatibilityRules: [],
      detectedDomain,
      resolvedQuery,
      usedPgFts: false,
      retrievalConfidence: 'none',
      missingKnowledge: true,
      topScore: 0,
    };
  }

  const matchedIngredients = findMatchedIngredients(queryLower, tokens, safeMode, detectedDomain);
  const matchedCompatibilityRules = findMatchedCompatibilityRules(matchedIngredients, queryLower);
  const matchedCompatIds = new Set(matchedCompatibilityRules.map((r) => `compat:${r.id}`));
  const matchedIngIds = new Set(matchedIngredients.map((i) => `ing:${i.id}`));

  const index = getBm25Index(safeMode, detectedDomain);
  const pgResult = usePgFts
    ? await queryPostgresFts(resolvedQuery, 16, safeMode, detectedDomain)
    : { scores: new Map(), usedPgFts: false };

  const candidates = [];
  for (const doc of index.docs) {
    const ch = doc.chunk;
    const bm25Score = scoreBm25(index, doc, tokens);
    let exactBoost = 0;

    // Exact phrase & alias precision boosts
    if (matchesPhrase(doc.lowerTitle, queryLower)) exactBoost += 10;
    for (const alias of doc.lowerAliases) {
      if (alias.length >= 2 && matchesPhrase(queryLower, alias)) {
        exactBoost += alias.length >= 5 ? 9.5 : 5.5;
        break;
      }
    }

    // Exact canonical compatibility-rule & ingredient boosts
    if (matchedCompatIds.has(ch.knowledgeId)) exactBoost += 26;
    if (matchedIngIds.has(ch.knowledgeId)) exactBoost += 15;

    // Optional PG FTS rank fusion
    const ftsRank = pgResult.scores.get(ch.chunkId) || 0;
    const ftsBoost = ftsRank > 0 ? Math.min(ftsRank * 18, 12) : 0;

    const baseScore = bm25Score + exactBoost + ftsBoost;

    // Require genuine lexical, exact, or FTS evidence before adding domain boosts
    if (baseScore < 3.5) continue;

    // Domain alignment boost / cross-domain suppression (for ranking only, never faking confidence)
    const domainBoost = domainAlignmentBoost(ch, detectedDomain, safeMode, intent, crossDomainQuery);
    const totalScore = baseScore + domainBoost;
    if (totalScore < 2.2) continue;

    candidates.push({ chunk: ch, score: totalScore, baseScore, bm25Score, exactBoost });
  }

  candidates.sort((a, b) => b.score - a.score);

  // Rerank with per-knowledgeId diversity so a single multi-chunk lesson never dominates all 6 slots
  const picked = [];
  const seenRecords = new Set();
  for (const cand of candidates) {
    if (seenRecords.has(cand.chunk.knowledgeId)) continue;
    seenRecords.add(cand.chunk.knowledgeId);
    picked.push(cand);
    if (picked.length >= topK) break;
  }

  // Ensure exact matched compatibility rules always appear first when relevant
  if (matchedCompatibilityRules.length > 0 && !picked.some((p) => p.chunk.domain === 'compatibility')) {
    const ruleChunk = index.docs.find((d) => matchedCompatIds.has(d.chunk.knowledgeId))?.chunk;
    if (ruleChunk) {
      picked.unshift({ chunk: ruleChunk, score: 40, baseScore: 26, bm25Score: 0, exactBoost: 26 });
      picked.splice(topK);
    }
  }

  // Honest confidence based strictly on raw lexical/BM25/exact evidence (NOT domain boosts)
  const topScore = picked.length > 0 ? picked[0].score : 0;
  const topBase = picked.length > 0 ? picked[0].baseScore : 0;
  let coreOverlap = 0;
  if (picked.length > 0) {
    const topDocHay = `${picked[0].chunk.title} ${(picked[0].chunk.aliases || []).join(' ')} ${(picked[0].chunk.keywords || []).join(' ')} ${picked[0].chunk.text}`.toLowerCase();
    for (const w of coreWords) {
      const stem = stemToken(w);
      if (topDocHay.includes(w) || (stem.length >= 3 && topDocHay.includes(stem))) coreOverlap += 1;
    }
  }
  const coverage = coreWords.length > 0 ? coreOverlap / coreWords.length : 0;
  const oovCount = coreWords.filter((w) => {
    const stem = stemToken(w);
    return !index.df.has(w) && !index.df.has(stem);
  }).length;
  const hasStrongExactMatch = matchedCompatibilityRules.length > 0 || (picked[0]?.exactBoost || 0) >= 9.5;

  let retrievalConfidence = 'none';
  let missingKnowledge = false;
  if (
    picked.length === 0 ||
    (!hasStrongExactMatch && (
      topBase < 6.0 ||
      coreOverlap === 0 ||
      (coreWords.length >= 3 && coverage < 0.34) ||
      (oovCount >= 2 && coverage < 0.6)
    ))
  ) {
    retrievalConfidence = 'none';
    missingKnowledge = true;
  } else if (hasStrongExactMatch || (topBase >= 14 && coverage >= 0.4 && oovCount <= 1)) {
    retrievalConfidence = 'high';
  } else if (topBase >= 8.5 && coverage >= 0.34) {
    retrievalConfidence = 'medium';
  } else {
    retrievalConfidence = 'low';
    missingKnowledge = topBase < 7.0;
  }

  return {
    rankedChunks: missingKnowledge ? [] : picked,
    matchedIngredients,
    matchedCompatibilityRules,
    detectedDomain,
    resolvedQuery,
    usedPgFts: pgResult.usedPgFts,
    retrievalConfidence,
    missingKnowledge,
    topScore: Number(topScore.toFixed(2)),
  };
}

module.exports = {
  tokenizeQuery,
  stemToken,
  resolveFollowUpQuery,
  retrieveHybridKnowledge,
  invalidateRetrieverCache,
  queryPostgresFts,
};
