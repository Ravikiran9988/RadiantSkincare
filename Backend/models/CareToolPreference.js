const { createPgModel } = require('../db/pgModel');

module.exports = createPgModel('CareToolPreference', { uniqueFields: ['userId'], hiddenFields: [] });
