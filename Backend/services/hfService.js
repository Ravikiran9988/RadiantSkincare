const axios = require('axios');

const HF_TIMEOUT_MS = 15000;
const HF_MAX_RETRIES = 1;

function getHfToken() {
  const token = (process.env.HF_TOKEN || '').trim();
  if (!token || token === 'your_huggingface_api_token' || token === 'hf_dummy_token_replace_me') {
    return null;
  }
  return token;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calls Hugging Face image inference endpoint with timeout and bounded 503 cold-start retry.
 */
async function inferImage(modelName, imageBuffer, mimeType = 'image/jpeg') {
  const token = getHfToken();
  if (!token) {
    throw new Error('HF_TOKEN is not configured');
  }

  const baseUrl = (process.env.HF_INFERENCE_BASE_URL || 'https://router.huggingface.co/hf-inference/models').replace(/\/+$/, '');
  const url = `${baseUrl}/${modelName}`;

  let lastError;
  for (let attempt = 0; attempt <= HF_MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(url, imageBuffer, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': mimeType,
        },
        timeout: HF_TIMEOUT_MS,
      });
      return response.data;
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      if (status === 503 && attempt < HF_MAX_RETRIES) {
        const estimated = Number(err.response?.data?.estimated_time);
        const waitMs = Number.isFinite(estimated) ? Math.min(Math.max(estimated * 1000, 1500), 6000) : 2500;
        await sleep(waitMs);
        continue;
      }
      break;
    }
  }

  const detail = lastError?.response?.data?.error || lastError?.message || 'Unknown inference error';
  throw new Error(`Hugging Face inference failed for ${modelName}: ${detail}`);
}

module.exports = { inferImage, getHfToken };
