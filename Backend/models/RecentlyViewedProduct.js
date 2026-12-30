const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('RecentlyViewedProduct', {
  uniqueFields: [],
  hiddenFields: [],
});

module.exports = Model;
