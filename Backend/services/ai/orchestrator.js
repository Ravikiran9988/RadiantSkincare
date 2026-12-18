const axios = require('axios');
const { getHfToken } = require('../hfService');
const { analyzeSkinType } = require('./skinTypeService');
const { analyzeSkinConcerns, mapConcernToCanonical } = require('./skinConcernService');
const { analyzeSkinSignals } = require('./skinSignalsService');

const VALID_ANALYSIS_TYPES = new Set([
  'Complete Skin Analysis',
  'Skin Type',
  'Skin Concerns',
  'Skin Health',
]);

async function callLocalResNetModel1(imageBuffer, originalName, mimeType, skinIssues = '') {
  const model1Url = (process.env.MODEL1_URL || '').trim().replace(/\/+$/, '');
  if (!model1Url) {
    throw new Error('Local ResNet50 model1 URL is not configured');
  }

  const form = new FormData();
  const blob = new Blob([imageBuffer], { type: mimeType || 'image/jpeg' });
  form.append('image', blob, originalName || 'upload.jpg');
  if (skinIssues) {
    form.append('skinIssues', skinIssues);
  }

  const response = await axios.post(`${model1Url}/api/submit`, form, {
    timeout: 20000,
  });

  const data = response.data || {};
  const rawLabel = data.prediction_label || data.disease || 'Skin Screening';
  const confidence = Number.isFinite(Number(data.confidence)) ? Number(data.confidence) : null;

  return {
    skinType: null,
    skinTypeConfidence: null,
    screeningConcerns: [
      {
        rawLabel,
        canonicalConcern: mapConcernToCanonical(rawLabel),
        label: data.disease || `AI screening detected visual features associated with ${rawLabel}.`,
        confidence,
      },
    ],
    skinSignals: null,
    source: 'model1-resnet50',
    warnings: [],
  };
}

async function runSkinAnalysis({
  imageBuffer,
  mimeType,
  originalName = 'upload.jpg',
  analysisType = 'Complete Skin Analysis',
  skinIssues = '',
}) {
  if (!VALID_ANALYSIS_TYPES.has(analysisType)) {
    const err = new Error('Invalid analysisType');
    err.statusCode = 400;
    throw err;
  }

  const hasHf = Boolean(getHfToken());
  const hasModel1 = Boolean((process.env.MODEL1_URL || '').trim());

  if (!hasHf && hasModel1) {
    return callLocalResNetModel1(imageBuffer, originalName, mimeType, skinIssues);
  }

  if (!hasHf && !hasModel1) {
    const err = new Error(
      'AI analysis backend is not configured (set HF_TOKEN or MODEL1_URL in Backend .env).'
    );
    err.statusCode = 503;
    throw err;
  }

  const runAll = analysisType === 'Complete Skin Analysis';
  const warnings = [];
  let skinType = null;
  let skinTypeConfidence = null;
  let screeningConcerns = [];
  let skinSignals = null;

  const tasks = [];

  if (runAll || analysisType === 'Skin Type') {
    tasks.push(
      analyzeSkinType(imageBuffer, mimeType)
        .then((res) => {
          skinType = res.skinType;
          skinTypeConfidence = res.confidence;
        })
        .catch((err) => {
          warnings.push(`Skin type analysis unavailable: ${err.message}`);
        })
    );
  }

  if (runAll || analysisType === 'Skin Concerns') {
    tasks.push(
      analyzeSkinConcerns(imageBuffer, mimeType)
        .then((res) => {
          screeningConcerns = res;
        })
        .catch((err) => {
          warnings.push(`Skin concern screening unavailable: ${err.message}`);
        })
    );
  }

  if (runAll || analysisType === 'Skin Health') {
    tasks.push(
      analyzeSkinSignals(imageBuffer, mimeType)
        .then((res) => {
          skinSignals = res;
        })
        .catch((err) => {
          warnings.push(`Skin health signals unavailable: ${err.message}`);
        })
    );
  }

  await Promise.all(tasks);

  // If HF failed across the board and local ResNet50 model1 is available, try fallback
  if (
    screeningConcerns.length === 0 &&
    !skinType &&
    !skinSignals?.available &&
    hasModel1
  ) {
    try {
      const fallback = await callLocalResNetModel1(imageBuffer, originalName, mimeType, skinIssues);
      fallback.warnings = [...warnings, 'Used local ResNet50 model1 fallback.'];
      return fallback;
    } catch (fallbackErr) {
      warnings.push(`Local ResNet50 fallback unavailable: ${fallbackErr.message}`);
    }
  }

  return {
    skinType,
    skinTypeConfidence,
    screeningConcerns,
    skinSignals,
    source: 'huggingface',
    warnings,
    disclaimer:
      'AI screening is for informational skincare guidance only and is not a medical diagnosis. Consult a dermatologist for medical concerns.',
  };
}

module.exports = { runSkinAnalysis, VALID_ANALYSIS_TYPES };
