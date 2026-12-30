import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACADEMY_META,
  buildCourseBookmarkLookup,
  computePathProgress,
  findOrderedLessons,
  formatMinutesLabel,
  getAcademyMeta,
} from './learningUtils.js';

test('Learning Hub academy metadata covers all 6 academies cleanly', () => {
  assert.deepEqual(Object.keys(ACADEMY_META).sort(), [
    'haircare',
    'ingredients',
    'products',
    'routines',
    'safety',
    'skincare',
  ]);
  assert.equal(getAcademyMeta('safety').shortLabel, 'Safety');
  assert.equal(getAcademyMeta('unknown-slug').icon, 'bulb');
});

test('formatMinutesLabel formats short and hour-plus study durations', () => {
  assert.equal(formatMinutesLabel(0), '5 min');
  assert.equal(formatMinutesLabel(25), '25 min');
  assert.equal(formatMinutesLabel(60), '1h');
  assert.equal(formatMinutesLabel(155), '2h 35m');
});

test('computePathProgress calculates completed percentages strictly from completedCourses', () => {
  const path = {
    courses: [
      { courseCode: 'skincare-fundamentals' },
      { courseCode: 'skin-structure-barrier' },
      { courseCode: 'skin-types-classification' },
      { courseCode: 'am-pm-skincare-routines' },
    ],
  };
  const halfDone = computePathProgress(path, {
    completedCourses: [{ courseCode: 'skincare-fundamentals' }, { courseCode: 'skin-structure-barrier' }],
  });
  assert.equal(halfDone.completedCourses, 2);
  assert.equal(halfDone.totalCourses, 4);
  assert.equal(halfDone.pct, 50);
  assert.equal(halfDone.isCompleted, false);
  assert.equal(halfDone.nextCourseCode, 'skin-types-classification');

  const fullyDone = computePathProgress(path, {
    completedCourses: path.courses.map((c) => ({ courseCode: c.courseCode })),
  });
  assert.equal(fullyDone.completedCourses, 4);
  assert.equal(fullyDone.totalCourses, 4);
  assert.equal(fullyDone.pct, 100);
  assert.equal(fullyDone.isCompleted, true);
  assert.equal(fullyDone.nextCourseCode, null);
});

test('findOrderedLessons flattens chapters in sequence and buildCourseBookmarkLookup separates course vs lesson', () => {
  const ordered = findOrderedLessons([
    { id: 'c1', title: 'Ch 1', lessons: [{ id: 'l1' }, { id: 'l2' }] },
    { id: 'c2', title: 'Ch 2', lessons: [{ id: 'l3' }] },
  ]);
  assert.deepEqual(
    ordered.map((x) => `${x.chapterTitle}:${x.id}`),
    ['Ch 1:l1', 'Ch 1:l2', 'Ch 2:l3']
  );

  const maps = buildCourseBookmarkLookup([
    { id: 'b1', itemType: 'course', courseId: 'course-a', lessonId: null },
    { id: 'b2', itemType: 'lesson', courseId: 'course-a', lessonId: 'l2' },
  ]);
  assert.equal(maps.courseBookmarks.get('course-a'), 'b1');
  assert.equal(maps.lessonBookmarks.get('l2'), 'b2');
});
