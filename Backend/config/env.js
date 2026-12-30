const MIN_JWT_SECRET_LENGTH = 32;

function parseOrigins(raw) {
  const configured = String(raw || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (configured.length > 0) return configured;
  return ['http://localhost:5173', 'http://127.0.0.1:5173'];
}

function parseTrustProxy(raw) {
  if (raw === undefined || raw === null || raw === '') return false;
  const val = String(raw).trim().toLowerCase();
  if (val === 'true') return true;
  if (val === 'false' || val === '0') return false;
  const num = Number(val);
  return Number.isInteger(num) && num >= 0 ? num : false;
}

function getEnv() {
  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: (process.env.NODE_ENV || 'development').trim(),
    databaseUrl: (process.env.DATABASE_URL || '').trim(),
    databaseUrlUnpooled: (process.env.DATABASE_URL_UNPOOLED || '').trim(),
    pgPoolMax: Number(process.env.PG_POOL_MAX) || 10,
    jwtSecret: process.env.JWT_SECRET || '',
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
    jwtIssuer: (process.env.JWT_ISSUER || 'radiant-skincare').trim(),
    jwtAudience: (process.env.JWT_AUDIENCE || 'radiant-skincare-app').trim(),
    allowedOrigins: parseOrigins(process.env.FRONTEND_URL),
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
    resendApiKey: (process.env.RESEND_API_KEY || '').trim(),
    emailFrom:
      (process.env.EMAIL_FROM || '').trim() ||
      'Radiant Skincare <onboarding@resend.dev>',
    emailUser: (process.env.EMAIL_USER || '').trim(),
    emailPass: process.env.EMAIL_PASS || '',
    openWeatherApiKey: (process.env.OPENWEATHER_API_KEY || '').trim(),
    hfToken: (process.env.HF_TOKEN || '').trim(),
    hfInferenceBaseUrl: (
      process.env.HF_INFERENCE_BASE_URL ||
      'https://router.huggingface.co/hf-inference/models'
    )
      .trim()
      .replace(/\/+$/, ''),
    model1Url: (process.env.MODEL1_URL || '').trim().replace(/\/+$/, ''),
    skinImageRetentionDays: Math.max(0, Number(process.env.SKIN_IMAGE_RETENTION_DAYS) || 0),
    skinImageStorageDriver: (process.env.SKIN_IMAGE_STORAGE_DRIVER || 'auto').trim().toLowerCase(),
  };
}

/**
 * Validates required startup environment variables without exposing secret values.
 */
function validateEnv({ requireDb = true } = {}) {
  const env = getEnv();
  const errors = [];

  if (!env.jwtSecret || env.jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    errors.push(
      `JWT_SECRET must be set and at least ${MIN_JWT_SECRET_LENGTH} characters long`
    );
  }

  if (requireDb && !env.databaseUrl) {
    errors.push('DATABASE_URL must be set');
  }

  if (errors.length > 0) {
    const err = new Error(`Invalid environment configuration: ${errors.join('; ')}`);
    err.configErrors = errors;
    throw err;
  }

  return env;
}

module.exports = {
  MIN_JWT_SECRET_LENGTH,
  getEnv,
  validateEnv,
  parseOrigins,
  parseTrustProxy,
};
