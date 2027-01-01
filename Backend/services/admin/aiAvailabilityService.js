const PlatformSetting = require('../../models/PlatformSetting');
const { getHfToken } = require('../hfService');
const { getGroqApiKey } = require('../ai/groqService');
const { getModelForRole } = require('../ai/modelRegistry');

const CACHE_TTL_MS = 15_000;
let cachedFlags = null;
let cachedAt = 0;

function invalidateAiAvailabilityCache() {
  cachedFlags = null;
  cachedAt = 0;
}

async function getAiAvailabilityFlags({ bypassCache = false } = {}) {
  const now = Date.now();
  if (!bypassCache && cachedFlags && now - cachedAt < CACHE_TTL_MS) {
    return cachedFlags;
  }

  let doc = null;
  try {
    doc = await PlatformSetting.findOne({ key: 'global' });
  } catch {
    // Do not crash endpoints if settings row is unavailable; fall back to defaults.
    doc = null;
  }

  const ff = doc?.featureFlags && typeof doc.featureFlags === 'object' ? doc.featureFlags : {};
  const flags = {
    enableAiSkinAnalysis: ff.enableAiSkinAnalysis !== false,
    enableAiAssistant: ff.enableAiAssistant !== false,
  };
  cachedFlags = flags;
  cachedAt = now;
  return flags;
}

/**
 * Returns non-secret boolean readiness indicators for external integrations.
 * Never exposes API keys, tokens, emails, URLs, or raw environment values.
 */
function getProviderReadiness() {
  const resend = String(process.env.RESEND_API_KEY || '').trim();
  const smtpUser = String(process.env.EMAIL_USER || '').trim();
  const smtpPass = String(process.env.EMAIL_PASS || '').trim();
  const weatherKey = String(process.env.OPENWEATHER_API_KEY || '').trim();
  const isPlaceholder = (val) => !val || /^(your_|replace_|add_|dummy)/i.test(val);

  return {
    groqConfigured: Boolean(getGroqApiKey()),
    hfConfigured: Boolean(getHfToken()),
    hfSkinTypeModelConfigured: Boolean(getModelForRole('skinType')),
    weatherConfigured: !isPlaceholder(weatherKey),
    emailConfigured: !isPlaceholder(resend) || (!isPlaceholder(smtpUser) && !isPlaceholder(smtpPass)),
  };
}

module.exports = {
  getAiAvailabilityFlags,
  invalidateAiAvailabilityCache,
  getProviderReadiness,
};
