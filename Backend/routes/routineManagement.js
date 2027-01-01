const express = require('express');
const crypto = require('node:crypto');
const { isValidId } = require('../db/pgModel');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');

const TrackedRoutine = require('../models/TrackedRoutine');
const { ROUTINE_STATUSES, ROUTINE_TIME_SLOTS, WEEKDAY_NAMES } = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const { LOG_STATUSES } = require('../models/RoutineLog');
const ShelfProduct = require('../models/ShelfProduct');
const { SHELF_STATUSES, SHELF_DOMAINS } = require('../models/ShelfProduct');
const PatchTestRecord = require('../models/PatchTestRecord');
const { PATCH_TEST_STATUSES } = require('../models/PatchTestRecord');
const ReminderPreference = require('../models/ReminderPreference');
const { REMINDER_CATEGORIES } = require('../models/ReminderPreference');
const InAppNotification = require('../models/InAppNotification');
const { NOTIFICATION_STATUSES } = require('../models/InAppNotification');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const UserContentPreference = require('../models/UserContentPreference');

const { buildTask06RoutineDraft, annotatePlanCatalogAvailability } = require('../services/skincarePlan/skincarePlanService');
const { buildTask06HairRoutineDraft } = require('../services/haircarePlan/haircarePlanService');
const { getUnifiedProductById } = require('../services/productIntelligence/catalogSchema');
const {
  isValidTimeZone,
  normalizeTimeZone,
  getLocalDateParts,
  isValidDateKey,
  addDaysToDateKey,
} = require('../services/routineManagement/timezoneUtils');
const { evaluateShelfExpiry, buildExpiryOverview } = require('../services/routineManagement/expiryService');
const {
  makeRoutineStepId,
  sanitizeSteps,
  sanitizeScheduledDays,
  validateRoutineType,
  buildRoutineDraftFromSkincareContract,
  buildRoutineDraftFromHaircareContract,
  isRoutineSourceOutdated,
  checkRoutineIntelligence,
  buildRoutineAudit,
  buildAdherenceSummary,
  buildScheduleForDate,
  buildCalendarRange,
} = require('../services/routineManagement/routineService');
const { syncDueRemindersForUser } = require('../services/routineManagement/reminderService');

const router = express.Router();

// Every route in this router requires authentication and scopes strictly to req.user.id
router.use(auth);

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function isValidObjectId(id) {
  return isValidId(String(id || ''));
}

function parseOptionalDate(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? 'INVALID' : d;
}

async function getUserReminderPref(userId) {
  const doc = await ReminderPreference.findOne({ userId });
  if (doc) return doc;
  return {
    userId,
    timezone: 'UTC',
    globalPaused: false,
    expiryLeadDays: 30,
    emailEnabled: false,
    categorySettings: {
      morning_skincare: true,
      evening_skincare: true,
      hair_wash: true,
      hair_treatment: true,
      product_application: true,
      patch_test: true,
      product_expiry: true,
      custom: true,
    },
    rules: [],
  };
}

async function loadUserExclusions(userId) {
  const [skinPlan, hairPlan, skinProfile, hairProfile, prefDoc] = await Promise.all([
    SkincarePlan.findOne({ userId }),
    HaircarePlan.findOne({ userId }),
    SkinProfile.findOne({ userId }),
    HairProfile.findOne({ userId }),
    UserContentPreference.findOne({ userId }).catch(() => null),
  ]);
  const ingPrefs = prefDoc?.ingredientPreferences || {};
  const list = [
    ...(Array.isArray(skinPlan?.preferences?.exclusions) ? skinPlan.preferences.exclusions : []),
    ...(Array.isArray(hairProfile?.preferences?.knownSensitivities) ? hairProfile.preferences.knownSensitivities : []),
    ...(Array.isArray(hairPlan?.preferences?.knownSensitivities) ? hairPlan.preferences.knownSensitivities : []),
    ...(Array.isArray(ingPrefs.avoidIngredients) ? ingPrefs.avoidIngredients : []),
    ...(Array.isArray(ingPrefs.previouslyIrritating) ? ingPrefs.previouslyIrritating : []),
  ];
  return {
    exclusions: [...new Set(list.map((s) => String(s || '').trim()).filter(Boolean))],
    preferredIngredients: Array.isArray(ingPrefs.preferredIngredients) ? ingPrefs.preferredIngredients : [],
    isSensitive:
      skinProfile?.skinType?.value === 'Sensitive' ||
      skinProfile?.sensitivity?.value === 'Yes' ||
      hairProfile?.scalpType?.value === 'Sensitive',
    skincarePlan: toPlain(skinPlan),
    haircarePlan: toPlain(hairPlan),
  };
}

// ===========================================================================
// 1. PLAN-TO-ROUTINE DRAFTS (Consumes Task 03B & Task 04B Contracts)
// ===========================================================================

