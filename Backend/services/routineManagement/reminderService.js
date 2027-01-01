const InAppNotification = require('../../models/InAppNotification');
const { getLocalDateParts, compareHHMM } = require('./timezoneUtils');
const { evaluateShelfExpiry, EXPIRY_STATUS } = require('./expiryService');

function mapRoutineTypeToCategory(routine) {
  if (routine.type === 'skincare') {
    if (routine.timeOfDay === 'PM') return 'evening_skincare';
    return 'morning_skincare';
  }
  if (routine.type === 'haircare') {
    if (routine.timeOfDay === 'wash_day') return 'hair_wash';
    return 'hair_treatment';
  }
  return 'custom';
}

/**
 * Safely creates an in-app notification using a unique per-user dedupeKey
 * so repeated scheduler runs or page refreshes never create duplicate alerts.
 */
async function createIdempotentNotification(payload) {
  try {
    const existing = await InAppNotification.findOne({
      userId: payload.userId,
      dedupeKey: payload.dedupeKey,
    });
    if (existing) return { created: false, notification: existing };

    const created = await InAppNotification.create({
      ...payload,
      deliveryChannel: 'in_app',
      deliveryStatus: 'delivered',
      status: 'unread',
    });
    return { created: true, notification: created };
  } catch (err) {
    if (err && err.code === 11000) {
      return { created: false, notification: null };
    }
    throw err;
  }
}

/**
 * Evaluates due routine reminders, expiring/expired shelf products, and
 * patch-test follow-ups for a single user on demand (no uncontrolled timers).
 */
async function syncDueRemindersForUser({
  userId,
  pref,
  routines = [],
  shelfItems = [],
  patchTests = [],
  now = new Date(),
}) {
  if (pref?.globalPaused) {
    return { createdCount: 0, skippedReason: 'global_paused' };
  }

  const timeZone = pref?.timezone || 'UTC';
  const catSettings = pref?.categorySettings || {};
  const leadDays = pref?.expiryLeadDays || 30;
  const { dateKey, weekday, timeHHMM } = getLocalDateParts(now, timeZone);

  let createdCount = 0;

  // 1. Active routine reminders due by local time today
  for (const r of routines) {
    if (r.status !== 'active') continue;
    const days = Array.isArray(r.scheduledDays) ? r.scheduledDays : [];
    if (!days.includes(weekday)) continue;
    const category = mapRoutineTypeToCategory(r);
    if (catSettings[category] === false) continue;

    if (compareHHMM(timeHHMM, r.preferredTime || '08:00') >= 0) {
      const dedupeKey = `routine:${String(r._id || r.id)}:${dateKey}`;
      const res = await createIdempotentNotification({
        userId,
        dedupeKey,
        category,
        title: `Routine reminder: ${r.name}`,
        message: `Your ${r.type} routine (${r.steps?.length || 0} step(s)) is scheduled for ${r.preferredTime || 'today'} (${timeZone}).`,
        scheduledFor: now,
        routineId: r._id || r.id || null,
      });
      if (res.created) createdCount += 1;
    }
  }

  // 2. Custom reminder rules
  for (const rule of pref?.rules || []) {
    if (!rule.enabled) continue;
    if (catSettings[rule.category] === false) continue;
    if (!(rule.days || []).includes(weekday)) continue;
    if (compareHHMM(timeHHMM, rule.timeHHMM) >= 0) {
      const dedupeKey = `rule:${rule.ruleId}:${dateKey}`;
      const res = await createIdempotentNotification({
        userId,
        dedupeKey,
        category: rule.category || 'custom',
        title: rule.label,
        message: rule.message || `Scheduled reminder for ${rule.timeHHMM} (${timeZone}).`,
        scheduledFor: now,
        routineId: rule.routineId || null,
      });
      if (res.created) createdCount += 1;
    }
  }

  // 3. Shelf product expiry / PAO alerts
  if (catSettings.product_expiry !== false) {
    for (const item of shelfItems) {
      if (item.status === 'archived' || item.status === 'finished') continue;
      const expiry = evaluateShelfExpiry(item, { now, timeZone, leadDays });
      if (
        expiry.status === EXPIRY_STATUS.EXPIRING_SOON ||
        expiry.status === EXPIRY_STATUS.PAST_PRINTED ||
        expiry.status === EXPIRY_STATUS.PAST_PAO
      ) {
        const dedupeKey = `expiry:${String(item._id || item.id)}:${expiry.status}:${dateKey}`;
        const res = await createIdempotentNotification({
          userId,
          dedupeKey,
          category: 'product_expiry',
          title:
            expiry.status === EXPIRY_STATUS.EXPIRING_SOON
              ? `Expiring soon: ${item.name}`
              : `Expiry alert: ${item.name}`,
          message: expiry.summary,
          scheduledFor: now,
          shelfItemId: item._id || item.id || null,
        });
        if (res.created) createdCount += 1;
      }
    }
  }

  // 4. Patch-test follow-up reminders
  if (catSettings.patch_test !== false) {
    for (const pt of patchTests) {
      if (pt.status !== 'in_progress' || !pt.followUpAt) continue;
      const due = new Date(pt.followUpAt);
      if (Number.isNaN(due.getTime()) || due.getTime() > now.getTime()) continue;
      const dedupeKey = `patchtest:${String(pt._id || pt.id)}:${dateKey}`;
      const res = await createIdempotentNotification({
        userId,
        dedupeKey,
        category: 'patch_test',
        title: `Patch-test check-in: ${pt.productName}`,
        message: 'Record your observation or reaction status. Discontinue use if irritation appears.',
        scheduledFor: now,
        patchTestId: pt._id || pt.id || null,
      });
      if (res.created) createdCount += 1;
    }
  }

  return { createdCount, timeZone, dateKey, emailChannelStatus: pref?.emailEnabled ? 'provider_not_configured' : 'disabled' };
}

module.exports = {
  mapRoutineTypeToCategory,
  createIdempotentNotification,
  syncDueRemindersForUser,
};
