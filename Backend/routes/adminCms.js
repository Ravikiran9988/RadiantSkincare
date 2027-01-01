const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const { requireRole, ROLES } = require('../middleware/auth');
const logger = require('../utils/logger');

const User = require('../models/User1');
const ContentItem = require('../models/ContentItem');
const { CONTENT_TYPES, PUBLICATION_STATUSES, EVIDENCE_LEVELS } = require('../models/ContentItem');
const ContentVersion = require('../models/ContentVersion');
const CatalogProduct = require('../models/CatalogProduct');
const IngredientRecord = require('../models/IngredientRecord');
const ChallengeDefinition = require('../models/ChallengeDefinition');
const PlatformSetting = require('../models/PlatformSetting');
const AuditLog = require('../models/AuditLog');

const { requirePermission, requireAnyPermission, getEffectivePermissions } = require('../services/admin/permissions');
const { recordAuditEvent } = require('../services/admin/auditService');
const { buildSafeCsv } = require('../services/admin/csvUtils');
const {
  sanitizeCmsText,
  isValidContentTransition,
  pickAllowedPlatformSettings,
} = require('../services/admin/cmsSecurityService');
const {
  getProviderReadiness,
  invalidateAiAvailabilityCache,
} = require('../services/admin/aiAvailabilityService');
const { buildPlatformAnalytics } = require('../services/admin/analyticsService');
const {
  getUnifiedCatalog,
  getUnifiedProductById,
  invalidateCatalogCache,
  validateProductRecord,
} = require('../services/productIntelligence/catalogSchema');
const {
  EVIDENCE_LEVELS: ING_EVIDENCE_LEVELS,
  INGREDIENT_KB,
  getIngredientRecordById,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const { invalidateIngredientCache } = require('../services/productIntelligence/ingredientCatalogCache');
const {
  invalidatePublishedContentCache,
  listAllCollections,
  upsertEditorialCollection,
  listPublishedContent,
} = require('../services/engagement/contentCatalogService');
const AssistantFeedback = require('../models/AssistantFeedback');
const { getPool } = require('../db/pool');
const { buildKnowledgeCorpus } = require('../services/assistant/knowledgeBase/buildKnowledgeCorpus');
const { getImageRetentionDays } = require('../services/skin/imageValidationService');
const fs = require('node:fs');
const path = require('node:path');
const { CURATED_CHALLENGES } = require('../services/engagement/curatedChallenges');
const { ACHIEVEMENT_DEFINITIONS } = require('../services/engagement/achievementRules');
const learningRepo = require('../db/repositories/learningRepository');
const {
  getRagCoverage,
  listRagRecords,
  upsertRagRecord,
  reindexRagCorpus,
} = require('../services/admin/knowledgeAdminService');

const router = express.Router();
const cmsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(auth);
router.use(requireRole(ROLES.ADMIN));
router.use(cmsLimiter);

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function saveVersion(resourceType, resourceId, snapshot, req, changeSummary, publicationState = '') {
  try {
    const existing = await ContentVersion.find({ resourceType, resourceId }).sort({ versionNumber: -1 });
    const latestNum = Array.isArray(existing) && existing.length > 0 ? Number(existing[0].versionNumber || 0) : 0;
    return await ContentVersion.create({
      resourceType,
      resourceId: String(resourceId),
      versionNumber: latestNum + 1,
      editorId: req.user.id,
      editorRole: req.user.role,
      changeSummary: String(changeSummary || '').slice(0, 300),
      publicationState: String(publicationState || '').slice(0, 60),
      snapshot,
    });
  } catch (err) {
    logger.error('Failed to record content version', { resourceType, resourceId, message: err.message });
    return null;
  }
}

// ===========================================================================
// 1. CONTENT MANAGEMENT SYSTEM (CMS) + EDITORIAL WORKFLOW + VERSIONING
// ===========================================================================

router.get('/content', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && PUBLICATION_STATUSES.includes(req.query.status)) {
      filter.publicationStatus = req.query.status;
    }
    if (req.query.domain && ['skincare', 'haircare', 'ingredients', 'self_care'].includes(req.query.domain)) {
      filter.domain = req.query.domain;
    }
    const docs = await ContentItem.find(filter).sort({ updatedAt: -1 });
    const qLower = String(req.query.q || '').trim().toLowerCase();
    const items = (docs || [])
      .map(toPlain)
      .filter((i) => !qLower || i.title.toLowerCase().includes(qLower) || i.contentId.toLowerCase().includes(qLower));
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/cms/content failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load CMS content.' });
  }
});

router.post('/content', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const contentId = sanitizeCmsText(body.contentId || '', 80).replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
    const title = sanitizeCmsText(body.title || '', 180);
    const summary = sanitizeCmsText(body.summary || '', 400);
    const sanitizedBody = sanitizeCmsText(body.body || '', 12000);
    if (!contentId || !title || !summary || !sanitizedBody) {
      return res.status(400).json({ message: 'contentId, title, summary, and body are required.' });
    }
    const existing = await ContentItem.findOne({ contentId });
    if (existing) return res.status(409).json({ message: 'Content with this contentId already exists.' });

    const created = await ContentItem.create({
      contentId,
      title,
      summary,
      body: sanitizedBody,
      domain: ['skincare', 'haircare', 'ingredients', 'self_care'].includes(body.domain) ? body.domain : 'self_care',
      category: sanitizeCmsText(body.category || 'General', 80),
      topic: sanitizeCmsText(body.topic || '', 80),
      contentType: CONTENT_TYPES.includes(body.contentType) ? body.contentType : 'article',
      tags: Array.isArray(body.tags) ? body.tags.map((t) => sanitizeCmsText(t, 40)).filter(Boolean).slice(0, 15) : [],
      sourceReference: sanitizeCmsText(body.sourceReference || 'General cosmetic education', 240),
      evidenceLevel: EVIDENCE_LEVELS.includes(body.evidenceLevel) ? body.evidenceLevel : 'common_practice',
      authorAttribution: sanitizeCmsText(body.authorAttribution || 'RadiantSkincare Editorial', 120),
      publicationStatus: 'draft', // Always starts as draft; publishing requires separate permission/workflow
      reviewStatus: 'pending_review',
    });

    await saveVersion('content', contentId, toPlain(created), req, 'Initial draft created', 'draft');
    invalidatePublishedContentCache();
    await recordAuditEvent({
      eventType: 'cms.content.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'content',
      targetResourceId: contentId,
      result: 'success',
    });

    return res.status(201).json({ success: true, item: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/admin/cms/content failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create content draft.' });
  }
});

router.put('/content/:contentId', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const doc = await ContentItem.findOne({ contentId: req.params.contentId });
    if (!doc) return res.status(404).json({ message: 'Content item not found.' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.title !== undefined) doc.title = sanitizeCmsText(body.title, 180) || doc.title;
    if (body.summary !== undefined) doc.summary = sanitizeCmsText(body.summary, 400) || doc.summary;
    if (body.body !== undefined) doc.body = sanitizeCmsText(body.body, 12000) || doc.body;
    if (body.category !== undefined) doc.category = sanitizeCmsText(body.category, 80);
    if (body.sourceReference !== undefined) doc.sourceReference = sanitizeCmsText(body.sourceReference, 240);
    if (body.evidenceLevel !== undefined && EVIDENCE_LEVELS.includes(body.evidenceLevel)) {
      doc.evidenceLevel = body.evidenceLevel;
    }
    await doc.save();
    invalidatePublishedContentCache();
    await saveVersion('content', doc.contentId, toPlain(doc), req, body.changeSummary || 'Updated content', doc.publicationStatus);
    await recordAuditEvent({
      eventType: 'cms.content.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'content',
      targetResourceId: doc.contentId,
      result: 'success',
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('PUT /api/admin/cms/content/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update content item.' });
  }
});

router.post('/content/:contentId/status', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const { publicationStatus, reason = '' } = req.body || {};
    if (!PUBLICATION_STATUSES.includes(publicationStatus)) {
      return res.status(400).json({ message: `publicationStatus must be one of: ${PUBLICATION_STATUSES.join(', ')}` });
    }
    const perms = req.user.effectivePermissions || [];
    if (publicationStatus === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish.' });
    }
    if (publicationStatus === 'archived' && !perms.includes('admin.content.archive') && !perms.includes('admin.content.update')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.archive permission required to archive.' });
    }
    const doc = await ContentItem.findOne({ contentId: req.params.contentId });
    if (!doc) return res.status(404).json({ message: 'Content item not found.' });
    if (!isValidContentTransition(doc.publicationStatus, publicationStatus)) {
      return res.status(400).json({ message: 'Invalid editorial workflow transition.' });
    }
    doc.publicationStatus = publicationStatus;
    if (publicationStatus === 'published') {
      doc.reviewStatus = 'approved';
      doc.lastReviewedAt = new Date().toISOString().slice(0, 10);
    }
    await doc.save();
    invalidatePublishedContentCache();
    await saveVersion('content', doc.contentId, toPlain(doc), req, reason || `Status → ${publicationStatus}`, publicationStatus);
    await recordAuditEvent({
      eventType: `cms.content.${publicationStatus}`,
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'content',
      targetResourceId: doc.contentId,
      result: 'success',
      reason,
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('POST /api/admin/cms/content/:id/status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update content status.' });
  }
});

router.get('/versions/:resourceType/:resourceId', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const docs = await ContentVersion.find({
      resourceType: req.params.resourceType,
      resourceId: req.params.resourceId,
    }).sort({ versionNumber: -1 });
    return res.json({ success: true, items: (docs || []).map(toPlain) });
  } catch (err) {
    logger.error('GET /api/admin/cms/versions failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load version history.' });
  }
});

