const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validateUploadedImage } = require('../services/skin/imageValidationService');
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

// POST /api/submit (legacy route; no longer persists uploaded images)
router.post('/', auth, upload.single('image'), async (req, res) => {
  const skinType = typeof req.body?.skinType === 'string' ? req.body.skinType.trim().slice(0, 60) : '';
  const skinIssues = typeof req.body?.skinIssues === 'string' ? req.body.skinIssues.trim().slice(0, 300) : '';

  if (!skinType || !skinIssues) {
    return res.status(400).json({ message: 'skinType and skinIssues are required' });
  }

  if (req.file) {
    const validation = validateUploadedImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      size: req.file.size,
    });
    if (!validation.valid) {
      return res.status(400).json({
        code: validation.code || 'INVALID_IMAGE',
        message: validation.message || 'Invalid image file content',
        errors: validation.errors || [],
      });
    }
  }

  try {
    const disease = generateRecommendations(skinType, skinIssues);
    const newSubmission = await UserSubmission.create({
      userId: req.user.id,
      skinType,
      skinIssues,
      imagePath: '',
      Disease: disease,
    });

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        analysisHistory: {
          $each: [{ skinType, skinIssues, result: disease, source: 'submission', date: new Date() }],
          $position: 0,
          $slice: 50,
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
    console.error('Submission error:', err.message);
    return res.status(500).json({ message: 'Submission failed' });
  }
});

module.exports = router;
