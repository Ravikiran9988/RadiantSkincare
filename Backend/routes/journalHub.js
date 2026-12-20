const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');

const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const { JOURNAL_ENTRY_TYPES } = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const { CHECK_IN_TYPES, PERCEIVED_LEVELS } = require('../models/DailyCheckIn');
const PersonalGoal = require('../models/PersonalGoal');
const { GOAL_CATEGORIES, GOAL_STATUSES } = require('../models/PersonalGoal');
const ProductExperience = require('../models/ProductExperience');
const { EXPERIENCE_SUITABILITY } = require('../models/ProductExperience');

const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const SkinAssessment = require('../models/SkinAssessment');
const ReminderPreference = require('../models/ReminderPreference');

const { getLocalDateParts, isValidDateKey, normalizeTimeZone } = require('../services/routineManagement/timezoneUtils');
const { buildProgressInsights } = require('../services/journal/progressInsightsService');
const { buildSafeCsv } = require('../services/admin/csvUtils');

const router = express.Router();
router.use(auth);

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(String(id || ''));
}

function cleanTags(raw) {
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  return [...new Set(list.map((s) => String(s || '').trim().toLowerCase().slice(0, 40)).filter(Boolean))].slice(0, 15);
}

function cleanProductNames(raw) {
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  return [...new Set(list.map((s) => String(s || '').trim().slice(0, 160)).filter(Boolean))].slice(0, 10);
}

async function getUserTimeZone(userId) {
  const pref = await ReminderPreference.findOne({ userId });
  return normalizeTimeZone(pref?.timezone || 'UTC');
}

// ===========================================================================
// 1. BEAUTY JOURNAL ENTRIES (Private text-based journal)
// ===========================================================================

router.get('/entries', async (req, res) => {
  try {
    const { q = '', type = '', tag = '', from = '', to = '' } = req.query || {};
    const filter = { userId: req.user.id };
    if (type && JOURNAL_ENTRY_TYPES.includes(type)) filter.entryType = type;

    const docs = await BeautyJournalEntry.find(filter).sort({ entryDate: -1, createdAt: -1 });
    const qLower = String(q || '').trim().toLowerCase();
    const tagLower = String(tag || '').trim().toLowerCase();

    const filtered = docs
      .map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      })
      .filter((item) => {
        if (from && isValidDateKey(from) && item.entryDate < from) return false;
        if (to && isValidDateKey(to) && item.entryDate > to) return false;
        if (tagLower && !(item.tags || []).some((t) => t.toLowerCase() === tagLower)) return false;
        if (qLower) {
          const hay = [item.title, item.notes, item.skinObservations, item.hairObservations, ...(item.tags || [])]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(qLower)) return false;
        }
        return true;
      });

    return res.json({ success: true, entryTypes: JOURNAL_ENTRY_TYPES, items: filtered.slice(0, 100) });
  } catch (err) {
    logger.error('GET /journal-hub/entries failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load beauty journal entries' });
  }
});

router.post('/entries', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length > 160) {
      return res.status(400).json({ message: 'Entry title is required (max 160 characters).' });
    }
    const tz = await getUserTimeZone(req.user.id);
    const entryDate = isValidDateKey(body.entryDate) ? body.entryDate : getLocalDateParts(new Date(), tz).dateKey;
    const entryType = JOURNAL_ENTRY_TYPES.includes(body.entryType) ? body.entryType : 'general_note';

    const created = await BeautyJournalEntry.create({
      userId: req.user.id,
      title,
      entryType,
      entryDate,
      skinObservations: typeof body.skinObservations === 'string' ? body.skinObservations.trim().slice(0, 2000) : '',
      hairObservations: typeof body.hairObservations === 'string' ? body.hairObservations.trim().slice(0, 2000) : '',
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 5000) : '',
      mood: typeof body.mood === 'string' ? body.mood.trim().slice(0, 80) : '',
      tags: cleanTags(body.tags),
      productNames: cleanProductNames(body.productNames),
      shelfItemId: isValidObjectId(body.shelfItemId) ? body.shelfItemId : null,
      catalogProductId: typeof body.catalogProductId === 'string' ? body.catalogProductId.trim().slice(0, 60) : null,
      routineId: isValidObjectId(body.routineId) ? body.routineId : null,
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, entry: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /journal-hub/entries failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create journal entry' });
  }
});