router.post('/versions/:resourceType/:resourceId/:versionNumber/restore', requireRole(ROLES.ADMIN), async (req, res) => {
  try {
    const resourceType = String(req.params.resourceType || '').trim();
    const resourceId = String(req.params.resourceId || '').trim();
    const versionNumber = Number(req.params.versionNumber);
    if (!Number.isInteger(versionNumber) || versionNumber < 1) {
      return res.status(400).json({ message: 'Valid versionNumber is required.' });
    }
    const permByType = {
      content: 'admin.content.update',
      learning_course: 'admin.content.update',
      learning_lesson: 'admin.content.update',
      product: 'admin.products.update',
      ingredient: 'admin.ingredients.update',
      challenge: 'admin.challenges.manage',
    };
    const requiredPerm = permByType[resourceType];
    if (!requiredPerm) {
      return res.status(400).json({ message: 'Unsupported versioned resourceType.' });
    }
    const dbUser = await User.findById(req.user.id).select('role isSuspended adminPermissions adminPermissionsConfigured');
    if (!dbUser || dbUser.isSuspended || dbUser.role !== ROLES.ADMIN) {
      return res.status(403).json({ message: 'Forbidden: admin account is unavailable or suspended.' });
    }
    const perms = getEffectivePermissions(dbUser);
    if (!perms.includes(requiredPerm)) {
      return res.status(403).json({ message: `Forbidden: ${requiredPerm} permission required.` });
    }

    const versionDoc = await ContentVersion.findOne({ resourceType, resourceId, versionNumber });
    if (!versionDoc || !versionDoc.snapshot) {
      return res.status(404).json({ message: 'Requested version snapshot not found.' });
    }
    const snap = toPlain(versionDoc.snapshot);

    let restored = null;
    if (resourceType === 'content') {
      const doc = await ContentItem.findOne({ contentId: resourceId });
      if (!doc) return res.status(404).json({ message: 'Content item not found.' });
      doc.title = sanitizeCmsText(snap.title || doc.title, 180) || doc.title;
      doc.summary = sanitizeCmsText(snap.summary || doc.summary, 400) || doc.summary;
      doc.body = sanitizeCmsText(snap.body || doc.body, 12000) || doc.body;
      if (snap.category) doc.category = sanitizeCmsText(snap.category, 80);
      if (snap.sourceReference) doc.sourceReference = sanitizeCmsText(snap.sourceReference, 240);
      if (snap.evidenceLevel && EVIDENCE_LEVELS.includes(snap.evidenceLevel)) doc.evidenceLevel = snap.evidenceLevel;
      if (snap.publicationStatus && PUBLICATION_STATUSES.includes(snap.publicationStatus)) {
        doc.publicationStatus =
          snap.publicationStatus === 'published' && !perms.includes('admin.content.publish')
            ? 'review_needed'
            : snap.publicationStatus;
      }
      await doc.save();
      invalidatePublishedContentCache();
      restored = toPlain(doc);
    } else if (resourceType === 'product') {
      const prodCode = resourceId.toUpperCase();
      let doc = await CatalogProduct.findOne({ productId: prodCode });
      if (!doc) doc = new CatalogProduct({ productId: prodCode });
      doc.productName = sanitizeCmsText(snap.productName || doc.productName || prodCode, 180);
      doc.description = sanitizeCmsText(snap.description || '', 1500);
      doc.category = sanitizeCmsText(snap.category || doc.category || 'General', 80);
      doc.subcategory = sanitizeCmsText(snap.subcategory || doc.subcategory || '', 80) || null;
      doc.formulationType = sanitizeCmsText(snap.formulationType || doc.formulationType || '', 80) || null;
      doc.texture = sanitizeCmsText(snap.texture || doc.texture || '', 40) || null;
      doc.domain = ['skincare', 'haircare'].includes(snap.domain) ? snap.domain : doc.domain || 'skincare';
      if (Array.isArray(snap.keyIngredients)) doc.keyIngredients = snap.keyIngredients.slice(0, 25);
      if (Array.isArray(snap.skinTypes)) doc.skinTypes = snap.skinTypes;
      if (Array.isArray(snap.hairTypes)) doc.hairTypes = snap.hairTypes;
      if (Array.isArray(snap.porosities)) doc.porosities = snap.porosities;
      if (Array.isArray(snap.scalpTypes)) doc.scalpTypes = snap.scalpTypes;
      if (Array.isArray(snap.concerns)) doc.concerns = snap.concerns;
      if (snap.usageInstructions !== undefined) doc.usageInstructions = snap.usageInstructions;
      if (snap.usageFrequency !== undefined) doc.usageFrequency = snap.usageFrequency;
      if (snap.precautions !== undefined) doc.precautions = snap.precautions;
      if (snap.patchTestGuidance !== undefined) doc.patchTestGuidance = snap.patchTestGuidance;
      if (Array.isArray(snap.limitations)) doc.limitations = snap.limitations;
      if (snap.dataSource !== undefined) doc.dataSource = snap.dataSource;
      doc.archived = Boolean(snap.archived);
      await doc.save();
      invalidateCatalogCache();
      restored = toPlain(doc);
    } else if (resourceType === 'ingredient') {
      const ingId = resourceId.toLowerCase();
      let doc = await IngredientRecord.findOne({ id: ingId });
      if (!doc) doc = new IngredientRecord({ id: ingId });

      // Restore the complete versioned ingredient record, not just its summary fields.
      const sourceCheck = validateHttpSources(Array.isArray(snap.sources) ? snap.sources : []);
      if (!sourceCheck.valid) {
        return res.status(400).json({ message: 'The stored ingredient version contains invalid source references.' });
      }
      const linkedProductIds = Array.isArray(snap.linkedProductIds)
        ? [...new Set(snap.linkedProductIds.map((p) => String(p || '').trim().toUpperCase()).filter(Boolean))].slice(0, 30)
        : [];
      if (linkedProductIds.length > 0) {
        const catalog = await getUnifiedCatalog({ includeDb: true, includeArchived: true });
        const validProductIds = new Set(catalog.map((p) => String(p.productId || '').toUpperCase()));
        const broken = linkedProductIds.filter((id) => !validProductIds.has(id));
        if (broken.length > 0) {
          return res.status(400).json({ message: `Cannot restore ingredient version because product references are missing: ${broken.join(', ')}.` });
        }
      }

      doc.name = sanitizeCmsText(snap.name || doc.name || ingId, 120);
      doc.inciName = sanitizeCmsText(snap.inciName || snap.name || doc.inciName || ingId, 160);
      doc.commonNames = Array.isArray(snap.commonNames) ? snap.commonNames.slice(0, 10) : [doc.name];
      doc.aliases = Array.isArray(snap.aliases) ? snap.aliases.slice(0, 20) : [];
      doc.category = sanitizeCmsText(snap.category || doc.category || 'General', 80);
      doc.subcategory = sanitizeCmsText(snap.subcategory || snap.category || 'General', 80);
      doc.domain = ['skincare', 'haircare', 'both'].includes(snap.domain) ? snap.domain : 'both';
      doc.ingredientType = sanitizeCmsText(snap.ingredientType || 'other', 40);
      doc.cosmeticFunctions = Array.isArray(snap.cosmeticFunctions) ? snap.cosmeticFunctions.slice(0, 10) : [];
      doc.simpleExplanation = sanitizeCmsText(snap.simpleExplanation || snap.generalFunction || '', 500);
      doc.generalFunction = doc.simpleExplanation;
      doc.technicalDescription = sanitizeCmsText(snap.technicalDescription || '', 1000);
      doc.formulationContext = sanitizeCmsText(snap.formulationContext || '', 600);
      doc.usageGuidance = sanitizeCmsText(snap.usageGuidance || '', 600);
      doc.precautions = Array.isArray(snap.precautions)
        ? snap.precautions.map((p) => sanitizeCmsText(p, 240)).filter(Boolean).slice(0, 10)
        : sanitizeCmsText(snap.precautions || '', 500);
      doc.limitations = Array.isArray(snap.limitations)
        ? snap.limitations.map((p) => sanitizeCmsText(p, 240)).filter(Boolean).slice(0, 10)
        : [];
      doc.evidenceLevel = ING_EVIDENCE_LEVELS.includes(snap.evidenceLevel)
        ? snap.evidenceLevel
        : 'insufficient_information';
      doc.sourceReference = sanitizeCmsText(snap.sourceReference || 'Pending verification', 240);
      doc.sources = sourceCheck.sources || [];
      doc.relatedIngredients = Array.isArray(snap.relatedIngredients) ? snap.relatedIngredients.slice(0, 12) : [];
      doc.linkedProductIds = linkedProductIds;
      doc.verificationStatus = ['verified_reference', 'reference_curated', 'limited_review'].includes(snap.verificationStatus)
        ? snap.verificationStatus
        : 'limited_review';
      doc.lastReviewedAt = snap.lastReviewedAt || null;
      doc.archived = Boolean(snap.archived);
      doc.status = doc.archived ? 'archived' : (snap.status === 'draft' ? 'draft' : 'published');
      await doc.save();
      invalidateIngredientCache();
      restored = toPlain(doc);
    } else if (resourceType === 'challenge') {
      let doc = await ChallengeDefinition.findOne({ challengeId: resourceId });
      if (!doc) doc = new ChallengeDefinition({ challengeId: resourceId });
      doc.title = sanitizeCmsText(snap.title || doc.title || resourceId, 160);
      doc.description = sanitizeCmsText(snap.description || '', 800);
      doc.category = ['skincare', 'haircare', 'self_care'].includes(snap.category) ? snap.category : 'skincare';
      doc.durationDays = Number.isInteger(Number(snap.durationDays)) ? Number(snap.durationDays) : 7;
      doc.completionCriteria = sanitizeCmsText(snap.completionCriteria || '', 300);
      doc.publicationStatus = ['published', 'draft', 'archived'].includes(snap.publicationStatus)
        ? snap.publicationStatus
        : 'draft';
      await doc.save();
      invalidatePublishedContentCache();
      restored = toPlain(doc);
    } else if (resourceType === 'learning_course') {
      const updated = await learningRepo.adminUpdateCourse(resourceId, {
        title: snap.title,
        academy: snap.academy,
        summary: snap.summary,
        overview: snap.overview,
        category: snap.category,
        difficulty: snap.difficulty,
        estimatedMinutes: snap.estimatedMinutes,
        learningObjectives: snap.learningObjectives,
        topicTags: snap.topicTags,
        sources: snap.sources,
        relatedCourseCodes: snap.relatedCourseCodes,
        featured: snap.featured,
      });
      if (updated.notFound) return res.status(404).json({ message: 'Learning course not found.' });
      if (snap.status && ['draft', 'review_needed', 'published', 'archived'].includes(snap.status)) {
        const nextStatus =
          snap.status === 'published' && !perms.includes('admin.content.publish')
            ? 'review_needed'
            : snap.status;
        const statusRes = await learningRepo.adminSetCourseStatus(resourceId, nextStatus);
        restored = statusRes.course || updated.course;
      } else {
        restored = updated.course;
      }
    } else if (resourceType === 'learning_lesson') {
      const updated = await learningRepo.adminCreateOrUpdateLesson(
        {
          title: snap.title,
          summary: snap.summary,
          body: snap.body,
          sections: snap.sections,
          sources: snap.sources,
          glossaryTerms: snap.glossaryTerms,
          estimatedMinutes: snap.estimatedMinutes,
          status:
            snap.status === 'published' && !perms.includes('admin.content.publish')
              ? 'draft'
              : snap.status,
        },
        resourceId
      );
      if (updated.notFound) return res.status(404).json({ message: 'Learning lesson not found.' });
      restored = updated.lesson;
    }

    await saveVersion(
      resourceType,
      resourceId,
      restored,
      req,
      `Restored from v${versionNumber}`,
      restored?.publicationStatus || restored?.verificationStatus || (restored?.archived ? 'archived' : 'active')
    );
    await recordAuditEvent({
      eventType: 'cms.version.restored',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: resourceType,
      targetResourceId: resourceId,
      result: 'success',
      reason: `Restored from v${versionNumber}`,
    });

    return res.json({ success: true, restoredFromVersion: versionNumber, item: restored });
  } catch (err) {
    logger.error('POST /api/admin/cms/versions/:type/:id/:ver/restore failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to restore version.' });
  }
});

// ===========================================================================
// 2. PRODUCT CATALOGUE MANAGEMENT (Reuses Task 05 CatalogProduct)
// ===========================================================================

router.get('/products', requirePermission('admin.products.view'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.domain && ['skincare', 'haircare'].includes(req.query.domain)) filter.domain = req.query.domain;
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    const [docs, unified] = await Promise.all([
      CatalogProduct.find(filter).sort({ updatedAt: -1 }),
      getUnifiedCatalog({ includeArchived: true }).catch(() => []),
    ]);

    const qLower = String(req.query.q || '').trim().toLowerCase();
    let referenceItems = [];
    if (req.query.includeReference === 'true') {
      referenceItems = unified
        .filter((p) => (!filter.domain || p.domain === filter.domain) && (!filter.verificationStatus || p.verificationStatus === filter.verificationStatus))
        .filter((p) => !qLower || `${p.productId} ${p.productName} ${p.category} ${p.subcategory || ''} ${(p.keyIngredients || []).join(' ')}`.toLowerCase().includes(qLower))
        .slice(0, 40);
    }

    return res.json({
      success: true,
      items: (docs || []).map(toPlain),
      referenceItems,
      unifiedCatalogCount: unified.length,
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load managed products.' });
  }
});