router.get('/drafts/skincare', async (req, res) => {
  try {
    const timeFilter = ['AM', 'PM', 'all'].includes(req.query.timeFilter) ? req.query.timeFilter : 'all';
    const savedPlanDoc = await SkincarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({
        message: 'No saved skincare plan found. Save a plan on /skincare-plan before converting to a routine.',
      });
    }
    const annotated = await annotatePlanCatalogAvailability(savedPlanDoc);
    const contractDraft = buildTask06RoutineDraft(annotated);
    const draft = buildRoutineDraftFromSkincareContract(contractDraft, { timeFilter });
    return res.json({ success: true, contractVersion: contractDraft.contractVersion, draft });
  } catch (err) {
    logger.error('GET /routine-hub/drafts/skincare failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to prepare skincare routine draft' });
  }
});

router.get('/drafts/haircare', async (req, res) => {
  try {
    const groupFilter = ['wash_day', 'between_wash', 'all'].includes(req.query.groupFilter)
      ? req.query.groupFilter
      : 'all';
    const savedPlanDoc = await HaircarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({
        message: 'No saved haircare plan found. Save a plan on /haircare-plan before converting to a routine.',
      });
    }
    const contractDraft = buildTask06HairRoutineDraft(savedPlanDoc);
    const draft = buildRoutineDraftFromHaircareContract(contractDraft, { groupFilter });
    return res.json({ success: true, contractVersion: contractDraft.contractVersion, draft });
  } catch (err) {
    logger.error('GET /routine-hub/drafts/haircare failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to prepare haircare routine draft' });
  }
});

// ===========================================================================
// 2. TRACKED ROUTINES CRUD & BUILDER
// ===========================================================================

router.get('/routines', async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.status && ROUTINE_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const [docs, plans] = await Promise.all([
      TrackedRoutine.find(filter).sort({ createdAt: -1 }),
      Promise.all([
        SkincarePlan.findOne({ userId: req.user.id }),
        HaircarePlan.findOne({ userId: req.user.id }),
      ]),
    ]);
    const skincarePlan = toPlain(plans[0]);
    const haircarePlan = toPlain(plans[1]);

    const items = docs.map((d) => {
      const plain = toPlain(d);
      return {
        ...plain,
        id: String(plain._id || ''),
        isOutdated: isRoutineSourceOutdated(plain, { skincarePlan, haircarePlan }),
      };
    });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /routine-hub/routines failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load routines' });
  }
});

router.post('/routines', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) {
      return res.status(400).json({ message: 'Routine name is required (max 120 characters).' });
    }
    const type = validateRoutineType(body.type) ? body.type : 'custom';
    const timeOfDay = ROUTINE_TIME_SLOTS.includes(body.timeOfDay) ? body.timeOfDay : 'custom';
    const preferredTime =
      typeof body.preferredTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(body.preferredTime)
        ? body.preferredTime
        : '08:00';
    const steps = sanitizeSteps(body.steps);
    const scheduledDays = sanitizeScheduledDays(body.scheduledDays);
    const status = body.status === 'paused' ? 'paused' : 'active';

    const ctx = await loadUserExclusions(req.user.id);
    const intelligence = steps.length > 0
      ? await checkRoutineIntelligence(steps, { userExclusions: ctx.exclusions, isSensitive: ctx.isSensitive })
      : null;

    const created = await TrackedRoutine.create({
      userId: req.user.id,
      name,
      type,
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 500) : '',
      status,
      scheduledDays,
      timeOfDay,
      preferredTime,
      estimatedMinutes:
        body.estimatedMinutes !== undefined && body.estimatedMinutes !== null && Number.isFinite(Number(body.estimatedMinutes))
          ? Math.max(0, Math.min(240, Math.round(Number(body.estimatedMinutes))))
          : null,
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '',
      steps,
      sourcePlanType: ['skincare', 'haircare'].includes(body.sourcePlanType) ? body.sourcePlanType : null,
      sourcePlanId: typeof body.sourcePlanId === 'string' ? body.sourcePlanId.trim().slice(0, 60) : null,
      sourcePlanVersion: Number.isInteger(body.sourcePlanVersion) && body.sourcePlanVersion >= 1 ? body.sourcePlanVersion : null,
      sourceContractVersion: typeof body.sourceContractVersion === 'string' ? body.sourceContractVersion.trim().slice(0, 60) : null,
      pausedAt: status === 'paused' ? new Date() : null,
    });

    const plain = toPlain(created);
    return res.status(201).json({
      success: true,
      routine: { ...plain, id: String(plain._id || '') },
      intelligence,
    });
  } catch (err) {
    logger.error('POST /routine-hub/routines failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create routine' });
  }
});

router.get('/routines/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid routine id' });
  try {
    const doc = await TrackedRoutine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Routine not found' });
    const plain = toPlain(doc);
    const ctx = await loadUserExclusions(req.user.id);
    const intelligence = await checkRoutineIntelligence(plain.steps || [], {
      userExclusions: ctx.exclusions,
      isSensitive: ctx.isSensitive,
    });
    return res.json({
      success: true,
      routine: {
        ...plain,
        id: String(plain._id || ''),
        isOutdated: isRoutineSourceOutdated(plain, ctx),
      },
      intelligence,
    });
  } catch (err) {
    logger.error('GET /routine-hub/routines/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load routine' });
  }
});

