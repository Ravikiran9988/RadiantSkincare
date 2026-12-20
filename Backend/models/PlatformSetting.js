const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('PlatformSetting', {"uniqueFields":["key"],"hiddenFields":[]});

module.exports = Model;