router.post('/products', requirePermission('admin.products.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const validation = validateProductRecord(body);
    if (!validation.valid) {
      return res.status(400).json({ message: 'Invalid product record', errors: validation.errors });
    }
    if (body.verificationStatus === 'verified' && !body.dataSource) {
      return res.status(400).json({ message: 'Verified products must include a dataSource/source reference.' });
    }
    const existing = await CatalogProduct.findOne({ productId: body.productId.trim().toUpperCase() });
    if (existing) return res.status(409).json({ message: 'Product ID already exists.' });

    const created = await CatalogProduct.create({
      ...body,
      productId: body.productId.trim().toUpperCase(),
      productName: sanitizeCmsText(body.productName, 180),
      description: sanitizeCmsText(body.description || '', 1500),
      subcategory: body.subcategory ? sanitizeCmsText(body.subcategory, 80) : sanitizeCmsText(body.category || '', 80),
      formulationType: body.formulationType ? sanitizeCmsText(body.formulationType, 80) : 'Formulation reference',
      texture: body.texture ? sanitizeCmsText(body.texture, 40) : 'Formulation',
      usageInstructions: body.usageInstructions ? sanitizeCmsText(body.usageInstructions, 800) : null,
      usageFrequency: body.usageFrequency ? sanitizeCmsText(body.usageFrequency, 80) : null,
      routineTiming: body.routineTiming ? sanitizeCmsText(body.routineTiming, 60) : null,
      precautions: body.precautions ? sanitizeCmsText(body.precautions, 800) : null,
      patchTestGuidance: body.patchTestGuidance ? sanitizeCmsText(body.patchTestGuidance, 400) : null,
      limitations: Array.isArray(body.limitations)
        ? body.limitations.map((l) => sanitizeCmsText(l, 240)).filter(Boolean).slice(0, 8)
        : [],
      dataSource: sanitizeCmsText(body.dataSource || 'Admin CMS / Unified Catalogue', 240),
      brand: body.brand ? sanitizeCmsText(body.brand, 140) : null,
      verificationStatus: body.verificationStatus === 'verified' ? 'unverified' : body.verificationStatus || 'formulation_reference',
      archived: false,
    });
    invalidateCatalogCache();

    await saveVersion('product', created.productId, toPlain(created), req, 'Product created', created.verificationStatus);
    await recordAuditEvent({
      eventType: 'cms.product.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'product',
      targetResourceId: created.productId,
      result: 'success',
    });
    return res.status(201).json({ success: true, item: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/admin/cms/products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create product record.' });
  }
});

router.put('/products/:productId', requirePermission('admin.products.update'), async (req, res) => {
  try {
    const prodCode = String(req.params.productId || '').trim().toUpperCase();
    let doc = await CatalogProduct.findOne({ productId: prodCode });
    if (!doc) {
      const refProd = await getUnifiedProductById(prodCode, { includeArchived: true, includeDb: false });
      if (!refProd) return res.status(404).json({ message: 'Product not found.' });
      // Keep the canonical reference in memory until validation succeeds.
      // Rejected edits must not leave behind partially materialized DB overrides.
      doc = new CatalogProduct({ ...refProd, productId: prodCode });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const candidate = {
      ...toPlain(doc),
      ...body,
      productId: prodCode,
    };
    const validation = validateProductRecord(candidate);
    if (!validation.valid) {
      return res.status(400).json({ message: 'Invalid product update', errors: validation.errors });
    }
    if (body.verificationStatus === 'verified' && !candidate.dataSource) {
      return res.status(400).json({ message: 'Verified products must include a dataSource/source reference.' });
    }

    if (body.productName !== undefined) doc.productName = sanitizeCmsText(body.productName, 180) || doc.productName;
    if (body.description !== undefined) doc.description = sanitizeCmsText(body.description, 1500);
    if (body.domain !== undefined && ['skincare', 'haircare'].includes(body.domain)) doc.domain = body.domain;
    if (body.category !== undefined) doc.category = sanitizeCmsText(body.category, 80) || doc.category;
    if (body.subcategory !== undefined) doc.subcategory = sanitizeCmsText(body.subcategory || '', 80) || null;
    if (body.formulationType !== undefined) doc.formulationType = sanitizeCmsText(body.formulationType || '', 80) || null;
    if (body.texture !== undefined) doc.texture = sanitizeCmsText(body.texture || '', 40) || null;
    if (body.routineTiming !== undefined) doc.routineTiming = sanitizeCmsText(body.routineTiming || '', 60) || null;
    if (body.usageFrequency !== undefined) doc.usageFrequency = sanitizeCmsText(body.usageFrequency || '', 80) || null;
    if (body.usageInstructions !== undefined) doc.usageInstructions = sanitizeCmsText(body.usageInstructions || '', 800) || null;
    if (body.precautions !== undefined) doc.precautions = sanitizeCmsText(body.precautions || '', 800) || null;
    if (body.patchTestGuidance !== undefined) doc.patchTestGuidance = sanitizeCmsText(body.patchTestGuidance || '', 400) || null;
    if (Array.isArray(body.limitations)) {
      doc.limitations = body.limitations.map((l) => sanitizeCmsText(l, 240)).filter(Boolean).slice(0, 8);
    }
    if (body.dataSource !== undefined) doc.dataSource = sanitizeCmsText(body.dataSource || '', 240) || doc.dataSource;
    if (body.brand !== undefined) doc.brand = body.brand ? sanitizeCmsText(body.brand, 140) : null;
    if (body.isEverydayEssential !== undefined) doc.isEverydayEssential = Boolean(body.isEverydayEssential);
    if (body.tips !== undefined) doc.tips = sanitizeCmsText(body.tips || '', 600) || null;
    if (body.beginnerFriendly !== undefined) doc.beginnerFriendly = Boolean(body.beginnerFriendly);
    if (Array.isArray(body.keyIngredients)) {
      doc.keyIngredients = body.keyIngredients.map((i) => sanitizeCmsText(i, 120)).filter(Boolean).slice(0, 25);
    }
    if (Array.isArray(body.skinTypes)) {
      doc.skinTypes = body.skinTypes.map((s) => sanitizeCmsText(s, 40)).filter(Boolean).slice(0, 10);
    }
    if (Array.isArray(body.hairTypes)) {
      doc.hairTypes = body.hairTypes.map((s) => sanitizeCmsText(s, 40)).filter(Boolean).slice(0, 10);
    }
    if (Array.isArray(body.porosities)) {
      doc.porosities = body.porosities.map((s) => sanitizeCmsText(s, 24)).filter(Boolean).slice(0, 5);
    }
    if (Array.isArray(body.scalpTypes)) {
      doc.scalpTypes = body.scalpTypes.map((s) => sanitizeCmsText(s, 40)).filter(Boolean).slice(0, 10);
    }
    if (Array.isArray(body.concerns)) {
      doc.concerns = body.concerns.map((s) => sanitizeCmsText(s, 80)).filter(Boolean).slice(0, 20);
    }
    if (body.verificationStatus && body.verificationStatus !== 'verified') {
      doc.verificationStatus = body.verificationStatus;
    }

    await doc.save();
    invalidateCatalogCache();
    await saveVersion('product', prodCode, toPlain(doc), req, sanitizeCmsText(body.changeSummary || 'Updated product record', 200), doc.verificationStatus);
    await recordAuditEvent({
      eventType: 'cms.product.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'product',
      targetResourceId: prodCode,
      result: 'success',
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('PUT /api/admin/cms/products/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update product record.' });
  }
});

router.post('/products/:productId/verify', requirePermission('admin.products.publish'), async (req, res) => {
  try {
    const prodCode = String(req.params.productId || '').trim().toUpperCase();
    const { verificationStatus = 'formulation_reference', verificationNote = '', dataSource } = req.body || {};
    if (!['formulation_reference', 'verified', 'unverified'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Invalid verificationStatus value.' });
    }
    let doc = await CatalogProduct.findOne({ productId: prodCode });
    if (!doc) {
      const refProd = await getUnifiedProductById(prodCode, { includeArchived: true, includeDb: false });
      if (!refProd) return res.status(404).json({ message: 'Product not found.' });
      doc = await CatalogProduct.create({ ...refProd, productId: prodCode });
    }
    if (verificationStatus === 'verified' && !doc.brand) {
      return res.status(400).json({ message: 'Retail verified status requires a brand name on the product record.' });
    }
    const resolvedSource = sanitizeCmsText(dataSource || doc.dataSource || '', 240);
    if (!resolvedSource) {
      return res.status(400).json({ message: 'Verification requires a non-empty dataSource attribution.' });
    }
    doc.verificationStatus = verificationStatus;
    doc.dataSource = resolvedSource;
    doc.verificationNote = sanitizeCmsText(verificationNote || 'Reviewed and verified by administrator.', 300);
    doc.verifiedBy = req.user.id;
    doc.lastVerifiedAt = new Date().toISOString().slice(0, 10);
    await doc.save();
    invalidateCatalogCache();

    await saveVersion('product', prodCode, toPlain(doc), req, doc.verificationNote, verificationStatus);
    await recordAuditEvent({
      eventType: 'cms.product.verified',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'product',
      targetResourceId: prodCode,
      result: 'success',
      reason: doc.verificationNote,
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('POST /api/admin/cms/products/:id/verify failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to verify product record.' });
  }
});

router.post('/products/:productId/archive', requirePermission('admin.products.archive'), async (req, res) => {
  try {
    const prodCode = String(req.params.productId || '').trim().toUpperCase();
    const { archived = true, reason = '' } = req.body || {};
    let doc = await CatalogProduct.findOne({ productId: prodCode });
    if (!doc) {
      const refProd = await getUnifiedProductById(prodCode, { includeArchived: true, includeDb: false });
      if (!refProd) return res.status(404).json({ message: 'Product not found.' });
      doc = await CatalogProduct.create({ ...refProd, productId: prodCode });
    }
    doc.archived = Boolean(archived);
    doc.status = doc.archived ? 'archived' : 'published';
    await doc.save();
    invalidateCatalogCache();

    await saveVersion('product', prodCode, toPlain(doc), req, sanitizeCmsText(reason || (doc.archived ? 'Product archived' : 'Product restored'), 200), doc.status);
    await recordAuditEvent({
      eventType: doc.archived ? 'cms.product.archived' : 'cms.product.restored',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'product',
      targetResourceId: prodCode,
      result: 'success',
      reason: sanitizeCmsText(reason, 200),
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('POST /api/admin/cms/products/:id/archive failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update product archive state.' });
  }
});

// ===========================================================================
// 3. INGREDIENT KB MANAGEMENT (Reuses Task 05 IngredientRecord)
// ===========================================================================

function validateHttpSources(rawSources) {
  if (rawSources === undefined) return { valid: true, sources: undefined };
  if (!Array.isArray(rawSources)) {
    return { valid: false, error: 'sources must be an array of source objects.' };
  }
  const clean = [];
  for (const s of rawSources.slice(0, 12)) {
    if (!s || typeof s !== 'object') continue;
    const title = sanitizeCmsText(s.title || '', 200);
    const publisher = sanitizeCmsText(s.publisher || '', 160);
    const url = String(s.url || '').trim();
    if (!title) {
      return { valid: false, error: 'Each source reference must include a title.' };
    }
    if (url) {
      try {
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          return { valid: false, error: `Source URL must use http or https: ${url}` };
        }
      } catch {
        return { valid: false, error: `Invalid source URL: ${url}` };
      }
    }
    clean.push({
      title,
      publisher,
      url: url || null,
      ...(s.date ? { date: sanitizeCmsText(s.date, 40) } : {}),
      ...(s.note ? { note: sanitizeCmsText(s.note, 300) } : {}),
    });
  }
  return { valid: true, sources: clean };
}

router.get('/ingredients', requirePermission('admin.ingredients.view'), async (req, res) => {
  try {
    const docs = await IngredientRecord.find({}).sort({ updatedAt: -1 });
    const dbItems = (docs || []).map(toPlain);
    const includeRef = String(req.query.includeReference || '').toLowerCase() === 'true';
    const qLower = String(req.query.q || '').trim().toLowerCase();

    let items = dbItems;
    if (includeRef) {
      const dbIds = new Set(dbItems.map((i) => String(i.id || '').toLowerCase()));
      const refMatches = INGREDIENT_KB.filter((r) => !dbIds.has(r.id)).map((r) => ({
        ...r,
        isReferenceOnly: true,
        archived: false,
      }));
      items = [...dbItems, ...refMatches];
    }
    if (qLower) {
      items = items.filter((i) =>
        `${i.id} ${i.name} ${i.inciName || ''} ${i.category || ''} ${(i.aliases || []).join(' ')}`
          .toLowerCase()
          .includes(qLower)
      );
    }
    return res.json({
      success: true,
      items: includeRef ? items.slice(0, 60) : items,
      totalMatches: items.length,
      curatedKbCount: INGREDIENT_KB.length,
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredient records.' });
  }
});

router.post('/ingredients', requirePermission('admin.ingredients.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const id = sanitizeCmsText(body.id || '', 80).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const name = sanitizeCmsText(body.name || '', 120);
    const inciName = sanitizeCmsText(body.inciName || name, 160);
    const generalFunction = sanitizeCmsText(body.simpleExplanation || body.generalFunction || '', 500);
    if (!id || !name || !body.category) {
      return res.status(400).json({ message: 'id, name, and category are required.' });
    }
    if (!generalFunction) {
      return res.status(400).json({ message: 'An essential plain-language description (generalFunction / simpleExplanation) is required.' });
    }
    const existing = await IngredientRecord.findOne({ id });
    if (existing || getIngredientRecordById(id)) {
      return res.status(409).json({ message: 'Ingredient ID already exists in database or canonical KB.' });
    }
    const inciLower = inciName.toLowerCase();
    const inciConflict = INGREDIENT_KB.find((r) => String(r.inciName || '').toLowerCase() === inciLower);
    if (inciConflict) {
      return res.status(409).json({ message: `Duplicate INCI mapping: "${inciName}" already belongs to ${inciConflict.id}.` });
    }

    const aliases = Array.isArray(body.aliases)
      ? [...new Set(body.aliases.map((a) => sanitizeCmsText(a, 80).toLowerCase()).filter(Boolean))].slice(0, 20)
      : [];
    const aliasConflict = INGREDIENT_KB.find((r) =>
      (r.aliases || []).some((a) => aliases.includes(String(a).toLowerCase()))
    );
    if (aliasConflict) {
      return res.status(409).json({ message: `Alias conflicts with existing ingredient "${aliasConflict.id}".` });
    }

    const evLevel = ING_EVIDENCE_LEVELS.includes(body.evidenceLevel)
      ? body.evidenceLevel
      : 'insufficient_information';
    const srcCheck = validateHttpSources(body.sources);
    if (!srcCheck.valid) return res.status(400).json({ message: srcCheck.error });

    const linkedProductIds = Array.isArray(body.linkedProductIds)
      ? [...new Set(body.linkedProductIds.map((p) => String(p || '').trim().toUpperCase()).filter(Boolean))].slice(0, 30)
      : [];
    if (linkedProductIds.length > 0) {
      const cat = await getUnifiedCatalog({ includeDb: true });
      const validSet = new Set(cat.map((p) => p.productId.toUpperCase()));
      const broken = linkedProductIds.filter((pid) => !validSet.has(pid));
      if (broken.length > 0) {
        return res.status(400).json({ message: `Broken product reference(s): ${broken.join(', ')}` });
      }
    }

    const created = await IngredientRecord.create({
      id,
      name,
      inciName,
      commonNames: Array.isArray(body.commonNames) ? body.commonNames.map((n) => sanitizeCmsText(n, 80)).filter(Boolean).slice(0, 10) : [name],
      aliases,
      category: sanitizeCmsText(body.category, 80),
      subcategory: sanitizeCmsText(body.subcategory || body.category, 80),
      domain: ['skincare', 'haircare', 'both'].includes(body.domain) ? body.domain : 'both',
      ingredientType: sanitizeCmsText(body.ingredientType || 'other', 40),
      cosmeticFunctions: Array.isArray(body.cosmeticFunctions)
        ? body.cosmeticFunctions.map((f) => sanitizeCmsText(f, 80)).filter(Boolean).slice(0, 10)
        : [sanitizeCmsText(body.category, 80)],
      simpleExplanation: generalFunction,
      generalFunction,
      technicalDescription: sanitizeCmsText(body.technicalDescription || '', 1000),
      formulationContext: sanitizeCmsText(body.formulationContext || '', 600),
      usageGuidance: sanitizeCmsText(body.usageGuidance || '', 600),
      precautions: Array.isArray(body.precautions)
        ? body.precautions.map((p) => sanitizeCmsText(p, 240)).filter(Boolean)
        : sanitizeCmsText(body.precautions || '', 500),
      limitations: Array.isArray(body.limitations)
        ? body.limitations.map((l) => sanitizeCmsText(l, 240)).filter(Boolean).slice(0, 10)
        : [],
      evidenceLevel: evLevel,
      sourceReference: sanitizeCmsText(body.sourceReference || 'Pending verification', 240),
      sources: srcCheck.sources || [],
      relatedIngredients: Array.isArray(body.relatedIngredients)
        ? body.relatedIngredients.map((r) => String(r || '').trim().toLowerCase()).filter(Boolean).slice(0, 12)
        : [],
      linkedProductIds,
      verificationStatus: ['verified_reference', 'reference_curated', 'limited_review'].includes(body.verificationStatus)
        ? body.verificationStatus
        : 'limited_review',
      lastReviewedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
      archived: false,
    });
    invalidateIngredientCache();

    await saveVersion('ingredient', id, toPlain(created), req, 'Ingredient created', created.evidenceLevel);
    await recordAuditEvent({
      eventType: 'cms.ingredient.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'ingredient',
      targetResourceId: id,
      result: 'success',
    });
    return res.status(201).json({ success: true, item: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/admin/cms/ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create ingredient record.' });
  }
});

router.put('/ingredients/:id', requirePermission('admin.ingredients.update'), async (req, res) => {
  try {
    const ingId = String(req.params.id || '').trim().toLowerCase();
    let doc = await IngredientRecord.findOne({ id: ingId });
    if (!doc) {
      const refIng = getIngredientRecordById(ingId);
      if (!refIng) return res.status(404).json({ message: 'Ingredient not found.' });
      // Keep canonical records in memory until all update fields have passed validation.
      doc = new IngredientRecord({ ...refIng, id: ingId, archived: false });
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.sources !== undefined) {
      const srcCheck = validateHttpSources(body.sources);
      if (!srcCheck.valid) return res.status(400).json({ message: srcCheck.error });
      doc.sources = srcCheck.sources;
    }
    if (body.name !== undefined) doc.name = sanitizeCmsText(body.name, 120) || doc.name;
    if (body.inciName !== undefined) doc.inciName = sanitizeCmsText(body.inciName, 160) || doc.inciName;
    if (body.category !== undefined) doc.category = sanitizeCmsText(body.category, 80) || doc.category;
    if (body.subcategory !== undefined) doc.subcategory = sanitizeCmsText(body.subcategory, 80);
    if (body.domain !== undefined && ['skincare', 'haircare', 'both'].includes(body.domain)) doc.domain = body.domain;
    if (body.simpleExplanation !== undefined || body.generalFunction !== undefined) {
      const desc = sanitizeCmsText(body.simpleExplanation ?? body.generalFunction, 500);
      if (!desc) return res.status(400).json({ message: 'Description cannot be empty.' });
      doc.simpleExplanation = desc;
      doc.generalFunction = desc;
    }
    if (body.technicalDescription !== undefined) doc.technicalDescription = sanitizeCmsText(body.technicalDescription, 1000);
    if (body.formulationContext !== undefined) doc.formulationContext = sanitizeCmsText(body.formulationContext, 600);
    if (body.usageGuidance !== undefined) doc.usageGuidance = sanitizeCmsText(body.usageGuidance, 600);
    if (body.precautions !== undefined) {
      doc.precautions = Array.isArray(body.precautions)
        ? body.precautions.map((p) => sanitizeCmsText(p, 240)).filter(Boolean)
        : sanitizeCmsText(body.precautions, 500);
    }
    if (body.limitations !== undefined && Array.isArray(body.limitations)) {
      doc.limitations = body.limitations.map((l) => sanitizeCmsText(l, 240)).filter(Boolean).slice(0, 10);
    }
    if (body.evidenceLevel !== undefined && ING_EVIDENCE_LEVELS.includes(body.evidenceLevel)) {
      doc.evidenceLevel = body.evidenceLevel;
    }
    if (body.verificationStatus !== undefined && ['verified_reference', 'reference_curated', 'limited_review'].includes(body.verificationStatus)) {
      doc.verificationStatus = body.verificationStatus;
    }
    if (body.sourceReference !== undefined) doc.sourceReference = sanitizeCmsText(body.sourceReference, 240);
    if (Array.isArray(body.cosmeticFunctions)) {
      doc.cosmeticFunctions = body.cosmeticFunctions.map((f) => sanitizeCmsText(f, 80)).filter(Boolean).slice(0, 10);
    }
    if (Array.isArray(body.relatedIngredients)) {
      doc.relatedIngredients = body.relatedIngredients.map((r) => String(r || '').trim().toLowerCase()).filter(Boolean).slice(0, 12);
    }
    if (Array.isArray(body.aliases)) {
      const nextAliases = [...new Set(body.aliases.map((a) => sanitizeCmsText(a, 80).toLowerCase()).filter(Boolean))].slice(0, 20);
      const conflict = INGREDIENT_KB.find(
        (r) => r.id !== ingId && (r.aliases || []).some((a) => nextAliases.includes(String(a).toLowerCase()))
      );
      if (conflict) {
        return res.status(409).json({ message: `Alias conflicts with existing ingredient "${conflict.id}".` });
      }
      doc.aliases = nextAliases;
    }
    if (Array.isArray(body.linkedProductIds)) {
      const pids = [...new Set(body.linkedProductIds.map((p) => String(p || '').trim().toUpperCase()).filter(Boolean))].slice(0, 30);
      const cat = await getUnifiedCatalog({ includeDb: true });
      const validSet = new Set(cat.map((p) => p.productId.toUpperCase()));
      const broken = pids.filter((pid) => !validSet.has(pid));
      if (broken.length > 0) {
        return res.status(400).json({ message: `Broken product reference(s): ${broken.join(', ')}` });
      }
      doc.linkedProductIds = pids;
    }
    doc.lastReviewedAt = new Date().toISOString().slice(0, 10);
    await doc.save();
    invalidateIngredientCache();

    await saveVersion('ingredient', ingId, toPlain(doc), req, sanitizeCmsText(body.changeSummary || 'Updated ingredient record', 200), doc.evidenceLevel);
    await recordAuditEvent({
      eventType: 'cms.ingredient.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'ingredient',
      targetResourceId: ingId,
      result: 'success',
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('PUT /api/admin/cms/ingredients/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update ingredient record.' });
  }
});

router.post('/ingredients/:id/archive', requirePermission('admin.ingredients.update'), async (req, res) => {
  try {
    const ingId = String(req.params.id || '').trim().toLowerCase();
    const { archived = true, reason = '' } = req.body || {};
    let doc = await IngredientRecord.findOne({ id: ingId });
    if (!doc) {
      const refIng = getIngredientRecordById(ingId);
      if (!refIng) return res.status(404).json({ message: 'Ingredient not found.' });
      doc = await IngredientRecord.create({ ...refIng, id: ingId, archived: false });
    }
    doc.archived = Boolean(archived);
    doc.status = doc.archived ? 'archived' : 'published';
    await doc.save();
    invalidateIngredientCache();

    await saveVersion('ingredient', ingId, toPlain(doc), req, sanitizeCmsText(reason || (doc.archived ? 'Ingredient archived' : 'Ingredient restored'), 200), doc.status);
    await recordAuditEvent({
      eventType: doc.archived ? 'cms.ingredient.archived' : 'cms.ingredient.restored',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'ingredient',
      targetResourceId: ingId,
      result: 'success',
      reason: sanitizeCmsText(reason, 200),
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('POST /api/admin/cms/ingredients/:id/archive failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to archive ingredient record.' });
  }
});

// ===========================================================================
// 4. CHALLENGES & READ-ONLY ACHIEVEMENTS (Server-controlled triggers!)
// ===========================================================================

router.get('/challenges', requirePermission('admin.challenges.manage'), async (_req, res) => {
  try {
    const docs = await ChallengeDefinition.find({}).sort({ updatedAt: -1 });
    return res.json({
      success: true,
      items: (docs || []).map(toPlain),
      curatedCount: CURATED_CHALLENGES.length,
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/challenges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load challenges.' });
  }
});

router.post('/challenges', requirePermission('admin.challenges.manage'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const challengeId = sanitizeCmsText(body.challengeId || '', 80)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-');
    const title = sanitizeCmsText(body.title || '', 160);
    const description = sanitizeCmsText(body.description || '', 800);
    if (!challengeId || !title || !description) {
      return res.status(400).json({ message: 'challengeId, title, and description are required.' });
    }
    const existing = await ChallengeDefinition.findOne({ challengeId });
    if (existing) return res.status(409).json({ message: 'Challenge ID already exists.' });

    const durRaw = Number(body.durationDays || 7);
    const durationDays = Number.isInteger(durRaw) && durRaw >= 1 && durRaw <= 90 ? durRaw : 7;

    const created = await ChallengeDefinition.create({
      challengeId,
      title,
      description,
      category: ['skincare', 'haircare', 'self_care'].includes(body.category) ? body.category : 'skincare',
      durationDays,
      completionCriteria: sanitizeCmsText(body.completionCriteria || 'Complete check-ins at your own pace.', 300),
      activities: Array.isArray(body.activities) && body.activities.length > 0
        ? body.activities.slice(0, 5)
        : [{ activityId: 'check-in', label: 'Daily reflection check-in', guidance: 'Follow comfortable non-medical habits.' }],
      publicationStatus: 'draft',
    });

    await saveVersion('challenge', challengeId, toPlain(created), req, 'Challenge created', 'draft');
    await recordAuditEvent({
      eventType: 'cms.challenge.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'challenge',
      targetResourceId: challengeId,
      result: 'success',
    });
    return res.status(201).json({ success: true, item: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/admin/cms/challenges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create challenge.' });
  }
});

router.put('/challenges/:challengeId', requirePermission('admin.challenges.manage'), async (req, res) => {
  try {
    const chId = String(req.params.challengeId || '').trim();
    let doc = await ChallengeDefinition.findOne({ challengeId: chId });
    if (!doc) {
      const refCh = CURATED_CHALLENGES.find((c) => c.challengeId === chId);
      if (!refCh) return res.status(404).json({ message: 'Challenge not found.' });
      doc = await ChallengeDefinition.create({ ...refCh });
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.title !== undefined) doc.title = sanitizeCmsText(body.title, 160) || doc.title;
    if (body.description !== undefined) doc.description = sanitizeCmsText(body.description, 800) || doc.description;
    if (body.category !== undefined && ['skincare', 'haircare', 'self_care'].includes(body.category)) {
      doc.category = body.category;
    }
    if (body.durationDays !== undefined) {
      const dur = Number(body.durationDays);
      if (Number.isInteger(dur) && dur >= 1 && dur <= 90) doc.durationDays = dur;
    }
    if (body.completionCriteria !== undefined) {
      doc.completionCriteria = sanitizeCmsText(body.completionCriteria, 300);
    }
    await doc.save();

    await saveVersion('challenge', chId, toPlain(doc), req, sanitizeCmsText(body.changeSummary || 'Updated challenge', 200), doc.publicationStatus);
    await recordAuditEvent({
      eventType: 'cms.challenge.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'challenge',
      targetResourceId: chId,
      result: 'success',
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('PUT /api/admin/cms/challenges/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update challenge.' });
  }
});

router.post('/challenges/:challengeId/status', requirePermission('admin.challenges.manage'), async (req, res) => {
  try {
    const chId = String(req.params.challengeId || '').trim();
    const { publicationStatus, reason = '' } = req.body || {};
    if (!['draft', 'published', 'archived'].includes(publicationStatus)) {
      return res.status(400).json({ message: 'publicationStatus must be draft, published, or archived.' });
    }
    let doc = await ChallengeDefinition.findOne({ challengeId: chId });
    if (!doc) {
      const refCh = CURATED_CHALLENGES.find((c) => c.challengeId === chId);
      if (!refCh) return res.status(404).json({ message: 'Challenge not found.' });
      doc = await ChallengeDefinition.create({ ...refCh });
    }
    doc.publicationStatus = publicationStatus;
    await doc.save();

    await saveVersion('challenge', chId, toPlain(doc), req, sanitizeCmsText(reason || `Status -> ${publicationStatus}`, 200), publicationStatus);
    await recordAuditEvent({
      eventType: `cms.challenge.${publicationStatus}`,
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'challenge',
      targetResourceId: chId,
      result: 'success',
      reason: sanitizeCmsText(reason, 200),
    });
    return res.json({ success: true, item: toPlain(doc) });
  } catch (err) {
    logger.error('POST /api/admin/cms/challenges/:id/status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update challenge status.' });
  }
});

router.get('/achievements', requirePermission('admin.content.view'), (_req, res) => {
  return res.json({
    success: true,
    note: 'Achievement trigger rules remain server-controlled and cannot be manually awarded or forged by administrators.',
    items: ACHIEVEMENT_DEFINITIONS.map((d) => ({
      achievementId: d.achievementId,
      title: d.title,
      description: d.description,
      category: d.category,
      criteriaText: d.criteriaText,
    })),
  });
});

// ===========================================================================
// 5. AGGREGATE ANALYTICS & FORMULA-SAFE CSV EXPORT
// ===========================================================================

router.get('/analytics', requirePermission('admin.analytics.view'), async (req, res) => {
  try {
    const analytics = await buildPlatformAnalytics({
      from: req.query.from || null,
      to: req.query.to || null,
    });
    return res.json({ success: true, analytics });
  } catch (err) {
    logger.error('GET /api/admin/cms/analytics failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load platform analytics.' });
  }
});

router.get('/analytics/export', requirePermission('admin.analytics.export'), async (req, res) => {
  try {
    const analytics = await buildPlatformAnalytics({
      from: req.query.from || null,
      to: req.query.to || null,
    });
    const rows = [
      { metric: 'users.totalRegistered', value: analytics.users.totalRegistered },
      { metric: 'users.active', value: analytics.users.active },
      { metric: 'users.suspended', value: analytics.users.suspended },
      { metric: 'features.trackedRoutines', value: analytics.features.trackedRoutines },
      { metric: 'features.routineStepsCompleted', value: analytics.features.routineStepsCompleted },
      { metric: 'features.journalEntries', value: analytics.features.journalEntries },
      { metric: 'features.dailyCheckIns', value: analytics.features.dailyCheckIns },
      { metric: 'features.challengeParticipations', value: analytics.features.challengeParticipations },
      { metric: 'products.activeUnifiedCatalog', value: analytics.products.activeUnifiedCatalog },
      { metric: 'content.curatedPublished', value: analytics.content.curatedPublished },
    ];
    const csv = buildSafeCsv(['metric', 'value'], rows);

    await recordAuditEvent({
      eventType: 'admin.analytics.exported',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'analytics',
      result: 'success',
      metadata: { rowCount: rows.length },
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="radiantskincare-analytics.csv"');
    return res.send(csv);
  } catch (err) {
    logger.error('GET /api/admin/cms/analytics/export failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to export analytics CSV.' });
  }
});

// ===========================================================================
// 6. ADVANCED AUDIT EXPLORER & EXPORT (Read-only, immutable!)
// ===========================================================================

router.get('/audit', requirePermission('admin.audit.view'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.eventType) filter.eventType = String(req.query.eventType).trim();
    if (req.query.actorRole) filter.actorRole = String(req.query.actorRole).trim();
    if (req.query.result && ['success', 'denied', 'failed'].includes(req.query.result)) {
      filter.result = req.query.result;
    }
    const docs = await AuditLog.find(filter).sort({ createdAt: -1 });
    const all = (docs || []).map(toPlain);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 25));
    const total = all.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (Math.min(page, totalPages) - 1) * limit;
    return res.json({
      success: true,
      pagination: { page: Math.min(page, totalPages), limit, total, totalPages },
      items: all.slice(start, start + limit),
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/audit failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to query audit logs.' });
  }
});

router.get('/audit/export', requirePermission('admin.audit.export'), async (req, res) => {
  try {
    const docs = await AuditLog.find({}).sort({ createdAt: -1 });
    const rows = (docs || []).slice(0, 500).map((d) => {
      const p = toPlain(d);
      return {
        timestamp: p.createdAt ? new Date(p.createdAt).toISOString() : '',
        eventType: p.eventType,
        actorRole: p.actorRole,
        targetResourceType: p.targetResourceType,
        targetResourceId: p.targetResourceId || '',
        result: p.result,
        reason: p.reason || '',
      };
    });
    const csv = buildSafeCsv(
      ['timestamp', 'eventType', 'actorRole', 'targetResourceType', 'targetResourceId', 'result', 'reason'],
      rows
    );

    await recordAuditEvent({
      eventType: 'admin.audit.exported',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'audit',
      result: 'success',
      metadata: { rowCount: rows.length },
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="radiantskincare-audit.csv"');
    return res.send(csv);
  } catch (err) {
    logger.error('GET /api/admin/cms/audit/export failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to export audit CSV.' });
  }
});

// ===========================================================================
// 7. PLATFORM SETTINGS (Admin governance permission, strict allowlist, zero secrets!)
// ===========================================================================

router.get('/settings', requireRole(ROLES.ADMIN), requirePermission('admin.settings.manage'), async (_req, res) => {
  try {
    const doc = await PlatformSetting.findOne({ key: 'global' });
    const plain = toPlain(doc);
    const defaultFlags = {
      enableChallenges: true,
      enableIngredientSpotlights: true,
      enableProductComparison: true,
      enableAiSkinAnalysis: true,
      enableAiAssistant: true,
    };
    return res.json({
      success: true,
      settings: plain
        ? { ...plain, featureFlags: { ...defaultFlags, ...(plain.featureFlags || {}) } }
        : {
            key: 'global',
            publicPlatformName: 'RadiantSkincare',
            supportEmail: '',
            requireContentReview: true,
            maintenanceBanner: '',
            featureFlags: defaultFlags,
          },
      providerReadiness: getProviderReadiness(),
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/settings failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load platform settings.' });
  }
});

router.put('/settings', requireRole(ROLES.ADMIN), requirePermission('admin.settings.manage'), async (req, res) => {
  try {
    const { update, rejectedKeys } = pickAllowedPlatformSettings(req.body || {});
    if (rejectedKeys.length > 0) {
      return res.status(400).json({
        message: `Rejected unsupported or secret setting key(s): ${rejectedKeys.join(', ')}`,
      });
    }
    const saved = await PlatformSetting.findOneAndUpdate(
      { key: 'global' },
      { $set: { key: 'global', ...update, updatedBy: req.user.id } },
      { upsert: true, new: true, runValidators: true }
    );
    invalidateAiAvailabilityCache();
    await recordAuditEvent({
      eventType: 'platform.settings.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'settings',
      targetResourceId: 'global',
      result: 'success',
      metadata: { updatedKeys: Object.keys(update) },
    });
    return res.json({
      success: true,
      settings: toPlain(saved),
      providerReadiness: getProviderReadiness(),
    });
  } catch (err) {
    logger.error('PUT /api/admin/cms/settings failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save platform settings.' });
  }
});

// ===========================================================================
// 8. LEARNING HUB CURRICULUM MANAGEMENT (Neon PostgreSQL + ContentVersion)
// ===========================================================================

router.get('/learning/courses', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const result = await learningRepo.adminListLearningCourses({
      status: req.query.status || 'all',
      academy: req.query.academy || 'all',
      search: req.query.search || '',
    });
    return res.json({ success: true, academies: result.academies, items: result.items });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/courses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load Learning Hub courses.' });
  }
});

router.get('/learning/courses/:courseIdOrCode', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const detail = await learningRepo.adminGetCourseFull(req.params.courseIdOrCode);
    if (!detail) return res.status(404).json({ message: 'Course not found.' });
    return res.json({ success: true, ...detail });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/courses/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load full course preview.' });
  }
});

router.post('/learning/courses', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminCreateCourse({
      courseCode: sanitizeCmsText(body.courseCode || '', 72),
      academy: sanitizeCmsText(body.academy || 'skincare', 40),
      title: sanitizeCmsText(body.title || '', 200),
      summary: sanitizeCmsText(body.summary || '', 2000),
      overview: sanitizeCmsText(body.overview || body.summary || '', 4000),
      category: sanitizeCmsText(body.category || '', 80),
      difficulty: body.difficulty,
      estimatedMinutes: body.estimatedMinutes,
      learningObjectives: Array.isArray(body.learningObjectives)
        ? body.learningObjectives.map((x) => sanitizeCmsText(x, 300)).filter(Boolean)
        : [],
      topicTags: Array.isArray(body.topicTags)
        ? body.topicTags.map((x) => sanitizeCmsText(x, 40)).filter(Boolean)
        : [],
      sources: Array.isArray(body.sources) ? body.sources : [],
      featured: Boolean(body.featured),
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    if (resObj.conflict) return res.status(409).json({ message: resObj.conflict });

    await saveVersion(
      'learning_course',
      resObj.course.courseCode,
      resObj.course,
      req,
      'Initial course draft created',
      'draft'
    );
    await recordAuditEvent({
      eventType: 'cms.learning.course.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_course',
      targetResourceId: resObj.course.courseCode,
      result: 'success',
    });
    return res.status(201).json({ success: true, course: resObj.course });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/courses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create course.' });
  }
});

router.put('/learning/courses/:courseIdOrCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await learningRepo.adminUpdateCourse(req.params.courseIdOrCode, {
      title: body.title !== undefined ? sanitizeCmsText(body.title, 200) : undefined,
      academy: body.academy !== undefined ? sanitizeCmsText(body.academy, 40) : undefined,
      summary: body.summary !== undefined ? sanitizeCmsText(body.summary, 2000) : undefined,
      overview: body.overview !== undefined ? sanitizeCmsText(body.overview, 4000) : undefined,
      category: body.category !== undefined ? sanitizeCmsText(body.category, 80) : undefined,
      difficulty: body.difficulty,
      estimatedMinutes: body.estimatedMinutes,
      learningObjectives: Array.isArray(body.learningObjectives)
        ? body.learningObjectives.map((x) => sanitizeCmsText(x, 300)).filter(Boolean)
        : undefined,
      topicTags: Array.isArray(body.topicTags)
        ? body.topicTags.map((x) => sanitizeCmsText(x, 40)).filter(Boolean)
        : undefined,
      sources: Array.isArray(body.sources) ? body.sources : undefined,
      featured: body.featured,
    });
    if (result.notFound) return res.status(404).json({ message: 'Course not found.' });

    await saveVersion(
      'learning_course',
      result.course.courseCode,
      result.course,
      req,
      sanitizeCmsText(body.changeSummary || 'Updated learning course', 200),
      result.course.status
    );
    await recordAuditEvent({
      eventType: 'cms.learning.course.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_course',
      targetResourceId: result.course.courseCode,
      result: 'success',
    });
    return res.json({ success: true, course: result.course });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/courses/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update course.' });
  }
});

router.post('/learning/courses/:courseIdOrCode/status', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const status = String(req.body?.status || '').trim();
    const perms = req.user.effectivePermissions || [];
    if (status === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish.' });
    }
    if (status === 'archived' && !perms.includes('admin.content.archive') && !perms.includes('admin.content.update')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.archive permission required to archive.' });
    }
    const result = await learningRepo.adminSetCourseStatus(req.params.courseIdOrCode, status);
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });
    if (result.notFound) return res.status(404).json({ message: 'Course not found.' });

    await saveVersion(
      'learning_course',
      result.course.courseCode,
      result.course,
      req,
      `Status → ${status}`,
      status
    );
    await recordAuditEvent({
      eventType: `cms.learning.course.${status}`,
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_course',
      targetResourceId: result.course.courseCode,
      result: 'success',
    });
    return res.json({ success: true, course: result.course });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/courses/:id/status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update course publication status.' });
  }
});

router.post('/learning/courses/:courseIdOrCode/chapters', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await learningRepo.adminUpsertChapter(req.params.courseIdOrCode, {
      chapterId: body.chapterId || null,
      title: body.title !== undefined ? sanitizeCmsText(body.title, 200) : undefined,
      summary: body.summary !== undefined ? sanitizeCmsText(body.summary, 1000) : undefined,
      sortOrder: body.sortOrder,
    });
    if (result.notFound) return res.status(404).json({ message: 'Course or chapter not found.' });
    await recordAuditEvent({
      eventType: 'cms.learning.chapter.saved',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_chapter',
      targetResourceId: result.chapter.id,
      result: 'success',
    });
    return res.json({ success: true, chapter: result.chapter });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/courses/:id/chapters failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save chapter.' });
  }
});