router.put('/routines/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid routine id' });
  try {
    const doc = await TrackedRoutine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Routine not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.name !== undefined) {
      const cleanName = typeof body.name === 'string' ? body.name.trim() : '';
      if (!cleanName || cleanName.length > 120) {
        return res.status(400).json({ message: 'Routine name must be 1–120 characters.' });
      }
      doc.name = cleanName;
    }
    if (body.type !== undefined && validateRoutineType(body.type)) doc.type = body.type;
    if (body.description !== undefined && typeof body.description === 'string') {
      doc.description = body.description.trim().slice(0, 500);
    }
    if (body.timeOfDay !== undefined && ROUTINE_TIME_SLOTS.includes(body.timeOfDay)) {
      doc.timeOfDay = body.timeOfDay;
    }
    if (body.preferredTime !== undefined) {
      if (typeof body.preferredTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.preferredTime)) {
        return res.status(400).json({ message: 'preferredTime must be HH:mm (24-hour format).' });
      }
      doc.preferredTime = body.preferredTime;
    }
    if (body.scheduledDays !== undefined) doc.scheduledDays = sanitizeScheduledDays(body.scheduledDays);
    if (body.estimatedMinutes !== undefined) {
      doc.estimatedMinutes =
        body.estimatedMinutes === null || body.estimatedMinutes === ''
          ? null
          : Math.max(0, Math.min(240, Math.round(Number(body.estimatedMinutes) || 0)));
    }
    if (body.notes !== undefined && typeof body.notes === 'string') {
      doc.notes = body.notes.trim().slice(0, 1000);
    }
    if (body.steps !== undefined) {
      doc.steps = sanitizeSteps(body.steps);
    }

    await doc.save();
    const plain = toPlain(doc);
    const ctx = await loadUserExclusions(req.user.id);
    const intelligence = await checkRoutineIntelligence(plain.steps || [], {
      userExclusions: ctx.exclusions,
      isSensitive: ctx.isSensitive,
    });
    return res.json({
      success: true,
      routine: { ...plain, id: String(plain._id || '') },
      intelligence,
    });
  } catch (err) {
    logger.error('PUT /routine-hub/routines/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update routine' });
  }
});

