/**
 * Optional, non-medical habit challenges. Joining never alters existing routines
 * and completion never implies guaranteed skincare/haircare outcomes.
 */
const CURATED_CHALLENGES = [
  {
    challengeId: 'ch-sk-7day-cleanse',
    title: '7-Day Gentle Cleansing Habit',
    description: 'Practice calm, lukewarm cleansing once or twice a day based on your comfort.',
    category: 'skincare',
    durationDays: 7,
    activities: [
      { activityId: 'cleanse-day', label: 'Gentle cleansing check-in', guidance: 'Use lukewarm water and pat dry gently.' },
    ],
    completionCriteria: 'Log 5 gentle cleansing check-ins over 7 days (skip days are always okay).',
    relatedContentIds: ['tip-sk-gentle-cleanse', 'guide-sk-beginner-routine'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-sk-am-routine',
    title: '7-Day Morning Routine Habit',
    description: 'Build a steady, simple morning habit with your own chosen products.',
    category: 'skincare',
    durationDays: 7,
    activities: [
      { activityId: 'am-check', label: 'Complete morning skincare basics', guidance: 'Keep steps simple and comfortable.' },
    ],
    completionCriteria: 'Log 5 morning check-ins over 7 days.',
    relatedContentIds: ['tip-sk-sunscreen-habit', 'tip-sc-consistency'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-sk-sunscreen-awareness',
    title: 'Sunscreen Awareness Week',
    description: 'Notice how daytime sun protection fits into your outdoor and window-side mornings.',
    category: 'skincare',
    durationDays: 7,
    activities: [
      { activityId: 'spf-check', label: 'Applied daytime sunscreen', guidance: 'Follow your product label directions.' },
    ],
    completionCriteria: 'Log 5 daytime sunscreen check-ins.',
    relatedContentIds: ['tip-sk-sunscreen-habit'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-sk-gradual-intro',
    title: 'Gradual Product Introduction',
    description: 'Pause before adding multiple new formulas and take time to observe comfort.',
    category: 'skincare',
    durationDays: 14,
    activities: [
      { activityId: 'observe-skin', label: 'Record a brief comfort note', guidance: 'Introduce only one new product at a time.' },
    ],
    completionCriteria: 'Log 4 observation check-ins over 14 days.',
    relatedContentIds: ['tip-sk-one-new-product'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-hr-weekly-plan',
    title: 'Weekly Haircare Planning',
    description: 'Plan a calm wash day and between-wash rhythm without overloading products.',
    category: 'haircare',
    durationDays: 7,
    activities: [
      { activityId: 'plan-wash', label: 'Review wash-day plan', guidance: 'Adjust based on scalp comfort and schedule.' },
    ],
    completionCriteria: 'Log 2 planning or wash-day check-ins.',
    relatedContentIds: ['tip-hr-scalp-vs-ends'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-hr-conditioner-habit',
    title: 'Consistent Conditioner Habit',
    description: 'Remember mid-length and end conditioning to support detangling and comfort.',
    category: 'haircare',
    durationDays: 14,
    activities: [
      { activityId: 'cond-check', label: 'Condition mid-lengths & ends', guidance: 'Follow product label directions.' },
    ],
    completionCriteria: 'Log 3 wash-day conditioning check-ins.',
    relatedContentIds: ['tip-hr-scalp-vs-ends', 'guide-hr-porosity-basics'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-hr-heat-awareness',
    title: 'Heat Styling Awareness',
    description: 'Track how often you use heat tools and try lower settings or air-drying when convenient.',
    category: 'haircare',
    durationDays: 7,
    activities: [
      { activityId: 'heat-note', label: 'Log styling approach', guidance: 'Notice how hair feels with reduced heat.' },
    ],
    completionCriteria: 'Log 4 awareness check-ins.',
    relatedContentIds: ['tip-hr-heat-precaution'],
    publicationStatus: 'published',
  },
  {
    challengeId: 'ch-hr-journal',
    title: 'Haircare Journal Reflection',
    description: 'Spend two minutes noting what felt good about your hair or scalp this week.',
    category: 'haircare',
    durationDays: 14,
    activities: [
      { activityId: 'hair-note', label: 'Write a quick haircare note', guidance: 'Keep observations short and honest.' },
    ],
    completionCriteria: 'Log 3 reflection entries.',
    relatedContentIds: ['guide-hr-porosity-basics'],
    publicationStatus: 'published',
  },
];

function getPublishedChallenges() {
  return CURATED_CHALLENGES.filter((c) => c.publicationStatus === 'published');
}

function getPublishedChallengeById(challengeId) {
  return getPublishedChallenges().find((c) => c.challengeId === challengeId) || null;
}

module.exports = {
  CURATED_CHALLENGES,
  getPublishedChallenges,
  getPublishedChallengeById,
};
