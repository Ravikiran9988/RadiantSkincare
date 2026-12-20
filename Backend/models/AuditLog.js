const { createPgModel } = require('../db/pgModel');

const AUDIT_RESULTS = ['success', 'denied', 'failed'];

const Model = createPgModel('AuditLog', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.AUDIT_RESULTS = AUDIT_RESULTS;
