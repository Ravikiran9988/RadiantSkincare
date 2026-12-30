/**
 * Builds structured 10-part lessons, validated courses, quizzes, and plain-text fallbacks
 * from verified educational sources. Ensures zero empty filler or HTML injection.
 */

const { resolveSources } = require('./sources');
const { getVisualAidForLesson } = require('./visualAids');

function formatLessonPlainBody(sections, sources) {
  const parts = [
    `## 1. Introduction\n${sections.introduction}`,
    `## 2. Learning Objectives\n${sections.learningObjectives.map((x) => `- ${x}`).join('\n')}`,
    `## 3. Detailed Explanation\n${sections.detailedExplanation}`,
    `## 4. Practical Examples\n${sections.practicalExamples.map((x) => `- ${x}`).join('\n')}`,
    `## 5. Step-by-Step Guidance\n${sections.stepByStep.map((x, idx) => `${idx + 1}. ${x}`).join('\n')}`,
    `## 6. Common Mistakes\n${sections.commonMistakes.map((x) => `- ${x}`).join('\n')}`,
    `## 7. Important Precautions\n${sections.precautions}`,
    `## 8. Key Takeaways\n${sections.keyTakeaways.map((x) => `- ${x}`).join('\n')}`,
    `## 9. Related Topics\n${sections.relatedTopics.join(' · ')}`,
    `## 10. References & Further Reading\n${sources
      .map((s) => `- ${s.publisher}: ${s.title} (${s.url})`)
      .join('\n')}`,
  ];
  return parts.join('\n\n');
}

function buildLesson(raw, index) {
  const sources = resolveSources(raw.sourceIds || []);
  const sections = {
    introduction: String(raw.intro || '').trim(),
    learningObjectives: Array.isArray(raw.objectives) ? raw.objectives : [],
    detailedExplanation: String(raw.explanation || '').trim(),
    practicalExamples: Array.isArray(raw.examples) ? raw.examples : [],
    stepByStep: Array.isArray(raw.steps) ? raw.steps : [],
    commonMistakes: Array.isArray(raw.mistakes) ? raw.mistakes : [],
    precautions: String(raw.precautions || '').trim(),
    keyTakeaways: Array.isArray(raw.takeaways) ? raw.takeaways : [],
    relatedTopics: Array.isArray(raw.related) ? raw.related : [],
    references: sources,
  };

  return {
    lessonCode: raw.lessonCode,
    title: raw.title,
    summary: raw.summary || sections.introduction,
    estimatedMinutes: Number(raw.estimatedMinutes) || 5,
    sortOrder: raw.sortOrder || index + 1,
    contentType: 'article',
    status: 'published',
    sections,
    body: formatLessonPlainBody(sections, sources),
    sources,
    glossaryTerms: Array.isArray(raw.glossary) ? raw.glossary : [],
    visualAid: raw.visualAid || null,
  };
}

