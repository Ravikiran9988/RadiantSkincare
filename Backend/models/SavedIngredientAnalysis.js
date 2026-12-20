const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('SavedIngredientAnalysis', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
