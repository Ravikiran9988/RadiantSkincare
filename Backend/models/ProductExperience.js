const { createPgModel } = require('../db/pgModel');

const EXPERIENCE_SUITABILITY = [
  'liked',
  'neutral',
  'mixed',
  'did_not_suit',
  'discomfort_reported',
  'undecided',
];

const Model = createPgModel('ProductExperience', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.EXPERIENCE_SUITABILITY = EXPERIENCE_SUITABILITY;
