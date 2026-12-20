require('dotenv').config();
const { getDb, closePostgresPool } = require('../db/pool');
const { routineTemplates } = require('../db/schema');

const TEMPLATES = [
  {
    templateCode: 'skincare-simple-am',
    title: 'Simple Morning Skincare',
    domain: 'skincare',
    timeOfDay: 'morning',
    description:
      'A gentle three-step starting framework for everyday mornings: cleanse, moisturize, and apply broad-spectrum sunscreen.',
    steps: [
      { order: 1, title: 'Gentle Cleanser', category: 'Cleanser', notes: 'Wash with lukewarm water and pat dry softly.' },
      { order: 2, title: 'Lightweight Moisturizer', category: 'Moisturizer', notes: 'Apply to slightly damp skin to support comfort.' },
      { order: 3, title: 'Daily Sunscreen', category: 'Sunscreen', notes: 'Apply generously as your final morning step.' },
    ],
    status: 'published',
  },
  {
    templateCode: 'skincare-calm-pm',
    title: 'Calm Evening Reset',
    domain: 'skincare',
    timeOfDay: 'evening',
    description:
      'A low-complexity evening routine focused on removing daily buildup and supporting overnight skin comfort.',
    steps: [
      { order: 1, title: 'Gentle Cleanser', category: 'Cleanser', notes: 'Remove sunscreen and surface impurities without harsh scrubbing.' },
      { order: 2, title: 'Optional Hydrating Serum', category: 'Serum', notes: 'Keep it optional on minimal-routine nights.' },
      { order: 3, title: 'Barrier-Supporting Moisturizer', category: 'Moisturizer', notes: 'Seal in hydration before sleep.' },
    ],
    status: 'published',
  },
  {
    templateCode: 'haircare-wash-day',
    title: 'Balanced Wash-Day Framework',
    domain: 'haircare',
    timeOfDay: 'wash_day',
    description:
      'An adaptable wash-day sequence you can customize to your scalp feel, hair texture, and preferred wash frequency.',
    steps: [
      { order: 1, title: 'Pre-Wash Detangle', category: 'Preparation', notes: 'Gently loosen tangles before wetting hair.' },
      { order: 2, title: 'Scalp-Focused Shampoo', category: 'Shampoo', notes: 'Massage gently into the scalp and rinse thoroughly.' },
      { order: 3, title: 'Mid-Length Conditioner', category: 'Conditioner', notes: 'Focus on lengths and ends, rinse with comfortable water.' },
      { order: 4, title: 'Leave-In Care (Optional)', category: 'Leave-In', notes: 'Use sparingly if your hair prefers extra slip or moisture.' },
    ],
    status: 'published',
  },
  {
    templateCode: 'haircare-weekly-care',
    title: 'Weekly Conditioning Check-In',
    domain: 'haircare',
    timeOfDay: 'weekly',
    description:
      'A calm weekly reminder to check in on scalp comfort, buildup, and conditioning needs without over-styling.',
    steps: [
      { order: 1, title: 'Scalp & Ends Observation', category: 'Observation', notes: 'Note dryness, oiliness, or buildup in your Hair Journal.' },
      { order: 2, title: 'Deep Conditioner or Mask', category: 'Hair Mask', notes: 'Apply only if hair feels dry or dull; follow packaging timing.' },
      { order: 3, title: 'Gentle Air-Dry or Low Heat', category: 'Finishing', notes: 'Minimize unnecessary high-heat styling where practical.' },
    ],
    status: 'published',
  },
];

async function run() {
  const db = getDb();
  let inserted = 0;
  for (const tpl of TEMPLATES) {
    const rows = await db
      .insert(routineTemplates)
      .values(tpl)
      .onConflictDoNothing({ target: routineTemplates.templateCode })
      .returning({ id: routineTemplates.id });
    if (rows.length > 0) inserted += 1;
  }
  console.log(`Routine templates seed complete: ${inserted} new row(s) inserted (total catalog: ${TEMPLATES.length}).`);
}

run()
  .catch((err) => {
    console.error('Seed routine templates failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool();
  });
