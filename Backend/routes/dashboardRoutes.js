const { randomUUID } = require('crypto');
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User1');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const ReminderPreference = require('../models/ReminderPreference');
const InAppNotification = require('../models/InAppNotification');
const { buildSafeCsv } = require('../services/admin/csvUtils');
const {
  buildUnifiedActivityTimeline,
  VALID_TIMELINE_CATEGORIES,
} = require('../services/dashboard/activityTimelineService');
const {
  buildScheduleForDate,
  buildAdherenceSummary,
  buildRoutineAudit,
  makeRoutineStepId,
} = require('../services/routineManagement/routineService');
const { getLocalDateParts, normalizeTimeZone } = require('../services/routineManagement/timezoneUtils');

async function loadUnifiedRoutineSnapshot(userId) {
  try {
    const [pref, routines, logs] = await Promise.all([
      ReminderPreference.findOne({ userId }).catch(() => null),
      TrackedRoutine.find({ userId }).catch(() => []),
      RoutineLog.find({ userId }).catch(() => []),
    ]);
    const timeZone = normalizeTimeZone(pref?.timezone || 'UTC');
    const plainRoutines = (Array.isArray(routines) ? routines : []).map((d) =>
      typeof d?.toObject === 'function' ? d.toObject({ depopulate: true }) : d
    );
    const plainLogs = (Array.isArray(logs) ? logs : []).map((d) =>
      typeof d?.toObject === 'function' ? d.toObject({ depopulate: true }) : d
    );
    const activeRoutines = plainRoutines.filter((r) => r && r.status === 'active');
    const todayKey = getLocalDateParts(new Date(), timeZone).dateKey;
    const trackedToday = buildScheduleForDate(plainRoutines, plainLogs, todayKey, timeZone);
    const adherence = buildAdherenceSummary(plainRoutines, plainLogs, timeZone);
    return {
      timeZone,
      todayKey,
      routineSource: activeRoutines.length > 0 ? 'tracked_routines' : 'checklist',
      activeRoutineCount: activeRoutines.length,
      trackedToday,
      adherence,
      plainRoutines,
    };
  } catch {
    return null;
  }
}

async function syncDashboardChecklistToTrackedRoutine(userId, checklistItems = [], addedItem = null) {
  try {
    const [pref, existing] = await Promise.all([
      ReminderPreference.findOne({ userId }).catch(() => null),
      TrackedRoutine.find({ userId }).catch(() => []),
    ]);
    const timeZone = normalizeTimeZone(pref?.timezone || 'UTC');
    const todayKey = getLocalDateParts(new Date(), timeZone).dateKey;
    const list = Array.isArray(existing) ? existing : [];
    let primary = list.find((r) => r && r.status === 'active' && r.sourceContractVersion === 'dashboard-checklist-sync');
    if (!primary && list.length === 0 && (addedItem || checklistItems.length > 0)) {
      primary = await TrackedRoutine.create({
        userId,
        name: 'Daily Personal Care Checklist',
        type: 'skincare',
        description: 'Synced automatically with your Dashboard checklist.',
        status: 'active',
        timeOfDay: 'AM | PM',
        preferredTime: '08:00',
        scheduledDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        sourceContractVersion: 'dashboard-checklist-sync',
        steps: checklistItems.slice(0, 40).map((it, idx) => ({
          stepId: makeRoutineStepId('dash'),
          order: idx + 1,
          title: String(it.step || '').trim().slice(0, 160),
          category: 'General',
          timeOfDay: ['AM', 'PM', 'AM | PM'].includes(it.timeOfDay) ? it.timeOfDay : 'AM | PM',
          productId: it.productId || null,
          productName: it.productName || null,
          isCore: false,
          isOptional: true,
        })),
      });
    }
    if (!primary) return;
    const plainSteps = Array.isArray(primary.steps) ? primary.steps : [];
    if (addedItem) {
      const exists = plainSteps.some(
        (s) => String(s.title || '').toLowerCase() === String(addedItem.step || '').toLowerCase()
      );
      if (!exists && plainSteps.length < 40) {
        primary.steps = [
          ...plainSteps,
          {
            stepId: makeRoutineStepId('dash'),
            order: plainSteps.length + 1,
            title: String(addedItem.step || '').trim().slice(0, 160),
            category: 'General',
            timeOfDay: ['AM', 'PM', 'AM | PM'].includes(addedItem.timeOfDay) ? addedItem.timeOfDay : 'AM | PM',
            productId: addedItem.productId || null,
            productName: addedItem.productName || null,
            isCore: false,
            isOptional: true,
          },
        ];
        await primary.save();
      }
      return;
    }
    // Sync completion states into RoutineLog for todayKey without deleting unrelated tracked routines
    const routineId = primary._id || primary.id;
    for (const item of checklistItems) {
      const match = plainSteps.find(
        (s) => String(s.title || '').toLowerCase() === String(item.step || '').toLowerCase()
      );
      if (!match || !routineId) continue;
      if (item.done) {
        await RoutineLog.findOneAndUpdate(
          { userId, routineId, stepId: match.stepId, dateKey: todayKey },
          {
            $set: {
              userId,
              routineId,
              stepId: match.stepId,
              stepTitle: match.title,
              dateKey: todayKey,
              status: 'completed',
              completedAt: new Date(),
            },
          },
          { upsert: true, new: true }
        ).catch(() => {});
      }
    }
  } catch {
    // Never fail legacy checklist calls if optional TrackedRoutine sync fails
  }
}

