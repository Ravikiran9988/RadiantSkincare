/**
 * Shared frontend helpers for Learning Hub academies, paths, progression, and formatting.
 */

export const ACADEMY_META = {
  skincare: {
    label: 'Skincare Foundations',
    shortLabel: 'Skincare',
    badgeClass: 'rh-badge--pink',
    icon: 'sparkle',
  },
  haircare: {
    label: 'Haircare Foundations',
    shortLabel: 'Haircare',
    badgeClass: 'rh-badge--purple',
    icon: 'sun',
  },
  ingredients: {
    label: 'Ingredient School',
    shortLabel: 'Ingredients',
    badgeClass: 'rh-badge--success',
    icon: 'leaf',
  },
  products: {
    label: 'Product Education',
    shortLabel: 'Products',
    badgeClass: 'rh-badge--info',
    icon: 'bottle',
  },
  routines: {
    label: 'Routine Building & Personal Care',
    shortLabel: 'Routines',
    badgeClass: 'rh-badge--muted',
    icon: 'clipboard',
  },
  safety: {
    label: 'Cosmetic Safety & Evidence',
    shortLabel: 'Safety',
    badgeClass: 'rh-badge--warning',
    icon: 'shield',
  },
};

export function getAcademyMeta(slug) {
  return (
    ACADEMY_META[String(slug || '').toLowerCase()] || {
      label: slug || 'Personal Care',
      shortLabel: slug || 'Care',
      badgeClass: 'rh-badge--info',
      icon: 'bulb',
    }
  );
}

export function formatMinutesLabel(minutes) {
  const mins = Number(minutes) || 0;
  if (mins <= 0) return '5 min';
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

export function computePathProgress(path, progressData) {
  if (!path || !Array.isArray(path.courses) || path.courses.length === 0) {
    return {
      completedCourses: 0,
      totalCourses: 0,
      pct: 0,
      isCompleted: false,
      nextCourseCode: null,
    };
  }
  const completedCodes = new Set(
    (progressData?.completedCourses || []).map((c) => c.courseCode)
  );
  const completedCount = path.courses.filter((c) => completedCodes.has(c.courseCode)).length;
  const isCompleted = completedCount >= path.courses.length;
  const nextCourse = isCompleted
    ? null
    : path.courses.find((c) => !completedCodes.has(c.courseCode)) || null;
  return {
    completedCourses: completedCount,
    totalCourses: path.courses.length,
    pct: Math.round((completedCount / path.courses.length) * 100),
    isCompleted,
    nextCourseCode: nextCourse?.courseCode || null,
  };
}

export function findOrderedLessons(chapters = []) {
  return chapters.flatMap((ch) =>
    (Array.isArray(ch.lessons) ? ch.lessons : []).map((l) => ({
      ...l,
      chapterId: ch.id,
      chapterTitle: ch.title,
    }))
  );
}

export function buildCourseBookmarkLookup(bookmarks = []) {
  const courseBookmarks = new Map();
  const lessonBookmarks = new Map();
  for (const bm of bookmarks) {
    if (bm.itemType === 'lesson' && bm.lessonId) {
      lessonBookmarks.set(bm.lessonId, bm.id);
    } else if (bm.itemType === 'course' && bm.courseId) {
      courseBookmarks.set(bm.courseId, bm.id);
    }
  }
  return { courseBookmarks, lessonBookmarks };
}
