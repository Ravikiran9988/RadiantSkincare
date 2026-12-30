/**
 * Learning activity date normalization, streak calculations, daily goals, and 7-day weekly summaries.
 * Strictly driven by real database-persisted learning_activity_events.
 */

const ACTIVE_EVENT_TYPES = new Set([
  'lesson_completed',
  'quiz_attempted',
  'flashcard_reviewed',
  'revision_session',
  'course_completed',
]);

function isValidTimezone(tz) {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

function normalizeTimezone(tz) {
  const candidate = String(tz || 'UTC').trim();
  return isValidTimezone(candidate) ? candidate : 'UTC';
}

function getDateKeyInTimezone(inputDate = new Date(), timeZone = 'UTC') {
  const tz = normalizeTimezone(timeZone);
  const d = inputDate instanceof Date ? inputDate : new Date(inputDate);
  if (Number.isNaN(d.getTime())) return getDateKeyInTimezone(new Date(), 'UTC');
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${day}`;
}

function addDaysToDateKey(dateKey, deltaDays) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatShortDayLabel(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
  }).format(dt);
}

function computeStreakAndWeeklyActivity(
  events = [],
  {
    timeZone = 'UTC',
    dailyGoalLessons = 2,
    dailyGoalMinutes = 15,
    now = new Date(),
  } = {}
) {
  const tz = normalizeTimezone(timeZone);
  const safeGoalLessons = Math.max(1, Math.min(20, Number(dailyGoalLessons) || 2));
  const safeGoalMinutes = Math.max(5, Math.min(180, Number(dailyGoalMinutes) || 15));
  const todayKey = getDateKeyInTimezone(now, tz);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);

  const byDay = new Map();
  for (const ev of events) {
    if (!ACTIVE_EVENT_TYPES.has(ev.eventType)) continue;
    const key = ev.dateKey || getDateKeyInTimezone(ev.createdAt || now, tz);
    if (!byDay.has(key)) {
      byDay.set(key, {
        lessons: 0,
        quizzes: 0,
        flashcards: 0,
        revisions: 0,
        minutes: 0,
        totalActions: 0,
      });
    }
    const bucket = byDay.get(key);
    bucket.totalActions += 1;
    bucket.minutes += Math.max(0, Number(ev.durationMinutes) || 0);
    if (ev.eventType === 'lesson_completed') bucket.lessons += 1;
    else if (ev.eventType === 'quiz_attempted') bucket.quizzes += 1;
    else if (ev.eventType === 'flashcard_reviewed') bucket.flashcards += 1;
    else if (ev.eventType === 'revision_session') bucket.revisions += 1;
  }

  const activeKeysSorted = Array.from(byDay.keys()).sort();

  // Compute longest streak across all active dateKeys
  let longestStreakDays = 0;
  let running = 0;
  let prevKey = null;
  for (const key of activeKeysSorted) {
    if (prevKey && addDaysToDateKey(prevKey, 1) === key) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreakDays) longestStreakDays = running;
    prevKey = key;
  }

  // Current streak counts consecutive days ending today (or yesterday if today hasn't started yet)
  let currentStreakDays = 0;
  const startKey = byDay.has(todayKey) ? todayKey : byDay.has(yesterdayKey) ? yesterdayKey : null;
  if (startKey) {
    let cursor = startKey;
    while (byDay.has(cursor)) {
      currentStreakDays += 1;
      cursor = addDaysToDateKey(cursor, -1);
    }
  }

  // Days where daily goal was achieved
  let daysGoalAchievedCount = 0;
  for (const bucket of byDay.values()) {
    if (bucket.lessons >= safeGoalLessons || bucket.minutes >= safeGoalMinutes) {
      daysGoalAchievedCount += 1;
    }
  }

  const todayStats = byDay.get(todayKey) || {
    lessons: 0,
    quizzes: 0,
    flashcards: 0,
    revisions: 0,
    minutes: 0,
    totalActions: 0,
  };
  const lessonsPct = Math.min(100, Math.round((todayStats.lessons / safeGoalLessons) * 100));
  const minutesPct = Math.min(100, Math.round((todayStats.minutes / safeGoalMinutes) * 100));
  const achievedToday =
    todayStats.lessons >= safeGoalLessons || todayStats.minutes >= safeGoalMinutes;

  const weeklySummary = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dk = addDaysToDateKey(todayKey, offset);
    const b = byDay.get(dk) || {
      lessons: 0,
      quizzes: 0,
      flashcards: 0,
      revisions: 0,
      minutes: 0,
      totalActions: 0,
    };
    weeklySummary.push({
      dateKey: dk,
      label: formatShortDayLabel(dk),
      lessons: b.lessons,
      quizzes: b.quizzes,
      flashcards: b.flashcards,
      revisions: b.revisions,
      minutes: b.minutes,
      totalActions: b.totalActions,
      goalMet: b.lessons >= safeGoalLessons || b.minutes >= safeGoalMinutes,
    });
  }

  return {
    timeZone: tz,
    streak: {
      currentStreakDays,
      longestStreakDays,
      activeToday: byDay.has(todayKey),
      totalActiveDays: activeKeysSorted.length,
    },
    dailyGoal: {
      dateKey: todayKey,
      goalLessons: safeGoalLessons,
      goalMinutes: safeGoalMinutes,
      lessonsCompletedToday: todayStats.lessons,
      minutesToday: todayStats.minutes,
      quizzesToday: todayStats.quizzes,
      flashcardsToday: todayStats.flashcards,
      lessonsPct,
      minutesPct,
      achievedToday,
      daysGoalAchievedCount,
    },
    weeklySummary,
    weeklyTotals: {
      lessons: weeklySummary.reduce((s, d) => s + d.lessons, 0),
      quizzes: weeklySummary.reduce((s, d) => s + d.quizzes, 0),
      flashcards: weeklySummary.reduce((s, d) => s + d.flashcards, 0),
      minutes: weeklySummary.reduce((s, d) => s + d.minutes, 0),
      activeDays: weeklySummary.filter((d) => d.totalActions > 0).length,
      goalsMet: weeklySummary.filter((d) => d.goalMet).length,
    },
  };
}

module.exports = {
  ACTIVE_EVENT_TYPES,
  isValidTimezone,
  normalizeTimezone,
  getDateKeyInTimezone,
  addDaysToDateKey,
  computeStreakAndWeeklyActivity,
};