const DEFAULT_CHECKLIST = [
  { step: 'Gentle Cleanser', done: false, timeOfDay: 'AM' },
  { step: 'Hydrating Serum / Essence', done: false, timeOfDay: 'AM' },
  { step: 'Moisturizer + Broad-Spectrum Sunscreen SPF 30+', done: false, timeOfDay: 'AM' },
  { step: 'Evening Cleanser', done: false, timeOfDay: 'PM' },
  { step: 'Targeted Treatment / Barrier Repair Cream', done: false, timeOfDay: 'PM' },
];

// GET /api/dashboard/data
router.get('/data', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!Array.isArray(user.routineChecklist) || user.routineChecklist.length === 0) {
      user.routineChecklist = DEFAULT_CHECKLIST;
      await user.save();
    }

    const sortedHistory = [...(user.analysisHistory || [])].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    const snapshot = await loadUnifiedRoutineSnapshot(req.user.id);

    return res.json({
      success: true,
      userId: user._id,
      welcomeMessage: `Welcome back, ${user.username}!`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
      routineChecklist: user.routineChecklist,
      analysisHistory: sortedHistory,
      routineSource: snapshot?.routineSource || 'checklist',
      trackedToday: snapshot?.trackedToday || null,
      adherence: snapshot?.adherence || null,
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err.message);
    return res.status(500).json({ message: 'Failed to load dashboard data' });
  }
});

// GET /api/dashboard/today-overview (Smart Daily Dashboard backed by real DB records)
router.get('/today-overview', auth, async (req, res) => {
  try {
    const [snapshot, notifications, timeline] = await Promise.all([
      loadUnifiedRoutineSnapshot(req.user.id),
      InAppNotification.find({ userId: req.user.id, status: 'unread' }).sort({ scheduledFor: -1 }).catch(() => []),
      buildUnifiedActivityTimeline(req.user.id, { category: 'all', limit: 6 }).catch(() => ({ items: [], counts: {} })),
    ]);

    const routineAudit = snapshot?.plainRoutines?.length
      ? await buildRoutineAudit(snapshot.plainRoutines, {}).catch(() => null)
      : null;

    return res.json({
      success: true,
      dateKey: snapshot?.todayKey || getLocalDateParts(new Date(), 'UTC').dateKey,
      timeZone: snapshot?.timeZone || 'UTC',
      routineSource: snapshot?.routineSource || 'checklist',
      activeRoutineCount: snapshot?.activeRoutineCount || 0,
      trackedToday: snapshot?.trackedToday || null,
      adherence: snapshot?.adherence || null,
      unreadReminders: (Array.isArray(notifications) ? notifications : []).slice(0, 6).map((n) => {
        const plain = typeof n?.toObject === 'function' ? n.toObject({ depopulate: true }) : n;
        return {
          id: String(plain._id || plain.id || ''),
          title: plain.title || 'Reminder',
          message: plain.message || '',
          category: plain.category || 'custom',
          scheduledFor: plain.scheduledFor || null,
        };
      }),
      routineGaps: routineAudit
        ? {
            skincareGaps: routineAudit.skincareGaps || [],
            haircareGaps: routineAudit.haircareGaps || [],
            duplicateIngredientsCount: (routineAudit.duplicateIngredients || []).length,
            warningsCount: (routineAudit.compatibilityWarnings || []).length,
            layeringNotes: routineAudit.layeringNotes || [],
          }
        : null,
      recentActivity: timeline?.items || [],
    });
  } catch (err) {
    console.error('Dashboard today-overview error:', err.message);
    return res.status(500).json({ message: 'Failed to load daily dashboard overview' });
  }
});

