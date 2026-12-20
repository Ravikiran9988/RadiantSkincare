require('dotenv').config();
const { eq } = require('drizzle-orm');
const { getDb, closePostgresPool } = require('../db/pool');
const {
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
} = require('../db/schema');

const COURSES = [
  {
    courseCode: 'skincare-fundamentals',
    academy: 'skincare',
    title: 'Skincare Fundamentals for Beginners',
    summary:
      'Learn the three core everyday steps—cleansing, moisturizing, and sun protection—and how to build a calm routine without guesswork.',
    difficulty: 'beginner',
    sortOrder: 1,
    chapterTitle: 'Core Daily Habits',
    chapterSummary: 'Start simple before adding optional active ingredients.',
    lessons: [
      {
        lessonCode: 'skin-101-core-steps',
        title: 'The Three Core Daily Steps',
        estimatedMinutes: 4,
        body:
          'A dependable skincare routine does not need ten steps. Most beginners do best starting with three everyday habits:\n\n' +
          '1. Gentle cleansing: washes away sweat, sunscreen, and daily buildup using lukewarm water rather than hot water.\n' +
          '2. Moisturizing: helps support skin comfort and reduces dryness or tight-feeling skin after washing.\n' +
          '3. Daily sun protection: broad-spectrum sunscreen is a practical final step each morning.\n\n' +
          'This lesson is educational cosmetic guidance only—it is not medical advice.',
      },
      {
        lessonCode: 'skin-101-patch-testing',
        title: 'Introducing New Products Calmly',
        estimatedMinutes: 3,
        body:
          'Introducing several new products on the same day makes it hard to tell what feels helpful and what feels irritating.\n\n' +
          'Consider adding one new product at a time, observing how your skin feels over several days, and performing a simple patch-test observation on a small area before full use. Record observations privately in your Beauty Journal if helpful.\n\n' +
          'Note: patch-test tracking is personal recordkeeping, not medical clearance.',
      },
    ],
    quiz: {
      title: 'Skincare Fundamentals Check',
      passingScorePct: 70,
      questions: [
        {
          id: 'q1',
          prompt: 'Which three steps form a practical beginner daily routine?',
          options: [
            'Exfoliant, toner, and peel',
            'Gentle cleanser, moisturizer, and sunscreen',
            'Mask, facial oil, and scrub',
          ],
          correctOptionIndex: 1,
          explanation: 'Cleansing, moisturizing, and sun protection cover everyday baseline care before adding extras.',
        },
        {
          id: 'q2',
          prompt: 'Why is introducing one new product at a time helpful?',
          options: [
            'It makes it easier to observe which product caused any change or irritation',
            'It guarantees faster medical results',
            'It replaces reading ingredient labels',
          ],
          correctOptionIndex: 0,
          explanation: 'Testing one addition at a time helps you connect observations accurately.',
        },
      ],
    },
  },
  {
    courseCode: 'haircare-fundamentals',
    academy: 'haircare',
    title: 'Hair & Scalp Care Fundamentals',
    summary:
      'Understand everyday hair characteristics, calm wash-day habits, and how to observe your own scalp and lengths without over-styling.',
    difficulty: 'beginner',
    sortOrder: 2,
    chapterTitle: 'Wash-Day Basics',
    chapterSummary: 'Build a wash schedule around your scalp feel and hair texture.',
    lessons: [
      {
        lessonCode: 'hair-101-scalp-lengths',
        title: 'Scalp vs. Lengths: Two Different Needs',
        estimatedMinutes: 4,
        body:
          'Hair care works best when you treat your scalp and hair lengths as two related but distinct areas:\n\n' +
          '- Shampoo is primarily for cleansing the scalp gently of oil and buildup.\n' +
          '- Conditioner is typically focused on the mid-lengths and ends to support softness and easier detangling.\n\n' +
          'Your ideal wash frequency depends on your scalp comfort, lifestyle, and hair texture—not a universal rule.',
      },
      {
        lessonCode: 'hair-101-detangling',
        title: 'Gentle Detangling & Heat Awareness',
        estimatedMinutes: 3,
        body:
          'Mechanical friction and frequent high heat can leave hair feeling rough or fragile.\n\n' +
          'When detangling, start from the ends and work upward gently. Use lower heat settings when styling where practical, and note any changes in your Hair Journal over time.',
      },
    ],
    quiz: {
      title: 'Haircare Fundamentals Check',
      passingScorePct: 70,
      questions: [
        {
          id: 'q1',
          prompt: 'Where is conditioner typically focused during wash day?',
          options: [
            'Strictly on the roots and forehead',
            'Mid-lengths and ends',
            'Only on dry skin around the hairline',
          ],
          correctOptionIndex: 1,
          explanation: 'Conditioner supports slip and softness primarily along the mid-lengths and ends.',
        },
        {
          id: 'q2',
          prompt: 'Does your skin type automatically determine your hair type?',
          options: [
            'Yes, they are always identical',
            'No, hair and scalp characteristics are tracked separately',
          ],
          correctOptionIndex: 1,
          explanation: 'RadiantSkincare always keeps Hair Profile independent from Skin Profile.',
        },
      ],
    },
  },
  {
    courseCode: 'ingredient-school',
    academy: 'ingredients',
    title: 'Ingredient School: Reading Labels',
    summary:
      'Learn how common cosmetic ingredients are grouped by function and why formulation context matters more than isolated buzzwords.',
    difficulty: 'beginner',
    sortOrder: 3,
    chapterTitle: 'Understanding Cosmetic Functions',
    chapterSummary: 'Spot humectants, emollients, and common gentle staples.',
    lessons: [
      {
        lessonCode: 'ing-101-functions',
        title: 'Humectants, Emollients & Occlusives',
        estimatedMinutes: 4,
        body:
          'Most moisturizers combine three broad functional roles:\n\n' +
          '- Humectants (such as glycerin or hyaluronic acid) help attract water to the outer skin surface.\n' +
          '- Emollients help smooth and soften the skin feel.\n' +
          '- Occlusives help slow water evaporation to reduce dryness.\n\n' +
          'Seeing an ingredient name on a label does not automatically guarantee how a finished formula will feel on your skin.',
      },
      {
        lessonCode: 'ing-101-caution',
        title: 'Formulation Context & Cautions',
        estimatedMinutes: 3,
        body:
          'Two products sharing a headline ingredient can perform very differently depending on concentration, pH, and supporting ingredients.\n\n' +
          'Use Ingredient Intelligence as an educational reference rather than medical advice, and avoid assuming an ingredient is universally compatible for everyone.',
      },
    ],
    quiz: {
      title: 'Ingredient School Check',
      passingScorePct: 70,
      questions: [
        {
          id: 'q1',
          prompt: 'What is the primary cosmetic role of a humectant?',
          options: [
            'To help attract water to the outer skin surface',
            'To diagnose skin conditions',
            'To replace daily sunscreen',
          ],
          correctOptionIndex: 0,
          explanation: 'Humectants such as glycerin help bind surface moisture.',
        },
        {
          id: 'q2',
          prompt: 'True or false: Every product listing the same single ingredient behaves identically.',
          options: ['True', 'False'],
          correctOptionIndex: 1,
          explanation: 'Overall formulation, concentration, and supporting ingredients all matter.',
        },
      ],
    },
  },
  {
    courseCode: 'product-education',
    academy: 'products',
    title: 'Product Education & Smart Selection',
    summary:
      'Navigate cosmetic categories, non-branded formulation references, and personal inventory tracking without hype or fabricated claims.',
    difficulty: 'beginner',
    sortOrder: 4,
    chapterTitle: 'Evaluating Product Information',
    chapterSummary: 'Separate verified information from marketing language.',
    lessons: [
      {
        lessonCode: 'prod-101-references',
        title: 'Reference Formulations vs. Owned Products',
        estimatedMinutes: 3,
        body:
          'RadiantSkincare separates two distinct lists so your data stays honest:\n\n' +
          '- Product Explorer holds public non-branded formulation references for education and comparison.\n' +
          '- My Shelf holds the actual products you own, along with any purchase or opened-on dates you choose to record.',
      },
      {
        lessonCode: 'prod-101-missing-info',
        title: 'Reading Missing Data Honestly',
        estimatedMinutes: 3,
        body:
          'When a price, brand, or full ingredient list is unavailable in a reference catalog, treat it as unknown—never assumed or zero.\n\n' +
          'Checking official packaging remains the most reliable way to confirm ingredients, usage directions, and expiry information.',
      },
    ],
    quiz: {
      title: 'Product Education Check',
      passingScorePct: 70,
      questions: [
        {
          id: 'q1',
          prompt: 'Where should you record products that you personally own and opened-on dates?',
          options: ['Public Product Explorer', 'My Shelf', 'Admin Audit Logs'],
          correctOptionIndex: 1,
          explanation: 'My Shelf is your private personal inventory separate from the public catalog.',
        },
        {
          id: 'q2',
          prompt: 'How should missing price information be interpreted?',
          options: ['As free (0 cost)', 'As unavailable / unknown'],
          correctOptionIndex: 1,
          explanation: 'Unavailable pricing is always unknown and never treated as zero.',
        },
      ],
    },
  },
];

