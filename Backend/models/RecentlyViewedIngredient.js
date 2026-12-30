const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('RecentlyViewedIngredient', {
  uniqueFields: [['userId', 'ingredientId']],
  hiddenFields: [],
});

module.exports = Model;
