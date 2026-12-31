/**
 * Real-data rule-based Learning Hub personalization engine.
 * Combines learner interests, knowledge level, progress history, quiz weak topics,
 * flashcard revision flags, and optional saved skin/hair profiles.
 * Strictly zero fake scores, random filler, or ungrounded personalization.
 */

const INTEREST_TO_ACADEMY = {
  skincare: ['skincare', 'routines'],
  haircare: ['haircare', 'routines'],
  ingredients: ['ingredients'],
  routines: ['routines'],
  products: ['products'],
  beauty_education: ['safety', 'products', 'skincare', 'haircare'],
};

const LEVEL_RANK = { beginner: 1, intermediate: 2, advanced: 3 };

function normalizeList(arr) {
  return Array.isArray(arr)
    ? arr.map((x) => String(x || '').trim().toLowerCase()).filter(Boolean)
    : [];
}

function scoreCourseForLearner(course, ctx) {
  let score = 0;
  const reasons = [];

  const preferredAcademies = new Set();
  for (const interest of ctx.interests) {
    for (const acad of INTEREST_TO_ACADEMY[interest] || []) {
      preferredAcademies.add(acad);
    }
  }

  if (preferredAcademies.has(String(course.academy).toLowerCase())) {
    score += 30;
    const matchedInterest = ctx.interests.find((i) =>
      (INTEREST_TO_ACADEMY[i] || []).includes(String(course.academy).toLowerCase())
    );
    reasons.push(`Matches your interest in ${matchedInterest.replace('_', ' ')}`);
  }

  // Difficulty alignment
  const learnerRank = LEVEL_RANK[ctx.knowledgeLevel] || 1;
  const courseRank = LEVEL_RANK[course.difficulty] || 1;
  if (courseRank === learnerRank) {
    score += 22;
    reasons.push(`Aligned with your ${ctx.knowledgeLevel} level`);
  } else if (courseRank === learnerRank + 1) {
    score += 8;
    reasons.push('Natural next step up from your current level');
  } else if (courseRank < learnerRank) {
    score += 4;
  }

  // Weak quiz topics remediation boost
  const tags = normalizeList([...(course.topicTags || []), course.category, course.academy]);
  for (const wt of ctx.weakTopics) {
    const wtNorm = String(wt.topic || '').toLowerCase();
    if (wtNorm && tags.some((t) => t.includes(wtNorm) || wtNorm.includes(t))) {
      score += 38;
      reasons.push(`Reinforces "${wt.topic}" (${wt.pct}% quiz accuracy)`);
      break;
    }
  }

  // Flashcard revision topic boost
  for (const ft of ctx.revisionTopics) {
    if (ft && tags.some((t) => t.includes(ft) || ft.includes(t))) {
      score += 18;
      reasons.push(`Connects to flashcards flagged for revision (${ft})`);
      break;
    }
  }

  // Optional real skin/hair profile alignment
  if (ctx.skinProfile && String(course.academy) === 'skincare') {
    const skinType = String(ctx.skinProfile.skinType || '').toLowerCase();
    if (skinType && skinType !== 'unknown' && tags.some((t) => t.includes(skinType))) {
      score += 14;
      reasons.push(`Matches your saved ${skinType} skin profile`);
    }
  }
  if (ctx.hairProfile && String(course.academy) === 'haircare') {
    const porosity = String(ctx.hairProfile.porosity || '').toLowerCase();
    const hairType = String(ctx.hairProfile.hairType || '').toLowerCase();
    if (porosity && porosity !== 'unknown' && tags.some((t) => t.includes('porosity'))) {
      score += 14;
      reasons.push(`Relevant to your saved ${porosity} hair porosity profile`);
    } else if (hairType && hairType !== 'unknown' && tags.some((t) => t.includes(hairType) || t.includes('curl'))) {
      score += 12;
      reasons.push(`Relevant to your saved ${hairType} hair profile`);
    }
  }

  // Starter featured nudge when learner has zero activity yet
  if (course.featured && ctx.completedCourseCodes.size === 0) {
    score += 12;
    reasons.push('Recommended starter foundation course');
  }

  // Prerequisite check
  const prereqs = Array.isArray(course.prerequisites) ? course.prerequisites : [];
  const prereqsMet = prereqs.every((code) => ctx.completedCourseCodes.has(code));
  if (prereqs.length > 0 && prereqsMet) {
    score += 10;
    reasons.push('Prerequisites completed');
  } else if (prereqs.length > 0 && !prereqsMet) {
    score -= 10;
  }

  // Slight boost if course or any lesson inside it is bookmarked
  if (ctx.bookmarkedCourseIds.has(course.id)) {
    score += 10;
    reasons.push('You bookmarked this course');
  } else if (ctx.bookmarkedLessonCourseIds && ctx.bookmarkedLessonCourseIds.has(course.id)) {
    score += 8;
    reasons.push('You bookmarked a lesson in this course');
  }

  return {
    score,
    reasons: reasons.length > 0 ? reasons.slice(0, 3) : [`Core ${course.academy} academy lesson track`],
  };
}

