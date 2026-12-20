const { createPgModel } = require('../db/pgModel');

const SAVABLE_ITEM_TYPES = [
  'tip',
  'article',
  'guide',
  'ingredient_spotlight',
  'faq',
  'challenge',
  'content',
];

const Model = createPgModel('SavedContentItem', {"uniqueFields":[["userId","itemType","itemId"]],"hiddenFields":[]});

module.exports = Model;
module.exports.SAVABLE_ITEM_TYPES = SAVABLE_ITEM_TYPES;
