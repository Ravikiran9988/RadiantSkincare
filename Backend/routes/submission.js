const fs = require('fs');
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload, hasValidImageMagicBytes } = require('../middleware/upload');
const UserSubmission = require('../models/submission');
const User = require('../models/User1');

function generateRecommendations(skinType, skinIssues) {
  const issues = String(skinIssues || '').toLowerCase();
  if (issues.includes('acne')) {
    return 'Gentle salicylic acid cleanser and lightweight oil-free moisturizer.';
  }
  if (issues.includes('dry') || String(skinType || '').toLowerCase() === 'dry') {
    return 'Hyaluronic acid serum paired with a ceramide barrier moisturizer.';
  }
  if (issues.includes('dark') || issues.includes('pigment')) {
    return 'Vitamin C serum in the morning and broad-spectrum SPF 50+.';
  }
  return 'Daily gentle cleanser, barrier moisturizer, and broad-spectrum sunscreen.';
}

// POST /api/submit
router.post('/', auth, upload.single('image'), async (req, res) => {
  const skinType = typeof req.body?.skinType === 'string' ? req.body.skinType.trim() : '';
  const skinIssues = typeof req.body?.skinIssues === 'string' ? req.body.skinIssues.trim() : '';

  if (!skinType || !skinIssues) {
    if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ message: 'skinType and skinIssues are required' });
  }

  try {
    if (req.file) {
      const buf = await fs.promises.readFile(req.file.path);
      if (!hasValidImageMagicBytes(buf)) {
        await fs.promises.unlink(req.file.path).catch(() => {});
        return res.status(400).json({ message: 'Invalid image file content' });
      }
    }

    const disease = generateRecommendations(skinType, skinIssues);

    const newSubmission = await UserSubmission.create({
      userId: req.user.id,
      skinType,
      skinIssues,
      imagePath: req.file ? req.file.filename : '',
      Disease: disease,
    });

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        analysisHistory: {
          $each: [{ skinType, skinIssues, result: disease, source: 'submission', date: new Date() }],
          $position: 0,
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Submission saved',
      Disease: newSubmission.Disease,
      disease: newSubmission.Disease,
    });
  } catch (err) {
    if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
    console.error('Submission error:', err.message);
    return res.status(500).json({ message: 'Submission failed' });
  }
});

module.exports = router;
