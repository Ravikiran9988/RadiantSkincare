const express = require('express');
const router = express.Router();
const Routine = require('../models/Routine');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const routine = await Routine.findOne({ userId: req.user.id });
    return res.json({ success: true, steps: routine?.steps || [] });
  } catch (err) {
    console.error('Fetch routine error:', err.message);
    return res.status(500).json({ message: 'Failed to load routine' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  const { steps } = req.body || {};
  if (!Array.isArray(steps)) {
    return res.status(400).json({ message: 'steps array is required' });
  }

  const sanitizedSteps = steps
    .filter((s) => s && typeof s.stepName === 'string' && s.stepName.trim())
    .slice(0, 50)
    .map((s) => ({
      stepName: s.stepName.trim().slice(0, 120),
      product: typeof s.product === 'string' ? s.product.trim().slice(0, 120) : '',
      timeOfDay: s.timeOfDay === 'evening' ? 'evening' : 'morning',
    }));

  try {
    let routine = await Routine.findOne({ userId: req.user.id });
    if (!routine) {
      routine = new Routine({ userId: req.user.id, steps: sanitizedSteps });
    } else {
      routine.steps = sanitizedSteps;
    }
    await routine.save();
    return res.json({ success: true, steps: routine.steps });
  } catch (err) {
    console.error('Save routine error:', err.message);
    return res.status(500).json({ message: 'Failed to save routine' });
  }
});

module.exports = router;