router.put('/learning/courses/:courseIdOrCode/chapters/reorder', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.chapterIds) ? req.body.chapterIds : [];
    const result = await learningRepo.adminReorderChapters(req.params.courseIdOrCode, orderedIds);
    if (result.notFound) return res.status(404).json({ message: 'Course not found.' });
    return res.json({ success: true, chapters: result.chapters });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/courses/:id/chapters/reorder failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to reorder chapters.' });
  }
});

router.post('/learning/lessons', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.contentType === 'video') {
      return res.status(400).json({ message: 'Video lessons are not supported in RadiantSkincare Learning Hub.' });
    }
    const result = await learningRepo.adminCreateOrUpdateLesson({
      chapterId: body.chapterId,
      courseCode: body.courseCode,
      lessonCode: sanitizeCmsText(body.lessonCode || '', 72),
      title: sanitizeCmsText(body.title || '', 200),
      summary: sanitizeCmsText(body.summary || '', 2000),
      body: sanitizeCmsText(body.body || '', 16000),
      sections: body.sections,
      visualAid: body.visualAid,
      sources: body.sources,
      glossaryTerms: Array.isArray(body.glossaryTerms)
        ? body.glossaryTerms.map((x) => sanitizeCmsText(x, 80)).filter(Boolean)
        : undefined,
      estimatedMinutes: body.estimatedMinutes,
      status: 'draft',
    });
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });
    if (result.conflict) return res.status(409).json({ message: result.conflict });

    await saveVersion(
      'learning_lesson',
      result.lesson.lessonCode,
      result.lesson,
      req,
      'Lesson draft created',
      result.lesson.status
    );
    await recordAuditEvent({
      eventType: 'cms.learning.lesson.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_lesson',
      targetResourceId: result.lesson.lessonCode,
      result: 'success',
    });
    return res.status(201).json({ success: true, lesson: result.lesson });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/lessons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create lesson.' });
  }
});

