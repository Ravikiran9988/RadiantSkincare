const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const { requireRole, ROLES } = require('../middleware/auth');
const logger = require('../utils/logger');

const ContentItem = require('../models/ContentItem');
const { CONTENT_TYPES, PUBLICATION_STATUSES, EVIDENCE_LEVELS } = require('../models/ContentItem');
const ContentVersion = require('../models/ContentVersion');
const CatalogProduct = require('../models/CatalogProduct');
const IngredientRecord = require('../models/IngredientRecord');
const ChallengeDefinition = require('../models/ChallengeDefinition');
const PlatformSetting = require('../models/PlatformSetting');
const AuditLog = require('../models/AuditLog');

const { requirePermission } = require('../services/admin/permissions');
const { recordAuditEvent } = require('../services/admin/auditService');
const { buildSafeCsv } = require('../services/admin/csvUtils');
const {
  sanitizeCmsText,
  isValidContentTransition,
  pickAllowedPlatformSettings,
} = require('../services/admin/cmsSecurityService');
const { buildPlatformAnalytics } = require('../services/admin/analyticsService');
const { validateProductRecord } = require('../services/productIntelligence/catalogSchema');
const { ACHIEVEMENT_DEFINITIONS } = require('../services/engagement/achievementRules');

const router = express.Router();
const cmsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(auth);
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
    if (publicationStatus === 'published' && !perms.includes('admin.content.publish') && req.user.role !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({ message: 'Forbidden: admin.content.publish permission required to publish.' });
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

// ===========================================================================
// 2. PRODUCT CATALOGUE MANAGEMENT (Reuses Task 05 CatalogProduct)
// ===========================================================================

router.get('/products', requirePermission('admin.products.view'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.domain && ['skincare', 'haircare'].includes(req.query.domain)) filter.domain = req.query.domain;
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    const docs = await CatalogProduct.find(filter).sort({ updatedAt: -1 });
    return res.json({ success: true, items: (docs || []).map(toPlain) });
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
      verificationStatus: body.verificationStatus === 'verified' ? 'unverified' : body.verificationStatus || 'formulation_reference',
    });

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

// ===========================================================================
// 3. INGREDIENT KB MANAGEMENT (Reuses Task 05 IngredientRecord)
// ===========================================================================

router.get('/ingredients', requirePermission('admin.ingredients.view'), async (_req, res) => {
  try {
    const docs = await IngredientRecord.find({}).sort({ updatedAt: -1 });
    return res.json({ success: true, items: (docs || []).map(toPlain) });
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
    if (!id || !name || !body.category) {
      return res.status(400).json({ message: 'id, name, and category are required.' });
    }
    const existing = await IngredientRecord.findOne({ id });
    if (existing) return res.status(409).json({ message: 'Ingredient ID already exists.' });

    const created = await IngredientRecord.create({
      id,
      name,
      aliases: Array.isArray(body.aliases) ? body.aliases.map((a) => sanitizeCmsText(a, 80)).filter(Boolean) : [],
      category: sanitizeCmsText(body.category, 80),
      domain: ['skincare', 'haircare', 'both'].includes(body.domain) ? body.domain : 'both',
      generalFunction: sanitizeCmsText(body.generalFunction || '', 500),
      precautions: sanitizeCmsText(body.precautions || '', 500),
      evidenceLevel: ['established_cosmetic', 'common_practice', 'limited_or_uncertain'].includes(body.evidenceLevel)
        ? body.evidenceLevel
        : 'limited_or_uncertain',
      sourceReference: sanitizeCmsText(body.sourceReference || 'Pending verification', 240),
      lastReviewedAt: new Date().toISOString().slice(0, 10),
    });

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

// ===========================================================================
// 4. CHALLENGES & READ-ONLY ACHIEVEMENTS (Server-controlled triggers!)
// ===========================================================================

router.get('/challenges', requirePermission('admin.challenges.manage'), async (_req, res) => {
  try {
    const docs = await ChallengeDefinition.find({}).sort({ updatedAt: -1 });
    return res.json({ success: true, items: (docs || []).map(toPlain) });
  } catch (err) {
    logger.error('GET /api/admin/cms/challenges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load challenges.' });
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
// 7. PLATFORM SETTINGS (Super-admin only, strict allowlist, zero secrets!)
// ===========================================================================

router.get('/settings', requireRole(ROLES.SUPER_ADMIN), requirePermission('superadmin.platform.settings.manage'), async (_req, res) => {
  try {
    const doc = await PlatformSetting.findOne({ key: 'global' });
    return res.json({
      success: true,
      settings: toPlain(doc) || {
        key: 'global',
        publicPlatformName: 'RadiantSkincare',
        supportEmail: '',
        requireContentReview: true,
        maintenanceBanner: '',
        featureFlags: {
          enableChallenges: true,
          enableIngredientSpotlights: true,
          enableProductComparison: true,
        },
      },
    });
  } catch (err) {
    logger.error('GET /api/admin/cms/settings failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load platform settings.' });
  }
});

router.put('/settings', requireRole(ROLES.SUPER_ADMIN), requirePermission('superadmin.platform.settings.manage'), async (req, res) => {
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
    await recordAuditEvent({
      eventType: 'platform.settings.updated',
      actorId: req.user.id,
      actorRole: req.user.role,
      targetResourceType: 'settings',
      targetResourceId: 'global',
      result: 'success',
      metadata: { updatedKeys: Object.keys(update) },
    });
    return res.json({ success: true, settings: toPlain(saved) });
  } catch (err) {
    logger.error('PUT /api/admin/cms/settings failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save platform settings.' });
  }
});

module.exports = router;