router.put('/entries/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid entry id' });
  try {
    const doc = await BeautyJournalEntry.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Journal entry not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.title !== undefined && typeof body.title === 'string' && body.title.trim()) {
      doc.title = body.title.trim().slice(0, 160);
    }
    if (body.entryType !== undefined && JOURNAL_ENTRY_TYPES.includes(body.entryType)) {
      doc.entryType = body.entryType;
    }
    if (body.entryDate !== undefined && isValidDateKey(body.entryDate)) {
      doc.entryDate = body.entryDate;
    }
    if (body.skinObservations !== undefined && typeof body.skinObservations === 'string') {
      doc.skinObservations = body.skinObservations.trim().slice(0, 2000);
    }
    if (body.hairObservations !== undefined && typeof body.hairObservations === 'string') {
      doc.hairObservations = body.hairObservations.trim().slice(0, 2000);
    }
    if (body.notes !== undefined && typeof body.notes === 'string') {
      doc.notes = body.notes.trim().slice(0, 5000);
    }
    if (body.mood !== undefined && typeof body.mood === 'string') {
      doc.mood = body.mood.trim().slice(0, 80);
    }
    if (body.tags !== undefined) doc.tags = cleanTags(body.tags);
    if (body.productNames !== undefined) doc.productNames = cleanProductNames(body.productNames);

    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, entry: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PUT /journal-hub/entries/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update journal entry' });
  }
});

router.delete('/entries/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid entry id' });
  try {
    const deleted = await BeautyJournalEntry.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) return res.status(404).json({ message: 'Journal entry not found' });
    return res.json({ success: true, message: 'Journal entry deleted.' });
  } catch (err) {
    logger.error('DELETE /journal-hub/entries/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete journal entry' });
  }
});

// ===========================================================================
// 2. DAILY CHECK-INS (Unique per user + type + dateKey)
// ===========================================================================

router.get('/check-ins', async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.type && CHECK_IN_TYPES.includes(req.query.type)) filter.type = req.query.type;
    const docs = await DailyCheckIn.find(filter).sort({ dateKey: -1, createdAt: -1 });
    return res.json({
      success: true,
      items: docs.slice(0, 90).map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /journal-hub/check-ins failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load check-ins' });
  }
});

router.post('/check-ins', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (!CHECK_IN_TYPES.includes(body.type)) {
      return res.status(400).json({ message: 'type must be skincare or haircare.' });
    }
    const tz = await getUserTimeZone(req.user.id);
    const dateKey = isValidDateKey(body.dateKey) ? body.dateKey : getLocalDateParts(new Date(), tz).dateKey;

    const pickLevel = (val) => (PERCEIVED_LEVELS.includes(val) ? val : '');
    const payload = {
      hydration: pickLevel(body.hydration),
      dryness: pickLevel(body.dryness),
      oiliness: pickLevel(body.oiliness),
      sensitivity: pickLevel(body.sensitivity),
      generalAppearance: typeof body.generalAppearance === 'string' ? body.generalAppearance.trim().slice(0, 300) : '',
      frizz: pickLevel(body.frizz),
      manageability: pickLevel(body.manageability),
      scalpComfort: pickLevel(body.scalpComfort),
      washDayExperience: typeof body.washDayExperience === 'string' ? body.washDayExperience.trim().slice(0, 300) : '',
      routineExperience: typeof body.routineExperience === 'string' ? body.routineExperience.trim().slice(0, 400) : '',
      productExperience: typeof body.productExperience === 'string' ? body.productExperience.trim().slice(0, 400) : '',
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '',
    };

    const saved = await DailyCheckIn.findOneAndUpdate(
      { userId: req.user.id, type: body.type, dateKey },
      { $set: payload },
      { upsert: true, new: true, runValidators: true }
    );
    const plain = toPlain(saved);
    return res.json({ success: true, checkIn: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /journal-hub/check-ins failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save daily check-in' });
  }
});

