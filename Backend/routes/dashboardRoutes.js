const { randomUUID } = require('crypto');
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User1');
const { buildSafeCsv } = require('../services/admin/csvUtils');
const {
  buildUnifiedActivityTimeline,
  VALID_TIMELINE_CATEGORIES,
} = require('../services/dashboard/activityTimelineService');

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
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err.message);
    return res.status(500).json({ message: 'Failed to load dashboard data' });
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

    user.routineChecklist = [
      ...existingList,
      {
        step: cleanStep,
        done: false,
        timeOfDay: validTime,
        productId: typeof productId === 'string' ? productId.trim().slice(0, 40) : null,
        productName: typeof productName === 'string' ? productName.trim().slice(0, 100) : null,
      },
    ];
    await user.save();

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
