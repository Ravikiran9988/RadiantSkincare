const { createPgModel } = require('../db/pgModel');

const SHELF_STATUSES = ['using', 'not_using', 'finished', 'archived'];
const SHELF_DOMAINS = ['skincare', 'haircare', 'other'];

const Model = createPgModel('ShelfProduct', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.SHELF_STATUSES = SHELF_STATUSES;
module.exports.SHELF_DOMAINS = SHELF_DOMAINS;
