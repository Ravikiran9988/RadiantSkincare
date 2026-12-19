const axios = require('axios');

const DEFAULT_HF_BASE_URL = 'https://router.huggingface.co/hf-inference/models';
const DEFAULT_HF_TIMEOUT_MS = 15000;
const DEFAULT_HF_MAX_RETRIES = 1;

class HfInferenceError extends Error {
  constructor(message, { code = 'HF_INFERENCE_ERROR', unavailable = true, status = null } = {}) {
    super(message);
    this.name = 'HfInferenceError';
    this.code = code;
    this.unavailable = unavailable;
    this.upstreamStatus = status;
  }
}

function getHfToken() {
  const token = (process.env.HF_TOKEN || '').trim();
  if (!token || token === 'your_huggingface_api_token' || token === 'hf_dummy_token_replace_me') {
    return null;
  }
  return token;
}

function getPositiveIntEnv(name, fallback, min, max) {
  const raw = process.env[name];
  if (raw === undefined || raw === null || String(raw).trim() === '') return fallback;
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(num)));
}

function getHfTimeoutMs() {
  return getPositiveIntEnv('HF_INFERENCE_TIMEOUT_MS', DEFAULT_HF_TIMEOUT_MS, 1000, 60000);
}

function getHfMaxRetries() {
  return getPositiveIntEnv('HF_MAX_RETRIES', DEFAULT_HF_MAX_RETRIES, 0, 2);
}

function getHfBaseUrl() {
  return (process.env.HF_INFERENCE_BASE_URL || DEFAULT_HF_BASE_URL).trim().replace(/\/+$/, '');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyAxiosError(err) {
  const status = err?.response?.status;
  if (err?.code === 'ECONNABORTED' || err?.code === 'ETIMEDOUT' || /timeout/i.test(err?.message || '')) {
    return new HfInferenceError('Hugging Face inference timed out', {
      code: 'HF_TIMEOUT',
      unavailable: true,
      status,
    });
  }
  if (status === 401 || status === 403) {
    return new HfInferenceError('Hugging Face authentication failed', {
      code: 'HF_AUTH_FAILED',
      unavailable: true,
      status,
    });
  }
  if (status === 404) {
    return new HfInferenceError('Configured Hugging Face model is unavailable', {
      code: 'HF_MODEL_UNAVAILABLE',
      unavailable: true,
      status,
    });
  }
  if (status === 429) {
    return new HfInferenceError('Hugging Face rate limit reached', {
      code: 'HF_RATE_LIMITED',
      unavailable: true,
      status,
    });
  }
  if (status >= 500) {
    return new HfInferenceError('Hugging Face inference service is temporarily unavailable', {
      code: 'HF_UPSTREAM_UNAVAILABLE',
      unavailable: true,
      status,
    });
  }
  if (!err?.response) {
    return new HfInferenceError('Hugging Face inference network request failed', {
      code: 'HF_NETWORK_ERROR',
      unavailable: true,
      status,
    });
  }
  return new HfInferenceError('Hugging Face inference request failed', {
    code: 'HF_REQUEST_FAILED',
    unavailable: false,
    status,
  });
}

/**
 * Calls Hugging Face image inference with explicit timeout and bounded 503 retry.
 * Errors are normalized without echoing upstream payloads or credentials.
 */
async function inferImage(modelName, imageBuffer, mimeType = 'image/jpeg') {
  const token = getHfToken();
  if (!token) {
    throw new HfInferenceError('Hugging Face token is not configured', {
      code: 'HF_NOT_CONFIGURED',
      unavailable: true,
    });
  }
  const cleanModel = String(modelName || '').trim();
  if (!cleanModel || cleanModel.includes('..') || !/^[A-Za-z0-9._/-]+$/.test(cleanModel)) {
    throw new HfInferenceError('Configured Hugging Face model id is invalid', {
      code: 'HF_INVALID_MODEL',
      unavailable: true,
    });
  }
  if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    throw new HfInferenceError('Image buffer is required for inference', {
      code: 'INVALID_IMAGE',
      unavailable: false,
    });
  }

  const url = `${getHfBaseUrl()}/${cleanModel}`;
  const timeout = getHfTimeoutMs();
  const maxRetries = getHfMaxRetries();
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await axios.post(url, imageBuffer, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': mimeType || 'image/jpeg',
        },
        timeout,
        maxContentLength: 2 * 1024 * 1024,
        maxBodyLength: 6 * 1024 * 1024,
      });
      const data = response.data;
      if (data && typeof data === 'object' && !Array.isArray(data) && typeof data.error === 'string') {
        throw new HfInferenceError('Hugging Face returned an inference error', {
          code: 'HF_UPSTREAM_ERROR',
          unavailable: /loading|busy|temporarily|unavailable|timeout/i.test(data.error),
          status: response.status,
        });
      }
      return data;
    } catch (err) {
      lastError = err instanceof HfInferenceError ? err : classifyAxiosError(err);
      const status = err?.response?.status;
      if (status === 503 && attempt < maxRetries) {
        const estimated = Number(err?.response?.data?.estimated_time);
        const waitMs = Number.isFinite(estimated)
          ? Math.min(Math.max(estimated * 1000, 1500), 6000)
          : 2500;
        await sleep(waitMs);
        continue;
      }
      break;
    }
  }

  throw lastError || new HfInferenceError('Hugging Face inference failed');
}

module.exports = {
  inferImage,
  getHfToken,
  getHfTimeoutMs,
  getHfMaxRetries,
  getHfBaseUrl,
  HfInferenceError,
};
