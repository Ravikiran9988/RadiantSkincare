const ContentItem = require('../../models/ContentItem');
const PlatformSetting = require('../../models/PlatformSetting');
const { CURATED_CONTENT_ITEMS } = require('./curatedContentCatalog');

const COLLECTIONS_SETTING_KEY = 'editorial_collections';
const CACHE_TTL_MS = 30 * 1000;
const COLLECTION_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const COLLECTION_DOMAINS = Object.freeze(['skincare', 'haircare', 'ingredients', 'self_care']);
const COLLECTION_STATUSES = Object.freeze(['published', 'draft', 'archived']);
let cachedMergedAll = null;
let cachedCollections = null;
let cachedAt = 0;

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function normalizeContentItem(raw) {
  if (!raw || !raw.contentId) return null;
  return {
    contentId: String(raw.contentId).trim(),
    title: String(raw.title || '').trim(),
    summary: String(raw.summary || '').trim(),
    body: String(raw.body || '').trim(),
    domain: raw.domain || 'self_care',
    category: raw.category || 'General',
    topic: raw.topic || '',
    contentType: raw.contentType || 'article',
    readingMinutes: Number(raw.readingMinutes) > 0
      ? Number(raw.readingMinutes)
      : Math.max(1, Math.ceil(String(raw.body || '').split(/\s+/).length / 180)),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    skinTypes: Array.isArray(raw.skinTypes) ? raw.skinTypes : [],
    concerns: Array.isArray(raw.concerns) ? raw.concerns : [],
    hairTypes: Array.isArray(raw.hairTypes) ? raw.hairTypes : [],
    porosities: Array.isArray(raw.porosities) ? raw.porosities : [],
    scalpTypes: Array.isArray(raw.scalpTypes) ? raw.scalpTypes : [],
    climates: Array.isArray(raw.climates) ? raw.climates : [],
    relatedIngredients: Array.isArray(raw.relatedIngredients) ? raw.relatedIngredients : [],
    actionPrompt: raw.actionPrompt || null,
    difficulty: raw.difficulty || 'beginner',
    sourceReference: raw.sourceReference || 'General cosmetic education',
    evidenceLevel: raw.evidenceLevel || 'common_practice',
    authorAttribution: raw.authorAttribution || 'RadiantSkincare Editorial',
    publicationStatus: raw.publicationStatus || 'draft',
    reviewStatus: raw.reviewStatus || 'pending_review',
    lastReviewedAt: raw.lastReviewedAt || null,
    updatedAt: raw.updatedAt || raw.lastReviewedAt || null,
    sourceSystem: raw.sourceSystem || 'cms',
  };
}

function invalidatePublishedContentCache() {
  cachedMergedAll = null;
  cachedCollections = null;
  cachedAt = 0;
}

/**
 * Single canonical editorial content loader combining live Admin CMS ContentItem
 * records with curated seed entries (DB records always take precedence by contentId,
 * so archiving or moving a seeded item to draft hides it from public Discover immediately).
 */
async function loadMergedCatalog({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedMergedAll && now - cachedAt < CACHE_TTL_MS) {
    return cachedMergedAll;
  }

  const byId = new Map();
  for (const item of CURATED_CONTENT_ITEMS) {
    const normalized = normalizeContentItem({ ...item, sourceSystem: 'curated_seed' });
    if (normalized) byId.set(normalized.contentId, normalized);
  }

  // Merge live Admin CMS records stored in PostgreSQL (skip cleanly if offline/unit test mock)
  try {
    const docs = await ContentItem.find({});
    if (Array.isArray(docs)) {
      for (const doc of docs) {
        const plain = toPlain(doc);
        const normalized = normalizeContentItem({ ...plain, sourceSystem: 'admin_cms' });
        if (normalized) byId.set(normalized.contentId, normalized);
      }
    }
  } catch {
    // Keep curated published entries available if DB is unreachable during offline tests
  }

  cachedMergedAll = [...byId.values()];
  cachedAt = now;
  return cachedMergedAll;
}

