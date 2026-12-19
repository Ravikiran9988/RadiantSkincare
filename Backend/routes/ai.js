const fs = require('fs');
const express = require('express');
const auth = require('../middleware/auth');
const { upload, hasValidImageMagicBytes } = require('../middleware/upload');
const { runSkinAnalysis, VALID_ANALYSIS_TYPES } = require('../services/ai/orchestrator');
const { generateExplanation } = require('../services/ai/llmService');

const router = express.Router();

// POST /api/ai/analyze-skin (Protected)
router.post('/analyze-skin', auth, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Image file is required (JPEG, PNG, or WebP, max 5 MB)' });
  }

  const analysisType = (req.body?.analysisType || 'Complete Skin Analysis').trim();
  const skinIssues = typeof req.body?.skinIssues === 'string' ? req.body.skinIssues.trim() : '';

  if (!VALID_ANALYSIS_TYPES.has(analysisType)) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ message: 'Invalid analysisType requested' });
  }

  try {
    const imageBuffer = await fs.promises.readFile(req.file.path);
    if (!hasValidImageMagicBytes(imageBuffer)) {
      return res.status(400).json({ message: 'Uploaded file is not a valid JPEG, PNG, or WebP image' });
    }

    const data = await runSkinAnalysis({
      imageBuffer,
      mimeType: req.file.mimetype,
      originalName: req.file.originalname,
      analysisType,
      skinIssues,
    });

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error('AI skin analysis error:', err.message);
    return res.status(status).json({
      message:
        status === 503
          ? err.message
          : 'Skin analysis could not be completed right now. Please try again later.',
    });
  } finally {
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
  }
});

// POST /api/ai/explain-results (Protected)
router.post('/explain-results', auth, async (req, res) => {
  try {
    const explanation = await generateExplanation(req.body || {});
    return res.json({
      success: true,
      explanation,
    });
  } catch (err) {
    console.error('AI explanation error:', err.message);
    return res.status(500).json({ message: 'Could not generate skincare summary' });
  }
});

module.exports = router;