async function run() {
  const db = getDb();
  let createdCourses = 0;
  let createdLessons = 0;

  for (const c of COURSES) {
    const existing = await db
      .select({ id: learningCourses.id })
      .from(learningCourses)
      .where(eq(learningCourses.courseCode, c.courseCode))
      .limit(1);

    let courseId = existing[0]?.id;
    if (!courseId) {
      const [inserted] = await db
        .insert(learningCourses)
        .values({
          courseCode: c.courseCode,
          academy: c.academy,
          title: c.title,
          summary: c.summary,
          difficulty: c.difficulty,
          status: 'published',
          sortOrder: c.sortOrder,
          metadata: { nonClinical: true, authorNote: 'RadiantSkincare Educational Content' },
          publishedAt: new Date(),
        })
        .returning({ id: learningCourses.id });
      courseId = inserted.id;
      createdCourses += 1;
    }

    const existingChapters = await db
      .select({ id: learningChapters.id })
      .from(learningChapters)
      .where(eq(learningChapters.courseId, courseId))
      .limit(1);

    let chapterId = existingChapters[0]?.id;
    if (!chapterId) {
      const [ch] = await db
        .insert(learningChapters)
        .values({
          courseId,
          title: c.chapterTitle,
          summary: c.chapterSummary,
          sortOrder: 1,
        })
        .returning({ id: learningChapters.id });
      chapterId = ch.id;
    }

    for (let i = 0; i < c.lessons.length; i += 1) {
      const l = c.lessons[i];
      const rows = await db
        .insert(learningLessons)
        .values({
          chapterId,
          lessonCode: l.lessonCode,
          title: l.title,
          contentType: 'article',
          body: l.body,
          estimatedMinutes: l.estimatedMinutes,
          sortOrder: i + 1,
          status: 'published',
        })
        .onConflictDoNothing({ target: learningLessons.lessonCode })
        .returning({ id: learningLessons.id });
      if (rows.length > 0) createdLessons += 1;
    }

    const existingQuizzes = await db
      .select({ id: learningQuizzes.id })
      .from(learningQuizzes)
      .where(eq(learningQuizzes.courseId, courseId))
      .limit(1);

    if (existingQuizzes.length === 0) {
      await db.insert(learningQuizzes).values({
        courseId,
        title: c.quiz.title,
        questions: c.quiz.questions,
        passingScorePct: c.quiz.passingScorePct,
      });
    }
  }

  console.log(
    `Learning Hub seed complete: ${createdCourses} new course(s), ${createdLessons} new lesson(s) (total academies: ${COURSES.length}).`
  );
}

run()
  .catch((err) => {
    console.error('Seed Learning Hub failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool();
  });
