const express = require('express');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');
const logger = require('../utils/logger');

const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const UserContentPreference = require('../models/UserContentPreference');
const SavedContentItem = require('../models/SavedContentItem');
const { SAVABLE_ITEM_TYPES } = require('../models/SavedContentItem');
const UserChallengeParticipation = require('../models/UserChallengeParticipation');
const { PARTICIPATION_STATUSES } = require('../models/UserChallengeParticipation');
const UserAchievement = require('../models/UserAchievement');

// Existing Task 06 & 07A models for reproducible server-side achievement evaluation
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const PatchTestRecord = require('../models/PatchTestRecord');
const ReminderPreference = require('../models/ReminderPreference');

const { getIngredientSpotlights } = require('../services/engagement/curatedContentCatalog');
const {
  listPublishedContent,
  getPublishedContentByIdAsync,
  getPublishedCollections,
} = require('../services/engagement/contentCatalogService');
const {
  getPublishedChallenges,
  getPublishedChallengeById,
} = require('../services/engagement/curatedChallenges');
const {
  ACHIEVEMENT_DEFINITIONS,
  evaluateAchievementDefinitions,
} = require('../services/engagement/achievementRules');
const {
  getDailyTipsPair,
  buildPersonalizedFeed,
} = require('../services/engagement/personalizationService');
const { getLocalDateParts, isValidDateKey, normalizeTimeZone } = require('../services/routineManagement/timezoneUtils');

const router = express.Router();

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function loadOptionalContext(req) {
  if (!req.user?.id) {
    return { skinProfile: null, hairProfile: null, preferences: null, savedIds: new Set(), timeZone: 'UTC' };
  }
  const [skinDoc, hairDoc, prefDoc, savedDocs, remPref] = await Promise.all([
    SkinProfile.findOne({ userId: req.user.id }),
    HairProfile.findOne({ userId: req.user.id }),
    UserContentPreference.findOne({ userId: req.user.id }),
    SavedContentItem.find({ userId: req.user.id }),
    ReminderPreference.findOne({ userId: req.user.id }),
  ]);
  return {
    skinProfile: toPlain(skinDoc),
    hairProfile: toPlain(hairDoc),
    preferences: toPlain(prefDoc),
    savedIds: new Set((savedDocs || []).map((s) => s.itemId)),
    timeZone: normalizeTimeZone(remPref?.timezone || 'UTC'),
  };
}

async function evaluateAndPersistAchievements(userId) {
  const [journalEntries, checkIns, routines, routineLogs, patchTests, savedContent, participations, existing] =
    await Promise.all([
      BeautyJournalEntry.find({ userId }),
      DailyCheckIn.find({ userId }),
      TrackedRoutine.find({ userId }),
      RoutineLog.find({ userId }),
      PatchTestRecord.find({ userId }),
      SavedContentItem.find({ userId }),
      UserChallengeParticipation.find({ userId }),
      UserAchievement.find({ userId }),
    ]);

  const earnedMap = new Map((existing || []).map((e) => [e.achievementId, toPlain(e)]));
  const qualifying = evaluateAchievementDefinitions({
    journalEntries: (journalEntries || []).map(toPlain),
    checkIns: (checkIns || []).map(toPlain),
    routines: (routines || []).map(toPlain),
    routineLogs: (routineLogs || []).map(toPlain),
    patchTests: (patchTests || []).map(toPlain),
    savedContent: (savedContent || []).map(toPlain),
    participations: (participations || []).map(toPlain),
  });

  const newlyUnlocked = [];
  for (const item of qualifying) {
    if (earnedMap.has(item.achievementId)) continue;
    try {
      const created = await UserAchievement.create({
        userId,
        ...item,
        unlockedAt: new Date(),
      });
      const plain = toPlain(created);
      earnedMap.set(item.achievementId, plain);
      newlyUnlocked.push(plain);
    } catch (err) {
      if (err && err.code !== 11000) throw err;
    }
  }

  return {
    newlyUnlocked,
    earnedCount: earnedMap.size,
    definitions: ACHIEVEMENT_DEFINITIONS.map((def) => {
      const unlocked = earnedMap.get(def.achievementId) || null;
      return {
        achievementId: def.achievementId,
        title: def.title,
        description: def.description,
        category: def.category,
        icon: def.icon,
        criteriaText: def.criteriaText,
        unlocked: Boolean(unlocked),
        unlockedAt: unlocked?.unlockedAt || null,
        evidenceSummary: unlocked?.evidenceSummary || null,
      };
    }),
  };
}

// ===========================================================================
// PUBLIC / OPTIONAL-AUTH ROUTES (Guests see published content only)
// ===========================================================================

