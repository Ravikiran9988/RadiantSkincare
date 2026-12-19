const { getLocalDateParts } = require('./timezoneUtils');

const EXPIRY_STATUS = {
  NO_INFO: 'no_expiry_info',
  NOT_OPENED: 'not_opened',
  WITHIN_PERIOD: 'within_use_period',
  EXPIRING_SOON: 'expiring_soon',
  PAST_PRINTED: 'past_printed_expiry',
  PAST_PAO: 'past_estimated_pao',
};

function toDateKeyUTC(date) {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function daysBetweenDateKeys(fromKey, toKey) {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

function addMonthsUTC(date, months) {
  const d = date instanceof Date ? new Date(date.getTime()) : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const targetMonth = d.getUTCMonth() + Number(months);
  const year = d.getUTCFullYear() + Math.floor(targetMonth / 12);
  const month = ((targetMonth % 12) + 12) % 12;
  const day = d.getUTCDate();
  // Clamp day to end of target month (e.g., Jan 31 + 1M -> Feb 28/29)
  const lastDayOfTarget = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, lastDayOfTarget)));
}

/**
 * Computes printed expiry and estimated PAO dates separately.
 * Never infers missing expiry dates or guarantees safety.
 */
function evaluateShelfExpiry(item, { now = new Date(), timeZone = 'UTC', leadDays = 30 } = {}) {
  const todayKey = getLocalDateParts(now, timeZone).dateKey;
  const safeLead = Number.isInteger(leadDays) && leadDays >= 1 && leadDays <= 180 ? leadDays : 30;

  const printedExpiryDate = item?.expiryDate ? new Date(item.expiryDate) : null;
  const printedExpiryKey = printedExpiryDate && !Number.isNaN(printedExpiryDate.getTime())
    ? toDateKeyUTC(printedExpiryDate)
    : null;

  const openedDate = item?.openedDate ? new Date(item.openedDate) : null;
  const openedKey = openedDate && !Number.isNaN(openedDate.getTime()) ? toDateKeyUTC(openedDate) : null;
  const paoMonths =
    typeof item?.paoMonths === 'number' && Number.isInteger(item.paoMonths) && item.paoMonths >= 1
      ? item.paoMonths
      : null;

  let estimatedPaoEndKey = null;
  let estimatedPaoEndDate = null;
  if (openedKey && paoMonths) {
    estimatedPaoEndDate = addMonthsUTC(openedDate, paoMonths);
    estimatedPaoEndKey = toDateKeyUTC(estimatedPaoEndDate);
  }

  const daysUntilPrinted = printedExpiryKey ? daysBetweenDateKeys(todayKey, printedExpiryKey) : null;
  const daysUntilPao = estimatedPaoEndKey ? daysBetweenDateKeys(todayKey, estimatedPaoEndKey) : null;

  let status = EXPIRY_STATUS.NO_INFO;
  let summary = 'No printed expiry date or PAO information recorded.';

  if (daysUntilPrinted !== null && daysUntilPrinted < 0) {
    status = EXPIRY_STATUS.PAST_PRINTED;
    summary = `Past printed expiry date (${printedExpiryKey}). Do not continue using expired products.`;
  } else if (daysUntilPao !== null && daysUntilPao < 0) {
    status = EXPIRY_STATUS.PAST_PAO;
    summary = `Past estimated PAO period (${estimatedPaoEndKey}, estimate based on opening date + ${paoMonths}M).`;
  } else if (
    (daysUntilPrinted !== null && daysUntilPrinted <= safeLead) ||
    (daysUntilPao !== null && daysUntilPao <= safeLead)
  ) {
    status = EXPIRY_STATUS.EXPIRING_SOON;
    const soonest =
      daysUntilPrinted !== null && (daysUntilPao === null || daysUntilPrinted <= daysUntilPao)
        ? `printed expiry (${printedExpiryKey}, in ${daysUntilPrinted}d)`
        : `estimated PAO (${estimatedPaoEndKey}, in ${daysUntilPao}d)`;
    summary = `Expiring soon: approaching ${soonest}.`;
  } else if (!openedKey && paoMonths && printedExpiryKey === null) {
    status = EXPIRY_STATUS.NOT_OPENED;
    summary = `Not opened yet. Once opened, PAO (${paoMonths}M) will estimate a use-by date.`;
  } else if (daysUntilPrinted !== null || daysUntilPao !== null) {
    status = EXPIRY_STATUS.WITHIN_PERIOD;
    summary = 'Within recorded printed expiry / estimated PAO period (not a guarantee of product safety).';
  } else if (!openedKey && paoMonths) {
    status = EXPIRY_STATUS.NOT_OPENED;
    summary = `Not opened yet. PAO is ${paoMonths}M.`;
  }

  return {
    status,
    summary,
    printedExpiryDate: printedExpiryKey,
    daysUntilPrinted,
    paoMonths,
    openedDate: openedKey,
    estimatedPaoDate: estimatedPaoEndKey,
    isEstimatedPao: Boolean(estimatedPaoEndKey),
    daysUntilPao,
    leadDays: safeLead,
    safetyNote:
      'Being within a printed expiry or estimated PAO date does not guarantee a product is safe if odor, texture, or color changes.',
  };
}

function buildExpiryOverview(items = [], options = {}) {
  const expiringSoon = [];
  const pastPrintedExpiry = [];
  const pastEstimatedPao = [];
  const noExpiryInfo = [];
  const withinPeriod = [];
  const notOpened = [];

  for (const raw of items) {
    const plain = typeof raw.toObject === 'function' ? raw.toObject({ depopulate: true }) : raw;
    if (plain.status === 'archived' || plain.status === 'finished') continue;
    const expiry = evaluateShelfExpiry(plain, options);
    const entry = {
      id: String(plain._id || plain.id || ''),
      name: plain.name,
      brand: plain.brand || null,
      category: plain.category,
      status: plain.status,
      expiry,
    };
    if (expiry.status === EXPIRY_STATUS.PAST_PRINTED) pastPrintedExpiry.push(entry);
    else if (expiry.status === EXPIRY_STATUS.PAST_PAO) pastEstimatedPao.push(entry);
    else if (expiry.status === EXPIRY_STATUS.EXPIRING_SOON) expiringSoon.push(entry);
    else if (expiry.status === EXPIRY_STATUS.NO_INFO) noExpiryInfo.push(entry);
    else if (expiry.status === EXPIRY_STATUS.NOT_OPENED) notOpened.push(entry);
    else withinPeriod.push(entry);
  }

  return {
    counts: {
      expiringSoon: expiringSoon.length,
      pastPrintedExpiry: pastPrintedExpiry.length,
      pastEstimatedPao: pastEstimatedPao.length,
      noExpiryInfo: noExpiryInfo.length,
      notOpened: notOpened.length,
      withinPeriod: withinPeriod.length,
    },
    expiringSoon,
    pastPrintedExpiry,
    pastEstimatedPao,
    noExpiryInfo,
    notOpened,
    withinPeriod,
  };
}

module.exports = {
  EXPIRY_STATUS,
  addMonthsUTC,
  evaluateShelfExpiry,
  buildExpiryOverview,
};
