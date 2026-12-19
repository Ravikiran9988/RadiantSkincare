const User = require('../../models/User1');
const TrackedRoutine = require('../../models/TrackedRoutine');
const RoutineLog = require('../../models/RoutineLog');
const BeautyJournalEntry = require('../../models/BeautyJournalEntry');
const DailyCheckIn = require('../../models/DailyCheckIn');
const UserChallengeParticipation = require('../../models/UserChallengeParticipation');
const SavedContentItem = require('../../models/SavedContentItem');
const CatalogProduct = require('../../models/CatalogProduct');
const ContentItem = require('../../models/ContentItem');
const { getUnifiedCatalog } = require('../productIntelligence/catalogSchema');
const { CURATED_CONTENT_ITEMS } = require('../engagement/curatedContentCatalog');

/**
 * Computes aggregate, privacy-conscious platform metrics from actual records.
 * Never exposes private journal text, photos, or individual user identities.
 */
async function buildPlatformAnalytics({ from = null, to = null } = {}) {
  const dateFilter = {};
  if (from || to) {
    dateFilter.createdAt = {};
    if (from) dateFilter.createdAt.$gte = new Date(from);
    if (to) dateFilter.createdAt.$lte = new Date(to);
  }

  const [
    totalUsers,
    newUsersInRange,
    activeUsers,
    suspendedUsers,
    routinesCount,
    routineLogsCompleted,
    journalCount,
    checkInsCount,
    challengeJoins,
    savedContentCount,
    dbProductsCount,
    dbContentCount,
    unifiedCatalog,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'user', ...dateFilter }),
    User.countDocuments({ role: 'user', isSuspended: false }),
    User.countDocuments({ role: 'user', isSuspended: true }),
    TrackedRoutine.countDocuments(dateFilter),
    RoutineLog.countDocuments({ status: 'completed', ...dateFilter }),
    BeautyJournalEntry.countDocuments(dateFilter),
    DailyCheckIn.countDocuments(dateFilter),
    UserChallengeParticipation.countDocuments(dateFilter),
    SavedContentItem.countDocuments(dateFilter),
    CatalogProduct.countDocuments({}),
    ContentItem.countDocuments({}),
    getUnifiedCatalog(),
  ]);

  const publishedStaticContent = CURATED_CONTENT_ITEMS.filter((c) => c.publicationStatus === 'published').length;
  const draftStaticContent = CURATED_CONTENT_ITEMS.filter((c) => c.publicationStatus === 'draft').length;
  const reviewStaticContent = CURATED_CONTENT_ITEMS.filter((c) => c.publicationStatus === 'review_needed').length;

  return {
    range: {
      from: from || null,
      to: to || null,
    },
    users: {
      totalRegistered: totalUsers,
      newInRange: newUsersInRange,
      active: activeUsers,
      suspended: suspendedUsers,
    },
    features: {
      trackedRoutines: routinesCount,
      routineStepsCompleted: routineLogsCompleted,
      journalEntries: journalCount,
      dailyCheckIns: checkInsCount,
      challengeParticipations: challengeJoins,
      savedContentItems: savedContentCount,
    },
    products: {
      activeUnifiedCatalog: unifiedCatalog.length,
      dbManagedRecords: dbProductsCount,
      verifiedRetailCount: unifiedCatalog.filter((p) => p.verificationStatus === 'verified').length,
      formulationReferences: unifiedCatalog.filter((p) => p.verificationStatus === 'formulation_reference').length,
    },
    content: {
      dbManagedRecords: dbContentCount,
      curatedPublished: publishedStaticContent,
      curatedDraft: draftStaticContent,
      curatedReviewNeeded: reviewStaticContent,
    },
    privacyNote:
      'All analytics are aggregate counts derived strictly from real database records. Private journal notes, photos, and individual user identities are never included.',
  };
}

module.exports = {
  buildPlatformAnalytics,
};
