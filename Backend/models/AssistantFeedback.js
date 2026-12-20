const { createPgModel } = require('../db/pgModel');

const FEEDBACK_RATINGS = [
  'helpful',
  'not_helpful',
  'incorrect',
  'missing_info',
  'outdated',
  'other',
];

const Model = createPgModel('AssistantFeedback', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.FEEDBACK_RATINGS = FEEDBACK_RATINGS;