router.put('/learning/lessons/:lessonIdOrCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const perms = req.user.effectivePermissions || [];
    if (body.status === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish lessons.' });
    }
    const result = await learningRepo.adminCreateOrUpdateLesson(
      {
        title: body.title !== undefined ? sanitizeCmsText(body.title, 200) : undefined,
        summary: body.summary !== undefined ? sanitizeCmsText(body.summary, 2000) : undefined,
        body: body.body !== undefined ? sanitizeCmsText(body.body, 16000) : undefined,
        sections: body.sections,
        visualAid: body.visualAid,
        contentType: body.contentType,
        sources: body.sources,
        glossaryTerms: Array.isArray(body.glossaryTerms)
          ? body.glossaryTerms.map((x) => sanitizeCmsText(x, 80)).filter(Boolean)
          : undefined,
        estimatedMinutes: body.estimatedMinutes,
        status: body.status,
      },
      req.params.lessonIdOrCode
    );
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });
    if (result.notFound) return res.status(404).json({ message: 'Lesson not found.' });

    await saveVersion(
      'learning_lesson',
      result.lesson.lessonCode,
      result.lesson,
      req,
      sanitizeCmsText(body.changeSummary || 'Lesson updated', 200),
      result.lesson.status
    );
    await recordAuditEvent({
      eventType: 'cms.learning.lesson.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_lesson',
      targetResourceId: result.lesson.lessonCode,
      result: 'success',
    });
    return res.json({ success: true, lesson: result.lesson });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/lessons/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update lesson.' });
  }
});

