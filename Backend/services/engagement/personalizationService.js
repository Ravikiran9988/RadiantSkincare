const { getPublishedContent } = require('./curatedContentCatalog');

/**
 * Transparent, deterministic rule-based personalization engine.
 * Never fabricates missing skin/hair traits and always explains why an item appears.
 */
function scoreContentItem(item, context = {}) {
  const {
    skinProfile = null,
    hairProfile = null,
    preferences = null,
    savedIds = new Set(),
  } = context;

  const skinType = skinProfile?.skinType?.value || null;
  const skinConcerns = Array.isArray(skinProfile?.concerns)
    ? skinProfile.concerns.map((c) => (typeof c === 'string' ? c : c.value))
    : [];
  const hairType = hairProfile?.hairType?.value || null;
  const porosity = hairProfile?.porosity?.value || null;
  const scalpType = hairProfile?.scalpType?.value || null;
  const interests = Array.isArray(preferences?.interests)
    ? preferences.interests.map((i) => String(i).toLowerCase())
    : [];
  const climate = preferences?.climatePreference || skinProfile?.climate?.value || '';
  const readSet = new Set(preferences?.readContentIds || []);
  const completedTips = new Set(preferences?.completedTipIds || []);
  const helpfulVotes = preferences?.helpfulVotes && typeof preferences.helpfulVotes === 'object'
    ? preferences.helpfulVotes
    : {};

  let score = 1;
  const reasons = [];

  if (skinType && skinType !== 'Unknown' && skinType !== 'Uncertain' && (item.skinTypes || []).includes(skinType)) {
    score += 4;
    reasons.push(`Matches your ${skinType} skin profile`);
  }
  const concernHit = skinConcerns.filter((c) => (item.concerns || []).includes(c));
  if (concernHit.length > 0) {
    score += 3 * concernHit.length;
    reasons.push(`Relevant to concern: ${concernHit.slice(0, 2).join(', ')}`);
  }
  if (hairType && hairType !== 'Unknown' && (item.hairTypes || []).includes(hairType)) {
    score += 4;
    reasons.push(`Matches your ${hairType} hair profile`);
  }
  if (porosity && porosity !== 'Unknown' && (item.porosities || []).includes(porosity)) {
    score += 3;
    reasons.push(`Tailored for ${porosity} porosity`);
  }
  if (scalpType && scalpType !== 'Unknown' && (item.scalpTypes || []).includes(scalpType)) {
    score += 2;
    reasons.push(`Relevant for ${scalpType} scalp`);
  }
  if (climate && (item.climates || []).includes(climate)) {
    score += 2;
    reasons.push(`Seasonal fit for ${climate} climate`);
  }
  const interestHit = interests.filter(
    (int) =>
      item.domain === int ||
      (item.tags || []).some((t) => t.toLowerCase() === int) ||
      (item.topic || '').toLowerCase() === int
  );
  if (interestHit.length > 0) {
    score += 3;
    reasons.push(`Matches your interest: ${interestHit.slice(0, 2).join(', ')}`);
  }
  if (!readSet.has(item.contentId)) {
    score += 1;
  } else {
    score -= 2;
  }

  return {
    ...item,
    score,
    isSaved: savedIds.has(item.contentId),
    isRead: readSet.has(item.contentId),
    isCompletedTip: completedTips.has(item.contentId),
    helpfulVote: helpfulVotes[item.contentId] || null,
    recommendationReason:
      reasons.length > 0 ? reasons.join(' · ') : 'General educational guide available for everyone',
  };
}

function pickDailyTipFromPool(tipsPool, context, dateKey) {
  const dismissed = new Set(context.preferences?.dismissedContentIds || []);
  const viewed = new Set(context.preferences?.viewedContentIds || []);
  const filtered = tipsPool.filter((t) => !dismissed.has(t.contentId));
  const pool = filtered.length > 0 ? filtered : tipsPool;
  if (pool.length === 0) return null;

  const scored = pool
    .map((t) => scoreContentItem(t, context))
    .sort((a, b) => {
      const aViewed = viewed.has(a.contentId) ? 1 : 0;
      const bViewed = viewed.has(b.contentId) ? 1 : 0;
      if (aViewed !== bViewed) return aViewed - bViewed;
      if (b.score !== a.score) return b.score - a.score;
      return a.contentId.localeCompare(b.contentId);
    });

  const topSlice = scored.slice(0, Math.min(5, scored.length));
  const hash = String(dateKey || 'default')
    .split('')
    .reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 1), 0);
  const picked = topSlice[hash % topSlice.length];
  return {
    ...picked,
    personalized: Boolean(
      context.skinProfile ||
        context.hairProfile ||
        (context.preferences?.interests || []).length > 0
    ),
    dateKey: dateKey || null,
  };
}

