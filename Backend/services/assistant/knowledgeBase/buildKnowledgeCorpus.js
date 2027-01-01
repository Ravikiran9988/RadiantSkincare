const { INGREDIENT_KB } = require('../../productIntelligence/ingredientKnowledgeBase');
const { COMPATIBILITY_RULES } = require('../../productIntelligence/compatibilityRulesEngine');
const { getPublishedContent } = require('../../engagement/curatedContentCatalog');
const { LEARNING_COURSES } = require('../../../data/learning');
const { BEAUTY_KNOWLEDGE_RECORDS } = require('./beautyKnowledge');
const { SKIN_KNOWLEDGE_RECORDS } = require('./skinKnowledge');
const { HAIR_KNOWLEDGE_RECORDS } = require('./hairKnowledge');
const {
  normalizeRecord,
  validateCorpus,
  inferSourceTypeFromPublisher,
  chunkKnowledgeRecord,
} = require('./knowledgeSchema');

function mapEvidenceLevel(raw = '') {
  const v = String(raw || '').toLowerCase();
  if (v === 'regulatory_guidance') return 'regulatory_guidance';
  if (v === 'established_cosmetic' || v === 'reviewed') return 'established_cosmetic';
  if (v === 'literature_supported' || v === 'peer_reviewed' || v === 'moderate_evidence') return 'literature_supported';
  if (v === 'limited_evidence' || v === 'emerging') return 'limited_evidence';
  if (v === 'safety_boundary') return 'safety_boundary';
  return 'common_practice';
}

function mapIngredientToRecord(ing) {
  const primarySource = Array.isArray(ing.sources) && ing.sources.length > 0 ? ing.sources[0] : null;
  const parts = [
    `${ing.name}${ing.inciName && ing.inciName !== ing.name ? ` (INCI: ${ing.inciName})` : ''} — ${ing.category}.`,
    ing.simpleExplanation || ing.generalFunction || '',
    ing.cosmeticFunctions?.length ? `Cosmetic functions: ${ing.cosmeticFunctions.join(', ')}.` : '',
    ing.skincareRelevance ? `Skincare relevance: ${ing.skincareRelevance}` : '',
    ing.haircareRelevance ? `Haircare relevance: ${ing.haircareRelevance}` : '',
    ing.scalpRelevance ? `Scalp relevance: ${ing.scalpRelevance}` : '',
    ing.formulationContext ? `Formulation context: ${ing.formulationContext}` : '',
    ing.usageGuidance ? `Usage guidance: ${ing.usageGuidance}` : '',
    ing.precautions ? `Precautions: ${ing.precautions}` : '',
    ing.irritationConsiderations ? `Irritation considerations: ${ing.irritationConsiderations}` : '',
    ing.limitations ? `Limitations: ${ing.limitations}` : '',
    ing.compatibilitySummary ? `Compatibility overview: ${ing.compatibilitySummary}` : '',
  ].filter(Boolean);

  return normalizeRecord({
    knowledgeId: `ing:${ing.id}`,
    domain: 'ingredients',
    category: ing.category || 'Cosmetic ingredient',
    topic: ing.subcategory || ing.ingredientType || 'ingredient',
    title: ing.name,
    aliases: [
      ing.id,
      ing.inciName,
      ...(ing.commonNames || []),
      ...(ing.aliases || []),
    ].filter(Boolean),
    summary: (ing.simpleExplanation || ing.generalFunction || '').slice(0, 320),
    content: parts.join(' '),
    keywords: [
      ing.id,
      ing.ingredientType,
      ing.domain,
      ...(ing.cosmeticFunctions || []),
      ...(ing.relatedProductCategories || []),
    ].filter(Boolean),
    tags: [
      'ingredient',
      ing.domain || 'both',
      ing.isExfoliatingOrStrongActive ? 'strong-active' : '',
      ing.requiresCautionForSensitive ? 'sensitive-caution' : '',
    ].filter(Boolean),
    sourceName: primarySource
      ? `${primarySource.publisher || primarySource.source || 'Verified Reference'} — ${primarySource.title || ing.name}`
      : ing.sourceReference || 'RadiantSkincare Ingredient Library',
    sourceUrl: primarySource?.url || '',
    sourceType: primarySource ? inferSourceTypeFromPublisher(primarySource.publisher || primarySource.source || '') : 'ingredient_kb',
    internalLink: '/ingredients',
    evidenceLevel: mapEvidenceLevel(ing.evidenceLevel),
    verificationStatus: 'approved',
    lastReviewedAt: ing.lastReviewedAt || '2026-12',
    version: 1,
    metadata: {
      ingredientId: ing.id,
      inciName: ing.inciName || ing.name,
      careDomain: ing.domain || 'both',
      isExfoliatingOrStrongActive: Boolean(ing.isExfoliatingOrStrongActive),
      requiresCautionForSensitive: Boolean(ing.requiresCautionForSensitive),
      sourcesCount: Array.isArray(ing.sources) ? ing.sources.length : 0,
    },
  });
}

