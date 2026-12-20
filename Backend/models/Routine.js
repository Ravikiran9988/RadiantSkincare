const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('Routine', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
