const { VERIFIED_SOURCES, resolveSources } = require('./sources');
const { LEARNING_ACADEMIES, LEARNING_PATHS } = require('./academies');
const {
  buildCourse,
  buildLesson,
  formatLessonPlainBody,
  validateCurriculumIntegrity,
} = require('./curriculumBuilder');
const SKINCARE_ACADEMY_COURSES = require('./academySkincare');
const HAIRCARE_ACADEMY_COURSES = require('./academyHaircare');
const INGREDIENTS_ACADEMY_COURSES = require('./academyIngredients');
const { PRODUCTS_ACADEMY_COURSES } = require('./academyProducts');
const { ROUTINES_ACADEMY_COURSES } = require('./academyRoutines');
const { SAFETY_ACADEMY_COURSES } = require('./academySafety');
const { EXTENSION_ACADEMY_COURSES } = require('./academyExtensions');
const { LEARNING_FLASHCARD_DECKS } = require('./flashcards');
const { LEARNING_BADGE_DEFINITIONS } = require('./badges');
const { VISUAL_AID_TEMPLATES, getVisualAidForLesson } = require('./visualAids');

const LEARNING_COURSES = [
  ...SKINCARE_ACADEMY_COURSES,
  ...HAIRCARE_ACADEMY_COURSES,
  ...INGREDIENTS_ACADEMY_COURSES,
  ...PRODUCTS_ACADEMY_COURSES,
  ...ROUTINES_ACADEMY_COURSES,
  ...SAFETY_ACADEMY_COURSES,
  ...EXTENSION_ACADEMY_COURSES,
];

function validateLearningEcosystem() {
  const integrity = validateCurriculumIntegrity(LEARNING_COURSES);
  const courseSet = new Set(LEARNING_COURSES.map((c) => c.courseCode));
  const academyCounts = {};
  for (const a of LEARNING_ACADEMIES) {
    academyCounts[a.slug] = LEARNING_COURSES.filter((c) => c.academy === a.slug).length;
    if (academyCounts[a.slug] < 8) {
      integrity.errors.push(`Academy ${a.slug} has only ${academyCounts[a.slug]} courses (min 8)`);
    }
  }
  const pathSet = new Set(LEARNING_PATHS.map((p) => p.pathCode));
  for (const p of LEARNING_PATHS) {
    for (const cc of p.courseCodes) {
      if (!courseSet.has(cc)) {
        integrity.errors.push(`Path ${p.pathCode} references missing course ${cc}`);
      }
    }
    for (const prereq of p.prerequisites || []) {
      if (!pathSet.has(prereq)) {
        integrity.errors.push(`Path ${p.pathCode} references missing prerequisite path ${prereq}`);
      }
    }
    for (const nextCode of p.nextPathCodes || []) {
      if (!pathSet.has(nextCode)) {
        integrity.errors.push(`Path ${p.pathCode} references missing next path ${nextCode}`);
      }
    }
  }
  for (const c of LEARNING_COURSES) {
    for (const rc of c.relatedCourseCodes || []) {
      if (!courseSet.has(rc)) {
        integrity.errors.push(`Course ${c.courseCode} references missing relatedCourse ${rc}`);
      }
    }
  }

  // Validate flashcard decks & unique codes
  const deckCodes = new Set();
  const cardCodes = new Set();
  let flashcardsCount = 0;
  for (const deck of LEARNING_FLASHCARD_DECKS) {
    if (deckCodes.has(deck.deckCode)) integrity.errors.push(`Duplicate deckCode: ${deck.deckCode}`);
    deckCodes.add(deck.deckCode);
    for (const card of deck.cards || []) {
      if (cardCodes.has(card.cardCode)) integrity.errors.push(`Duplicate cardCode: ${card.cardCode}`);
      cardCodes.add(card.cardCode);
      if (!card.frontQuestion || !card.backAnswer) {
        integrity.errors.push(`Flashcard ${card.cardCode} missing question or answer`);
      }
      flashcardsCount += 1;
    }
  }

  // Validate badge definitions
  const badgeCodes = new Set();
  for (const b of LEARNING_BADGE_DEFINITIONS) {
    if (badgeCodes.has(b.badgeCode)) integrity.errors.push(`Duplicate badgeCode: ${b.badgeCode}`);
    badgeCodes.add(b.badgeCode);
    if (!b.title || !b.description || !b.criteriaText || !b.ruleType) {
      integrity.errors.push(`Badge ${b.badgeCode} missing required metadata`);
    }
    if (/certificate|credential|license|certified|diploma/i.test(`${b.title} ${b.description}`)) {
      integrity.errors.push(`Badge ${b.badgeCode} violates no-certificate rule`);
    }
  }

  return {
    ...integrity,
    ok: integrity.errors.length === 0,
    academyCounts,
    academiesCount: LEARNING_ACADEMIES.length,
    pathsCount: LEARNING_PATHS.length,
    flashcardDecksCount: LEARNING_FLASHCARD_DECKS.length,
    flashcardsCount,
    badgesCount: LEARNING_BADGE_DEFINITIONS.length,
  };
}

module.exports = {
  VERIFIED_SOURCES,
  resolveSources,
  LEARNING_ACADEMIES,
  LEARNING_PATHS,
  LEARNING_COURSES,
  LEARNING_FLASHCARD_DECKS,
  LEARNING_BADGE_DEFINITIONS,
  VISUAL_AID_TEMPLATES,
  getVisualAidForLesson,
  buildCourse,
  buildLesson,
  formatLessonPlainBody,
  validateCurriculumIntegrity,
  validateLearningEcosystem,
};
