const crypto = require('crypto');
const express = require('express');
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { runSkinAnalysis, normalizeAiResult, VALID_ANALYSIS_TYPES } = require('../services/ai/orchestrator');
const { generateExplanation } = require('../services/ai/llmService');
const {
  validateUploadedImage,
  sanitizeOriginalName,
  CONSENT_VERSION,
  THIRD_PARTY_PROVIDER,
} = require('../services/skin/imageValidationService');
const { storePrivateImage, deleteStoredImage } = require('../services/skin/imageStorageService');
const {
  serializeAssessment,
  buildStoredAiResult,
  sanitizeString,
  sanitizeStringArray,
  sanitizeConfidence,
} = require('../services/skin/skinAssessmentSerializer');
const SkinAssessment = require('../models/SkinAssessment');
const { getAiAvailabilityFlags } = require('../services/admin/aiAvailabilityService');
const logger = require('../utils/logger');

const router = express.Router();
const inFlightRequests = new Map();

function parseConsent(value) {
  return value === true || value === 'true' || value === 'on' || value === '1';
}

function sanitizeClientRequestId(value) {
  if (Array.isArray(value)) value = value[0];
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 100);
}

function sanitizeModelMeta(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const models = (Array.isArray(source.models) ? source.models : [])
    .filter((m) => m && typeof m === 'object')
    .slice(0, 10)
    .map((m) => ({
      role: sanitizeString(m.role, 40),
      model: sanitizeString(m.model, 160),
    }))
    .filter((m) => m.role && m.model);
  return {
    provider: sanitizeString(source.provider, 80) || THIRD_PARTY_PROVIDER,
    models,
    version: sanitizeString(source.version, 300) || 'unknown',
  };
}

