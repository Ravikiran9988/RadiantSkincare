const crypto = require('node:crypto');

const KNOWLEDGE_DOMAINS = Object.freeze([
  'beauty_general',
  'skincare',
  'haircare',
  'ingredients',
  'compatibility',
  'product_formulation',
  'routine_guidance',
  'assessment_guidance',
  'safety_guidance',
  'published_education',
]);

const VERIFICATION_STATUSES = Object.freeze([
  'approved',
  'draft',
  'review_needed',
  'deprecated',
]);

const EVIDENCE_LEVELS = Object.freeze([
  'established_cosmetic',
  'regulatory_guidance',
  'literature_supported',
  'common_practice',
  'limited_evidence',
  'safety_boundary',
]);

const SOURCE_TYPES = Object.freeze([
  'dermatology_org',
  'regulatory_agency',
  'peer_reviewed',
  'health_library',
  'safety_assessment',
  'curated_library',
  'learning_hub',
  'compatibility_rule',
  'ingredient_kb',
]);

const DISALLOWED_CLAIM_PATTERNS = [
  /\b(cures?|treats?|prevents?|heals?)\s+(cancer|melanoma|eczema|psoriasis|rosacea|alopecia|acne\s+disease|infection|ringworm)\b/i,
  /\b(diagnos(e|es|is)|prescrib(e|es|ed)\s+medication|guaranteed\s+to\s+cure)\b/i,
  /\b(prescription\s+dosage|tretinoin\s+dose\s+of|isotretinoin\s+dose)\b/i,
];

function isValidHttpsUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function computeContentHash(record) {
  const canonical = JSON.stringify({
    knowledgeId: record.knowledgeId,
    domain: record.domain,
    category: record.category,
    topic: record.topic,
    title: record.title,
    aliases: [...(record.aliases || [])].sort(),
    summary: record.summary,
    content: record.content,
    keywords: [...(record.keywords || [])].sort(),
    tags: [...(record.tags || [])].sort(),
    sourceUrl: record.sourceUrl || '',
    evidenceLevel: record.evidenceLevel,
    verificationStatus: record.verificationStatus,
    version: record.version,
    assistantScopes: [...(record.assistantScopes || [])].sort(),
  });
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

function normalizeRecord(raw) {
  const nowDate = '2026-12';
  const record = {
    knowledgeId: String(raw.knowledgeId || '').trim().toLowerCase(),
    domain: String(raw.domain || '').trim().toLowerCase(),
    category: String(raw.category || 'General').trim(),
    topic: String(raw.topic || 'general').trim().toLowerCase(),
    title: String(raw.title || '').trim(),
    aliases: [...new Set((raw.aliases || []).map((a) => String(a || '').trim().toLowerCase()).filter(Boolean))],
    summary: String(raw.summary || '').trim(),
    content: String(raw.content || '').trim(),
    keywords: [...new Set((raw.keywords || []).map((k) => String(k || '').trim().toLowerCase()).filter(Boolean))],
    tags: [...new Set((raw.tags || []).map((t) => String(t || '').trim().toLowerCase()).filter(Boolean))],
    sourceName: String(raw.sourceName || 'RadiantSkincare Curated Library').trim(),
    sourceUrl: String(raw.sourceUrl || '').trim(),
    sourceType: SOURCE_TYPES.includes(raw.sourceType) ? raw.sourceType : 'curated_library',
    internalLink: String(raw.internalLink || '/learn').trim(),
    evidenceLevel: EVIDENCE_LEVELS.includes(raw.evidenceLevel) ? raw.evidenceLevel : 'common_practice',
    verificationStatus: VERIFICATION_STATUSES.includes(raw.verificationStatus) ? raw.verificationStatus : 'draft',
    publishedAt: raw.publishedAt || '2026-12-01',
    lastReviewedAt: raw.lastReviewedAt || nowDate,
    version: Number.isInteger(raw.version) && raw.version >= 1 ? raw.version : 1,
    metadata: raw.metadata && typeof raw.metadata === 'object' ? { ...raw.metadata } : {},
  };
  const declaredScopes = Array.isArray(raw.assistantScopes)
    ? raw.assistantScopes.filter((scope) => ['skin', 'hair', 'beauty'].includes(String(scope).toLowerCase()))
      .map((scope) => String(scope).toLowerCase())
    : [];
  const careDomain = String(record.metadata.careDomain || record.metadata.contentDomain || '').toLowerCase();
  const derivedScopes = declaredScopes.length > 0
    ? declaredScopes
    : careDomain === 'skin' || careDomain === 'skincare'
      ? ['skin', 'beauty']
      : careDomain === 'hair' || careDomain === 'haircare' || careDomain === 'scalp'
        ? ['hair', 'beauty']
        : careDomain === 'both'
          ? ['skin', 'hair', 'beauty']
          : record.domain === 'skincare'
            ? ['skin', 'beauty']
            : record.domain === 'haircare'
              ? ['hair', 'beauty']
          : ['beauty'];
  if (declaredScopes.length === 0 && !careDomain && [
    'product_formulation', 'routine_guidance', 'assessment_guidance', 'safety_guidance', 'compatibility',
  ].includes(record.domain)) {
    record.assistantScopes = ['skin', 'hair', 'beauty'];
  } else {
    record.assistantScopes = [...new Set(derivedScopes)];
  }
  record.metadata.assistantScopes = record.assistantScopes;
  record.contentHash = computeContentHash(record);
  return record;
}

function validateKnowledgeRecord(record) {
  const errors = [];
  if (!record || typeof record !== 'object') {
    return { valid: false, errors: ['Record must be an object.'] };
  }
  if (!/^[a-z0-9][a-z0-9-_:]{2,118}$/.test(record.knowledgeId || '')) {
    errors.push(`Invalid knowledgeId: ${record.knowledgeId}`);
  }
  if (!KNOWLEDGE_DOMAINS.includes(record.domain)) {
    errors.push(`Invalid domain "${record.domain}" on ${record.knowledgeId}`);
  }
  if (!record.title || record.title.length < 4) {
    errors.push(`Missing or too-short title on ${record.knowledgeId}`);
  }
  if (!record.summary || record.summary.length < 15) {
    errors.push(`Missing or too-short summary on ${record.knowledgeId}`);
  }
  if (!record.content || record.content.length < 40) {
    errors.push(`Missing or too-short content on ${record.knowledgeId}`);
  }
  if (!VERIFICATION_STATUSES.includes(record.verificationStatus)) {
    errors.push(`Invalid verificationStatus "${record.verificationStatus}" on ${record.knowledgeId}`);
  }
  if (!EVIDENCE_LEVELS.includes(record.evidenceLevel)) {
    errors.push(`Invalid evidenceLevel "${record.evidenceLevel}" on ${record.knowledgeId}`);
  }
  if (!isValidHttpsUrl(record.sourceUrl)) {
    errors.push(`Invalid sourceUrl "${record.sourceUrl}" on ${record.knowledgeId} (HTTPS or relative path required)`);
  }
  const combined = `${record.title}\n${record.summary}\n${record.content}`;
  // Skip negation, limitation, regulatory-definition, and clinician-referral sentences
  const sentences = combined.split(/(?<=[.!?])\s+/);
  for (const sentence of sentences) {
    if (
      /\b(cannot|can't|never|does not|do not|not a|avoid(s|ing)?|do not claim|not intended to|overstates?|restricts?|strictly|clinicians?|physicians?|dermatologists?|medical evaluation|seeking medical|healthcare professional|proper diagnosis|self-diagnos\w*|rather than|intended to diagnose|non-diagnostic|until a)\b/i.test(
        sentence
      )
    ) {
      continue;
    }
    for (const pat of DISALLOWED_CLAIM_PATTERNS) {
      if (pat.test(sentence)) {
        errors.push(`Disallowed clinical/diagnostic claim in ${record.knowledgeId}: "${sentence.slice(0, 120)}"`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

function validateCorpus(records) {
  const seen = new Set();
  const errors = [];
  for (const rec of records) {
    if (seen.has(rec.knowledgeId)) {
      errors.push(`Duplicate knowledgeId: ${rec.knowledgeId}`);
    }
    seen.add(rec.knowledgeId);
    const res = validateKnowledgeRecord(rec);
    if (!res.valid) errors.push(...res.errors);
  }
  return { valid: errors.length === 0, errors };
}

function inferSourceTypeFromPublisher(publisher = '') {
  const p = String(publisher).toLowerCase();
  if (p.includes('aad') || p.includes('dermatology')) return 'dermatology_org';
  if (p.includes('fda') || p.includes('food and drug')) return 'regulatory_agency';
  if (p.includes('pubmed') || p.includes('pmc') || p.includes('nih')) return 'peer_reviewed';
  if (p.includes('medlineplus')) return 'health_library';
  if (p.includes('cir') || p.includes('cosmetic ingredient review')) return 'safety_assessment';
  return 'curated_library';
}

/**
 * Splits longer records into self-contained retrieval chunks without ever
 * splitting atomic ingredient definitions or compatibility rules.
 */
function chunkKnowledgeRecord(record, { maxChunkChars = 900, overlapChars = 100 } = {}) {
  const atomicDomains = new Set(['ingredients', 'compatibility']);
  const fullText = String(record.content || '').trim();
  const baseMeta = {
    knowledgeId: record.knowledgeId,
    domain: record.domain,
    category: record.category,
    topic: record.topic,
    title: record.title,
    aliases: record.aliases || [],
    keywords: record.keywords || [],
    tags: record.tags || [],
    sourceName: record.sourceName,
    sourceUrl: record.sourceUrl,
    sourceType: record.sourceType,
    internalLink: record.internalLink || '/learn',
    evidenceLevel: record.evidenceLevel,
    verificationStatus: record.verificationStatus,
    lastReviewedAt: record.lastReviewedAt,
    version: record.version,
    assistantScopes: record.assistantScopes || [],
    metadata: record.metadata || {},
  };

  if (atomicDomains.has(record.domain) || fullText.length <= maxChunkChars) {
    return [
      {
        chunkId: `${record.knowledgeId}#c0`,
        chunkIndex: 0,
        sectionTitle: record.title,
        text: fullText,
        ...baseMeta,
      },
    ];
  }

  // Prefer natural double-newline paragraph boundaries
  const paragraphs = fullText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks = [];
  let buffer = '';
  let currentSection = record.title;

  const flush = () => {
    const trimmed = buffer.trim();
    if (!trimmed) return;
    chunks.push({
      chunkId: `${record.knowledgeId}#c${chunks.length}`,
      chunkIndex: chunks.length,
      sectionTitle: currentSection,
      text: trimmed,
      ...baseMeta,
    });
    const tail = overlapChars > 0 && trimmed.length > overlapChars
      ? trimmed.slice(-overlapChars).replace(/^\S*\s+/, '')
      : '';
    buffer = tail;
  };

  for (const para of paragraphs) {
    const headingMatch = para.match(/^([A-Z][^:\n]{2,60}):\s/);
    if (headingMatch && buffer.length === 0) {
      currentSection = `${record.title} — ${headingMatch[1]}`;
    }
    if (buffer.length > 0 && buffer.length + para.length + 2 > maxChunkChars) {
      flush();
      if (headingMatch) currentSection = `${record.title} — ${headingMatch[1]}`;
    }
    if (para.length > maxChunkChars) {
      // Split oversized paragraph on sentence boundaries
      const sentences = para.split(/(?<=[.!?])\s+/);
      for (const s of sentences) {
        if (buffer.length > 0 && buffer.length + s.length + 1 > maxChunkChars) {
          flush();
        }
        buffer = buffer ? `${buffer} ${s}` : s;
      }
    } else {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    }
  }
  flush();

  return chunks.length > 0
    ? chunks
    : [
        {
          chunkId: `${record.knowledgeId}#c0`,
          chunkIndex: 0,
          sectionTitle: record.title,
          text: fullText.slice(0, maxChunkChars),
          ...baseMeta,
        },
      ];
}

function isApprovedForRetrieval(record) {
  return record && record.verificationStatus === 'approved';
}

module.exports = {
  KNOWLEDGE_DOMAINS,
  VERIFICATION_STATUSES,
  EVIDENCE_LEVELS,
  SOURCE_TYPES,
  isValidHttpsUrl,
  computeContentHash,
  normalizeRecord,
  validateKnowledgeRecord,
  validateCorpus,
  inferSourceTypeFromPublisher,
  chunkKnowledgeRecord,
  isApprovedForRetrieval,
};