router.delete('/check-ins/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid check-in id' });
  try {
    const deleted = await DailyCheckIn.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) return res.status(404).json({ message: 'Check-in not found' });
    return res.json({ success: true, message: 'Check-in deleted.' });
  } catch (err) {
    logger.error('DELETE /journal-hub/check-ins/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete check-in' });
  }
});

// ===========================================================================
// 3. PERSONAL GOALS
// ===========================================================================

router.get('/goals', async (req, res) => {
  try {
    const docs = await PersonalGoal.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: docs.map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /journal-hub/goals failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load goals' });
  }
});

router.post('/goals', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length > 160) return res.status(400).json({ message: 'Goal title is required (max 160 chars).' });
    const tz = await getUserTimeZone(req.user.id);
    const startDate = isValidDateKey(body.startDate) ? body.startDate : getLocalDateParts(new Date(), tz).dateKey;
    const targetDate = body.targetDate && isValidDateKey(body.targetDate) ? body.targetDate : null;
    const category = GOAL_CATEGORIES.includes(body.category) ? body.category : 'skincare';

    const created = await PersonalGoal.create({
      userId: req.user.id,
      title,
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 600) : '',
      category,
      status: 'active',
      startDate,
      targetDate,
      targetFrequency: typeof body.targetFrequency === 'string' ? body.targetFrequency.trim().slice(0, 80) : '',
      progressNotes: typeof body.progressNotes === 'string' ? body.progressNotes.trim().slice(0, 1000) : '',
      history: [{ status: 'active', note: 'Goal created', recordedAt: new Date() }],
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, goal: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /journal-hub/goals failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create goal' });
  }
});

router.put('/goals/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid goal id' });
  try {
    const doc = await PersonalGoal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Goal not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (body.title !== undefined && typeof body.title === 'string' && body.title.trim()) doc.title = body.title.trim().slice(0, 160);
    if (body.description !== undefined && typeof body.description === 'string') doc.description = body.description.trim().slice(0, 600);
    if (body.category !== undefined && GOAL_CATEGORIES.includes(body.category)) doc.category = body.category;
    if (body.targetFrequency !== undefined && typeof body.targetFrequency === 'string') doc.targetFrequency = body.targetFrequency.trim().slice(0, 80);
    if (body.progressNotes !== undefined && typeof body.progressNotes === 'string') doc.progressNotes = body.progressNotes.trim().slice(0, 1000);
    if (body.targetDate !== undefined) doc.targetDate = body.targetDate && isValidDateKey(body.targetDate) ? body.targetDate : null;

    if (body.status !== undefined && GOAL_STATUSES.includes(body.status) && body.status !== doc.status) {
      doc.status = body.status;
      doc.completedAt = body.status === 'completed' ? new Date() : null;
      doc.history.push({
        status: body.status,
        note: typeof body.statusNote === 'string' ? body.statusNote.trim().slice(0, 400) : '',
        recordedAt: new Date(),
      });
    }

    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, goal: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PUT /journal-hub/goals/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update goal' });
  }
});

router.delete('/goals/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid goal id' });
  try {
    const deleted = await PersonalGoal.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) return res.status(404).json({ message: 'Goal not found' });
    return res.json({ success: true, message: 'Goal deleted.' });
  } catch (err) {
    logger.error('DELETE /journal-hub/goals/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete goal' });
  }
});

// ===========================================================================
// 4. PRIVATE PRODUCT EXPERIENCES
// ===========================================================================

router.get('/product-experiences', async (req, res) => {
  try {
    const docs = await ProductExperience.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: docs.map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /journal-hub/product-experiences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load product experiences' });
  }
});

router.post('/product-experiences', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
    if (!productName) return res.status(400).json({ message: 'productName is required.' });

    const created = await ProductExperience.create({
      userId: req.user.id,
      shelfItemId: isValidObjectId(body.shelfItemId) ? body.shelfItemId : null,
      catalogProductId: typeof body.catalogProductId === 'string' ? body.catalogProductId.trim().slice(0, 60) : null,
      productName: productName.slice(0, 160),
      domain: ['skincare', 'haircare', 'other'].includes(body.domain) ? body.domain : 'skincare',
      startedDate: isValidDateKey(body.startedDate) ? body.startedDate : null,
      stoppedDate: isValidDateKey(body.stoppedDate) ? body.stoppedDate : null,
      perceivedSuitability: EXPERIENCE_SUITABILITY.includes(body.perceivedSuitability) ? body.perceivedSuitability : 'undecided',
      discomfortReported: Boolean(body.discomfortReported),
      discontinued: Boolean(body.discontinued),
      reasonForChange: typeof body.reasonForChange === 'string' ? body.reasonForChange.trim().slice(0, 400) : '',
      notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 1500) : '',
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, experience: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /journal-hub/product-experiences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save product experience' });
  }
});

