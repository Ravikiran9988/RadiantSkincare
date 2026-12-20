const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('UserContentPreference', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