function buildCourse(spec, sortOrder) {
  const sources = resolveSources(spec.sourceIds || []);
  const lessons = (spec.lessons || []).map((l, idx) => {
    const built = buildLesson(l, idx);
    if (!built.visualAid) {
      built.visualAid = getVisualAidForLesson(spec.courseCode, spec.academy, idx, null);
    }
    return built;
  });
  const splitAt = spec.chapterSplitIndex || Math.ceil(lessons.length / 2);
  const ch1Lessons = lessons.slice(0, splitAt);
  const ch2Lessons = lessons.slice(splitAt);

  const chapters = [
    {
      title: spec.chapters?.[0]?.title || 'Core Concepts & Foundations',
      summary: spec.chapters?.[0]?.summary || 'Essential background principles and observation frameworks.',
      sortOrder: 1,
      lessons: ch1Lessons.map((l, i) => ({ ...l, sortOrder: i + 1 })),
    },
  ];
  if (ch2Lessons.length > 0) {
    chapters.push({
      title: spec.chapters?.[1]?.title || 'Practical Application & Care Decisions',
      summary: spec.chapters?.[1]?.summary || 'Everyday habits, examples, mistakes to avoid, and precautions.',
      sortOrder: 2,
      lessons: ch2Lessons.map((l, i) => ({ ...l, sortOrder: i + 1 })),
    });
  }

  const totalMinutes = lessons.reduce((acc, l) => acc + (l.estimatedMinutes || 5), 0);

  return {
    courseCode: spec.courseCode,
    academy: spec.academy,
    title: spec.title,
    summary: spec.summary,
    overview: spec.overview || spec.summary,
    category: spec.category || spec.academy,
    difficulty: spec.difficulty || 'beginner',
    estimatedMinutes: spec.estimatedMinutes || totalMinutes,
    learningObjectives: spec.objectives || [],
    prerequisites: spec.prerequisites || [],
    glossaryTerms: spec.glossary || [],
    relatedCourseCodes: spec.relatedCourses || [],
    topicTags: spec.tags || [],
    keyTakeaways: spec.takeaways || [],
    commonMistakes: spec.mistakes || [],
    sources,
    featured: Boolean(spec.featured),
    sortOrder: spec.sortOrder || sortOrder,
    status: 'published',
    chapters,
    quiz: {
      quizCode: `${spec.courseCode}-quiz`,
      title: spec.quiz?.title || `${spec.title} Knowledge Check`,
      description:
        spec.quiz?.description ||
        'Test your understanding with scenario-based cosmetic education questions graded securely on the server.',
      difficulty: spec.difficulty || 'beginner',
      category: spec.category || spec.academy,
      passingScorePct: spec.quiz?.passingScorePct || 70,
      randomizeOrder: Boolean(spec.quiz?.randomizeOrder),
      status: 'published',
      questions: (spec.quiz?.questions || []).map((q, qi) => {
        const format = ['multiple_choice', 'scenario', 'true_false', 'multi_select'].includes(q.format)
          ? q.format
          : qi === 1 || /if |suppose |someone |scenario|you notice|your /i.test(q.prompt || '')
            ? 'scenario'
            : 'multiple_choice';
        const topic =
          q.topic ||
          (Array.isArray(spec.tags) && spec.tags[qi % spec.tags.length]) ||
          spec.academy ||
          'general';
        const lessonRef =
          q.recommendedLessonCode ||
          lessons[Math.min(qi, Math.max(0, lessons.length - 1))]?.lessonCode ||
          null;
        return {
          id: q.id || `q${qi + 1}`,
          format,
          topic: String(topic).toLowerCase().trim(),
          difficulty: q.difficulty || (qi === 0 ? 'beginner' : qi < 3 ? 'intermediate' : 'advanced'),
          prompt: q.prompt,
          options: q.options,
          correctOptionIndex:
            format === 'multi_select'
              ? Array.isArray(q.correctOptionIndices)
                ? q.correctOptionIndices[0] ?? 0
                : Number(q.correctOptionIndex) || 0
              : Number(q.correctOptionIndex) || 0,
          ...(format === 'multi_select' && Array.isArray(q.correctOptionIndices)
            ? { correctOptionIndices: [...q.correctOptionIndices].sort((a, b) => a - b) }
            : {}),
          explanation: q.explanation,
          incorrectExplanation:
            q.incorrectExplanation ||
            `Review the course lesson notes carefully: ${q.explanation}`,
          recommendedLessonCode: lessonRef,
        };
      }),
    },
  };
}

function validateCurriculumIntegrity(courses) {
  const errors = [];
  const courseCodes = new Set();
  const lessonCodes = new Set();
  let totalLessons = 0;
  let totalQuizzes = 0;
  let totalQuestions = 0;

  for (const c of courses) {
    if (courseCodes.has(c.courseCode)) errors.push(`Duplicate courseCode: ${c.courseCode}`);
    courseCodes.add(c.courseCode);

    const lessons = c.chapters.flatMap((ch) => ch.lessons);
    if (lessons.length < 5) errors.push(`${c.courseCode} has only ${lessons.length} lessons (min 5)`);

    for (const l of lessons) {
      if (lessonCodes.has(l.lessonCode)) errors.push(`Duplicate lessonCode: ${l.lessonCode}`);
      lessonCodes.add(l.lessonCode);
      const wordCount = String(l.body || '').trim().split(/\s+/).filter(Boolean).length;
      if (wordCount < 120) errors.push(`${l.lessonCode} word count too low (${wordCount})`);
      if (!l.sources || l.sources.length === 0) errors.push(`${l.lessonCode} missing verified sources`);
      totalLessons += 1;
    }

    if (!c.quiz || !Array.isArray(c.quiz.questions) || c.quiz.questions.length < 3) {
      errors.push(`${c.courseCode} missing substantial quiz`);
    } else {
      totalQuizzes += 1;
      totalQuestions += c.quiz.questions.length;
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    counts: {
      courses: courses.length,
      chapters: courses.reduce((sum, c) => sum + c.chapters.length, 0),
      lessons: totalLessons,
      quizzes: totalQuizzes,
      questions: totalQuestions,
    },
  };
}

module.exports = {
  buildCourse,
  buildLesson,
  formatLessonPlainBody,
  validateCurriculumIntegrity,
};
