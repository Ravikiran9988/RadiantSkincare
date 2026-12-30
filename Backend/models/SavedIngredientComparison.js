const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('SavedIngredientComparison', {
  uniqueFields: [],
  hiddenFields: [],
});

module.exports = Model;
