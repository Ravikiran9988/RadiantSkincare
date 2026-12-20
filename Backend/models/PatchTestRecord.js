const { createPgModel } = require('../db/pgModel');

const PATCH_TEST_STATUSES = [
  'not_started',
  'in_progress',
  'no_reaction_reported',
  'reaction_reported',
  'discontinued',
  'completed_with_caution',
];

const Model = createPgModel('PatchTestRecord', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.PATCH_TEST_STATUSES = PATCH_TEST_STATUSES;