router.put('/learning/courses/:courseIdOrCode/quiz', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await learningRepo.adminUpsertCourseQuiz(req.params.courseIdOrCode, body);
    if (result.notFound) return res.status(404).json({ message: 'Course not found.' });
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });

    await recordAuditEvent({
      eventType: 'cms.learning.quiz.saved',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_quiz',
      targetResourceId: result.quiz.quizCode || result.quiz.id,
      result: 'success',
    });
    return res.json({ success: true, quiz: result.quiz });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/courses/:id/quiz failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save course quiz.' });
  }
});

// Course review flag
router.post('/learning/courses/:courseIdOrCode/review-flag', requirePermission('admin.content.review'), async (req, res) => {
  try {
    const result = await learningRepo.adminFlagCourseReview(req.params.courseIdOrCode, {
      needsReview: Boolean(req.body?.needsReview),
      reviewNote: sanitizeCmsText(req.body?.reviewNote || '', 600),
    });
    if (result.notFound) return res.status(404).json({ message: 'Course not found.' });
    await recordAuditEvent({
      eventType: 'cms.learning.course.review_flagged',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_course',
      targetResourceId: result.course.courseCode,
      result: 'success',
    });
    return res.json({ success: true, course: result.course });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/courses/:id/review-flag failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update course review flag.' });
  }
});

// Academies management
router.get('/learning/academies', requirePermission('admin.content.view'), async (_req, res) => {
  try {
    const items = await learningRepo.adminListAcademies();
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/academies failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load academies.' });
  }
});

router.post('/learning/academies', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertAcademy({
      slug: sanitizeCmsText(body.slug || '', 40),
      title: sanitizeCmsText(body.title || '', 160),
      tagline: sanitizeCmsText(body.tagline || '', 240),
      description: sanitizeCmsText(body.description || '', 2000),
      difficultyRange: sanitizeCmsText(body.difficultyRange || 'Beginner to Advanced', 64),
      iconName: body.iconName !== undefined ? sanitizeCmsText(body.iconName, 40) : undefined,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      status: body.status === 'published' && !(req.user.effectivePermissions || []).includes('admin.content.publish')
        ? 'draft'
        : body.status,
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: resObj.created ? 'cms.learning.academy.created' : 'cms.learning.academy.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_academy',
      targetResourceId: resObj.academy.slug,
      result: 'success',
    });
    return res.status(resObj.created ? 201 : 200).json({ success: true, academy: resObj.academy });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/academies failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save academy.' });
  }
});

router.put('/learning/academies/:slug', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const perms = req.user.effectivePermissions || [];
    const resObj = await learningRepo.adminUpsertAcademy(
      {
        title: body.title !== undefined ? sanitizeCmsText(body.title, 160) : undefined,
        tagline: body.tagline !== undefined ? sanitizeCmsText(body.tagline, 240) : undefined,
        description: body.description !== undefined ? sanitizeCmsText(body.description, 2000) : undefined,
        difficultyRange: body.difficultyRange !== undefined ? sanitizeCmsText(body.difficultyRange, 64) : undefined,
        iconName: body.iconName !== undefined ? sanitizeCmsText(body.iconName, 40) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
        status: body.status === 'published' && !perms.includes('admin.content.publish')
          ? undefined
          : body.status,
      },
      req.params.slug
    );
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.academy.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_academy',
      targetResourceId: resObj.academy.slug,
      result: 'success',
    });
    return res.json({ success: true, academy: resObj.academy });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/academies/:slug failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update academy.' });
  }
});

// Learning Paths management
router.get('/learning/paths', requirePermission('admin.content.view'), async (_req, res) => {
  try {
    const items = await learningRepo.adminListPaths();
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/paths failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning paths.' });
  }
});

router.post('/learning/paths', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertPath({
      ...body,
      title: sanitizeCmsText(body.title || '', 200),
      summary: sanitizeCmsText(body.summary || '', 2000),
      targetAudience: sanitizeCmsText(body.targetAudience || '', 160),
      completionCriteria: sanitizeCmsText(body.completionCriteria || '', 600),
      status: body.status === 'published' && !(req.user.effectivePermissions || []).includes('admin.content.publish')
        ? 'draft'
        : body.status,
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.path.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_path',
      targetResourceId: resObj.path.pathCode,
      result: 'success',
    });
    return res.status(resObj.created ? 201 : 200).json({ success: true, path: resObj.path });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/paths failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create learning path.' });
  }
});