router.get('/content', optionalAuth, async (req, res) => {
  try {
    const { domain = 'all', q = '', contentType = '', category = '', page = 1, limit = 12 } = req.query || {};
    const qLower = String(q || '').trim().toLowerCase();
    const allPublished = await listPublishedContent();
    const published = allPublished.filter((item) => {
      if (domain && domain !== 'all' && item.domain !== domain) return false;
      if (contentType && item.contentType !== contentType) return false;
      if (category && item.category !== category) return false;
      if (qLower) {
        const hay = [item.title, item.summary, item.category, ...(item.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
    const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
    const total = published.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
    const start = (safePage - 1) * safeLimit;
    return res.json({
      success: true,
      source: 'canonical_cms_pipeline',
      pagination: { page: safePage, limit: safeLimit, total, totalPages },
      categories: [...new Set(allPublished.map((i) => i.category))],
      items: published.slice(start, start + safeLimit),
    });
  } catch (err) {
    logger.error('GET /api/engagement/content failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load educational content' });
  }
});

router.get('/content/:contentId', async (req, res) => {
  try {
    const item = await getPublishedContentByIdAsync(String(req.params.contentId || '').trim());
    if (!item) return res.status(404).json({ message: 'Published content item not found.' });
    const allPublished = await listPublishedContent();
    const related = allPublished
      .filter((other) => other.contentId !== item.contentId && (other.domain === item.domain || other.category === item.category))
      .slice(0, 4)
      .map((r) => ({
        contentId: r.contentId,
        title: r.title,
        summary: r.summary,
        category: r.category,
        domain: r.domain,
        contentType: r.contentType,
        readingMinutes: r.readingMinutes,
      }));
    return res.json({ success: true, item, relatedContent: related });
  } catch (err) {
    logger.error('GET /api/engagement/content/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load content item' });
  }
});

router.get('/collections', async (_req, res) => {
  try {
    const collections = await getPublishedCollections();
    return res.json({ success: true, items: collections });
  } catch (err) {
    logger.error('GET /api/engagement/collections failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load editorial collections' });
  }
});

router.get('/ingredient-spotlights', (req, res) => {
  const { q = '', limit = 12 } = req.query || {};
  return res.json({
    success: true,
    source: 'Task 05 curated ingredient knowledge base (no duplicate DB)',
    items: getIngredientSpotlights({ q, limit }),
  });
});

router.get('/daily-tip', optionalAuth, async (req, res) => {
  try {
    const context = await loadOptionalContext(req);
    const dateKey = getLocalDateParts(new Date(), context.timeZone).dateKey;
    const published = await listPublishedContent();
    const pair = getDailyTipsPair(context, dateKey, published);
    return res.json({
      success: true,
      authenticated: Boolean(req.user?.id),
      tip: pair.tip,
      skincareTip: pair.skincareTip,
      haircareTip: pair.haircareTip,
      dateKey: pair.dateKey,
    });
  } catch (err) {
    logger.error('GET /api/engagement/daily-tip failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load daily tip' });
  }
});

router.get('/feed', optionalAuth, async (req, res) => {
  try {
    const context = await loadOptionalContext(req);
    const { domain = 'all', q = '', contentType = '', sort = 'for-you', page = 1, limit = 12 } = req.query || {};
    const published = await listPublishedContent();
    const feed = buildPersonalizedFeed(context, {
      domain,
      q,
      contentType,
      sort,
      page,
      limit,
      publishedItems: published,
    });
    return res.json({
      success: true,
      authenticated: Boolean(req.user?.id),
      ...feed,
    });
  } catch (err) {
    logger.error('GET /api/engagement/feed failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate personalized feed' });
  }
});

router.get('/challenges', optionalAuth, async (req, res) => {
  try {
    const challenges = getPublishedChallenges();
    let partMap = new Map();
    if (req.user?.id) {
      const docs = await UserChallengeParticipation.find({ userId: req.user.id });
      partMap = new Map((docs || []).map((d) => [d.challengeId, toPlain(d)]));
    }
    return res.json({
      success: true,
      authenticated: Boolean(req.user?.id),
      items: challenges.map((ch) => ({
        ...ch,
        participation: partMap.get(ch.challengeId) || null,
      })),
    });
  } catch (err) {
    logger.error('GET /api/engagement/challenges failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load challenges' });
  }
});

router.get('/challenges/:challengeId', optionalAuth, async (req, res) => {
  const ch = getPublishedChallengeById(String(req.params.challengeId || '').trim());
  if (!ch) return res.status(404).json({ message: 'Challenge not found.' });
  let participation = null;
  if (req.user?.id) {
    const doc = await UserChallengeParticipation.findOne({ userId: req.user.id, challengeId: ch.challengeId });
    participation = toPlain(doc);
  }
  return res.json({ success: true, challenge: ch, participation });
});

// ===========================================================================
// AUTHENTICATED USER ROUTES (Strictly req.user.id)
// ===========================================================================