router.patch('/routines/:id/status', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid routine id' });
  const { status } = req.body || {};
  if (!ROUTINE_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${ROUTINE_STATUSES.join(', ')}` });
  }
  try {
    const doc = await TrackedRoutine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Routine not found' });
    doc.status = status;
    doc.pausedAt = status === 'paused' ? new Date() : null;
    doc.archivedAt = status === 'archived' ? new Date() : null;
    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, routine: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PATCH /routine-hub/routines/:id/status failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update routine status' });
  }
});

router.post('/routines/:id/duplicate', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid routine id' });
  try {
    const original = await TrackedRoutine.findOne({ _id: req.params.id, userId: req.user.id });
    if (!original) return res.status(404).json({ message: 'Routine not found' });
    const plain = toPlain(original);
    const copy = await TrackedRoutine.create({
      userId: req.user.id,
      name: `${plain.name} (Copy)`.slice(0, 120),
      type: plain.type,
      description: plain.description,
      status: 'paused',
      scheduledDays: plain.scheduledDays,
      timeOfDay: plain.timeOfDay,
      preferredTime: plain.preferredTime,
      estimatedMinutes: plain.estimatedMinutes,
      notes: plain.notes,
      steps: (plain.steps || []).map((s, idx) => ({
        ...s,
        stepId: makeRoutineStepId('dup'),
        order: idx + 1,
      })),
      sourcePlanType: plain.sourcePlanType,
      sourcePlanId: plain.sourcePlanId,
      sourcePlanVersion: plain.sourcePlanVersion,
      sourceContractVersion: plain.sourceContractVersion,
      pausedAt: new Date(),
    });
    const out = toPlain(copy);
    return res.status(201).json({ success: true, routine: { ...out, id: String(out._id || '') } });
  } catch (err) {
    logger.error('POST /routine-hub/routines/:id/duplicate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to duplicate routine' });
  }
});

router.delete('/routines/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid routine id' });
  try {
    const deleted = await TrackedRoutine.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Routine not found' });
    }
    await RoutineLog.deleteMany({ userId: req.user.id, routineId: req.params.id });
    return res.json({ success: true, message: 'Routine deleted.' });
  } catch (err) {
    logger.error('DELETE /routine-hub/routines/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete routine' });
  }
});

// ===========================================================================
// 3. DAILY SCHEDULE, COMPLETION, CALENDAR & HISTORY
// ===========================================================================

router.get('/audit', async (req, res) => {
  try {
    const [routines, ctx] = await Promise.all([
      TrackedRoutine.find({ userId: req.user.id, status: 'active' }),
      loadUserExclusions(req.user.id),
    ]);
    const audit = await buildRoutineAudit(routines.map(toPlain), {
      userExclusions: ctx.exclusions,
      isSensitive: ctx.isSensitive,
    });
    return res.json({ success: true, audit });
  } catch (err) {
    logger.error('GET /routine-hub/audit failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to run routine audit' });
  }
});

// Complete AM+PM routine ingredient analyzer, gaps, duplicates, active overlap, & adherence
router.get('/intelligence/complete', async (req, res) => {
  try {
    const [routines, logs, pref, ctx] = await Promise.all([
      TrackedRoutine.find({ userId: req.user.id }),
      RoutineLog.find({ userId: req.user.id }),
      getUserReminderPref(req.user.id),
      loadUserExclusions(req.user.id),
    ]);
    const plainRoutines = routines.map(toPlain);
    const plainLogs = logs.map(toPlain);
    const timeZone = normalizeTimeZone(pref?.timezone || 'UTC');
    const [audit] = await Promise.all([
      buildRoutineAudit(plainRoutines, {
        userExclusions: ctx.exclusions,
        isSensitive: ctx.isSensitive,
      }),
    ]);
    const adherence = buildAdherenceSummary(plainRoutines, plainLogs, timeZone);
    return res.json({
      success: true,
      audit,
      adherence,
      userPreferences: {
        exclusionCount: ctx.exclusions.length,
        exclusions: ctx.exclusions,
        preferredCount: ctx.preferredIngredients.length,
        isSensitive: ctx.isSensitive,
      },
      limitations:
        'Routine intelligence evaluates listed catalog key ingredients using educational cosmetic rules only. Unlisted products, exact concentrations, pH, and personal skin tolerance cannot be guaranteed.',
    });
  } catch (err) {
    logger.error('GET /routine-hub/intelligence/complete failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to run complete routine intelligence analysis' });
  }
});

router.get('/today', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    const timeZone = normalizeTimeZone(req.query.tz || pref.timezone);
    const todayKey =
      req.query.dateKey && isValidDateKey(req.query.dateKey)
        ? req.query.dateKey
        : getLocalDateParts(new Date(), timeZone).dateKey;

    const [routines, logs, notifications] = await Promise.all([
      TrackedRoutine.find({ userId: req.user.id }),
      RoutineLog.find({ userId: req.user.id, dateKey: todayKey }),
      InAppNotification.find({ userId: req.user.id, status: 'unread' }).sort({ scheduledFor: -1 }),
    ]);

    const schedule = buildScheduleForDate(
      routines.map(toPlain),
      logs.map(toPlain),
      todayKey,
      timeZone
    );

    return res.json({
      success: true,
      ...schedule,
      unreadReminderCount: notifications.length,
    });
  } catch (err) {
    logger.error('GET /routine-hub/today failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load today schedule' });
  }
});

router.get('/calendar', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    const timeZone = normalizeTimeZone(req.query.tz || pref.timezone);
    const todayKey = getLocalDateParts(new Date(), timeZone).dateKey;
    const startKey = isValidDateKey(req.query.start) ? req.query.start : addDaysToDateKey(todayKey, -3);
    const endKey = isValidDateKey(req.query.end) ? req.query.end : addDaysToDateKey(todayKey, 10);

    const [routines, logs] = await Promise.all([
      TrackedRoutine.find({ userId: req.user.id }),
      RoutineLog.find({ userId: req.user.id, dateKey: { $gte: startKey, $lte: endKey } }),
    ]);

    const days = buildCalendarRange(
      routines.map(toPlain),
      logs.map(toPlain),
      startKey,
      endKey,
      timeZone
    );
    return res.json({ success: true, timeZone, startKey, endKey, days });
  } catch (err) {
    logger.error('GET /routine-hub/calendar failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load calendar view' });
  }
});

router.post('/logs', async (req, res) => {
  try {
    const { routineId, stepId, dateKey, status, reason = '', note = '' } = req.body || {};
    if (!isValidObjectId(routineId)) return res.status(400).json({ message: 'Valid routineId is required.' });
    if (typeof stepId !== 'string' || !stepId.trim()) return res.status(400).json({ message: 'stepId is required.' });
    if (!LOG_STATUSES.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${LOG_STATUSES.join(', ')}` });
    }

    const routine = await TrackedRoutine.findOne({ _id: routineId, userId: req.user.id });
    if (!routine) return res.status(404).json({ message: 'Routine not found' });
    const stepExists = (routine.steps || []).some((s) => s.stepId === stepId);
    if (!stepExists) return res.status(404).json({ message: 'Step not found in this routine' });

    const pref = await getUserReminderPref(req.user.id);
    const timeZone = normalizeTimeZone(pref.timezone);
    const safeDateKey = isValidDateKey(dateKey) ? dateKey : getLocalDateParts(new Date(), timeZone).dateKey;

    const log = await RoutineLog.findOneAndUpdate(
      { userId: req.user.id, routineId, stepId, dateKey: safeDateKey },
      {
        $set: {
          status,
          reason: typeof reason === 'string' ? reason.trim().slice(0, 300) : '',
          note: typeof note === 'string' ? note.trim().slice(0, 500) : '',
          timezone: timeZone,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const plain = toPlain(log);
    return res.json({ success: true, log: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /routine-hub/logs failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record step completion' });
  }
});

router.delete('/logs', async (req, res) => {
  try {
    const routineId = req.body?.routineId || req.query?.routineId;
    const stepId = req.body?.stepId || req.query?.stepId;
    const dateKey = req.body?.dateKey || req.query?.dateKey;
    if (!isValidObjectId(routineId) || !stepId || !isValidDateKey(dateKey)) {
      return res.status(400).json({ message: 'routineId, stepId, and valid dateKey (YYYY-MM-DD) are required.' });
    }
    const deleted = await RoutineLog.deleteOne({ userId: req.user.id, routineId, stepId, dateKey });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Completion log not found' });
    }
    return res.json({ success: true, message: 'Step reverted to pending.' });
  } catch (err) {
    logger.error('DELETE /routine-hub/logs failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to undo completion' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    const timeZone = normalizeTimeZone(pref.timezone);
    const todayKey = getLocalDateParts(new Date(), timeZone).dateKey;
    const start30 = addDaysToDateKey(todayKey, -29);
    const start7 = addDaysToDateKey(todayKey, -6);

    const [logs, routines] = await Promise.all([
      RoutineLog.find({ userId: req.user.id, dateKey: { $gte: start30, $lte: todayKey } }).sort({ dateKey: -1, completedAt: -1 }),
      TrackedRoutine.find({ userId: req.user.id }),
    ]);

    const routineNameMap = new Map(routines.map((r) => [String(r._id || r.id), r.name]));
    const plainLogs = logs.map((l) => {
      const p = toPlain(l);
      return {
        ...p,
        id: String(p._id || ''),
        routineName: routineNameMap.get(String(p.routineId)) || 'Deleted Routine',
      };
    });

    const completed7 = plainLogs.filter((l) => l.dateKey >= start7 && l.status === 'completed').length;
    const skipped7 = plainLogs.filter((l) => l.dateKey >= start7 && l.status === 'skipped').length;
    const completed30 = plainLogs.filter((l) => l.status === 'completed').length;
    const skipped30 = plainLogs.filter((l) => l.status === 'skipped').length;

    return res.json({
      success: true,
      timeZone,
      summary: {
        last7Days: { completed: completed7, skipped: skipped7 },
        last30Days: { completed: completed30, skipped: skipped30 },
        note: 'Descriptive history of your recorded actions only—not a measure of skincare or haircare effectiveness.',
      },
      items: plainLogs.slice(0, 100),
    });
  } catch (err) {
    logger.error('GET /routine-hub/history failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load routine history' });
  }
});

// ===========================================================================
// 4. PERSONAL PRODUCT SHELF & EXPIRY / PAO TRACKING
// ===========================================================================

router.get('/shelf', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    const filter = { userId: req.user.id };
    if (req.query.status && SHELF_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const docs = await ShelfProduct.find(filter).sort({ createdAt: -1 });
    const items = docs.map((d) => {
      const plain = toPlain(d);
      return {
        ...plain,
        id: String(plain._id || ''),
        expiry: evaluateShelfExpiry(plain, {
          timeZone: pref.timezone,
          leadDays: pref.expiryLeadDays,
        }),
      };
    });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /routine-hub/shelf failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load personal product shelf' });
  }
});

