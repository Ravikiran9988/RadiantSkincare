const { createPgModel } = require('../db/pgModel');

const ASSESSMENT_STATUSES = [
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'PARTIAL',
  'UNAVAILABLE',
  'FAILED',
  'REQUIRES_REVIEW',
];
const ASSESSMENT_METHODS = ['manual', 'ai'];
const ASSESSMENT_ORIGINS = ['self_reported', 'manual_estimated', 'ai_estimated', 'unknown'];

const Model = createPgModel('SkinAssessment', {"uniqueFields":[],"hiddenFields":["image.storageKey"]});

module.exports = Model;
module.exports.ASSESSMENT_STATUSES = ASSESSMENT_STATUSES;
module.exports.ASSESSMENT_METHODS = ASSESSMENT_METHODS;
module.exports.ASSESSMENT_ORIGINS = ASSESSMENT_ORIGINS;