router.put('/learning/paths/:pathCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertPath(
      {
        ...body,
        title: body.title !== undefined ? sanitizeCmsText(body.title, 200) : undefined,
        summary: body.summary !== undefined ? sanitizeCmsText(body.summary, 2000) : undefined,
        targetAudience: body.targetAudience !== undefined ? sanitizeCmsText(body.targetAudience, 160) : undefined,
        completionCriteria: body.completionCriteria !== undefined ? sanitizeCmsText(body.completionCriteria, 600) : undefined,
        status: body.status === 'published' && !(req.user.effectivePermissions || []).includes('admin.content.publish')
          ? undefined
          : body.status,
      },
      req.params.pathCode
    );
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.path.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_path',
      targetResourceId: resObj.path.pathCode,
      result: 'success',
    });
    return res.json({ success: true, path: resObj.path });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/paths/:pathCode failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update learning path.' });
  }
});

// Flashcard Decks & Cards management
router.get('/learning/flashcards', requirePermission('admin.content.view'), async (_req, res) => {
  try {
    const items = await learningRepo.adminListFlashcardDecks();
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/flashcards failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load flashcard decks.' });
  }
});

router.post('/learning/flashcards/decks', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertFlashcardDeck({
      ...body,
      title: sanitizeCmsText(body.title || '', 200),
      description: sanitizeCmsText(body.description || '', 1000),
      topic: sanitizeCmsText(body.topic || 'general', 80),
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.flashcard_deck.saved',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_flashcard_deck',
      targetResourceId: resObj.deck.deckCode,
      result: 'success',
    });
    return res.status(resObj.created ? 201 : 200).json({ success: true, deck: resObj.deck });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/flashcards/decks failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save flashcard deck.' });
  }
});

router.put('/learning/flashcards/decks/:deckCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertFlashcardDeck(
      {
        ...body,
        title: body.title !== undefined ? sanitizeCmsText(body.title, 200) : undefined,
        description: body.description !== undefined ? sanitizeCmsText(body.description, 1000) : undefined,
      },
      req.params.deckCode
    );
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    return res.json({ success: true, deck: resObj.deck });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/flashcards/decks/:deckCode failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update flashcard deck.' });
  }
});

router.post('/learning/flashcards/decks/:deckCode/cards', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertFlashcard(req.params.deckCode, {
      ...body,
      frontQuestion: sanitizeCmsText(body.frontQuestion || '', 800),
      backAnswer: sanitizeCmsText(body.backAnswer || '', 1500),
      hint: body.hint ? sanitizeCmsText(body.hint, 300) : null,
      topic: body.topic ? sanitizeCmsText(body.topic, 80) : undefined,
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    if (resObj.notFound) return res.status(404).json({ message: 'Flashcard deck not found.' });
    await recordAuditEvent({
      eventType: 'cms.learning.flashcard.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_flashcard',
      targetResourceId: resObj.card.cardCode,
      result: 'success',
    });
    return res.status(201).json({ success: true, card: resObj.card });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/flashcards/decks/:deckCode/cards failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to add flashcard.' });
  }
});

router.put('/learning/flashcards/decks/:deckCode/cards/:cardCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertFlashcard(
      req.params.deckCode,
      {
        ...body,
        frontQuestion: body.frontQuestion !== undefined ? sanitizeCmsText(body.frontQuestion, 800) : undefined,
        backAnswer: body.backAnswer !== undefined ? sanitizeCmsText(body.backAnswer, 1500) : undefined,
        hint: body.hint !== undefined ? sanitizeCmsText(body.hint || '', 300) : undefined,
      },
      req.params.cardCode
    );
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    if (resObj.notFound) return res.status(404).json({ message: 'Deck or card not found.' });
    await recordAuditEvent({
      eventType: 'cms.learning.flashcard.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_flashcard',
      targetResourceId: resObj.card.cardCode,
      result: 'success',
    });
    return res.json({ success: true, card: resObj.card });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/flashcards/decks/:deckCode/cards/:cardCode failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update flashcard.' });
  }
});

router.put('/learning/flashcards/decks/:deckCode/reorder', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const ordered = Array.isArray(req.body?.cardCodes) ? req.body.cardCodes : [];
    const resObj = await learningRepo.adminReorderFlashcards(req.params.deckCode, ordered);
    if (resObj.notFound) return res.status(404).json({ message: 'Flashcard deck not found.' });
    await recordAuditEvent({
      eventType: 'cms.learning.flashcard_deck.reordered',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_flashcard_deck',
      targetResourceId: req.params.deckCode,
      result: 'success',
    });
    return res.json({ success: true, deck: resObj.deck, cards: resObj.cards });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/flashcards/decks/:deckCode/reorder failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to reorder flashcards.' });
  }
});

// Badge definitions management (awarding remains strictly server-computed!)
router.get('/learning/badges', requirePermission('admin.content.view'), async (_req, res) => {
  try {
    const items = await learningRepo.adminListBadgeDefinitions();
    return res.json({
      success: true,
      note: 'Badge awards remain strictly server-computed from verified learner activity. Certificates and manual badge awards are excluded.',
      items,
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/badges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load badge definitions.' });
  }
});

router.post('/learning/badges', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertBadgeDefinition({
      ...body,
      title: sanitizeCmsText(body.title || '', 160),
      description: sanitizeCmsText(body.description || '', 600),
      criteriaText: sanitizeCmsText(body.criteriaText || '', 300),
    });
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.badge.saved',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_badge',
      targetResourceId: resObj.badge.badgeCode,
      result: 'success',
    });
    return res.status(resObj.created ? 201 : 200).json({ success: true, badge: resObj.badge });
  } catch (err) {
    logger.error('POST /api/admin/cms/learning/badges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save badge definition.' });
  }
});

router.put('/learning/badges/:badgeCode', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const resObj = await learningRepo.adminUpsertBadgeDefinition(
      {
        ...body,
        title: body.title !== undefined ? sanitizeCmsText(body.title, 160) : undefined,
        description: body.description !== undefined ? sanitizeCmsText(body.description, 600) : undefined,
        criteriaText: body.criteriaText !== undefined ? sanitizeCmsText(body.criteriaText, 300) : undefined,
      },
      req.params.badgeCode
    );
    if (resObj.badRequest) return res.status(400).json({ message: resObj.badRequest });
    await recordAuditEvent({
      eventType: 'cms.learning.badge.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_badge',
      targetResourceId: resObj.badge.badgeCode,
      result: 'success',
    });
    return res.json({ success: true, badge: resObj.badge });
  } catch (err) {
    logger.error('PUT /api/admin/cms/learning/badges/:badgeCode failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update badge definition.' });
  }
});

// Learning Analytics & CSV Export
router.get('/learning/analytics', requirePermission('admin.analytics.view'), async (_req, res) => {
  try {
    const analytics = await learningRepo.adminGetLearningAnalytics();
    return res.json({ success: true, analytics });
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/analytics failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load Learning Hub analytics.' });
  }
});

router.get('/learning/analytics/export', requirePermission('admin.analytics.export'), async (req, res) => {
  try {
    const analytics = await learningRepo.adminGetLearningAnalytics();
    const rows = Object.entries(analytics.totals).map(([metric, value]) => ({
      metric: `learning.${metric}`,
      value: value ?? '',
    }));
    const csv = buildSafeCsv(['metric', 'value'], rows);
    await recordAuditEvent({
      eventType: 'admin.learning.analytics.exported',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'learning_analytics',
      result: 'success',
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="radiantskincare-learning-analytics.csv"');
    return res.send(csv);
  } catch (err) {
    logger.error('GET /api/admin/cms/learning/analytics/export failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to export Learning Hub analytics.' });
  }
});

// ===========================================================================
// RAG V3 KNOWLEDGE BASE MAINTENANCE & COVERAGE MONITORING
// ===========================================================================

router.get('/rag/coverage', requirePermission('admin.analytics.view'), async (_req, res) => {
  try {
    const coverage = await getRagCoverage();
    return res.json({ success: true, coverage });
  } catch (err) {
    logger.error('GET /api/admin/cms/rag/coverage failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load RAG knowledge coverage.' });
  }
});

router.get('/rag/records', requirePermission('admin.content.view'), async (req, res) => {
  try {
    const result = await listRagRecords({
      domain: String(req.query.domain || ''),
      status: String(req.query.status || ''),
      q: String(req.query.q || ''),
      limit: req.query.limit,
      offset: req.query.offset,
    });
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error('GET /api/admin/cms/rag/records failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to list RAG knowledge records.' });
  }
});

router.post('/rag/records', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? { ...req.body } : {};
    // New records always start as draft; approving/publishing requires review/publish permission.
    payload.verificationStatus = 'draft';
    const result = await upsertRagRecord({ payload });
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.errors.join(' '), errors: result.errors });
    }
    await recordAuditEvent({
      eventType: 'cms.rag.record.created',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'rag_knowledge',
      targetResourceId: result.record.knowledge_id,
      result: 'success',
    });
    return res.status(201).json({ success: true, record: result.record, chunksWritten: result.chunksWritten });
  } catch (err) {
    logger.error('POST /api/admin/cms/rag/records failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create RAG knowledge record.' });
  }
});

router.put('/rag/records/:knowledgeId', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? { ...req.body } : {};
    if (payload.verificationStatus === 'approved') {
      const perms = getEffectivePermissions(req.user);
      if (!perms.includes('admin.content.publish')) {
        return res.status(403).json({ success: false, message: 'admin.content.publish permission is required to approve RAG records.' });
      }
    }
    const result = await upsertRagRecord({ knowledgeId: req.params.knowledgeId, payload });
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.errors.join(' '), errors: result.errors });
    }
    await recordAuditEvent({
      eventType: 'cms.rag.record.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'rag_knowledge',
      targetResourceId: result.record.knowledge_id,
      result: 'success',
    });
    return res.json({ success: true, record: result.record, chunksWritten: result.chunksWritten });
  } catch (err) {
    logger.error('PUT /api/admin/cms/rag/records/:knowledgeId failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update RAG knowledge record.' });
  }
});

router.post('/rag/reindex', requirePermission('admin.content.publish'), async (req, res) => {
  try {
    const result = await reindexRagCorpus({ triggeredBy: `admin:${req.user.id}` });
    await recordAuditEvent({
      eventType: 'cms.rag.reindexed',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'rag_knowledge',
      targetResourceId: 'corpus',
      result: 'success',
    });
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error('POST /api/admin/cms/rag/reindex failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to reindex RAG knowledge base.' });
  }
});

// ===========================================================================
// 9. EDITORIAL COLLECTIONS CRUD (DB-backed via PlatformSetting, zero new tables)
// ===========================================================================

router.get('/collections', requirePermission('admin.content.view'), async (_req, res) => {
  try {
    const items = await listAllCollections({ forceRefresh: true });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/admin/cms/collections failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load editorial collections.' });
  }
});

router.post('/collections', requirePermission('admin.content.create'), async (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const perms = req.user.effectivePermissions || getEffectivePermissions(req.user);
    if (payload.status === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish a collection.' });
    }
    if (payload.status === 'archived' && !perms.includes('admin.content.archive') && !perms.includes('admin.content.update')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.archive or admin.content.update permission required to archive a collection.' });
    }
    const result = await upsertEditorialCollection(payload);
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.errors.join(' '), errors: result.errors });
    }
    await recordAuditEvent({
      eventType: 'cms.collection.upserted',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'collection',
      targetResourceId: result.collection.collectionId,
      result: 'success',
    });
    return res.status(201).json({ success: true, collection: result.collection });
  } catch (err) {
    logger.error('POST /api/admin/cms/collections failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save editorial collection.' });
  }
});

