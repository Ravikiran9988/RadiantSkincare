const REDACTED = '[REDACTED]';
const SENSITIVE_KEY_PATTERN =
  /pass(word)?|secret|token|authorization|cookie|otp|api[-_]?key|mongo[-_]?uri|email[-_]?pass/i;

function maskEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) return REDACTED;
  const [local, domain] = email.split('@');
  const prefix = local.length > 1 ? local[0] : '*';
  return `${prefix}***@${domain}`;
}

function sanitizeMeta(value, depth = 0) {
  if (value === null || value === undefined) return value;
  if (depth > 4) return '[Truncated]';
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => sanitizeMeta(item, depth + 1));

  const cleaned = {};
  for (const [key, val] of Object.entries(value)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      cleaned[key] = REDACTED;
    } else if (/^email$/i.test(key) && typeof val === 'string') {
      cleaned[key] = maskEmail(val);
    } else {
      cleaned[key] = sanitizeMeta(val, depth + 1);
    }
  }
  return cleaned;
}

function emit(level, message, meta) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...(meta !== undefined ? { meta: sanitizeMeta(meta) } : {}),
  };

  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

const logger = {
  info: (msg, meta) => emit('info', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  error: (msg, meta) => emit('error', msg, meta),
  maskEmail,
  sanitizeMeta,
};

module.exports = logger;