async function listPublishedContent(options = {}) {
  const all = await loadMergedCatalog(options);
  return all.filter((item) => item.publicationStatus === 'published');
}

async function getPublishedContentByIdAsync(contentId, options = {}) {
  const key = String(contentId || '').trim();
  if (!key) return null;
  const all = await loadMergedCatalog(options);
  const hit = all.find((item) => item.contentId === key);
  if (!hit || hit.publicationStatus !== 'published') return null;
  return hit;
}

const EDITORIAL_COLLECTIONS = Object.freeze([
  {
    collectionId: 'skincare-fundamentals',
    title: 'Skincare Fundamentals',
    description: 'Start simple with gentle cleansing, hydration, barrier comfort, and everyday sun protection.',
    domain: 'skincare',
    badge: 'Beginner Path',
    contentIds: [
      'tip-sk-gentle-cleanse',
      'tip-sk-am-minimal-prep',
      'tip-sk-pm-double-cleanse-when-needed',
      'tip-sk-sunscreen-habit',
      'tip-sk-barrier-pause-actives',
    ],
  },
  {
    collectionId: 'haircare-fundamentals',
    title: 'Haircare & Wash-Day Essentials',
    description: 'Scalp-first cleansing, length conditioning, gentle detangling, and lower-damage heat habits.',
    domain: 'haircare',
    badge: 'Haircare',
    contentIds: [
      'tip-hc-shampoo-scalp-not-ends',
      'tip-hc-conditioner-lengths-only',
      'tip-hc-detangle-ends-up',
      'tip-hc-no-heat-on-wet-hair',
      'tip-hc-frizz-microfiber-blot',
    ],
  },
  {
    collectionId: 'ingredient-knowledge',
    title: 'Ingredient Knowledge',
    description: 'Read INCI lists accurately, understand moisturizer roles, and spot marketing claims.',
    domain: 'ingredients',
    badge: 'Ingredients',
    contentIds: [
      'tip-ing-inci-order-rule',
      'tip-ing-humectant-emollient-occlusive',
      'tip-ing-layer-thin-to-thick',
      'tip-ing-space-strong-actives',
      'tip-ing-marketing-claims-check',
    ],
  },
  {
    collectionId: 'understanding-your-skin',
    title: 'Understanding Your Skin',
    description: 'Zone moisturizing, acne-prone cosmetic habits, sensitive fragrance-free care, and tone basics.',
    domain: 'skincare',
    badge: 'Skin Profiles',
    contentIds: [
      'tip-sk-combo-zone-moisturize',
      'tip-sk-acne-prone-non-comedogenic',
      'tip-sk-sensitive-fragrance-free',
      'tip-sk-uneven-tone-spf-first',
      'tip-sk-dark-circle-gentle-care',
    ],
  },
  {
    collectionId: 'understanding-your-hair',
    title: 'Understanding Your Hair',
    description: 'Porosity cues beyond float tests, density vs thickness, buildup resets, and protective styling.',
    domain: 'haircare',
    badge: 'Hair Science',
    contentIds: [
      'tip-hc-porosity-beyond-float-test',
      'tip-hc-density-vs-thickness',
      'tip-hc-clarify-product-buildup',
      'tip-hc-oily-scalp-match-wash',
      'tip-hc-low-tension-protective',
    ],
  },
  {
    collectionId: 'healthy-routine-habits',
    title: 'Healthy Routine Habits',
    description: 'Low-effort hygiene, shelf storage, shower order, travel prep, and steady tracking.',
    domain: 'self_care',
    badge: 'Daily Habits',
    contentIds: [
      'tip-hb-clean-pillowcase-towel',
      'tip-hb-wash-hair-before-face',
      'tip-hb-clean-brushes-combs',
      'tip-hb-store-away-from-sun',
      'tip-hb-consistent-small-changes',
    ],
  },
  {
    collectionId: 'sunscreen-education',
    title: 'Sunscreen Education',
    description: 'Practical morning layering, shade habits, and uneven-tone protection basics.',
    domain: 'skincare',
    badge: 'UV Care',
    contentIds: [
      'tip-sk-sunscreen-habit',
      'tip-sk-uneven-tone-spf-first',
      'tip-hb-sun-habits-beyond-cream',
    ],
  },
  {
    collectionId: 'minimalist-budget-routines',
    title: 'Minimalist & Budget Beauty',
    description: 'Calm, cost-conscious routines focused on proven favorites without clutter.',
    domain: 'self_care',
    badge: 'Minimalist',
    contentIds: [
      'tip-sk-am-minimal-prep',
      'tip-sk-budget-spend-smart',
      'tip-sk-travel-proven-favorites',
      'tip-ing-pao-symbol-check',
    ],
  },
]);