router.delete('/product-experiences/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid experience id' });
  try {
    const deleted = await ProductExperience.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) return res.status(404).json({ message: 'Product experience not found' });
    return res.json({ success: true, message: 'Product experience deleted.' });
  } catch (err) {
    logger.error('DELETE /journal-hub/product-experiences/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete product experience' });
  }
});

// ===========================================================================
// 5. PROGRESS INSIGHTS (Aggregates real saved records across Tasks 02–07A)
// ===========================================================================

router.get('/insights', async (req, res) => {
  try {
    const days = [7, 14, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const [timeZone, routines, routineLogs, assessments, journalEntries, checkIns, goals, productExperiences] =
      await Promise.all([
        getUserTimeZone(req.user.id),
        TrackedRoutine.find({ userId: req.user.id }),
        RoutineLog.find({ userId: req.user.id }),
        SkinAssessment.find({ userId: req.user.id }).sort({ createdAt: -1 }),
        BeautyJournalEntry.find({ userId: req.user.id }),
        DailyCheckIn.find({ userId: req.user.id }),
        PersonalGoal.find({ userId: req.user.id }),
        ProductExperience.find({ userId: req.user.id }),
      ]);

    const insights = buildProgressInsights({
      routines: routines.map(toPlain),
      routineLogs: routineLogs.map(toPlain),
      assessments: assessments.map(toPlain),
      journalEntries: journalEntries.map(toPlain),
      checkIns: checkIns.map(toPlain),
      goals: goals.map(toPlain),
      productExperiences: productExperiences.map(toPlain),
      timeZone,
      days,
    });

    return res.json({ success: true, insights });
  } catch (err) {
    logger.error('GET /journal-hub/insights failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to build progress insights' });
  }
});

// GET /api/journal-hub/export?format=json|csv (owner-scoped export w/ OWASP CSV guard)
router.get('/export', async (req, res) => {
  const format = String(req.query.format || 'json').toLowerCase() === 'csv' ? 'csv' : 'json';
  try {
    const [entries, checkIns, goals, productExperiences] = await Promise.all([
      BeautyJournalEntry.find({ userId: req.user.id }).sort({ createdAt: -1 }),
      DailyCheckIn.find({ userId: req.user.id }).sort({ dateKey: -1 }),
      PersonalGoal.find({ userId: req.user.id }).sort({ createdAt: -1 }),
      ProductExperience.find({ userId: req.user.id }).sort({ createdAt: -1 }),
    ]);

    const plainEntries = entries.map(toPlain);
    const plainCheckIns = checkIns.map(toPlain);
    const plainGoals = goals.map(toPlain);
    const plainExp = productExperiences.map(toPlain);

    if (format === 'csv') {
      const headers = ['dateKey', 'entryType', 'title', 'notes', 'tags'];
      const rows = plainEntries.map((item) => ({
        dateKey: item.dateKey || item.entryDate || '',
        entryType: item.entryType || '',
        title: item.title || '',
        notes: item.notes || item.body || '',
        tags: Array.isArray(item.tags) ? item.tags.join('; ') : '',
      }));
      const csv = buildSafeCsv(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="radiant-skincare-journal.csv"');
      return res.status(200).send(csv);
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="radiant-skincare-journal.json"');
    return res.status(200).json({
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Self-reported personal beauty journal records. Observations are subjective and non-medical.',
      entries: plainEntries,
      checkIns: plainCheckIns,
      goals: plainGoals,
      productExperiences: plainExp,
    });
  } catch (err) {
    logger.error('GET /journal-hub/export failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to export journal data' });
  }
});

module.exports = router;