function buildPersonalizedRecommendations({
  profile = null,
  skinProfile = null,
  hairProfile = null,
  courses = [],
  paths = [],
  lessons = [],
  completedLessonIds = [],
  coursesInProgress = [],
  completedCourses = [],
  weakTopics = [],
  flashcardNeedsRevision = [],
  bookmarks = [],
} = {}) {
  const interests = normalizeList(profile?.interests);
  const effectiveInterests =
    interests.length > 0
      ? interests
      : [
          ...(skinProfile?.skinType && skinProfile.skinType !== 'unknown' ? ['skincare'] : []),
          ...(hairProfile?.hairType && hairProfile.hairType !== 'unknown' ? ['haircare'] : []),
          'beauty_education',
        ];
  const knowledgeLevel = ['beginner', 'intermediate', 'advanced'].includes(profile?.knowledgeLevel)
    ? profile.knowledgeLevel
    : 'beginner';

  const completedLessonSet = new Set(completedLessonIds || []);
  const completedCourseCodes = new Set(completedCourses.map((c) => c.courseCode));
  const inProgressCodes = new Set(coursesInProgress.map((c) => c.courseCode));
  const bookmarkedCourseIds = new Set(
    bookmarks.filter((b) => b.itemType === 'course' && b.courseId).map((b) => b.courseId)
  );
  const bookmarkedLessonCourseIds = new Set(
    bookmarks.filter((b) => b.itemType === 'lesson' && b.courseId).map((b) => b.courseId)
  );
  const revisionTopics = [
    ...new Set(flashcardNeedsRevision.map((f) => String(f.topic || '').toLowerCase()).filter(Boolean)),
  ];

  const ctx = {
    interests: effectiveInterests,
    knowledgeLevel,
    skinProfile,
    hairProfile,
    completedCourseCodes,
    bookmarkedCourseIds,
    bookmarkedLessonCourseIds,
    weakTopics,
    revisionTopics,
  };

  // 1. Recommended courses (exclude already completed)
  const candidateCourses = courses.filter(
    (c) => c.status === 'published' && !completedCourseCodes.has(c.courseCode)
  );
  const scoredCourses = candidateCourses
    .map((c) => {
      const { score, reasons } = scoreCourseForLearner(c, ctx);
      const prog = coursesInProgress.find((p) => p.courseCode === c.courseCode) || null;
      return {
        courseId: c.id,
        courseCode: c.courseCode,
        title: c.title,
        academy: c.academy,
        category: c.category,
        difficulty: c.difficulty,
        estimatedMinutes: c.estimatedMinutes,
        lessonCount: c.lessonCount,
        summary: c.summary,
        inProgress: inProgressCodes.has(c.courseCode),
        completionPct: prog?.completionPct || 0,
        score,
        reasons,
      };
    })
    .sort((a, b) => b.score - a.score || (a.sortOrder || 0) - (b.sortOrder || 0));

  const recommendedCourses = scoredCourses.slice(0, 6);

  // 2. Personalized roadmap (all published paths scored & annotated with prerequisite status)
  const pathTitleByCode = new Map(paths.map((p) => [p.pathCode, p.title]));
  const pathCompletionByCode = new Map();
  for (const p of paths) {
    const pCourses = Array.isArray(p.courses) ? p.courses : [];
    const total = pCourses.length;
    const done = pCourses.filter((c) => completedCourseCodes.has(c.courseCode)).length;
    pathCompletionByCode.set(p.pathCode, {
      completed: done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
      isCompleted: total > 0 && done >= total,
    });
  }

  const personalizedRoadmap = paths
    .map((p) => {
      const stats = pathCompletionByCode.get(p.pathCode) || { completed: 0, total: 0, pct: 0, isCompleted: false };
      const prereqs = Array.isArray(p.prerequisites) ? p.prerequisites : [];
      const prerequisitesMet = prereqs.every((pr) => pathCompletionByCode.get(pr)?.isCompleted);
      const domainTags = normalizeList(p.domainTags);
      const matchReasons = [];
      let pathScore = 0;

      if (stats.completed > 0 && !stats.isCompleted) {
        pathScore += 45;
        matchReasons.push(`In progress (${stats.completed}/${stats.total} courses done)`);
      }
      const matchedInterest = effectiveInterests.find((i) => domainTags.includes(i));
      if (matchedInterest) {
        pathScore += 30;
        matchReasons.push(`Matches your interest in ${matchedInterest.replace('_', ' ')}`);
      }
      if (p.difficulty === knowledgeLevel) {
        pathScore += 20;
        matchReasons.push(`Tailored to ${knowledgeLevel} level`);
      }
      if (prereqs.length > 0 && !prerequisitesMet) {
        pathScore -= 15;
      } else if (prereqs.length > 0 && prerequisitesMet) {
        pathScore += 10;
        matchReasons.push('Prerequisites completed');
      }

      const nextCourse = (p.courses || []).find((c) => !completedCourseCodes.has(c.courseCode)) || null;
      return {
        pathCode: p.pathCode,
        title: p.title,
        summary: p.summary,
        difficulty: p.difficulty,
        estimatedMinutes: p.estimatedMinutes,
        learningObjectives: p.learningObjectives || [],
        completionCriteria: p.completionCriteria || 'Complete all courses and quizzes in this track.',
        prerequisites: prereqs.map((pr) => ({
          pathCode: pr,
          title: pathTitleByCode.get(pr) || pr,
          completed: Boolean(pathCompletionByCode.get(pr)?.isCompleted),
        })),
        prerequisitesMet,
        nextPathCodes: p.nextPathCodes || [],
        completedCourses: stats.completed,
        totalCourses: stats.total,
        pct: stats.pct,
        isCompleted: stats.isCompleted,
        nextCourseCode: nextCourse?.courseCode || null,
        nextCourseTitle: nextCourse?.title || null,
        matchReasons: matchReasons.length > 0 ? matchReasons : ['Structured guided track'],
        score: pathScore,
      };
    })
    .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted) || b.score - a.score);

  // 3. Revision lesson recommendations strictly from weak quiz topics & flagged flashcards
  const lessonByCode = new Map(lessons.map((l) => [l.lessonCode, l]));
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const revSeen = new Set();
  const recommendedRevisionLessons = [];

  for (const wt of weakTopics) {
    for (const code of wt.recommendedLessonCodes || []) {
      if (revSeen.has(code)) continue;
      const lesson = lessonByCode.get(code);
      if (!lesson) continue;
      const course = courseById.get(lesson.courseId);
      revSeen.add(code);
      recommendedRevisionLessons.push({
        lessonId: lesson.id,
        lessonCode: lesson.lessonCode,
        title: lesson.title,
        courseCode: course?.courseCode || null,
        courseTitle: course?.title || null,
        academy: course?.academy || null,
        topic: wt.topic,
        reason: `Quiz accuracy on "${wt.topic}" is ${wt.pct}% (${wt.correct}/${wt.total}). Review this lesson to close the gap.`,
      });
    }
  }
  for (const fc of flashcardNeedsRevision) {
    if (!fc.lessonCode || revSeen.has(fc.lessonCode)) continue;
    const lesson = lessonByCode.get(fc.lessonCode);
    if (!lesson) continue;
    const course = courseById.get(lesson.courseId);
    revSeen.add(fc.lessonCode);
    recommendedRevisionLessons.push({
      lessonId: lesson.id,
      lessonCode: lesson.lessonCode,
      title: lesson.title,
      courseCode: course?.courseCode || null,
      courseTitle: course?.title || null,
      academy: course?.academy || null,
      topic: fc.topic,
      reason: `Linked to a flashcard you flagged for revision in "${fc.topic}".`,
    });
    if (recommendedRevisionLessons.length >= 6) break;
  }

  // 4. Next-Best-Lesson decision (never suggests already-completed lessons except explicit weak-topic revision!)
  let nextBestLesson = null;
  const activeWithUnreadLesson = coursesInProgress.find(
    (c) => c.nextLessonId && !completedLessonSet.has(c.nextLessonId)
  );
  if (activeWithUnreadLesson) {
    nextBestLesson = {
      courseCode: activeWithUnreadLesson.courseCode,
      courseTitle: activeWithUnreadLesson.title,
      academy: activeWithUnreadLesson.academy,
      lessonId: activeWithUnreadLesson.nextLessonId,
      lessonCode: activeWithUnreadLesson.nextLessonCode,
      lessonTitle: activeWithUnreadLesson.nextLessonTitle,
      reason: `Continue your active course (${activeWithUnreadLesson.completedLessonsCount}/${activeWithUnreadLesson.totalLessonsCount} lessons completed).`,
      source: 'continue_course',
    };
  } else if (recommendedRevisionLessons.length > 0) {
    const rev = recommendedRevisionLessons[0];
    nextBestLesson = {
      courseCode: rev.courseCode,
      courseTitle: rev.courseTitle,
      academy: rev.academy,
      lessonId: rev.lessonId,
      lessonCode: rev.lessonCode,
      lessonTitle: rev.title,
      reason: rev.reason,
      source: 'revision_gap',
    };
  } else if (recommendedCourses.length > 0) {
    for (const topCourse of recommendedCourses) {
      const nextUnread =
        lessons.find((l) => l.courseId === topCourse.courseId && !completedLessonSet.has(l.id)) ||
        null;
      if (nextUnread) {
        nextBestLesson = {
          courseCode: topCourse.courseCode,
          courseTitle: topCourse.title,
          academy: topCourse.academy,
          lessonId: nextUnread.id,
          lessonCode: nextUnread.lessonCode,
          lessonTitle: nextUnread.title,
          reason: topCourse.reasons[0] || 'Recommended next course for your learning goals.',
          source: 'recommended_course',
        };
        break;
      }
    }
  }

  return {
    engine: 'deterministic_rules',
    aiAssisted: false,
    engineNote:
      'Recommendations are calculated deterministically from your selected interests, knowledge level, completed lessons, quiz accuracy, bookmarks, and saved profiles — no external AI model is used.',
    effectiveInterests,
    knowledgeLevel,
    hasSavedPreferences: Boolean(profile),
    recommendedCourses,
    personalizedRoadmap,
    recommendedRevisionLessons: recommendedRevisionLessons.slice(0, 6),
    nextBestLesson,
  };
}

module.exports = {
  INTEREST_TO_ACADEMY,
  buildPersonalizedRecommendations,
};
