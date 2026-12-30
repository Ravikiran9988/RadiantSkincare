const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('SavedIngredient', {
  uniqueFields: [['userId', 'ingredientId']],
  hiddenFields: [],
});

module.exports = Model;
