const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('SavedProductItem', {"uniqueFields":[["userId","productId"]],"hiddenFields":[]});

module.exports = Model;
