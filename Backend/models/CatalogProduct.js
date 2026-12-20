const { createPgModel } = require('../db/pgModel');

const PRODUCT_DOMAINS = ['skincare', 'haircare'];
const VERIFICATION_STATUSES = ['formulation_reference', 'unverified', 'verified'];
const CURRENCY_CODES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY'];

const Model = createPgModel('CatalogProduct', {"uniqueFields":["productId"],"hiddenFields":[]});

module.exports = Model;
module.exports.PRODUCT_DOMAINS = PRODUCT_DOMAINS;
module.exports.VERIFICATION_STATUSES = VERIFICATION_STATUSES;
module.exports.CURRENCY_CODES = CURRENCY_CODES;
