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

const LEARNING_COURSES = [
  ...SKINCARE_ACADEMY_COURSES,
  ...HAIRCARE_ACADEMY_COURSES,
  ...INGREDIENTS_ACADEMY_COURSES,
  ...PRODUCTS_ACADEMY_COURSES,
  ...ROUTINES_ACADEMY_COURSES,
  ...SAFETY_ACADEMY_COURSES,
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
  for (const p of LEARNING_PATHS) {
    for (const cc of p.courseCodes) {
      if (!courseSet.has(cc)) {
        integrity.errors.push(`Path ${p.pathCode} references missing course ${cc}`);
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

  return {
    ...integrity,
    ok: integrity.errors.length === 0,
    academyCounts,
    academiesCount: LEARNING_ACADEMIES.length,
    pathsCount: LEARNING_PATHS.length,
  };
}

module.exports = {
  VERIFIED_SOURCES,
  resolveSources,
  LEARNING_ACADEMIES,
  LEARNING_PATHS,
  LEARNING_COURSES,
  buildCourse,
  buildLesson,
  formatLessonPlainBody,
  validateCurriculumIntegrity,
  validateLearningEcosystem,
};