function mapCompatibilityRuleToRecord(rule) {
  const ingA = rule.pair[0];
  const ingB = rule.pair[1];
  const pairIngredients = [ingA, ingB]
    .map((id) => INGREDIENT_KB.find((ingredient) => ingredient.id === id))
    .filter(Boolean);
  const pairDomains = pairIngredients.map((ingredient) => ingredient.domain || 'both');
  const pairCareDomain = pairDomains.some((domain) => domain === 'haircare') && !pairDomains.some((domain) => domain === 'skincare')
    ? 'hair'
    : pairDomains.some((domain) => domain === 'skincare') && !pairDomains.some((domain) => domain === 'haircare')
      ? 'skin'
      : 'both';
  const precautionsText = Array.isArray(rule.precautions) && rule.precautions.length
    ? ` Precautions: ${rule.precautions.join(' ')}`
    : '';
  return normalizeRecord({
    knowledgeId: `compat:${rule.id}`,
    domain: 'compatibility',
    category: 'Ingredient compatibility',
    topic: `${ingA}+${ingB}`,
    title: `${ingA} + ${ingB} (${rule.classification})`,
    aliases: [
      `${ingA} and ${ingB}`,
      `${ingB} and ${ingA}`,
      `${ingA} + ${ingB}`,
      `${ingB} + ${ingA}`,
      `${ingA} with ${ingB}`,
      `${ingB} with ${ingA}`,
    ],
    summary: `${rule.classification}: ${rule.explanation}`.slice(0, 320),
    content: `[Compatibility: ${ingA} + ${ingB}] Classification: ${rule.classification}. ${rule.explanation} Guidance: ${rule.usageGuidance}${precautionsText}`,
    keywords: [ingA, ingB, rule.classification, 'compatibility', 'layer', 'mix', 'pair', 'combine'],
    tags: ['compatibility', 'skincare', 'ingredients'],
    sourceName: rule.sourceReference || 'RadiantSkincare Compatibility Engine',
    sourceUrl: '/intelligence?tab=compatibility',
    sourceType: 'compatibility_rule',
    internalLink: '/intelligence?tab=compatibility',
    evidenceLevel: mapEvidenceLevel(rule.evidenceLevel),
    verificationStatus: 'approved',
    lastReviewedAt: rule.lastReviewedAt || '2026-12',
    version: 1,
    metadata: {
      ruleId: rule.id,
      pair: [...rule.pair],
      classification: rule.classification,
      careDomain: pairCareDomain,
    },
  });
}

function mapCuratedContentToRecord(item) {
  const domainMap = {
    skincare: 'skincare',
    haircare: 'haircare',
    ingredients: 'ingredients',
    self_care: 'beauty_general',
  };
  return normalizeRecord({
    knowledgeId: `curated:${item.contentId}`,
    domain: domainMap[item.domain] || 'published_education',
    category: item.category || 'Published guide',
    topic: item.topic || 'general',
    title: item.title,
    aliases: [item.contentId, item.topic].filter(Boolean),
    summary: item.summary,
    content: `${item.summary}\n\n${item.body}`,
    keywords: [item.category, item.topic, ...(item.tags || [])].filter(Boolean),
    tags: [...(item.tags || []), item.domain || 'general', item.difficulty || 'beginner'].filter(Boolean),
    sourceName: item.sourceReference || 'RadiantSkincare Editorial',
    sourceUrl: '/discover',
    sourceType: 'curated_library',
    internalLink: '/discover',
    evidenceLevel: mapEvidenceLevel(item.evidenceLevel),
    verificationStatus: item.publicationStatus === 'published' ? 'approved' : 'draft',
    lastReviewedAt: item.lastReviewedAt || '2026-12',
    version: 1,
    metadata: {
      contentId: item.contentId,
      contentDomain: item.domain,
      contentType: item.contentType,
      difficulty: item.difficulty || 'beginner',
    },
  });
}

function mapAcademyToDomain(academy) {
  switch (academy) {
    case 'skincare':
      return 'skincare';
    case 'haircare':
      return 'haircare';
    case 'ingredients':
      return 'ingredients';
    case 'products':
      return 'product_formulation';
    case 'routines':
      return 'routine_guidance';
    case 'safety':
      return 'safety_guidance';
    default:
      return 'published_education';
  }
}

function formatLessonSections(lesson) {
  const s = lesson.sections || {};
  const blocks = [];
  if (s.introduction) blocks.push(`Introduction: ${s.introduction}`);
  if (s.detailedExplanation) blocks.push(`Explanation: ${s.detailedExplanation}`);
  if (Array.isArray(s.practicalExamples) && s.practicalExamples.length) {
    blocks.push(`Examples: ${s.practicalExamples.join(' ')}`);
  }
  if (Array.isArray(s.stepByStep) && s.stepByStep.length) {
    blocks.push(`Step-by-step: ${s.stepByStep.join(' ')}`);
  }
  if (Array.isArray(s.commonMistakes) && s.commonMistakes.length) {
    blocks.push(`Common mistakes: ${s.commonMistakes.join(' ')}`);
  }
  if (Array.isArray(s.precautions) && s.precautions.length) {
    blocks.push(`Precautions: ${s.precautions.join(' ')}`);
  }
  if (Array.isArray(s.keyTakeaways) && s.keyTakeaways.length) {
    blocks.push(`Key takeaways: ${s.keyTakeaways.join(' ')}`);
  }
  return blocks.length > 0 ? blocks.join('\n\n') : String(lesson.body || lesson.summary || '');
}