router.get('/shelf/expiry-overview', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    const docs = await ShelfProduct.find({ userId: req.user.id });
    const overview = buildExpiryOverview(docs, {
      timeZone: pref.timezone,
      leadDays: pref.expiryLeadDays,
    });
    return res.json({ success: true, timeZone: pref.timezone, leadDays: pref.expiryLeadDays, ...overview });
  } catch (err) {
    logger.error('GET /routine-hub/shelf/expiry-overview failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to build expiry overview' });
  }
});

router.post('/shelf', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const sourceType = body.sourceType === 'catalog' ? 'catalog' : 'custom';
    let catalogProductId = null;
    let name = typeof body.name === 'string' ? body.name.trim() : '';
    let brand = typeof body.brand === 'string' && body.brand.trim() ? body.brand.trim().slice(0, 120) : null;
    let domain = SHELF_DOMAINS.includes(body.domain) ? body.domain : 'skincare';
    let category = typeof body.category === 'string' && body.category.trim() ? body.category.trim().slice(0, 80) : 'Other';
    let ingredientList = typeof body.ingredientList === 'string' ? body.ingredientList.trim().slice(0, 5000) : '';

    if (sourceType === 'catalog') {
      const targetId = String(body.catalogProductId || '').trim();
      const catItem = await getUnifiedProductById(targetId);
      if (!catItem) {
        return res.status(404).json({ message: 'Catalog product not found.' });
      }
      catalogProductId = catItem.productId;
      if (!name) name = catItem.productName;
      if (!brand && catItem.brand) brand = catItem.brand;
      domain = SHELF_DOMAINS.includes(catItem.domain) ? catItem.domain : domain;
      category = catItem.category || category;
      if (!ingredientList && Array.isArray(catItem.keyIngredients) && catItem.keyIngredients.length > 0) {
        ingredientList = catItem.keyIngredients.join(', ');
      }
    }

    if (!name || name.length > 160) {
      return res.status(400).json({ message: 'Product name is required (max 160 characters).' });
    }

    const purchaseDate = parseOptionalDate(body.purchaseDate);
    const openedDate = parseOptionalDate(body.openedDate);
    const expiryDate = parseOptionalDate(body.expiryDate);
    if (purchaseDate === 'INVALID' || openedDate === 'INVALID' || expiryDate === 'INVALID') {
      return res.status(400).json({ message: 'Invalid date format provided.' });
    }

    let paoMonths = null;
    if (body.paoMonths !== undefined && body.paoMonths !== null && body.paoMonths !== '') {
      const parsed = Number(body.paoMonths);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) {
        return res.status(400).json({ message: 'paoMonths must be an integer between 1 and 120.' });
      }
      paoMonths = parsed;
    }

    const created = await ShelfProduct.create({
      userId: req.user.id,
      sourceType,
      catalogProductId,
      name,
      brand,
      domain,
      category,
      productType: typeof body.productType === 'string' ? body.productType.trim().slice(0, 80) : category,
      ingredientList,
      size: typeof body.size === 'string' && body.size.trim() ? body.size.trim().slice(0, 60) : null,
      purchaseDate,
      openedDate,
      expiryDate,
      paoMonths,
      status: SHELF_STATUSES.includes(body.status) ? body.status : 'using',
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '',
      cost: body.cost === '' || body.cost === undefined ? null : Math.max(0, Number(body.cost) || 0),
      units: body.units === '' || body.units === undefined ? null : Math.max(0, Number(body.units) || 0),
      irritationAlert: body.irritationAlert === true,
      irritationNote: typeof body.irritationNote === 'string' ? body.irritationNote.trim().slice(0, 500) : '',
    });

    const plain = toPlain(created);
    const pref = await getUserReminderPref(req.user.id);
    return res.status(201).json({
      success: true,
      item: {
        ...plain,
        id: String(plain._id || ''),
        expiry: evaluateShelfExpiry(plain, { timeZone: pref.timezone, leadDays: pref.expiryLeadDays }),
      },
    });
  } catch (err) {
    logger.error('POST /routine-hub/shelf failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to add product to shelf' });
  }
});

