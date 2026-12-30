/**
 * Canonical 6 Academies and 6 Guided Learning Paths for RadiantSkincare Learning Hub.
 */

const LEARNING_ACADEMIES = [
  {
    slug: 'skincare',
    title: 'Skincare Foundations',
    tagline: 'Skin biology, barrier care & everyday assessment',
    description:
      'Understand skin structure, oily/dry/normal/combination profiles, independent skin sensitivity, manual assessment methods, and calm AM/PM daily care.',
    iconName: 'sparkle',
    accentTone: 'pink',
    difficultyRange: 'Beginner to Intermediate',
    sortOrder: 1,
    status: 'published',
  },
  {
    slug: 'haircare',
    title: 'Haircare Foundations',
    tagline: 'Curl patterns, porosity, scalp balance & wash-day habits',
    description:
      'Explore hair shaft structure, curl types, strand thickness vs density, practical hair porosity, scalp tendencies, conditioning science, and frizz care.',
    iconName: 'sun',
    accentTone: 'purple',
    difficultyRange: 'Beginner to Intermediate',
    sortOrder: 2,
    status: 'published',
  },
  {
    slug: 'ingredients',
    title: 'Ingredient School',
    tagline: 'INCI decoding, actives, humectants & compatibility',
    description:
      'Learn how to read INCI lists, compare surfactants, humectants, emollients, niacinamide, hyaluronic acid, vitamin C, retinoids, acids, ceramides, and layering limits.',
    iconName: 'leaf',
    accentTone: 'mint',
    difficultyRange: 'Beginner to Advanced',
    sortOrder: 3,
    status: 'published',
  },
  {
    slug: 'products',
    title: 'Product Education',
    tagline: 'Formulations, SPF labels, comparisons & honest value',
    description:
      'Decode cleanser, moisturizer, sunscreen, serum, shampoo, mask, and hair oil categories, compare formulations objectively, and evaluate label claims calmly.',
    iconName: 'bottle',
    accentTone: 'lavender',
    difficultyRange: 'Beginner to Intermediate',
    sortOrder: 4,
    status: 'published',
  },
  {
    slug: 'routines',
    title: 'Routine Building & Personal Care',
    tagline: 'Layering, schedules, climate adaptation & journaling',
    description:
      'Build manageable 3-step routines, organize AM/PM and weekly wash-day schedules, introduce products one at a time, adapt for climate, and journal consistently.',
    iconName: 'clipboard',
    accentTone: 'peach',
    difficultyRange: 'Beginner to Intermediate',
    sortOrder: 5,
    status: 'published',
  },
  {
    slug: 'safety',
    title: 'Cosmetic Safety & Evidence Literacy',
    tagline: 'Patch testing, expiry/PAO, claims & professional boundaries',
    description:
      'Practice cautious patch testing, understand cosmetic vs drug rules, storage and PAO symbols, critically evaluate marketing and research, and know AI/companion limits.',
    iconName: 'shield',
    accentTone: 'rose',
    difficultyRange: 'Beginner to Advanced',
    sortOrder: 6,
    status: 'published',
  },
];

const LEARNING_PATHS = [
  {
    pathCode: 'beginner-skincare-journey',
    title: 'Beginner Skincare Journey',
    summary:
      'Start from zero: learn skin barrier basics, identify your skin type manually without guesswork, and organize calm AM/PM daily care.',
    targetAudience: 'First-time skincare learners seeking a calm daily baseline',
    difficulty: 'beginner',
    estimatedMinutes: 150,
    courseCodes: [
      'skincare-fundamentals',
      'skin-structure-barrier',
      'skin-types-classification',
      'manual-skin-assessment-guide',
      'three-step-routine-mastery',
      'am-pm-skincare-routines',
    ],
    sortOrder: 1,
    status: 'published',
  },
  {
    pathCode: 'haircare-fundamentals-journey',
    title: 'Haircare Fundamentals Journey',
    summary:
      'Discover how curl pattern, thickness, density, practical porosity, and scalp feel work independently so your weekly wash-day plan fits your real hair.',
    targetAudience: 'Anyone mapping curl pattern, porosity & scalp balance',
    difficulty: 'beginner',
    estimatedMinutes: 155,
    courseCodes: [
      'haircare-fundamentals',
      'hair-structure-scalp-basics',
      'curl-patterns-texture-guide',
      'thickness-density-porosity',
      'scalp-tendencies-care',
      'weekly-wash-day-planning',
    ],
    sortOrder: 2,
    status: 'published',
  },
  {
    pathCode: 'ingredient-literacy-journey',
    title: 'Ingredient Literacy Journey',
    summary:
      'Move beyond marketing buzzwords to read INCI ingredient lists, distinguish moisture roles, understand potent actives, and layer formulas without irritation.',
    targetAudience: 'Learners comparing serums, acids, retinoids & barrier formulas',
    difficulty: 'intermediate',
    estimatedMinutes: 195,
    courseCodes: [
      'ingredient-school',
      'surfactants-and-cleansers',
      'humectants-hydration-science',
      'emollients-and-occlusives',
      'niacinamide-explained',
      'ceramides-and-barrier-lipids',
      'preservatives-fragrance-layering',
    ],
    sortOrder: 3,
    status: 'published',
  },
  {
    pathCode: 'product-selection-journey',
    title: 'Product Selection Journey',
    summary:
      'Compare cleansers, moisturizers, SPF labels, and hair categories objectively, spot marketing exaggeration, and match categories to personal preferences.',
    targetAudience: 'Shoppers & routine planners evaluating formulations fairly',
    difficulty: 'beginner',
    estimatedMinutes: 155,
    courseCodes: [
      'product-education',
      'cleanser-formulations-guide',
      'moisturizer-textures-guide',
      'sunscreen-labels-spf-guide',
      'label-literacy-claims-budget',
      'cosmetic-vs-medical-claims',
    ],
    sortOrder: 4,
    status: 'published',
  },
  {
    pathCode: 'routine-mastery-journey',
    title: 'Personal Care Routine Mastery',
    summary:
      'Sequence morning/evening products safely, onboard one new item at a time, adapt smoothly to weather changes, and keep personal journals useful.',
    targetAudience: 'Builders connecting Routine Studio, My Shelf & Beauty Journal',
    difficulty: 'intermediate',
    estimatedMinutes: 155,
    courseCodes: [
      'am-pm-schedule-design',
      'product-layering-absorption',
      'gradual-product-introduction',
      'seasonal-climate-care-adaptation',
      'routine-tracking-personal-journaling',
      'usage-directions-realistic-goals',
    ],
    sortOrder: 5,
    status: 'published',
  },
  {
    pathCode: 'cosmetic-safety-literacy',
    title: 'Cosmetic Safety & Evidence Literacy',
    summary:
      'Master consumer patch testing, expiry & PAO shelf tracking, reading research critically, understanding AI privacy/limits, and knowing when to seek a clinician.',
    targetAudience: 'Safety-conscious learners & skeptical consumers',
    difficulty: 'intermediate',
    estimatedMinutes: 185,
    courseCodes: [
      'cosmetic-safety-foundations',
      'cautious-patch-testing',
      'recognizing-irritation-discontinuation',
      'storage-expiry-pao-management',
      'scientific-evidence-ingredient-research',
      'ai-analysis-limitations-privacy',
      'when-to-seek-professional-care',
    ],
    sortOrder: 6,
    status: 'published',
  },
];

module.exports = { LEARNING_ACADEMIES, LEARNING_PATHS };