// POST /api/ai/analyze-skin (Protected)
router.post('/analyze-skin', auth, upload.single('image'), async (req, res) => {
  const inFlightKeyBase = `${req.user.id}:`;
  let inFlightKey = null;
  let storedImage = null;
  let createdAssessmentId = null;

  try {
    const flags = await getAiAvailabilityFlags();
    if (!flags.enableAiSkinAnalysis) {
      return res.status(503).json({
        success: false,
        status: 'UNAVAILABLE',
        code: 'AI_DISABLED_BY_ADMIN',
        message:
          'AI skin analysis is temporarily paused by the platform administrator. Please use the guided manual skin assessment instead.',
      });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, status: 'FAILED', message: 'Image file is required (JPEG, PNG, or WebP, max 5 MB)' });
    }

    const rawAnalysisType = req.body?.analysisType;
    if (rawAnalysisType !== undefined && typeof rawAnalysisType !== 'string') {
      return res.status(400).json({ success: false, status: 'FAILED', message: 'Invalid analysisType requested' });
    }
    const analysisType = (rawAnalysisType || 'Skin Type').trim();
    if (!VALID_ANALYSIS_TYPES.has(analysisType)) {
      return res.status(400).json({ success: false, status: 'FAILED', message: 'Invalid analysisType requested' });
    }

    const consentGiven =
      parseConsent(req.body?.consentGiven) ||
      parseConsent(req.body?.consent) ||
      parseConsent(req.body?.consentAccepted);
    if (!consentGiven) {
      return res.status(400).json({
        success: false,
        status: 'FAILED',
        code: 'CONSENT_REQUIRED',
        message:
          'Explicit consent is required before sending your photo to Hugging Face Inference Providers for non-diagnostic skincare screening.',
      });
    }

    // This endpoint now performs image-only skin type classification; ignore legacy concern notes.

    const imageValidation = validateUploadedImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      size: req.file.size,
    });
    if (!imageValidation.valid) {
      return res.status(400).json({
        success: false,
        status: 'FAILED',
        code: imageValidation.code || 'INVALID_IMAGE',
        message: imageValidation.message || 'Uploaded file is not a valid JPEG, PNG, or WebP image',
        errors: imageValidation.errors || [],
      });
    }

    const clientRequestId = sanitizeClientRequestId(
      req.body?.clientRequestId || req.get('idempotency-key') || req.get('x-client-request-id')
    );
    if (clientRequestId) {
      const existing = await SkinAssessment.findOne({
        userId: req.user.id,
        clientRequestId,
      });
      if (existing) {
        return res.json({
          success: true,
          duplicate: true,
          data: serializeAssessment(existing),
        });
      }
      inFlightKey = `${inFlightKeyBase}${clientRequestId}`;
      if (inFlightRequests.has(inFlightKey)) {
        return res.status(409).json({
          success: false,
          status: 'PROCESSING',
          code: 'DUPLICATE_IN_PROGRESS',
          message: 'A matching assessment is already in progress. Please wait for it to finish.',
        });
      }
      inFlightRequests.set(inFlightKey, Date.now());
    }

    const rawAnalysis = await runSkinAnalysis({
      imageBuffer: req.file.buffer,
      mimeType: imageValidation.metadata.mimeType,
      originalName: sanitizeOriginalName(req.file.originalname),
      analysisType,
    });

    const modelMeta = sanitizeModelMeta(rawAnalysis?.modelMeta);
    const normalized = normalizeAiResult(rawAnalysis, {
      source: rawAnalysis?.source,
      modelMeta,
    });

    if (['UNAVAILABLE', 'FAILED'].includes(normalized.status)) {
      const httpStatus = normalized.status === 'UNAVAILABLE' ? 503 : 502;
      return res.status(httpStatus).json({
        success: false,
        status: normalized.status,
        message:
          normalized.status === 'UNAVAILABLE'
            ? 'AI skin assessment is temporarily unavailable. No result was saved.'
            : 'AI skin assessment could not be completed. No result was saved.',
        data: {
          status: normalized.status,
          warnings: sanitizeStringArray(normalized.warnings, 10, 240),
          limitations: sanitizeStringArray(normalized.limitations, 10, 240),
          disclaimer: sanitizeString(normalized.disclaimer, 500),
          explanation: sanitizeString(normalized.explanation, 500),
          saved: false,
        },
      });
    }

    if (!normalized.hasObservations && normalized.status === 'REQUIRES_REVIEW') {
      return res.json({
        success: true,
        duplicate: false,
        data: {
          method: 'ai',
          status: 'REQUIRES_REVIEW',
          skinType: null,
          skinTypeDisplay: 'Uncertain',
          skinTypeUncertain: true,
          skinTypeConfidence: null,
          confidence: null,
          certainty: normalized.certainty,
          screeningConcerns: [],
          skinSignals: normalized.skinSignals,
          observations: [],
          explanation: normalized.explanation,
          warnings: sanitizeStringArray(normalized.warnings, 20, 300),
          limitations: sanitizeStringArray(normalized.limitations, 20, 300),
          disclaimer: normalized.disclaimer,
          source: normalized.source,
          modelMeta,
          input: {
            notes: '',
            selfReported: { skinType: '', concerns: [], sensitivity: '' },
          },
          image: {
            provided: true,
            format: imageValidation.metadata.format,
            mimeType: imageValidation.metadata.mimeType,
            sizeBytes: imageValidation.metadata.sizeBytes,
            width: imageValidation.metadata.width,
            height: imageValidation.metadata.height,
            retained: false,
          },
          consent: {
            given: true,
            givenAt: new Date().toISOString(),
            version: CONSENT_VERSION,
            provider: THIRD_PARTY_PROVIDER,
          },
          saved: false,
          createdAt: new Date().toISOString(),
        },
      });
    }

    try {
      storedImage = await storePrivateImage({
        userId: req.user.id,
        buffer: req.file.buffer,
        format: imageValidation.metadata.format,
      });
    } catch (storageErr) {
      storedImage = { retained: false, storageKey: null, retentionUntil: null };
      normalized.warnings = [
        ...normalized.warnings,
        'The photo could not be retained for the configured retention period.',
      ].slice(0, 10);
      logger.error('Private skin image retention failed', { message: storageErr.message });
    }

    const sha256 = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
    const now = new Date();
    const assessmentData = {
      userId: req.user.id,
      method: 'ai',
      status: normalized.status,
      analysisType,
      ...(clientRequestId ? { clientRequestId } : {}),
      input: {
        notes: '',
        selfReported: { skinType: '', concerns: [], sensitivity: '' },
      },
      result: buildStoredAiResult(normalized),
      certainty: normalized.certainty || 'unknown',
      confidence: sanitizeConfidence(normalized.confidence),
      source: sanitizeString(normalized.source, 60) || 'huggingface',
      modelMeta,
      image: {
        provided: true,
        format: imageValidation.metadata.format,
        mimeType: imageValidation.metadata.mimeType,
        sizeBytes: imageValidation.metadata.sizeBytes,
        width: imageValidation.metadata.width,
        height: imageValidation.metadata.height,
        sha256,
        originalName: sanitizeOriginalName(req.file.originalname),
        qualityWarnings: imageValidation.metadata.qualityWarnings || [],
        retained: Boolean(storedImage?.retained),
        storageKey: storedImage?.storageKey || null,
        retentionUntil: storedImage?.retentionUntil || null,
      },
      consent: {
        given: true,
        givenAt: now,
        version: CONSENT_VERSION,
        provider: THIRD_PARTY_PROVIDER,
      },
      warnings: sanitizeStringArray(normalized.warnings, 20, 300),
      limitations: sanitizeStringArray(normalized.limitations, 20, 300),
      disclaimer: sanitizeString(normalized.disclaimer, 500),
      completedAt: now,
    };

    let assessment;
    try {
      assessment = await SkinAssessment.create(assessmentData);
    } catch (createErr) {
      if (createErr?.code === 11000 && clientRequestId) {
        if (storedImage?.retained) {
          await deleteStoredImage({
            userId: req.user.id,
            storageKey: storedImage.storageKey,
          }).catch(() => {});
        }
        const existing = await SkinAssessment.findOne({
          userId: req.user.id,
          clientRequestId,
        });
        if (existing) {
          return res.json({
            success: true,
            duplicate: true,
            data: serializeAssessment(existing),
          });
        }
      }
      if (storedImage?.retained) {
        await deleteStoredImage({
          userId: req.user.id,
          storageKey: storedImage.storageKey,
        }).catch(() => {});
      }
      throw createErr;
    }
    createdAssessmentId = assessment?._id || assessment?.id || null;

    return res.json({
      success: true,
      duplicate: false,
      data: serializeAssessment(assessment),
    });
  } catch (err) {
    if (storedImage?.retained && !createdAssessmentId) {
      await deleteStoredImage({
        userId: req.user.id,
        storageKey: storedImage.storageKey,
      }).catch(() => {});
    }
    if (err?.statusCode === 400) {
      return res.status(400).json({ success: false, status: 'FAILED', message: sanitizeString(err.message, 200) || 'Invalid request' });
    }
    logger.error('AI skin analysis error', { message: err?.message || 'unknown' });
    return res.status(500).json({
      success: false,
      status: 'FAILED',
      message: 'Skin assessment could not be completed right now. Please try again later.',
    });
  } finally {
    if (inFlightKey) inFlightRequests.delete(inFlightKey);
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
    logger.error('AI explanation error', { message: err?.message || 'unknown' });
    return res.status(500).json({ message: 'Could not generate skincare summary' });
  }
});

module.exports = router;
module.exports.sanitizeModelMeta = sanitizeModelMeta;
