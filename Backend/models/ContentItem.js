const { createPgModel } = require('../db/pgModel');

const CONTENT_TYPES = [
  'article',
  'beginner_guide',
  'quick_tip',
  'ingredient_spotlight',
  'myth_fact',
  'usage_guide',
  'faq',
  'seasonal_guide',
];

const PUBLICATION_STATUSES = ['published', 'draft', 'review_needed', 'archived'];
const EVIDENCE_LEVELS = ['established_cosmetic', 'common_practice', 'limited_or_uncertain'];

const Model = createPgModel('ContentItem', {"uniqueFields":["contentId"],"hiddenFields":[]});

module.exports = Model;
module.exports.CONTENT_TYPES = CONTENT_TYPES;
module.exports.PUBLICATION_STATUSES = PUBLICATION_STATUSES;
module.exports.EVIDENCE_LEVELS = EVIDENCE_LEVELS;