router.put('/shelf/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid shelf item id' });
  try {
    const doc = await ShelfProduct.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Shelf product not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.name !== undefined && typeof body.name === 'string' && body.name.trim()) {
      doc.name = body.name.trim().slice(0, 160);
    }
    if (body.brand !== undefined) doc.brand = typeof body.brand === 'string' && body.brand.trim() ? body.brand.trim().slice(0, 120) : null;
    if (body.domain !== undefined && SHELF_DOMAINS.includes(body.domain)) doc.domain = body.domain;
    if (body.category !== undefined && typeof body.category === 'string') doc.category = body.category.trim().slice(0, 80);
    if (body.size !== undefined) doc.size = typeof body.size === 'string' && body.size.trim() ? body.size.trim().slice(0, 60) : null;
    if (body.ingredientList !== undefined && typeof body.ingredientList === 'string') {
      doc.ingredientList = body.ingredientList.trim().slice(0, 5000);
    }
    if (body.notes !== undefined && typeof body.notes === 'string') doc.notes = body.notes.trim().slice(0, 1000);
    if (body.cost !== undefined) doc.cost = body.cost === '' || body.cost === null ? null : Math.max(0, Number(body.cost) || 0);
    if (body.units !== undefined) doc.units = body.units === '' || body.units === null ? null : Math.max(0, Number(body.units) || 0);
    if (body.irritationAlert !== undefined) doc.irritationAlert = body.irritationAlert === true;
    if (body.irritationNote !== undefined && typeof body.irritationNote === 'string') doc.irritationNote = body.irritationNote.trim().slice(0, 500);
    if (body.status !== undefined && SHELF_STATUSES.includes(body.status)) {
      doc.status = body.status;
      doc.archivedAt = body.status === 'archived' ? new Date() : null;
    }

    for (const dateField of ['purchaseDate', 'openedDate', 'expiryDate']) {
      if (body[dateField] !== undefined) {
        const parsed = parseOptionalDate(body[dateField]);
        if (parsed === 'INVALID') return res.status(400).json({ message: `Invalid ${dateField}` });
        doc[dateField] = parsed;
      }
    }
    if (body.paoMonths !== undefined) {
      if (body.paoMonths === null || body.paoMonths === '') doc.paoMonths = null;
      else {
        const parsed = Number(body.paoMonths);
        if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) {
          return res.status(400).json({ message: 'paoMonths must be an integer between 1 and 120.' });
        }
        doc.paoMonths = parsed;
      }
    }

    await doc.save();
    const plain = toPlain(doc);
    const pref = await getUserReminderPref(req.user.id);
    return res.json({
      success: true,
      item: {
        ...plain,
        id: String(plain._id || ''),
        expiry: evaluateShelfExpiry(plain, { timeZone: pref.timezone, leadDays: pref.expiryLeadDays }),
      },
    });
  } catch (err) {
    logger.error('PUT /routine-hub/shelf/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update shelf product' });
  }
});