router.put('/collections/:collectionId', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const all = await listAllCollections({ forceRefresh: true });
    const collectionId = String(req.params.collectionId || '').trim().toLowerCase();
    const existing = all.find((collection) => collection.collectionId === collectionId);
    if (!existing) return res.status(404).json({ message: 'Editorial collection not found.' });
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const nextStatus = payload.status === undefined ? existing.status : payload.status;
    const perms = req.user.effectivePermissions || getEffectivePermissions(req.user);
    if (nextStatus === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish a collection.' });
    }
    if (nextStatus === 'archived' && !perms.includes('admin.content.archive') && !perms.includes('admin.content.update')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.archive or admin.content.update permission required to archive a collection.' });
    }
    const result = await upsertEditorialCollection({ ...existing, ...payload, status: nextStatus, collectionId });
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.errors.join(' '), errors: result.errors });
    }
    await recordAuditEvent({
      eventType: 'cms.collection.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'collection',
      targetResourceId: result.collection.collectionId,
      result: 'success',
    });
    return res.json({ success: true, collection: result.collection });
  } catch (err) {
    logger.error('PUT /api/admin/cms/collections/:collectionId failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update editorial collection.' });
  }
});

router.post('/collections/:collectionId/archive', requireAnyPermission('admin.content.archive', 'admin.content.update'), async (req, res) => {
  try {
    const all = await listAllCollections({ forceRefresh: true });
    const existing = all.find((c) => c.collectionId === String(req.params.collectionId || '').trim().toLowerCase());
    if (!existing) return res.status(404).json({ message: 'Editorial collection not found.' });
    const result = await upsertEditorialCollection({ ...existing, status: 'archived' });
    await recordAuditEvent({
      eventType: 'cms.collection.archived',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'collection',
      targetResourceId: result.collection.collectionId,
      result: 'success',
    });
    return res.json({ success: true, collection: result.collection });
  } catch (err) {
    logger.error('POST /api/admin/cms/collections/:collectionId/archive failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to archive editorial collection.' });
  }
});

// ===========================================================================
// 10. BULK CONTENT MODERATION & PUBLISHING
// ===========================================================================

router.post('/content/bulk-status', requirePermission('admin.content.update'), async (req, res) => {
  try {
    const { contentIds = [], publicationStatus = '', reason = '' } = req.body || {};
    if (!Array.isArray(contentIds) || contentIds.length === 0 || contentIds.length > 50) {
      return res.status(400).json({ message: 'Provide between 1 and 50 contentIds.' });
    }
    if (!PUBLICATION_STATUSES.includes(publicationStatus)) {
      return res.status(400).json({ message: `publicationStatus must be one of: ${PUBLICATION_STATUSES.join(', ')}` });
    }
    const perms = req.user.effectivePermissions || [];
    if (publicationStatus === 'published' && !perms.includes('admin.content.publish')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required for bulk publish.' });
    }
    if (publicationStatus === 'archived' && !perms.includes('admin.content.archive') && !perms.includes('admin.content.update')) {
      return res.status(403).json({ message: 'Forbidden: admin.content.archive permission required for bulk archive.' });
    }

    const updated = [];
    const skipped = [];
    for (const rawId of contentIds) {
      const id = String(rawId || '').trim();
      const doc = await ContentItem.findOne({ contentId: id });
      if (!doc) {
        skipped.push({ contentId: id, reason: 'not_found' });
        continue;
      }
      if (!isValidContentTransition(doc.publicationStatus, publicationStatus)) {
        skipped.push({ contentId: id, reason: `invalid_transition:${doc.publicationStatus}->${publicationStatus}` });
        continue;
      }
      doc.publicationStatus = publicationStatus;
      if (publicationStatus === 'published') {
        doc.reviewStatus = 'approved';
        doc.lastReviewedAt = new Date().toISOString().slice(0, 10);
      }
      await doc.save();
      await saveVersion('content', doc.contentId, toPlain(doc), req, reason || `Bulk status -> ${publicationStatus}`, publicationStatus);
      await recordAuditEvent({
        eventType: `cms.content.bulk_${publicationStatus}`,
        actorId: req.user.id,
        actorRole: req.user.role,
        targetResourceType: 'content',
        targetResourceId: doc.contentId,
        result: 'success',
        reason,
      });
      updated.push(doc.contentId);
    }
    if (updated.length > 0) invalidatePublishedContentCache();
    return res.json({ success: true, updatedCount: updated.length, updated, skipped });
  } catch (err) {
    logger.error('POST /api/admin/cms/content/bulk-status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to run bulk content moderation.' });
  }
});

// ===========================================================================
// 11. OPERATIONS, RAG QUALITY, AI HEALTH, REFERENCE AUDIT & FEEDBACK ANALYTICS
// ===========================================================================

router.get('/operations/overview', requirePermission('admin.analytics.view'), async (_req, res) => {
  try {
    const startMs = Date.now();
    let dbHealthy = false;
    let dbLatencyMs = null;
    const pgCounts = {
      ragRecords: null,
      ragChunks: null,
      ragIngestionJobsExists: false,
      latestIngestionJob: null,
      pgvectorInstalled: false,
      contentItems: null,
    };

    if (process.env.DATABASE_URL) {
      try {
        const pool = getPool();
        await pool.query('SELECT 1');
        dbHealthy = true;
        dbLatencyMs = Date.now() - startMs;
        const safeNum = async (sql) => {
          try {
            const r = await pool.query(sql);
            return Number(r.rows?.[0]?.c ?? 0);
          } catch {
            return null;
          }
        };
        const [rr, rc, ci, vec, jobsTable, latestJob] = await Promise.all([
          safeNum('SELECT count(*)::int AS c FROM rag_knowledge_records'),
          safeNum('SELECT count(*)::int AS c FROM rag_knowledge_chunks'),
          safeNum("SELECT count(*)::int AS c FROM app_records WHERE model_name='ContentItem'"),
          safeNum("SELECT count(*)::int AS c FROM pg_extension WHERE extname='vector'"),
          safeNum("SELECT count(*)::int AS c FROM information_schema.tables WHERE table_schema='public' AND table_name='rag_ingestion_jobs'"),
          (async () => {
            try {
              const result = await pool.query(
                `SELECT status, records_processed, records_upserted, records_skipped,
                        chunks_written, started_at, completed_at
                   FROM rag_ingestion_jobs
                  ORDER BY started_at DESC
                  LIMIT 1`
              );
              return result.rows?.[0] || null;
            } catch {
              return null;
            }
          })(),
        ]);
        pgCounts.ragRecords = rr;
        pgCounts.ragChunks = rc;
        pgCounts.contentItems = ci;
        pgCounts.pgvectorInstalled = (vec || 0) > 0;
        pgCounts.ragIngestionJobsExists = (jobsTable || 0) > 0;
        pgCounts.latestIngestionJob = latestJob
          ? {
            status: latestJob.status,
            recordsProcessed: Number(latestJob.records_processed) || 0,
            recordsUpserted: Number(latestJob.records_upserted) || 0,
            recordsSkipped: Number(latestJob.records_skipped) || 0,
            chunksWritten: Number(latestJob.chunks_written) || 0,
            startedAt: latestJob.started_at,
            completedAt: latestJob.completed_at,
          }
          : null;
      } catch {
        dbHealthy = false;
      }
    }

    const corpus = buildKnowledgeCorpus({ includeLearningLessons: true });
    let evalSummary = null;
    try {
      const reportPath = path.join(__dirname, '..', '..', 'Docs', '09-Audit-Reports', 'RAG_V3_EVALUATION_REPORT.md');
      if (fs.existsSync(reportPath)) {
        const md = fs.readFileSync(reportPath, 'utf8');
        const pick = (re) => (md.match(re) || [])[1] || null;
        evalSummary = {
          missingKnowledgeHonesty: pick(/Missing-Knowledge Honesty Rate\s*\|\s*\*\*([^*]+)\*\*/i),
          domainAccuracy: pick(/Domain Classification Accuracy\s*\|\s*\*\*([^*]+)\*\*/i),
          sourceRecallAt6: pick(/Source Recall@6[^|]*\|\s*\*\*([^*]+)\*\*/i),
          safetyCompliance: pick(/Safety Boundary[^|]*\|\s*\*\*([^*]+)\*\*/i),
          citationCorrectness: pick(/Citation Correctness[^|]*\|\s*\*\*([^*]+)\*\*/i),
        };
      }
    } catch {
      evalSummary = null;
    }

    // Reference verification & stale-source scan (older than 180 days or missing URL/source)
    const staleCutoffMs = Date.now() - 180 * 24 * 60 * 60 * 1000;
    const published = await listPublishedContent();
    const staleContent = [];
    let missingRefCount = 0;
    for (const item of published) {
      const refText = String(item.sourceReference || '').trim();
      if (!refText || refText === 'General cosmetic education') missingRefCount += 1;
      const revMs = item.lastReviewedAt ? Date.parse(item.lastReviewedAt) : NaN;
      if (Number.isNaN(revMs) || revMs < staleCutoffMs) {
        staleContent.push({ contentId: item.contentId, title: item.title, lastReviewedAt: item.lastReviewedAt || null });
      }
    }
    const staleIngredients = [];
    let nonHttpsIngredientSources = 0;
    for (const ing of INGREDIENT_KB) {
      const revMs = ing.lastReviewedAt ? Date.parse(ing.lastReviewedAt) : NaN;
      if (!Number.isNaN(revMs) && revMs < staleCutoffMs) {
        staleIngredients.push({ id: ing.id, name: ing.name, lastReviewedAt: ing.lastReviewedAt });
      }
      for (const s of Array.isArray(ing.sources) ? ing.sources : []) {
        if (s?.url && !/^https:\/\//i.test(String(s.url))) nonHttpsIngredientSources += 1;
      }
    }

    // Aggregate AssistantFeedback (ZERO private message contents or user IDs)
    let feedbackDocs = [];
    try {
      feedbackDocs = await AssistantFeedback.find({});
    } catch {
      feedbackDocs = [];
    }
    const feedbackCounts = { total: 0, helpful: 0, inaccurate: 0, unsafe: 0, other: 0 };
    for (const fb of Array.isArray(feedbackDocs) ? feedbackDocs : []) {
      const p = toPlain(fb);
      feedbackCounts.total += 1;
      const rating = String(p?.rating || p?.feedbackType || '').toLowerCase();
      if (rating === 'helpful' || rating === 'up') feedbackCounts.helpful += 1;
      else if (rating === 'inaccurate' || rating === 'down') feedbackCounts.inaccurate += 1;
      else if (rating === 'unsafe') feedbackCounts.unsafe += 1;
      else feedbackCounts.other += 1;
    }

    // Recent AI failure audit count (non-PII aggregate)
    let recentAiFailures = 0;
    try {
      const audits = await AuditLog.find({ result: 'failed' });
      recentAiFailures = (Array.isArray(audits) ? audits : []).filter((a) =>
        /ai|assistant|rag/i.test(String(toPlain(a)?.eventType || ''))
      ).length;
    } catch {
      recentAiFailures = 0;
    }

    const providers = getProviderReadiness();
    const ragCoverage = await getRagCoverage().catch(() => null);

    return res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      database: {
        healthy: dbHealthy,
        latencyMs: dbLatencyMs,
        imageRetentionDays: getImageRetentionDays(),
        ...pgCounts,
      },
      rag: {
        codeCorpusRecords: corpus.stats.totalRecords,
        codeCorpusChunks: corpus.stats.totalChunks,
        liveSynced:
          pgCounts.ragRecords !== null &&
          pgCounts.ragChunks !== null &&
          pgCounts.ragRecords === corpus.stats.totalRecords &&
          pgCounts.ragChunks === corpus.stats.totalChunks &&
          pgCounts.ragIngestionJobsExists &&
          pgCounts.latestIngestionJob?.status === 'completed' &&
          pgCounts.latestIngestionJob?.recordsProcessed === corpus.stats.totalRecords,
        evalSummary,
        coverage: ragCoverage,
      },
      aiProviders: {
        ...providers,
        streamingSupported: false,
        hairVisionModelConnected: false,
        recentFailedEvents: recentAiFailures,
      },
      referenceAudit: {
        publishedContentChecked: published.length,
        contentWithoutSpecificSource: missingRefCount,
        staleContentCount: staleContent.length,
        staleContentSample: staleContent.slice(0, 12),
        ingredientsChecked: INGREDIENT_KB.length,
        staleIngredientsCount: staleIngredients.length,
        nonHttpsIngredientSources,
      },
      assistantFeedback: feedbackCounts,
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/operations/overview failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load operational health overview.' });
  }
});

module.exports = router;