async function loadMergedCollections({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedCollections && now - cachedAt < CACHE_TTL_MS) {
    return cachedCollections;
  }
  const byId = new Map();
  for (const col of EDITORIAL_COLLECTIONS) {
    byId.set(col.collectionId, {
      ...col,
      status: 'published',
      sourceSystem: 'curated_seed',
    });
  }
  try {
    const setting = await PlatformSetting.findOne({ key: COLLECTIONS_SETTING_KEY });
    const plain = toPlain(setting);
    const overrides = Array.isArray(plain?.value) ? plain.value : Array.isArray(plain?.items) ? plain.items : [];
    for (const raw of overrides) {
      if (!raw || !raw.collectionId) continue;
      byId.set(String(raw.collectionId), {
        collectionId: String(raw.collectionId).trim(),
        title: String(raw.title || '').trim(),
        description: String(raw.description || '').trim(),
        domain: raw.domain || 'self_care',
        badge: String(raw.badge || 'Curated').trim(),
        contentIds: Array.isArray(raw.contentIds) ? raw.contentIds.map((c) => String(c).trim()).filter(Boolean) : [],
        status: ['published', 'draft', 'archived'].includes(raw.status) ? raw.status : 'published',
        updatedAt: raw.updatedAt || null,
        sourceSystem: 'admin_cms',
      });
    }
  } catch {
    // Offline/mock fallback keeps seeded collections working
  }
  cachedCollections = [...byId.values()];
  return cachedCollections;
}

async function listAllCollections(options = {}) {
  return loadMergedCollections(options);
}