router.post('/shelf/:id/usage', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid shelf item id' });
  const doc = await ShelfProduct.findOne({ _id: req.params.id, userId: req.user.id });
  if (!doc) return res.status(404).json({ message: 'Shelf product not found' });
  const amount = Math.max(0, Number(req.body?.amount) || 1);
  doc.units = Math.max(0, (Number(doc.units) || 0) - amount);
  doc.lastUsedAt = new Date();
  if (req.body?.irritation === true) {
    doc.irritationAlert = true;
    doc.irritationNote = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 500) : doc.irritationNote || '';
  }
  if (doc.units === 0 && req.body?.markFinished !== false) doc.status = 'finished';
  await doc.save();
  return res.json({ success: true, item: { ...toPlain(doc), id: String(doc._id || '') } });
});

router.delete('/shelf/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid shelf item id' });
  try {
    const deleted = await ShelfProduct.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Shelf product not found' });
    }
    return res.json({ success: true, message: 'Removed product from your shelf.' });
  } catch (err) {
    logger.error('DELETE /routine-hub/shelf/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove shelf product' });
  }
});

// ===========================================================================
// 5. PATCH-TEST TRACKING
// ===========================================================================

router.get('/patch-tests', async (req, res) => {
  try {
    const docs = await PatchTestRecord.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: docs.map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /routine-hub/patch-tests failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load patch tests' });
  }
});

router.post('/patch-tests', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
    if (!productName) return res.status(400).json({ message: 'productName is required.' });

    const startedAt = parseOptionalDate(body.startedAt);
    const followUpAt = parseOptionalDate(body.followUpAt);
    if (startedAt === 'INVALID' || followUpAt === 'INVALID') {
      return res.status(400).json({ message: 'Invalid date provided.' });
    }

    const status = PATCH_TEST_STATUSES.includes(body.status) ? body.status : 'in_progress';
    const created = await PatchTestRecord.create({
      userId: req.user.id,
      shelfItemId: isValidObjectId(body.shelfItemId) ? body.shelfItemId : null,
      catalogProductId: typeof body.catalogProductId === 'string' ? body.catalogProductId.trim().slice(0, 60) : null,
      productName: productName.slice(0, 160),
      status,
      startedAt: startedAt || new Date(),
      followUpAt,
      instructions: typeof body.instructions === 'string' ? body.instructions.trim().slice(0, 1000) : '',
      observations: [],
      reactionDetails: '',
      decision: 'undecided',
    });

    const plain = toPlain(created);
    return res.status(201).json({ success: true, record: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /routine-hub/patch-tests failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create patch-test record' });
  }
});

router.put('/patch-tests/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid patch-test id' });
  try {
    const doc = await PatchTestRecord.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Patch-test record not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.status !== undefined && PATCH_TEST_STATUSES.includes(body.status)) {
      doc.status = body.status;
    }
    if (body.instructions !== undefined && typeof body.instructions === 'string') {
      doc.instructions = body.instructions.trim().slice(0, 1000);
    }
    if (body.reactionDetails !== undefined && typeof body.reactionDetails === 'string') {
      doc.reactionDetails = body.reactionDetails.trim().slice(0, 600);
    }
    if (body.decision !== undefined && ['undecided', 'proceed', 'pause', 'discontinue'].includes(body.decision)) {
      doc.decision = body.decision;
    }
    if (body.followUpAt !== undefined) {
      const parsed = parseOptionalDate(body.followUpAt);
      if (parsed === 'INVALID') return res.status(400).json({ message: 'Invalid followUpAt date' });
      doc.followUpAt = parsed;
    }
    if (body.newObservation && typeof body.newObservation.text === 'string' && body.newObservation.text.trim()) {
      doc.observations.push({
        text: body.newObservation.text.trim().slice(0, 600),
        reactionNoted: Boolean(body.newObservation.reactionNoted),
        recordedAt: new Date(),
      });
      if (body.newObservation.reactionNoted && doc.status === 'in_progress') {
        doc.status = 'reaction_reported';
      }
    }

    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, record: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PUT /routine-hub/patch-tests/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update patch-test record' });
  }
});