router.get('/preferences', auth, async (req, res) => {
  try {
    const doc = await UserContentPreference.findOne({ userId: req.user.id });
    return res.json({
      success: true,
      preferences: toPlain(doc) || {
        interests: [],
        climatePreference: '',
        dismissedContentIds: [],
        viewedContentIds: [],
        readContentIds: [],
        hideAchievements: false,
      },
    });
  } catch (err) {
    logger.error('GET /api/engagement/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load preferences' });
  }
});

router.put('/preferences', auth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const update = {};
    if (Array.isArray(body.interests)) {
      update.interests = [...new Set(body.interests.map((s) => String(s || '').trim().toLowerCase().slice(0, 60)).filter(Boolean))].slice(0, 20);
    }
    if (body.climatePreference !== undefined && ['', 'hot', 'humid', 'dry', 'cold', 'mild'].includes(body.climatePreference)) {
      update.climatePreference = body.climatePreference;
    }
    if (body.hideAchievements !== undefined) {
      update.hideAchievements = Boolean(body.hideAchievements);
    }
    const saved = await UserContentPreference.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { userId: req.user.id, ...update } },
      { upsert: true, new: true, runValidators: true }
    );
    return res.json({ success: true, preferences: toPlain(saved) });
  } catch (err) {
    logger.error('PUT /api/engagement/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save preferences' });
  }
});

router.post('/interactions', auth, async (req, res) => {
  try {
    const { contentId, action } = req.body || {};
    const allowedActions = ['view', 'read', 'dismiss', 'undismiss', 'complete_tip', 'helpful', 'not_helpful'];
    if (!contentId || !allowedActions.includes(action)) {
      return res.status(400).json({ message: `contentId and valid action (${allowedActions.join(', ')}) are required.` });
    }
    const target = await getPublishedContentByIdAsync(String(contentId).trim());
    if (!target) return res.status(404).json({ message: 'Published content item not found.' });

    let pref = await UserContentPreference.findOne({ userId: req.user.id });
    if (!pref) {
      pref = await UserContentPreference.findOneAndUpdate(
        { userId: req.user.id },
        { $set: { userId: req.user.id } },
        { upsert: true, new: true }
      );
    }
    const viewed = new Set(pref.viewedContentIds || []);
    const read = new Set(pref.readContentIds || []);
    const dismissed = new Set(pref.dismissedContentIds || []);
    const completedTips = new Set(pref.completedTipIds || []);
    const helpfulVotes = pref.helpfulVotes && typeof pref.helpfulVotes === 'object' ? { ...pref.helpfulVotes } : {};

    if (action === 'view') viewed.add(target.contentId);
    if (action === 'read') {
      read.add(target.contentId);
      viewed.add(target.contentId);
    }
    if (action === 'complete_tip') {
      completedTips.add(target.contentId);
      read.add(target.contentId);
      viewed.add(target.contentId);
    }
    if (action === 'dismiss') dismissed.add(target.contentId);
    if (action === 'undismiss') dismissed.delete(target.contentId);
    if (action === 'helpful' || action === 'not_helpful') {
      helpfulVotes[target.contentId] = action;
    }

    pref.viewedContentIds = [...viewed].slice(-100);
    pref.readContentIds = [...read].slice(-100);
    pref.dismissedContentIds = [...dismissed].slice(-100);
    pref.completedTipIds = [...completedTips].slice(-150);
    pref.helpfulVotes = helpfulVotes;
    await pref.save();

    return res.json({ success: true, preferences: toPlain(pref) });
  } catch (err) {
    logger.error('POST /api/engagement/interactions failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record content interaction' });
  }
});

router.get('/saved', auth, async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.domain && req.query.domain !== 'all') filter.domain = req.query.domain;
    const docs = await SavedContentItem.find(filter).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: (docs || []).map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /api/engagement/saved failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved content' });
  }
});

router.post('/saved', auth, async (req, res) => {
  try {
    const { itemType = 'content', itemId, title, category = '', domain = 'self_care' } = req.body || {};
    if (!SAVABLE_ITEM_TYPES.includes(itemType) || !itemId || !title) {
      return res.status(400).json({ message: 'Valid itemType, itemId, and title are required.' });
    }
    const existing = await SavedContentItem.findOne({
      userId: req.user.id,
      itemType,
      itemId: String(itemId).trim(),
    });
    if (existing) {
      return res.json({ success: true, alreadySaved: true, item: toPlain(existing) });
    }
    const created = await SavedContentItem.create({
      userId: req.user.id,
      itemType,
      itemId: String(itemId).trim().slice(0, 80),
      title: String(title).trim().slice(0, 180),
      category: String(category).trim().slice(0, 80),
      domain: String(domain).trim().slice(0, 40),
    });
    return res.status(201).json({ success: true, alreadySaved: false, item: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/engagement/saved failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save item' });
  }
});

router.delete('/saved/:itemType/:itemId', auth, async (req, res) => {
  try {
    const deleted = await SavedContentItem.deleteOne({
      userId: req.user.id,
      itemType: String(req.params.itemType).trim(),
      itemId: String(req.params.itemId).trim(),
    });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved item not found.' });
    }
    return res.json({ success: true, message: 'Removed from saved content.' });
  } catch (err) {
    logger.error('DELETE /api/engagement/saved failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove saved item' });
  }
});

