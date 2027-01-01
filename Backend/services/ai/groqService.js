const axios = require('axios');

const DEFAULT_GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

function getGroqApiKey() {
  const key = String(process.env.GROQ_API_KEY || '').trim();
  if (!key || /^(your_|replace_|add_|groq_api_key)/i.test(key)) return null;
  return key;
}

function getGroqModel() {
  const model = String(process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  return /^[A-Za-z0-9._/-]{1,160}$/.test(model) ? model : DEFAULT_GROQ_MODEL;
}

function getGroqBaseUrl() {
  return String(process.env.GROQ_BASE_URL || DEFAULT_GROQ_BASE_URL).trim().replace(/\/+$/, '');
}

async function createGroqChatCompletion({ messages, maxTokens = 700, temperature = 0.3 }) {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    const error = new Error('Groq API key is not configured.');
    error.code = 'GROQ_NOT_CONFIGURED';
    throw error;
  }

  const response = await axios.post(
    `${getGroqBaseUrl()}/chat/completions`,
    {
      model: getGroqModel(),
      messages,
      max_tokens: maxTokens,
      temperature,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: Math.min(Math.max(Number(process.env.GROQ_TIMEOUT_MS) || 30000, 5000), 60000),
    }
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    const error = new Error('Groq returned an empty completion.');
    error.code = 'GROQ_EMPTY_RESPONSE';
    throw error;
  }
  return { content: content.trim(), model: getGroqModel() };
}

module.exports = {
  DEFAULT_GROQ_MODEL,
  getGroqApiKey,
  getGroqModel,
  getGroqBaseUrl,
  createGroqChatCompletion,
};
