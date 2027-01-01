const { eq, desc } = require('drizzle-orm');
const { getDb } = require('../../db/pool');
const { learningQuizAttempts, userLessonProgress } = require('../../db/schema');

const User = require('../../models/User1');
const SkinAssessment = require('../../models/SkinAssessment');
const HairProfile = require('../../models/HairProfile');
const TrackedRoutine = require('../../models/TrackedRoutine');
const RoutineLog = require('../../models/RoutineLog');
const BeautyJournalEntry = require('../../models/BeautyJournalEntry');
const DailyCheckIn = require('../../models/DailyCheckIn');
const PersonalGoal = require('../../models/PersonalGoal');
const ShelfProduct = require('../../models/ShelfProduct');
const SavedProductItem = require('../../models/SavedProductItem');
const ProductExperience = require('../../models/ProductExperience');

const VALID_TIMELINE_CATEGORIES = new Set([
  'all',
  'skin',
  'hair',
  'routine',
  'journal',
  'learning',
  'products',
]);

function toIsoDate(val) {
  if (!val) return null;
  const ms = Date.parse(val);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function safeFind(fn) {
  try {
    return await fn();
  } catch (err) {
    if (String(err?.message || '').includes('DATABASE_URL environment variable is required')) {
      return [];
    }
    return [];
  }
}

async function loadLearningEvents(userId) {
  if (!process.env.DATABASE_URL) return [];
  try {
    const db = getDb();
    const [lessons, attempts] = await Promise.all([
      db
        .select({
          lessonId: userLessonProgress.lessonId,
          completedAt: userLessonProgress.completedAt,
        })
        .from(userLessonProgress)
        .where(eq(userLessonProgress.userId, userId))
        .limit(15),
      db
        .select({
          id: learningQuizAttempts.id,
          quizId: learningQuizAttempts.quizId,
          scorePct: learningQuizAttempts.scorePct,
          passed: learningQuizAttempts.passed,
          attemptedAt: learningQuizAttempts.attemptedAt,
        })
        .from(learningQuizAttempts)
        .where(eq(learningQuizAttempts.userId, userId))
        .orderBy(desc(learningQuizAttempts.attemptedAt))
        .limit(15),
    ]);

    const events = [];
    for (const l of lessons || []) {
      const date = toIsoDate(l.completedAt);
      if (!date) continue;
      events.push({
        id: `learn-lesson-${l.lessonId}`,
        category: 'learning',
        module: 'Learning Hub',
        title: 'Lesson completed',
        detail: 'Marked a structured learning lesson complete.',
        to: '/learn',
        date,
      });
    }
    for (const a of attempts || []) {
      const date = toIsoDate(a.attemptedAt);
      if (!date) continue;
      events.push({
        id: `learn-quiz-${a.id}`,
        category: 'learning',
        module: 'Learning Hub',
        title: `Knowledge check (${a.scorePct}%${a.passed ? ' · Passed' : ''})`,
        detail: a.passed ? 'Passing score achieved.' : 'Review lessons and try again anytime.',
        to: '/learn',
        date,
      });
    }
    return events;
  } catch {
    return [];
  }
}

/**
 * Aggregates a strictly owner-scoped chronological timeline across all active
 * RadiantSkincare personal-care modules without fabricating data.
 */
async function buildUnifiedActivityTimeline(userId, { category = 'all', limit = 12 } = {}) {
  const normalizedCategory = VALID_TIMELINE_CATEGORIES.has(String(category || '').toLowerCase())
    ? String(category).toLowerCase()
    : 'all';
  const clampedLimit = Math.min(Math.max(Number(limit) || 12, 1), 30);

  const [
    userDoc,
    skinAssessments,
    hairProfileDoc,
    trackedRoutines,
    routineLogs,
    journalEntries,
    checkIns,
    goals,
    shelfProducts,
    savedProducts,
    productExperiences,
    learningEvents,
  ] = await Promise.all([
    safeFind(() => User.findById(userId).select('analysisHistory')),
    safeFind(() => SkinAssessment.find({ userId })),
    safeFind(() => HairProfile.findOne({ userId })),
    safeFind(() => TrackedRoutine.find({ userId })),
    safeFind(() => RoutineLog.find({ userId })),
    safeFind(() => BeautyJournalEntry.find({ userId })),
    safeFind(() => DailyCheckIn.find({ userId })),
    safeFind(() => PersonalGoal.find({ userId })),
    safeFind(() => ShelfProduct.find({ userId })),
    safeFind(() => SavedProductItem.find({ userId })),
    safeFind(() => ProductExperience.find({ userId })),
    loadLearningEvents(userId),
  ]);

  const events = [];
  const seenIds = new Set();
  const pushEvent = (ev) => {
    if (!ev || !ev.id || seenIds.has(ev.id) || !ev.date) return;
    seenIds.add(ev.id);
    events.push(ev);
  };

  // 1. Skin screening & assessments
  const userPlain = toPlain(userDoc);
  for (const [idx, h] of (userPlain?.analysisHistory || []).entries()) {
    const date = toIsoDate(h.date || h.createdAt);
    if (!date) continue;
    pushEvent({
      id: `skin-hist-${h._id || h.id || idx}`,
      category: 'skin',
      module: 'Skin Care',
      title: h.result || 'Skin screening recorded',
      detail: h.skinType ? `Pattern noted: ${h.skinType}` : 'Recorded in skin screening history',
      to: '/skin/dashboard',
      date,
    });
  }
  for (const a of (Array.isArray(skinAssessments) ? skinAssessments : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(a.completedAt || a.createdAt);
    if (!date) continue;
    const estType = a.result?.skinType || a.skinType;
    pushEvent({
      id: `skin-assess-${a._id || a.id}`,
      category: 'skin',
      module: 'Skin Care',
      title: `${a.analysisType || a.mode || 'Skin assessment'} (${a.status || 'saved'})`,
      detail: estType ? `Observed skin type: ${estType}` : 'Personal assessment entry',
      to: '/skin/dashboard',
      date,
    });
  }

  // 2. Hair profile & manual hair assessment history
  const hp = toPlain(hairProfileDoc);
  if (hp) {
    const historyList = Array.isArray(hp.assessmentHistory) ? hp.assessmentHistory : [];
    for (const [idx, h] of historyList.entries()) {
      const date = toIsoDate(h.changedAt || hp.updatedAt);
      if (!date) continue;
      pushEvent({
        id: `hair-hist-${h.assessmentId || idx}`,
        category: 'hair',
        module: 'Hair Care',
        title: `Hair profile: ${h.hairType || hp.hairType?.value || 'Updated'}`,
        detail: h.changeSource ? `Source: ${String(h.changeSource).replace(/_/g, ' ')}` : 'Saved hair characteristics',
        to: '/haircare/dashboard',
        date,
      });
    }
    if (historyList.length === 0 && (hp.hairType?.value || hp.updatedAt)) {
      const date = toIsoDate(hp.updatedAt || hp.createdAt);
      if (date) {
        pushEvent({
          id: `hair-prof-${hp._id || hp.id || 'current'}`,
          category: 'hair',
          module: 'Hair Care',
          title: `Hair profile saved${hp.hairType?.value ? `: ${hp.hairType.value}` : ''}`,
          detail: hp.porosity?.value ? `Porosity: ${hp.porosity.value}` : 'Personal hair profile',
          to: '/haircare/dashboard',
          date,
        });
      }
    }
  }

  // 3. Routine completions & skips
  const routineMap = new Map(
    (Array.isArray(trackedRoutines) ? trackedRoutines : [])
      .map(toPlain)
      .filter(Boolean)
      .map((r) => [String(r._id || r.id), r])
  );
  for (const l of (Array.isArray(routineLogs) ? routineLogs : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(l.completedAt || l.loggedAt || l.updatedAt || l.createdAt || l.dateKey);
    if (!date) continue;
    const parent = routineMap.get(String(l.routineId));
    const stepLabel = l.stepName || l.stepTitle || 'Routine step';
    const actionWord = l.status === 'skipped' ? 'Skipped' : 'Completed';
    pushEvent({
      id: `routine-log-${l._id || l.id || `${l.routineId}-${l.stepId}-${l.dateKey}`}`,
      category: 'routine',
      module: 'Routine Studio',
      title: `${actionWord}: ${stepLabel}`,
      detail: `${parent?.name || 'Tracked routine'}${l.dateKey ? ` · ${l.dateKey}` : ''}`,
      to: '/routines',
      date,
    });
  }

  // 4. Beauty Journal entries, Check-ins & Goals
  for (const entry of (Array.isArray(journalEntries) ? journalEntries : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(entry.createdAt || entry.updatedAt);
    if (!date) continue;
    pushEvent({
      id: `journal-entry-${entry._id || entry.id}`,
      category: 'journal',
      module: 'Journal & Progress',
      title: entry.title || 'Beauty journal entry',
      detail: entry.entryType ? String(entry.entryType).replace(/_/g, ' ') : 'Personal note',
      to: '/journal',
      date,
    });
  }
  for (const ci of (Array.isArray(checkIns) ? checkIns : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(ci.updatedAt || ci.createdAt || ci.dateKey);
    if (!date) continue;
    pushEvent({
      id: `checkin-${ci._id || ci.id || ci.dateKey}`,
      category: 'journal',
      module: 'Journal & Progress',
      title: `${(ci.type || ci.checkInType) === 'haircare' ? 'Haircare' : 'Skincare'} daily check-in`,
      detail: ci.dateKey ? `Date: ${ci.dateKey}` : 'Daily observation log',
      to: '/journal?tab=check-ins',
      date,
    });
  }
  for (const g of (Array.isArray(goals) ? goals : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(g.updatedAt || g.createdAt);
    if (!date) continue;
    pushEvent({
      id: `goal-${g._id || g.id}`,
      category: 'journal',
      module: 'Journal & Progress',
      title: `Goal: ${g.title || 'Personal care goal'}`,
      detail: `Status: ${g.status || 'active'}`,
      to: '/journal?tab=goals',
      date,
    });
  }

  // 5. Saved Products & Personal Shelf additions
  for (const s of (Array.isArray(shelfProducts) ? shelfProducts : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(s.createdAt || s.openedAt);
    if (!date) continue;
    pushEvent({
      id: `shelf-${s._id || s.id}`,
      category: 'products',
      module: 'My Shelf',
      title: `Added to shelf: ${s.productName || s.name || s.productId || 'Product'}`,
      detail: s.status ? `Status: ${s.status}` : 'Personal product inventory',
      to: '/shelf',
      date,
    });
  }
  for (const sp of (Array.isArray(savedProducts) ? savedProducts : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(sp.createdAt);
    if (!date) continue;
    pushEvent({
      id: `saved-prod-${sp._id || sp.id || sp.productId}`,
      category: 'products',
      module: 'Product Explorer',
      title: `Saved formulation: ${sp.productName || sp.productId}`,
      detail: sp.note || 'Bookmarked formulation reference',
      to: sp.productId ? `/products/${encodeURIComponent(sp.productId)}` : '/products',
      date,
    });
  }
  for (const pe of (Array.isArray(productExperiences) ? productExperiences : []).map(toPlain).filter(Boolean)) {
    const date = toIsoDate(pe.startedDate || pe.createdAt);
    if (!date) continue;
    const obsNote = pe.reactionNotes || pe.notes || '';
    pushEvent({
      id: `prod-exp-${pe._id || pe.id}`,
      category: 'products',
      module: 'Product Introduction',
      title: `Introduced: ${pe.productName || 'Product'}`,
      detail: [
        pe.domain ? `${pe.domain} product` : null,
        pe.status ? `Status: ${pe.status}` : null,
        obsNote ? String(obsNote).slice(0, 90) : null,
      ].filter(Boolean).join(' · ') || 'User-reported product introduction record',
      to: '/journal?tab=products',
      date,
    });
  }

  // 6. Learning Hub
  for (const le of learningEvents) pushEvent(le);

  events.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  const counts = { all: events.length, skin: 0, hair: 0, routine: 0, journal: 0, learning: 0, products: 0 };
  for (const ev of events) {
    if (counts[ev.category] !== undefined) counts[ev.category] += 1;
  }

  const filtered =
    normalizedCategory === 'all'
      ? events
      : events.filter((ev) => ev.category === normalizedCategory);

  return {
    category: normalizedCategory,
    counts,
    total: filtered.length,
    items: filtered.slice(0, clampedLimit),
  };
}

module.exports = {
  VALID_TIMELINE_CATEGORIES,
  buildUnifiedActivityTimeline,
};
