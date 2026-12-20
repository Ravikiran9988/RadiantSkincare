const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('ContentVersion', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
