require('dotenv').config();
const ContentItem = require('../models/ContentItem');
const { CURATED_CONTENT_ITEMS } = require('../services/engagement/curatedContentCatalog');
const { invalidatePublishedContentCache } = require('../services/engagement/contentCatalogService');

/**
 * Idempotently seeds canonical curated Discover articles & tips into PostgreSQL
 * ContentItem records so Admins can review, edit, archive, and version them
 * inside the single Admin CMS pipeline. Never overwrites existing Admin edits.
 */
async function seedCuratedContent() {
  let created = 0;
  let skipped = 0;
  for (const item of CURATED_CONTENT_ITEMS) {
    const existing = await ContentItem.findOne({ contentId: item.contentId });
    if (existing) {
      skipped += 1;
      continue;
    }
    await ContentItem.create({
      ...item,
      readingMinutes: item.readingMinutes || 1,
    });
    created += 1;
  }
  invalidatePublishedContentCache();
  return { total: CURATED_CONTENT_ITEMS.length, created, skipped };
}

if (require.main === module) {
  seedCuratedContent()
    .then((res) => {
      console.log('Seeded curated Discover CMS content:', JSON.stringify(res));
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed curated content failed:', err.message);
      process.exit(1);
    });
}

module.exports = { seedCuratedContent };
