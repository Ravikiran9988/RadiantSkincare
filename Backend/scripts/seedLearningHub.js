require('dotenv').config();
const { and, eq, sql } = require('drizzle-orm');
const { getDb, closePostgresPool } = require('../db/pool');
const {
  learningAcademies,
  learningPaths,
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
  learningFlashcardDecks,
  learningFlashcards,
  learningBadgeDefinitions,
} = require('../db/schema');
const {
  LEARNING_ACADEMIES,
  LEARNING_PATHS,
  LEARNING_COURSES,
  LEARNING_FLASHCARD_DECKS,
  LEARNING_BADGE_DEFINITIONS,
  validateLearningEcosystem,
} = require('../data/learning');

/**
 * Idempotent Learning Hub seeder for Neon PostgreSQL.
 * Preserves existing row IDs and never modifies or deletes user progress, quiz attempts,
 * bookmarks, or personal lesson notes.
 */
async function seedLearningHub({ quiet = false } = {}) {
  const integrity = validateLearningEcosystem();
  if (!integrity.ok) {
    throw new Error(`Curriculum integrity check failed: ${integrity.errors.join('; ')}`);
  }

  const db = getDb();
  const now = new Date();

  let academiesUpserted = 0;
  let pathsUpserted = 0;
  let coursesUpserted = 0;
  let chaptersUpserted = 0;
  let lessonsUpserted = 0;
  let quizzesUpserted = 0;
  let decksUpserted = 0;
  let flashcardsUpserted = 0;
  let badgesUpserted = 0;

  for (const academy of LEARNING_ACADEMIES) {
    await db
      .insert(learningAcademies)
      .values({
        slug: academy.slug,
        title: academy.title,
        tagline: academy.tagline,
        description: academy.description,
        iconName: academy.iconName,
        accentTone: academy.accentTone,
        difficultyRange: academy.difficultyRange,
        sortOrder: academy.sortOrder,
        status: academy.status || 'published',
        metadata: { nonClinical: true },
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learningAcademies.slug,
        set: {
          title: academy.title,
          tagline: academy.tagline,
          description: academy.description,
          iconName: academy.iconName,
          accentTone: academy.accentTone,
          difficultyRange: academy.difficultyRange,
          sortOrder: academy.sortOrder,
          status: academy.status || 'published',
          updatedAt: now,
        },
      });
    academiesUpserted += 1;
  }

  for (const path of LEARNING_PATHS) {
    await db
      .insert(learningPaths)
      .values({
        pathCode: path.pathCode,
        title: path.title,
        summary: path.summary,
        targetAudience: path.targetAudience,
        difficulty: path.difficulty,
        estimatedMinutes: path.estimatedMinutes,
        courseCodes: path.courseCodes,
        learningObjectives: path.learningObjectives || [],
        prerequisites: path.prerequisites || [],
        completionCriteria: path.completionCriteria || null,
        nextPathCodes: path.nextPathCodes || [],
        domainTags: path.domainTags || [],
        sortOrder: path.sortOrder,
        status: path.status || 'published',
        metadata: { nonClinical: true },
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learningPaths.pathCode,
        set: {
          title: path.title,
          summary: path.summary,
          targetAudience: path.targetAudience,
          difficulty: path.difficulty,
          estimatedMinutes: path.estimatedMinutes,
          courseCodes: path.courseCodes,
          learningObjectives: path.learningObjectives || [],
          prerequisites: path.prerequisites || [],
          completionCriteria: path.completionCriteria || null,
          nextPathCodes: path.nextPathCodes || [],
          domainTags: path.domainTags || [],
          sortOrder: path.sortOrder,
          status: path.status || 'published',
          updatedAt: now,
        },
      });
    pathsUpserted += 1;
  }

  for (const course of LEARNING_COURSES) {
    const [courseRow] = await db
      .insert(learningCourses)
      .values({
        courseCode: course.courseCode,
        academy: course.academy,
        title: course.title,
        summary: course.summary,
        category: course.category,
        overview: course.overview,
        learningObjectives: course.learningObjectives,
        difficulty: course.difficulty,
        estimatedMinutes: course.estimatedMinutes,
        prerequisites: course.prerequisites,
        glossaryTerms: course.glossaryTerms,
        relatedCourseCodes: course.relatedCourseCodes,
        sources: course.sources,
        topicTags: course.topicTags,
        keyTakeaways: course.keyTakeaways,
        commonMistakes: course.commonMistakes,
        featured: Boolean(course.featured),
        status: course.status || 'published',
        sortOrder: course.sortOrder,
        metadata: { nonClinical: true, editorialPolicy: 'verified-sources-only' },
        publishedAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learningCourses.courseCode,
        set: {
          academy: course.academy,
          title: course.title,
          summary: course.summary,
          category: course.category,
          overview: course.overview,
          learningObjectives: course.learningObjectives,
          difficulty: course.difficulty,
          estimatedMinutes: course.estimatedMinutes,
          prerequisites: course.prerequisites,
          glossaryTerms: course.glossaryTerms,
          relatedCourseCodes: course.relatedCourseCodes,
          sources: course.sources,
          topicTags: course.topicTags,
          keyTakeaways: course.keyTakeaways,
          commonMistakes: course.commonMistakes,
          featured: Boolean(course.featured),
          status: course.status || 'published',
          sortOrder: course.sortOrder,
          updatedAt: now,
        },
      })
      .returning({ id: learningCourses.id });

    coursesUpserted += 1;
    const courseId = courseRow.id;

    for (const ch of course.chapters) {
      const existingChapter = await db
        .select({ id: learningChapters.id })
        .from(learningChapters)
        .where(and(eq(learningChapters.courseId, courseId), eq(learningChapters.sortOrder, ch.sortOrder)))
        .limit(1);

      let chapterId = existingChapter[0]?.id;
      if (chapterId) {
        await db
          .update(learningChapters)
          .set({
            title: ch.title,
            summary: ch.summary,
          })
          .where(eq(learningChapters.id, chapterId));
      } else {
        const [insertedChapter] = await db
          .insert(learningChapters)
          .values({
            courseId,
            title: ch.title,
            summary: ch.summary,
            sortOrder: ch.sortOrder,
          })
          .returning({ id: learningChapters.id });
        chapterId = insertedChapter.id;
      }
      chaptersUpserted += 1;

      for (const lesson of ch.lessons) {
        await db
          .insert(learningLessons)
          .values({
            chapterId,
            lessonCode: lesson.lessonCode,
            title: lesson.title,
            contentType: lesson.contentType || 'article',
            summary: lesson.summary,
            body: lesson.body,
            sections: lesson.sections,
            sources: lesson.sources,
            glossaryTerms: lesson.glossaryTerms || [],
            visualAid: lesson.visualAid || null,
            mediaMeta: { nonClinical: true },
            estimatedMinutes: lesson.estimatedMinutes || 5,
            sortOrder: lesson.sortOrder,
            status: lesson.status || 'published',
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: learningLessons.lessonCode,
            set: {
              chapterId,
              title: lesson.title,
              contentType: lesson.contentType || 'article',
              summary: lesson.summary,
              body: lesson.body,
              sections: lesson.sections,
              sources: lesson.sources,
              glossaryTerms: lesson.glossaryTerms || [],
              visualAid: lesson.visualAid || null,
              estimatedMinutes: lesson.estimatedMinutes || 5,
              sortOrder: lesson.sortOrder,
              status: lesson.status || 'published',
              updatedAt: now,
            },
          });
        lessonsUpserted += 1;
      }
    }

    if (course.quiz) {
      const existingQuiz = await db
        .select({ id: learningQuizzes.id })
        .from(learningQuizzes)
        .where(eq(learningQuizzes.courseId, courseId))
        .limit(1);

      if (existingQuiz[0]?.id) {
        await db
          .update(learningQuizzes)
          .set({
            quizCode: course.quiz.quizCode,
            title: course.quiz.title,
            description: course.quiz.description,
            difficulty: course.quiz.difficulty,
            category: course.quiz.category,
            randomizeOrder: Boolean(course.quiz.randomizeOrder),
            status: course.quiz.status || 'published',
            questions: course.quiz.questions,
            passingScorePct: course.quiz.passingScorePct || 70,
            updatedAt: now,
          })
          .where(eq(learningQuizzes.id, existingQuiz[0].id));
      } else {
        await db.insert(learningQuizzes).values({
          courseId,
          quizCode: course.quiz.quizCode,
          title: course.quiz.title,
          description: course.quiz.description,
          difficulty: course.quiz.difficulty,
          category: course.quiz.category,
          randomizeOrder: Boolean(course.quiz.randomizeOrder),
          status: course.quiz.status || 'published',
          questions: course.quiz.questions,
          passingScorePct: course.quiz.passingScorePct || 70,
          updatedAt: now,
        });
      }
      quizzesUpserted += 1;
    }
  }

  for (const deck of LEARNING_FLASHCARD_DECKS) {
    const [deckRow] = await db
      .insert(learningFlashcardDecks)
      .values({
        deckCode: deck.deckCode,
        title: deck.title,
        description: deck.description,
        academy: deck.academy,
        topic: deck.topic,
        difficulty: deck.difficulty || 'beginner',
        courseCode: deck.courseCode || null,
        sortOrder: deck.sortOrder || 0,
        status: deck.status || 'published',
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learningFlashcardDecks.deckCode,
        set: {
          title: deck.title,
          description: deck.description,
          academy: deck.academy,
          topic: deck.topic,
          difficulty: deck.difficulty || 'beginner',
          courseCode: deck.courseCode || null,
          sortOrder: deck.sortOrder || 0,
          status: deck.status || 'published',
          updatedAt: now,
        },
      })
      .returning({ id: learningFlashcardDecks.id });
    decksUpserted += 1;

    for (let ci = 0; ci < (deck.cards || []).length; ci += 1) {
      const card = deck.cards[ci];
      await db
        .insert(learningFlashcards)
        .values({
          cardCode: card.cardCode,
          deckId: deckRow.id,
          frontQuestion: card.frontQuestion,
          backAnswer: card.backAnswer,
          hint: card.hint || null,
          topic: card.topic || deck.topic,
          difficulty: card.difficulty || deck.difficulty || 'beginner',
          lessonCode: card.lessonCode || null,
          sortOrder: ci + 1,
          status: card.status || 'published',
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: learningFlashcards.cardCode,
          set: {
            deckId: deckRow.id,
            frontQuestion: card.frontQuestion,
            backAnswer: card.backAnswer,
            hint: card.hint || null,
            topic: card.topic || deck.topic,
            difficulty: card.difficulty || deck.difficulty || 'beginner',
            lessonCode: card.lessonCode || null,
            sortOrder: ci + 1,
            status: card.status || 'published',
            updatedAt: now,
          },
        });
      flashcardsUpserted += 1;
    }
  }

  for (const badge of LEARNING_BADGE_DEFINITIONS) {
    await db
      .insert(learningBadgeDefinitions)
      .values({
        badgeCode: badge.badgeCode,
        title: badge.title,
        description: badge.description,
        criteriaText: badge.criteriaText,
        category: badge.category || 'milestone',
        iconName: badge.iconName || 'award',
        accentTone: badge.accentTone || 'purple',
        ruleType: badge.ruleType,
        threshold: badge.threshold || 1,
        ruleMeta: badge.ruleMeta || {},
        sortOrder: badge.sortOrder || 0,
        status: badge.status || 'active',
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learningBadgeDefinitions.badgeCode,
        set: {
          title: badge.title,
          description: badge.description,
          criteriaText: badge.criteriaText,
          category: badge.category || 'milestone',
          iconName: badge.iconName || 'award',
          accentTone: badge.accentTone || 'purple',
          ruleType: badge.ruleType,
          threshold: badge.threshold || 1,
          ruleMeta: badge.ruleMeta || {},
          sortOrder: badge.sortOrder || 0,
          status: badge.status || 'active',
          updatedAt: now,
        },
      });
    badgesUpserted += 1;
  }

  const [{ count: dbAcademies }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningAcademies);
  const [{ count: dbPaths }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningPaths);
  const [{ count: dbCourses }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningCourses);
  const [{ count: dbChapters }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningChapters);
  const [{ count: dbLessons }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningLessons);
  const [{ count: dbQuizzes }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningQuizzes);
  const [{ count: dbDecks }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningFlashcardDecks);
  const [{ count: dbFlashcards }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningFlashcards);
  const [{ count: dbBadges }] = await db
    .select({ count: sql`count(*)::int` })
    .from(learningBadgeDefinitions);

  const summary = {
    academiesUpserted,
    pathsUpserted,
    coursesUpserted,
    chaptersUpserted,
    lessonsUpserted,
    quizzesUpserted,
    decksUpserted,
    flashcardsUpserted,
    badgesUpserted,
    totalsInDatabase: {
      academies: dbAcademies,
      paths: dbPaths,
      courses: dbCourses,
      chapters: dbChapters,
      lessons: dbLessons,
      quizzes: dbQuizzes,
      flashcardDecks: dbDecks,
      flashcards: dbFlashcards,
      badgeDefinitions: dbBadges,
    },
  };

  if (!quiet) {
    console.log('Learning Hub seed complete:', JSON.stringify(summary, null, 2));
  }

  return summary;
}

if (require.main === module) {
  seedLearningHub()
    .catch((err) => {
      console.error('Seed Learning Hub failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePostgresPool();
    });
}

module.exports = { seedLearningHub };
