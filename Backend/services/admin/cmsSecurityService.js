/**
 * Lightweight server-side sanitizer for CMS text/editorial content.
 * Strips script/iframe/style tags, inline event handlers, and javascript: URIs
 * to prevent stored XSS without requiring unsafe HTML rendering.
 */
function sanitizeCmsText(input, maxLength = 12000) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim()
    .slice(0, maxLength);
}

const VALID_CONTENT_TRANSITIONS = Object.freeze({
  draft: ['draft', 'review_needed', 'published', 'archived'],
  review_needed: ['draft', 'review_needed', 'published', 'archived'],
  published: ['published', 'draft', 'review_needed', 'archived'],
  archived: ['archived', 'draft', 'review_needed'],
});

function isValidContentTransition(fromStatus, toStatus) {
  const allowed = VALID_CONTENT_TRANSITIONS[fromStatus] || ['draft', 'review_needed'];
  return allowed.includes(toStatus);
}

const ALLOWED_PLATFORM_SETTINGS = Object.freeze([
  'publicPlatformName',
  'supportEmail',
  'requireContentReview',
  'maintenanceBanner',
  'featureFlags',
]);

function pickAllowedPlatformSettings(rawBody = {}) {
  const rejectedKeys = [];
  const update = {};
  for (const [key, value] of Object.entries(rawBody || {})) {
    if (!ALLOWED_PLATFORM_SETTINGS.includes(key)) {
      rejectedKeys.push(key);
      continue;
    }
    if (key === 'publicPlatformName' && typeof value === 'string') {
      update.publicPlatformName = sanitizeCmsText(value, 100) || 'RadiantSkincare';
    } else if (key === 'supportEmail' && typeof value === 'string') {
      update.supportEmail = value.trim().slice(0, 160);
    } else if (key === 'requireContentReview') {
      update.requireContentReview = Boolean(value);
    } else if (key === 'maintenanceBanner' && typeof value === 'string') {
      update.maintenanceBanner = sanitizeCmsText(value, 400);
    } else if (key === 'featureFlags' && value && typeof value === 'object' && !Array.isArray(value)) {
      update.featureFlags = {
        enableChallenges: value.enableChallenges !== false,
        enableIngredientSpotlights: value.enableIngredientSpotlights !== false,
        enableProductComparison: value.enableProductComparison !== false,
        enableAiSkinAnalysis: value.enableAiSkinAnalysis !== false,
        enableAiAssistant: value.enableAiAssistant !== false,
      };
    }
  }
  return { update, rejectedKeys };
}

module.exports = {
  sanitizeCmsText,
  VALID_CONTENT_TRANSITIONS,
  isValidContentTransition,
  ALLOWED_PLATFORM_SETTINGS,
  pickAllowedPlatformSettings,
};
