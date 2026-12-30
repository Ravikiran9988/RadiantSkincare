const { createPgModel } = require('../db/pgModel');

const EVIDENCE_LEVELS = [
  'established_cosmetic',
  'supported_by_research',
  'common_practice',
  'limited_or_uncertain',
  'insufficient_information',
];
const INGREDIENT_DOMAINS = ['skincare', 'haircare', 'both'];

const Model = createPgModel('IngredientRecord', {"uniqueFields":["ingredientId"],"hiddenFields":[]});

module.exports = Model;
module.exports.EVIDENCE_LEVELS = EVIDENCE_LEVELS;
module.exports.INGREDIENT_DOMAINS = INGREDIENT_DOMAINS;
