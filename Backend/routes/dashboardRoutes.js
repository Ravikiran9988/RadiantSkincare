const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User1');
const Consultation = require('../models/Consultation');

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

    const consultations = await Consultation.find({ userId: req.user.id })
      .populate('doctorId', 'title name specialization avatar')
      .sort({ date: -1 })
      .lean();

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
      consultations,
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err.message);
    return res.status(500).json({ message: 'Failed to load dashboard data' });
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

    const cleanStep = step.trim().slice(0, 140);
    const exists = user.routineChecklist.some(
      (item) => item.step.toLowerCase() === cleanStep.toLowerCase() && item.timeOfDay === validTime
    );
    if (exists) {
      return res.json({
        success: true,
        alreadyExists: true,
        routineChecklist: user.routineChecklist,
      });
    }

    user.routineChecklist.push({
      step: cleanStep,
      done: false,
      timeOfDay: validTime,
      productId: typeof productId === 'string' ? productId.trim().slice(0, 40) : null,
      productName: typeof productName === 'string' ? productName.trim().slice(0, 100) : null,
    });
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
  const rawConf = Number(entry.confidence);
  const confidence = Number.isFinite(rawConf) && rawConf >= 0 && rawConf <= 100 ? rawConf : null;
  const source = typeof entry.source === 'string' ? entry.source.trim().slice(0, 40) : 'ai';

  if (!result && !skinIssues) {
    return res.status(400).json({ message: 'Analysis result or skinIssues is required' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.analysisHistory.unshift({
      skinType,
      skinIssues,
      result,
      confidence,
      source,
      date: new Date(),
    });
    if (user.analysisHistory.length > 50) {
      user.analysisHistory = user.analysisHistory.slice(0, 50);
    }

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

module.exports = router;