router.post('/challenges/:challengeId/join', auth, async (req, res) => {
  try {
    const ch = getPublishedChallengeById(String(req.params.challengeId || '').trim());
    if (!ch) return res.status(404).json({ message: 'Challenge not found.' });

    const existing = await UserChallengeParticipation.findOne({
      userId: req.user.id,
      challengeId: ch.challengeId,
    });
    if (existing) {
      if (existing.status === 'left' || existing.status === 'paused') {
        existing.status = 'active';
        existing.pausedAt = null;
        await existing.save();
      }
      return res.json({ success: true, alreadyJoined: true, participation: toPlain(existing) });
    }

    const created = await UserChallengeParticipation.create({
      userId: req.user.id,
      challengeId: ch.challengeId,
      status: 'active',
      startedAt: new Date(),
      activityLogs: [],
    });
    return res.status(201).json({ success: true, alreadyJoined: false, participation: toPlain(created) });
  } catch (err) {
    logger.error('POST /api/engagement/challenges/:id/join failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to join challenge' });
  }
});

router.post('/challenges/:challengeId/activity', auth, async (req, res) => {
  try {
    const ch = getPublishedChallengeById(String(req.params.challengeId || '').trim());
    if (!ch) return res.status(404).json({ message: 'Challenge not found.' });

    const part = await UserChallengeParticipation.findOne({
      userId: req.user.id,
      challengeId: ch.challengeId,
    });
    if (!part) return res.status(404).json({ message: 'Join this challenge before logging activity.' });

    const { activityId, dateKey, status = 'completed' } = req.body || {};
    if (!['completed', 'skipped'].includes(status)) {
      return res.status(400).json({ message: 'status must be completed or skipped.' });
    }
    const safeActivity = ch.activities.some((a) => a.activityId === activityId)
      ? activityId
      : ch.activities[0]?.activityId || 'daily';
    const remPref = await ReminderPreference.findOne({ userId: req.user.id });
    const tz = normalizeTimeZone(remPref?.timezone || 'UTC');
    const safeDate = isValidDateKey(dateKey) ? dateKey : getLocalDateParts(new Date(), tz).dateKey;

    const logs = Array.isArray(part.activityLogs) ? [...part.activityLogs] : [];
    const idx = logs.findIndex((l) => l.activityId === safeActivity && l.dateKey === safeDate);
    if (idx >= 0) {
      logs[idx] = { ...logs[idx], status, recordedAt: new Date() };
    } else {
      logs.push({ activityId: safeActivity, dateKey: safeDate, status, recordedAt: new Date() });
    }
    part.activityLogs = logs;
    await part.save();

    return res.json({ success: true, participation: toPlain(part) });
  } catch (err) {
    logger.error('POST /api/engagement/challenges/:id/activity failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to log challenge activity' });
  }
});

router.patch('/challenges/:challengeId/status', auth, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!PARTICIPATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${PARTICIPATION_STATUSES.join(', ')}` });
    }
    const part = await UserChallengeParticipation.findOne({
      userId: req.user.id,
      challengeId: String(req.params.challengeId || '').trim(),
    });
    if (!part) return res.status(404).json({ message: 'Challenge participation not found.' });

    part.status = status;
    part.pausedAt = status === 'paused' ? new Date() : null;
    part.completedAt = status === 'completed' ? new Date() : part.completedAt;
    await part.save();

    return res.json({ success: true, participation: toPlain(part) });
  } catch (err) {
    logger.error('PATCH /api/engagement/challenges/:id/status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update challenge status' });
  }
});

router.get('/achievements', auth, async (req, res) => {
  try {
    const result = await evaluateAndPersistAchievements(req.user.id);
    const pref = await UserContentPreference.findOne({ userId: req.user.id });
    return res.json({
      success: true,
      hideAchievements: Boolean(pref?.hideAchievements),
      ...result,
    });
  } catch (err) {
    logger.error('GET /api/engagement/achievements failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load achievements' });
  }
});

router.post('/achievements/evaluate', auth, async (req, res) => {
  try {
    const result = await evaluateAndPersistAchievements(req.user.id);
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error('POST /api/engagement/achievements/evaluate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to evaluate achievements' });
  }
});

module.exports = router;