function buildLearningLessonRecords() {
  const records = [];
  for (const course of LEARNING_COURSES) {
    if (course.status && course.status !== 'published') continue;
    const domain = mapAcademyToDomain(course.academy);
    for (const chapter of course.chapters || []) {
      for (const lesson of chapter.lessons || []) {
        if (lesson.status && lesson.status !== 'published') continue;
        const primarySource = Array.isArray(lesson.sources) && lesson.sources.length > 0 ? lesson.sources[0] : null;
        const content = formatLessonSections(lesson);
        if (!content || content.length < 40) continue;
        records.push(
          normalizeRecord({
            knowledgeId: `lesson:${lesson.lessonCode}`,
            domain,
            category: `${course.title} (${course.academy})`,
            topic: (course.topicTags && course.topicTags[0]) || course.category || course.academy,
            title: lesson.title,
            aliases: [lesson.lessonCode, course.courseCode],
            summary: String(lesson.summary || lesson.title).slice(0, 320),
            content,
            keywords: [
              course.academy,
              course.difficulty,
              ...(course.topicTags || []),
              ...(lesson.glossaryTerms || []).map((g) => (typeof g === 'string' ? g : g.term)).filter(Boolean),
            ].slice(0, 20),
            tags: ['learning-hub', course.academy, course.difficulty || 'beginner', ...(course.topicTags || []).slice(0, 5)],
            sourceName: primarySource
              ? `${primarySource.publisher} — ${primarySource.title}`
              : 'RadiantSkincare Learning Hub',
            sourceUrl: primarySource?.url || '',
            sourceType: primarySource ? inferSourceTypeFromPublisher(primarySource.publisher) : 'learning_hub',
            internalLink: `/learning/courses/${encodeURIComponent(course.courseCode)}`,
            evidenceLevel: 'established_cosmetic',
            verificationStatus: 'approved',
            lastReviewedAt: primarySource?.reviewedDate || '2026-12',
            version: 1,
            metadata: {
              academy: course.academy,
              courseCode: course.courseCode,
              courseTitle: course.title,
              lessonCode: lesson.lessonCode,
              difficulty: course.difficulty || 'beginner',
              sourcesCount: Array.isArray(lesson.sources) ? lesson.sources.length : 0,
            },
          })
        );
      }
    }
  }
  return records;
}

let cachedCorpus = null;

function buildKnowledgeCorpus({ includeLearningLessons = true, forceRebuild = false } = {}) {
  if (cachedCorpus && includeLearningLessons && !forceRebuild) {
    return cachedCorpus;
  }

  const publishedCurated = getPublishedContent().filter((c) => c.publicationStatus === 'published');
  const rawRecords = [
    ...BEAUTY_KNOWLEDGE_RECORDS,
    ...SKIN_KNOWLEDGE_RECORDS,
    ...HAIR_KNOWLEDGE_RECORDS,
    ...INGREDIENT_KB.map(mapIngredientToRecord),
    ...COMPATIBILITY_RULES.map(mapCompatibilityRuleToRecord),
    ...publishedCurated.map(mapCuratedContentToRecord),
    ...(includeLearningLessons ? buildLearningLessonRecords() : []),
  ];

  // Deduplicate strictly by knowledgeId while keeping earliest canonical record
  const seen = new Set();
  const records = [];
  for (const rec of rawRecords) {
    if (seen.has(rec.knowledgeId)) continue;
    seen.add(rec.knowledgeId);
    records.push(rec);
  }

  const validation = validateCorpus(records);
  const chunks = [];
  const byDomain = {};
  const bySourceGroup = {
    beauty_guides: BEAUTY_KNOWLEDGE_RECORDS.length,
    skin_guides: SKIN_KNOWLEDGE_RECORDS.length,
    hair_guides: HAIR_KNOWLEDGE_RECORDS.length,
    ingredients: INGREDIENT_KB.length,
    compatibility_rules: COMPATIBILITY_RULES.length,
    curated_published: publishedCurated.length,
    learning_lessons: includeLearningLessons ? records.filter((r) => r.knowledgeId.startsWith('lesson:')).length : 0,
  };

  for (const rec of records) {
    byDomain[rec.domain] = (byDomain[rec.domain] || 0) + 1;
    chunks.push(...chunkKnowledgeRecord(rec));
  }

  const result = {
    records,
    chunks,
    validation,
    stats: {
      totalRecords: records.length,
      totalChunks: chunks.length,
      byDomain,
      bySourceGroup,
    },
  };

  if (includeLearningLessons) {
    cachedCorpus = result;
  }
  return result;
}

function invalidateCorpusCache() {
  cachedCorpus = null;
}

module.exports = {
  buildKnowledgeCorpus,
  invalidateCorpusCache,
  mapAcademyToDomain,
};