router.delete('/patch-tests/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid patch-test id' });
  try {
    const deleted = await PatchTestRecord.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Patch-test record not found' });
    }
    return res.json({ success: true, message: 'Patch-test record deleted.' });
  } catch (err) {
    logger.error('DELETE /routine-hub/patch-tests/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete patch-test record' });
  }
});

// ===========================================================================
// 6. REMINDERS & IN-APP NOTIFICATIONS
// ===========================================================================

router.get('/reminders/preferences', async (req, res) => {
  try {
    const pref = await getUserReminderPref(req.user.id);
    return res.json({
      success: true,
      preferences: toPlain(pref),
      categories: REMINDER_CATEGORIES,
    });
  } catch (err) {
    logger.error('GET /routine-hub/reminders/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load reminder preferences' });
  }
});

router.put('/reminders/preferences', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const update = {};

    if (body.timezone !== undefined) {
      if (!isValidTimeZone(body.timezone)) {
        return res.status(400).json({ message: 'Please provide a valid IANA timezone (e.g., Asia/Kolkata, America/New_York, UTC).' });
      }
      update.timezone = body.timezone.trim();
    }
    if (body.globalPaused !== undefined) update.globalPaused = Boolean(body.globalPaused);
    if (body.emailEnabled !== undefined) update.emailEnabled = Boolean(body.emailEnabled);
    if (body.expiryLeadDays !== undefined) {
      const lead = Number(body.expiryLeadDays);
      if (!Number.isInteger(lead) || lead < 1 || lead > 180) {
        return res.status(400).json({ message: 'expiryLeadDays must be an integer between 1 and 180.' });
      }
      update.expiryLeadDays = lead;
    }
    if (body.categorySettings && typeof body.categorySettings === 'object') {
      const sanitized = {};
      for (const cat of REMINDER_CATEGORIES) {
        sanitized[cat] = body.categorySettings[cat] !== false;
      }
      update.categorySettings = sanitized;
    }
    if (Array.isArray(body.rules)) {
      update.rules = body.rules
        .filter((r) => r && typeof r.label === 'string' && r.label.trim() && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.timeHHMM))
        .slice(0, 20)
        .map((r) => ({
          ruleId: typeof r.ruleId === 'string' && r.ruleId.trim() ? r.ruleId.trim().slice(0, 60) : `rem-${crypto.randomBytes(4).toString('hex')}`,
          label: r.label.trim().slice(0, 120),
          category: REMINDER_CATEGORIES.includes(r.category) ? r.category : 'custom',
          routineId: isValidObjectId(r.routineId) ? r.routineId : null,
          days: sanitizeScheduledDays(r.days),
          timeHHMM: r.timeHHMM,
          message: typeof r.message === 'string' ? r.message.trim().slice(0, 300) : '',
          enabled: r.enabled !== false,
        }));
    }

    const saved = await ReminderPreference.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { userId: req.user.id, ...update } },
      { upsert: true, new: true, runValidators: true }
    );
    return res.json({ success: true, preferences: toPlain(saved) });
  } catch (err) {
    logger.error('PUT /routine-hub/reminders/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save reminder preferences' });
  }
});

router.post('/notifications/sync', async (req, res) => {
  try {
    const [pref, routines, shelfItems, patchTests] = await Promise.all([
      getUserReminderPref(req.user.id),
      TrackedRoutine.find({ userId: req.user.id }),
      ShelfProduct.find({ userId: req.user.id }),
      PatchTestRecord.find({ userId: req.user.id }),
    ]);

    const result = await syncDueRemindersForUser({
      userId: req.user.id,
      pref: toPlain(pref),
      routines: routines.map(toPlain),
      shelfItems: shelfItems.map(toPlain),
      patchTests: patchTests.map(toPlain),
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error('POST /routine-hub/notifications/sync failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to sync reminders' });
  }
});

router.get('/notifications', async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.status && NOTIFICATION_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const docs = await InAppNotification.find(filter).sort({ scheduledFor: -1 });
    return res.json({
      success: true,
      items: docs.slice(0, 60).map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /routine-hub/notifications failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load notifications' });
  }
});

router.patch('/notifications/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid notification id' });
  const { status, snoozeMinutes } = req.body || {};
  if (!NOTIFICATION_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${NOTIFICATION_STATUSES.join(', ')}` });
  }
  try {
    const doc = await InAppNotification.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Notification not found' });
    doc.status = status;
    if (status === 'snoozed') {
      const mins = Number.isFinite(Number(snoozeMinutes)) ? Math.max(5, Math.min(1440, Number(snoozeMinutes))) : 60;
      doc.snoozedUntil = new Date(Date.now() + mins * 60 * 1000);
    } else {
      doc.snoozedUntil = null;
    }
    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, notification: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PATCH /routine-hub/notifications/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update notification' });
  }
});

module.exports = router;