// GET /api/dashboard/activity (Unified cross-module personal-care timeline)
router.get('/activity', auth, async (req, res) => {
  try {
    const rawCat = String(req.query.category || 'all').trim().toLowerCase();
    if (!VALID_TIMELINE_CATEGORIES.has(rawCat)) {
      return res.status(400).json({
        message: `category must be one of: ${[...VALID_TIMELINE_CATEGORIES].join(', ')}`,
      });
    }
    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : 12;
    const limit = Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 30 ? rawLimit : 12;
    const timeline = await buildUnifiedActivityTimeline(req.user.id, {
      category: rawCat,
      limit,
    });
    return res.json({
      success: true,
      ...timeline,
    });
  } catch (err) {
    console.error('Dashboard activity error:', err.message);
    return res.status(500).json({ message: 'Failed to load unified activity timeline' });
  }
});

// POST /api/dashboard/update-checklist (validated full sync)
router.post('/update-checklist', auth, async (req, res) => {
  const { checklist } = req.body || {};
  if (!Array.isArray(checklist)) {
    return res.status(400).json({ message: 'checklist array is required' });
  }

  const sanitized = checklist
    .filter((item) => item && typeof item.step === 'string' && item.step.trim())
    .slice(0, 50)
    .map((item) => ({
      step: item.step.trim().slice(0, 140),
      done: Boolean(item.done),
      timeOfDay: ['AM', 'PM', 'AM | PM'].includes(item.timeOfDay) ? item.timeOfDay : 'AM | PM',
      productId: typeof item.productId === 'string' ? item.productId.trim().slice(0, 40) : null,
      productName: typeof item.productName === 'string' ? item.productName.trim().slice(0, 100) : null,
    }));

  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { routineChecklist: sanitized } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    await syncDashboardChecklistToTrackedRoutine(req.user.id, sanitized);

    return res.json({
      success: true,
      routineChecklist: user.routineChecklist,
    });
  } catch (err) {
    console.error('Checklist update error:', err.message);
    return res.status(500).json({ message: 'Failed to update checklist' });
  }
});

// POST /api/dashboard/checklist/item (atomic add without overwriting existing steps)
router.post('/checklist/item', auth, async (req, res) => {
  const { step, timeOfDay = 'AM | PM', productId = null, productName = null } = req.body || {};
  if (typeof step !== 'string' || !step.trim()) {
    return res.status(400).json({ message: 'Routine step text is required' });
  }

  const validTime = ['AM', 'PM', 'AM | PM'].includes(timeOfDay) ? timeOfDay : 'AM | PM';

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const existingList = Array.isArray(user.routineChecklist) ? user.routineChecklist : [];
    const cleanStep = step.trim().slice(0, 140);
    const exists = existingList.some(
      (item) => item.step.toLowerCase() === cleanStep.toLowerCase() && item.timeOfDay === validTime
    );
    if (exists) {
      return res.json({
        success: true,
        alreadyExists: true,
        routineChecklist: existingList,
      });
    }

    const newItem = {
      step: cleanStep,
      done: false,
      timeOfDay: validTime,
      productId: typeof productId === 'string' ? productId.trim().slice(0, 40) : null,
      productName: typeof productName === 'string' ? productName.trim().slice(0, 100) : null,
    };
    user.routineChecklist = [...existingList, newItem];
    await user.save();
    await syncDashboardChecklistToTrackedRoutine(req.user.id, user.routineChecklist, newItem);

    return res.status(201).json({
      success: true,
      alreadyExists: false,
      routineChecklist: user.routineChecklist,
    });
  } catch (err) {
    console.error('Add checklist item error:', err.message);
    return res.status(500).json({ message: 'Failed to add routine step' });
  }
});

