const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('SavedProductComparison', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
