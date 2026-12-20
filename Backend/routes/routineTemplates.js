const express = require('express');
const { eq, and, asc } = require('drizzle-orm');
const { getDb } = require('../db/pool');
const { routineTemplates } = require('../db/schema');
const logger = require('../utils/logger');

const router = express.Router();

const ALLOWED_DOMAINS = new Set(['skincare', 'haircare', 'combined']);

// GET /api/routine-templates (public read-only educational templates)
router.get('/', async (req, res) => {
  const domain = String(req.query.domain || '').trim().toLowerCase();
  if (domain && !ALLOWED_DOMAINS.has(domain)) {
    return res.status(400).json({ message: 'domain must be skincare, haircare, or combined' });
  }
  try {
    const db = getDb();
    const whereClause = domain
      ? and(eq(routineTemplates.status, 'published'), eq(routineTemplates.domain, domain))
      : eq(routineTemplates.status, 'published');
    const items = await db
      .select({
        id: routineTemplates.id,
        templateCode: routineTemplates.templateCode,
        title: routineTemplates.title,
        domain: routineTemplates.domain,
        timeOfDay: routineTemplates.timeOfDay,
        description: routineTemplates.description,
        steps: routineTemplates.steps,
        updatedAt: routineTemplates.updatedAt,
      })
      .from(routineTemplates)
      .where(whereClause)
      .orderBy(asc(routineTemplates.domain), asc(routineTemplates.title));

    return res.json({
      success: true,
      source: 'database',
      disclaimer:
        'Educational starting-point templates only — not medical advice or clinically validated protocols. Adapt to your own preferences and skin or hair observations.',
      items,
    });
  } catch (err) {
    logger.error('GET /api/routine-templates failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load routine templates' });
  }
});

module.exports = router;