// POST /api/dashboard/add-history
router.post('/add-history', auth, async (req, res) => {
  const { entry } = req.body || {};
  if (!entry || typeof entry !== 'object') {
    return res.status(400).json({ message: 'entry object is required' });
  }

  const skinType = typeof entry.skinType === 'string' ? entry.skinType.trim().slice(0, 60) : '';
  const skinIssues = typeof entry.skinIssues === 'string' ? entry.skinIssues.trim().slice(0, 200) : '';
  const result = typeof entry.result === 'string' ? entry.result.trim().slice(0, 300) : '';
  const rawConf = entry.confidence;
  const confidence =
    typeof rawConf === 'number' && Number.isFinite(rawConf) && rawConf >= 0 && rawConf <= 100
      ? rawConf
      : null;
  const source = typeof entry.source === 'string' ? entry.source.trim().slice(0, 40) : 'ai';

  if (!result && !skinIssues) {
    return res.status(400).json({ message: 'Analysis result or skinIssues is required' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const currentHistory = Array.isArray(user.analysisHistory) ? user.analysisHistory : [];
    const nextHistory = [
      {
        _id: randomUUID(),
        skinType,
        skinIssues,
        result,
        confidence,
        source,
        date: new Date(),
      },
      ...currentHistory,
    ];
    user.analysisHistory = nextHistory.length > 50 ? nextHistory.slice(0, 50) : nextHistory;

    await user.save();

    return res.status(201).json({
      success: true,
      analysisHistory: user.analysisHistory,
    });
  } catch (err) {
    console.error('Add history error:', err.message);
    return res.status(500).json({ message: 'Failed to save screening history' });
  }
});

// GET /api/dashboard/history/export?format=json|csv (owner-scoped, safe CSV formula guard)
router.get('/history/export', auth, async (req, res) => {
  const format = String(req.query.format || 'json').toLowerCase() === 'csv' ? 'csv' : 'json';
  try {
    const user = await User.findById(req.user.id).select('analysisHistory');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const rows = [...(user.analysisHistory || [])]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((item) => ({
        date: item.date ? new Date(item.date).toISOString() : '',
        skinType: item.skinType || '',
        skinIssues: item.skinIssues || '',
        result: item.result || '',
        confidence: typeof item.confidence === 'number' ? item.confidence : '',
        source: item.source || '',
      }));

    if (format === 'csv') {
      const headers = ['date', 'skinType', 'skinIssues', 'result', 'confidence', 'source'];
      const csv = buildSafeCsv(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="radiant-skincare-screening-history.csv"'
      );
      return res.status(200).send(csv);
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="radiant-skincare-screening-history.json"'
    );
    return res.status(200).json({
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Educational, non-diagnostic screening history. Model confidence is not a medical measure.',
      count: rows.length,
      items: rows,
    });
  } catch (err) {
    console.error('Export history error:', err.message);
    return res.status(500).json({ message: 'Failed to export screening history' });
  }
});

// DELETE /api/dashboard/history/:id (delete a single screening history record owned by user)
router.delete('/history/:id', auth, async (req, res) => {
  const entryId = String(req.params.id || '').trim();
  if (!entryId || entryId === 'undefined' || entryId === 'null') {
    return res.status(400).json({ message: 'History entry id is required' });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const history = Array.isArray(user.analysisHistory) ? user.analysisHistory : [];
    const nextHistory = history.filter((item) => String(item._id || item.id) !== entryId);
    if (nextHistory.length === history.length) {
      return res.status(404).json({ message: 'History entry not found' });
    }

    user.analysisHistory = nextHistory;
    await user.save();

    return res.json({
      success: true,
      analysisHistory: user.analysisHistory,
    });
  } catch (err) {
    console.error('Delete history entry error:', err.message);
    return res.status(500).json({ message: 'Failed to delete screening history entry' });
  }
});

// DELETE /api/dashboard/history (clear all screening history for authenticated user)
router.delete('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const removed = Array.isArray(user.analysisHistory) ? user.analysisHistory.length : 0;
    user.analysisHistory = [];
    await user.save();

    return res.json({
      success: true,
      removed,
      analysisHistory: [],
    });
  } catch (err) {
    console.error('Clear history error:', err.message);
    return res.status(500).json({ message: 'Failed to clear screening history' });
  }
});

module.exports = router;