async function upsertEditorialCollection(payload = {}) {
  const rawCollectionId = String(payload.collectionId || '').trim();
  const collectionId = rawCollectionId.toLowerCase();
  if (!collectionId || !COLLECTION_ID_RE.test(rawCollectionId) || rawCollectionId.length > 60) {
    return { ok: false, status: 400, errors: ['collectionId must be a 1–60 character slug using letters, numbers, and single hyphens.'] };
  }
  const title = String(payload.title || '').trim();
  if (!title || title.length > 120) {
    return { ok: false, status: 400, errors: ['title is required and must be at most 120 characters.'] };
  }
  if (payload.domain !== undefined && !COLLECTION_DOMAINS.includes(payload.domain)) {
    return { ok: false, status: 400, errors: [`domain must be one of: ${COLLECTION_DOMAINS.join(', ')}.`] };
  }
  if (payload.status !== undefined && !COLLECTION_STATUSES.includes(payload.status)) {
    return { ok: false, status: 400, errors: [`status must be one of: ${COLLECTION_STATUSES.join(', ')}.`] };
  }
  if (payload.contentIds !== undefined && !Array.isArray(payload.contentIds)) {
    return { ok: false, status: 400, errors: ['contentIds must be an array of content IDs.'] };
  }

  const contentIds = Array.isArray(payload.contentIds)
    ? [...new Set(payload.contentIds.map((id) => String(id || '').trim()).filter(Boolean))]
    : [];
  if (contentIds.length > 30 || contentIds.some((id) => !/^[a-z0-9][a-z0-9._-]{0,119}$/i.test(id))) {
    return { ok: false, status: 400, errors: ['contentIds must contain at most 30 valid content IDs.'] };
  }
  if (contentIds.length > 0) {
    const curatedIds = new Set(CURATED_CONTENT_ITEMS.map((item) => String(item.contentId || '').trim()));
    const missing = [];
    for (const contentId of contentIds) {
      if (curatedIds.has(contentId)) continue;
      let existing = null;
      try {
        existing = await ContentItem.findOne({ contentId });
      } catch {
        existing = null;
      }
      if (!existing) missing.push(contentId);
    }
    if (missing.length > 0) {
      return { ok: false, status: 400, errors: [`Unknown content references: ${missing.join(', ')}.`] };
    }
  }
  let setting = null;
  try {
    setting = await PlatformSetting.findOne({ key: COLLECTIONS_SETTING_KEY });
  } catch {
    setting = null;
  }
  const plain = toPlain(setting);
  const current = Array.isArray(plain?.value) ? [...plain.value] : Array.isArray(plain?.items) ? [...plain.items] : [];
  const record = {
    collectionId,
    title,
    description: String(payload.description || '').trim().slice(0, 400),
    domain: payload.domain || 'self_care',
    badge: String(payload.badge || 'Curated').trim().slice(0, 40),
    contentIds,
    status: payload.status || 'draft',
    updatedAt: new Date().toISOString(),
  };
  const idx = current.findIndex((c) => c && c.collectionId === collectionId);
  if (idx >= 0) current[idx] = record;
  else current.push(record);
  await PlatformSetting.findOneAndUpdate(
    { key: COLLECTIONS_SETTING_KEY },
    { $set: { key: COLLECTIONS_SETTING_KEY, value: current, updatedAt: new Date() } },
    { upsert: true, new: true }
  );
  invalidatePublishedContentCache();
  return { ok: true, collection: record };
}

async function getPublishedCollections(options = {}) {
  const [published, allCollections] = await Promise.all([
    listPublishedContent(options),
    loadMergedCollections(options),
  ]);
  const byId = new Map(published.map((i) => [i.contentId, i]));
  return allCollections
    .filter((col) => col.status === 'published')
    .map((col) => {
      const items = (col.contentIds || []).map((id) => byId.get(id)).filter(Boolean);
      return {
        collectionId: col.collectionId,
        title: col.title,
        description: col.description,
        domain: col.domain,
        badge: col.badge,
        itemCount: items.length,
        sourceSystem: col.sourceSystem,
        items: items.map((i) => ({
          contentId: i.contentId,
          title: i.title,
          summary: i.summary,
          contentType: i.contentType,
          category: i.category,
          readingMinutes: i.readingMinutes,
        })),
      };
    })
    .filter((c) => c.itemCount > 0);
}

async function getRelatedContentForIngredient(ingredientId, ingredientName = '', limit = 6) {
  const published = await listPublishedContent();
  const idLower = String(ingredientId || '').trim().toLowerCase();
  const nameLower = String(ingredientName || '').trim().toLowerCase();
  return published
    .filter((item) => {
      if ((item.relatedIngredients || []).map((r) => String(r).toLowerCase()).includes(idLower)) return true;
      const hay = `${item.title} ${item.summary} ${item.body}`.toLowerCase();
      return (nameLower && nameLower.length >= 4 && hay.includes(nameLower)) || (idLower.length >= 5 && hay.includes(idLower.replace(/-/g, ' ')));
    })
    .slice(0, limit)
    .map((i) => ({
      contentId: i.contentId,
      title: i.title,
      summary: i.summary,
      category: i.category,
      domain: i.domain,
      contentType: i.contentType,
      readingMinutes: i.readingMinutes,
    }));
}

module.exports = {
  EDITORIAL_COLLECTIONS,
  invalidatePublishedContentCache,
  loadMergedCatalog,
  listPublishedContent,
  getPublishedContentByIdAsync,
  listAllCollections,
  upsertEditorialCollection,
  getPublishedCollections,
  getRelatedContentForIngredient,
};