function getDailyTip(context = {}, dateKey = '', publishedItems = null) {
  const source = Array.isArray(publishedItems) ? publishedItems : getPublishedContent();
  const tips = source.filter((i) => i.contentType === 'quick_tip');
  return pickDailyTipFromPool(tips, context, dateKey);
}

function getDailyTipsPair(context = {}, dateKey = '', publishedItems = null) {
  const source = Array.isArray(publishedItems) ? publishedItems : getPublishedContent();
  const tips = source.filter((i) => i.contentType === 'quick_tip');
  const skinTips = tips.filter((t) => t.domain === 'skincare');
  const hairTips = tips.filter((t) => t.domain === 'haircare');
  const primary = pickDailyTipFromPool(tips, context, dateKey);
  const skincareTip = pickDailyTipFromPool(skinTips, context, `${dateKey}:skin`);
  const haircareTip = pickDailyTipFromPool(hairTips, context, `${dateKey}:hair`);
  return { tip: primary, skincareTip, haircareTip, dateKey: dateKey || null };
}

function buildPersonalizedFeed(
  context = {},
  {
    domain = 'all',
    q = '',
    contentType = '',
    sort = 'for-you',
    page = 1,
    limit = 12,
    publishedItems = null,
  } = {}
) {
  const source = Array.isArray(publishedItems) ? publishedItems : getPublishedContent();
  const dismissed = new Set(context.preferences?.dismissedContentIds || []);
  const qLower = String(q || '').trim().toLowerCase();

  const items = source.filter((item) => {
    if (dismissed.has(item.contentId)) return false;
    if (domain && domain !== 'all' && item.domain !== domain) return false;
    if (contentType && item.contentType !== contentType) return false;
    if (sort === 'tips' && item.contentType !== 'quick_tip') return false;
    if (sort === 'beginner' && item.difficulty !== 'beginner') return false;
    if (sort === 'seasonal' && item.contentType !== 'seasonal_guide' && !(item.tags || []).includes('seasonal')) {
      return false;
    }
    if (qLower) {
      const hay = [item.title, item.summary, item.category, item.topic, ...(item.tags || [])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const ranked = items.map((item) => scoreContentItem(item, context));
  ranked.sort((a, b) => {
    if (sort === 'latest') {
      const ad = String(a.updatedAt || a.lastReviewedAt || '');
      const bd = String(b.updatedAt || b.lastReviewedAt || '');
      if (bd !== ad) return bd.localeCompare(ad);
      return a.contentId.localeCompare(b.contentId);
    }
    if (sort === 'popular') {
      // Deterministic educational prominence: established evidence + complete metadata (never fake view counts)
      const aPop = (a.evidenceLevel === 'established_cosmetic' ? 2 : 0) + (a.isSaved ? 2 : 0) + (a.score > 2 ? 1 : 0);
      const bPop = (b.evidenceLevel === 'established_cosmetic' ? 2 : 0) + (b.isSaved ? 2 : 0) + (b.score > 2 ? 1 : 0);
      if (bPop !== aPop) return bPop - aPop;
    }
    return b.score - a.score || a.contentId.localeCompare(b.contentId);
  });

  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
  const total = ranked.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const start = (safePage - 1) * safeLimit;

  return {
    pagination: { page: safePage, limit: safeLimit, total, totalPages },
    categories: [...new Set(source.map((i) => i.category))],
    personalized: Boolean(
      context.skinProfile ||
        context.hairProfile ||
        (context.preferences?.interests || []).length > 0
    ),
    sort,
    items: ranked.slice(start, start + safeLimit),
  };
}

module.exports = {
  scoreContentItem,
  getDailyTip,
  getDailyTipsPair,
  buildPersonalizedFeed,
};
