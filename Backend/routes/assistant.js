const express = require('express');
const crypto = require('node:crypto');
const { isValidId } = require('../db/pgModel');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const { getHfToken } = require('../services/hfService');
const { getGroqApiKey } = require('../services/ai/groqService');
const { getModelForRole } = require('../services/ai/modelRegistry');
const AssistantConversation = require('../models/AssistantConversation');
const AssistantFeedback = require('../models/AssistantFeedback');
const { FEEDBACK_RATINGS } = require('../models/AssistantFeedback');
const {
  generateAssistantReply,
  executeConfirmedAction,
} = require('../services/assistant/assistantOrchestrator');
const { getAiAvailabilityFlags } = require('../services/admin/aiAvailabilityService');
const {
  ASSISTANT_IDS,
  isAssistantId,
  normalizeAssistantId,
} = require('../services/assistant/assistantRegistry');

const router = express.Router();
const MAX_MESSAGE_LENGTH = 1500;

const assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many assistant requests. Please wait a few minutes.' },
});

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function isValidObjectId(id) {
  return isValidId(String(id || ''));
}

function makeMessageId() {
  return `msg-${crypto.randomBytes(6).toString('hex')}`;
}

function readAssistantId(body) {
  const raw = body?.assistantId ?? body?.assistantMode;
  if (raw === undefined || raw === null || raw === '') return { provided: false, assistantId: 'beauty' };
  if (!isAssistantId(raw)) return { provided: true, error: `assistantId must be one of: ${ASSISTANT_IDS.join(', ')}.` };
  return { provided: true, assistantId: normalizeAssistantId(raw) };
}

// ===========================================================================
// PUBLIC READ-ONLY STATUS (No anonymous assistant chat — login required)
// ===========================================================================

router.get('/status', async (_req, res) => {
  const flags = await getAiAvailabilityFlags();
  const groqConfigured = Boolean(getGroqApiKey());
  const hfConfigured = Boolean(getHfToken());
  const configured = groqConfigured || hfConfigured;
  return res.json({
    success: true,
    enabled: flags.enableAiAssistant,
    externalProviderConfigured: configured,
    mode: !flags.enableAiAssistant
      ? 'disabled_by_admin'
      : groqConfigured
        ? 'groq_rag'
        : hfConfigured
          ? 'huggingface_rag'
          : 'grounded_local_rag',
    model: groqConfigured ? (process.env.GROQ_MODEL || 'openai/gpt-oss-120b') : hfConfigured ? getModelForRole('llm') : null,
    streamingSupported: false,
    privacyNotice: !flags.enableAiAssistant
      ? 'The AI Beauty Assistant is temporarily paused by the platform administrator.'
      : configured
        ? groqConfigured
          ? 'Messages and minimal relevant profile context may be sent to Groq to generate replies. Private journal notes and photos are never sent by default.'
          : 'Messages and minimal relevant profile context may be sent to Hugging Face Inference Providers to generate replies. Private journal notes and photos are never sent by default.'
        : 'Running in local source-grounded RAG mode using curated RadiantSkincare knowledge only (external LLM token not configured).',
    nonMedicalNotice:
      'The AI Beauty Assistant provides cosmetic education only—not medical diagnosis, prescriptions, or emergency care.',
  });
});

router.all('/guest-chat', (_req, res) => {
  return res.status(404).json({ message: 'API route not found' });
});

// ===========================================================================
// AUTHENTICATED PERSISTENT CONVERSATIONS (Strictly req.user.id)
// ===========================================================================

router.use(auth);

router.get('/conversations', async (req, res) => {
  try {
    const docs = await AssistantConversation.find({ userId: req.user.id })
      .select('title messages updatedAt createdAt assistantId')
      .sort({ updatedAt: -1 });
    return res.json({
      success: true,
      items: (docs || []).slice(0, 40).map((d) => {
        const plain = toPlain(d);
        const assistantId = normalizeAssistantId(plain.assistantId);
        if (!plain.assistantId) {
          d.assistantId = assistantId;
          d.save().catch((err) => logger.warn('Legacy assistant conversation migration failed', { message: err.message }));
        }
        return {
          id: String(plain._id || ''),
          title: plain.title,
          messageCount: Array.isArray(plain.messages) ? plain.messages.length : 0,
          updatedAt: plain.updatedAt || null,
          createdAt: plain.createdAt || null,
          assistantId,
        };
      }),
    });
  } catch (err) {
    logger.error('GET /api/assistant/conversations failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load conversations.' });
  }
});

router.post('/conversations', async (req, res) => {
  try {
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const title = rawTitle ? rawTitle.slice(0, 140) : 'New Conversation';
    const requested = readAssistantId(req.body);
    if (requested.error) return res.status(400).json({ message: requested.error, code: 'INVALID_ASSISTANT_ID' });
    const created = await AssistantConversation.create({
      userId: req.user.id,
      title,
      assistantId: requested.assistantId,
      messages: [],
    });
    const plain = toPlain(created);
    return res.status(201).json({
      success: true,
      conversation: { ...plain, id: String(plain._id || '') },
    });
  } catch (err) {
    logger.error('POST /api/assistant/conversations failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create conversation.' });
  }
});

router.get('/conversations/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  try {
    const doc = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Conversation not found.' });
    const plain = toPlain(doc);
    if (!plain.assistantId) {
      plain.assistantId = 'beauty';
      doc.assistantId = 'beauty';
      await doc.save();
    }
    return res.json({
      success: true,
      conversation: { ...plain, id: String(plain._id || '') },
    });
  } catch (err) {
    logger.error('GET /api/assistant/conversations/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load conversation.' });
  }
});

router.patch('/conversations/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 140) : '';
  if (!title) return res.status(400).json({ message: 'title is required.' });
  try {
    const doc = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Conversation not found.' });
    doc.title = title;
    await doc.save();
    const plain = toPlain(doc);
    return res.json({ success: true, conversation: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('PATCH /api/assistant/conversations/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to rename conversation.' });
  }
});

router.delete('/conversations/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  try {
    const deleted = await AssistantConversation.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted || deleted.deletedCount === 0) {
      return res.status(404).json({ message: 'Conversation not found.' });
    }
    return res.json({ success: true, message: 'Conversation deleted.' });
  } catch (err) {
    logger.error('DELETE /api/assistant/conversations/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete conversation.' });
  }
});

router.post('/conversations/:id/clear', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  try {
    const doc = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Conversation not found.' });
    doc.messages = [];
    await doc.save();
    return res.json({ success: true, message: 'Conversation cleared.' });
  } catch (err) {
    logger.error('POST /api/assistant/conversations/:id/clear failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to clear conversation.' });
  }
});

router.post('/conversations/:id/messages', assistantLimiter, async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  const text = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!text || text.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ message: `message is required (max ${MAX_MESSAGE_LENGTH} characters).` });
  }

  try {
    const flags = await getAiAvailabilityFlags();
    if (!flags.enableAiAssistant) {
      return res.status(503).json({
        success: false,
        code: 'AI_DISABLED_BY_ADMIN',
        message: 'The AI Beauty Assistant is temporarily paused by the platform administrator. Browse the Ingredients Guide or Learning Hub in the meantime.',
      });
    }

    const doc = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Conversation not found.' });

    if (!Array.isArray(doc.messages)) doc.messages = [];
    const requested = readAssistantId(req.body);
    if (requested.error) return res.status(400).json({ message: requested.error, code: 'INVALID_ASSISTANT_ID' });
    let conversationAssistantId = doc.assistantId;
    // Legacy conversations predate assistant identity. Empty legacy chats may
    // safely adopt the explicitly selected assistant; non-empty ones remain
    // beauty-compatible and can never silently switch modes.
    if (!isAssistantId(conversationAssistantId)) {
      conversationAssistantId = doc.messages.length === 0 && requested.provided
        ? requested.assistantId
        : 'beauty';
      doc.assistantId = conversationAssistantId;
      await doc.save();
    } else {
      conversationAssistantId = normalizeAssistantId(conversationAssistantId);
    }

    if (requested.provided && requested.assistantId !== conversationAssistantId) {
      return res.status(409).json({
        success: false,
        code: 'ASSISTANT_CONVERSATION_MISMATCH',
        message: 'This conversation belongs to a different assistant. Start a new conversation to change assistants.',
        conversationAssistantId,
        requestedAssistantId: requested.assistantId,
      });
    }

    const history = Array.isArray(doc.messages) ? doc.messages.slice(-6) : [];
    const assistantMode = conversationAssistantId;
    const includePersonalContext = req.body?.includePersonalContext !== false;
    const reply = await generateAssistantReply({
      message: text,
      history,
      userId: req.user.id,
      assistantMode,
      includePersonalContext,
    });

    const userMsg = {
      messageId: makeMessageId(),
      role: 'user',
      assistantId: conversationAssistantId,
      content: text,
      sources: [],
      proposedAction: null,
      status: 'completed',
      providerMode: 'user',
      createdAt: new Date(),
    };

    if (doc.messages.length === 0 && doc.title === 'New Conversation') {
      doc.title = text.slice(0, 60);
    }

    if (reply.status === 'failed') {
      doc.messages.push(userMsg);
      await doc.save();
      return res.status(502).json({
        success: false,
        message: reply.error || 'AI provider failed. Please retry.',
        userMessage: userMsg,
      });
    }

    const assistantMsg = {
      messageId: makeMessageId(),
      role: 'assistant',
      assistantId: conversationAssistantId,
      content: reply.content,
      sources: reply.sources || [],
      proposedAction: reply.proposedAction || null,
      status: 'completed',
      providerMode: reply.providerMode,
      safetyFlag: reply.safetyFlag || null,
      personalized: Boolean(reply.personalized),
      citationValidation: reply.citationValidation || null,
      retrievalMeta: reply.retrievalMeta || null,
      suggestedFollowUps: Array.isArray(reply.suggestedFollowUps) ? reply.suggestedFollowUps : [],
      createdAt: new Date(),
    };

    doc.messages.push(userMsg, assistantMsg);
    if (doc.messages.length > 100) doc.messages = doc.messages.slice(-100);
    await doc.save();

    return res.status(201).json({
      success: true,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      conversationTitle: doc.title,
    });
  } catch (err) {
    logger.error('POST /api/assistant/conversations/:id/messages failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to process message.' });
  }
});

router.post('/conversations/:id/actions/confirm', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  const { messageId, confirm } = req.body || {};
  if (confirm !== true) {
    return res.status(400).json({ message: 'Explicit user confirmation (confirm: true) is required before executing any action.' });
  }
  try {
    const doc = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Conversation not found.' });

    const msg = (doc.messages || []).find((m) => m.messageId === messageId);
    if (!msg || !msg.proposedAction) {
      return res.status(404).json({ message: 'No proposed action found on this message.' });
    }
    if (msg.proposedAction.confirmed) {
      return res.json({ success: true, alreadyExecuted: true, message: 'This action was already completed.' });
    }

    const result = await executeConfirmedAction(req.user.id, msg.proposedAction);
    if (!result.success) {
      return res.status(400).json({ success: false, message: result.error });
    }

    msg.proposedAction.confirmed = true;
    msg.proposedAction.executedAt = new Date();
    await doc.save();

    return res.json({ success: true, message: result.message });
  } catch (err) {
    logger.error('POST /api/assistant/actions/confirm failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to execute confirmed action.' });
  }
});

router.post('/conversations/:id/feedback', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid conversation id.' });
  const { messageId, rating, comment = '' } = req.body || {};
  if (!messageId || !FEEDBACK_RATINGS.includes(rating)) {
    return res.status(400).json({ message: `messageId and valid rating (${FEEDBACK_RATINGS.join(', ')}) are required.` });
  }
  try {
    const conv = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!conv) return res.status(404).json({ message: 'Conversation not found.' });

    const saved = await AssistantFeedback.findOneAndUpdate(
      { userId: req.user.id, conversationId: req.params.id, messageId },
      { $set: { rating, comment: typeof comment === 'string' ? comment.trim().slice(0, 500) : '' } },
      { upsert: true, new: true, runValidators: true }
    );
    return res.json({ success: true, feedback: toPlain(saved) });
  } catch (err) {
    logger.error('POST /api/assistant/feedback failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save feedback.' });
  }
});

module.exports = router;
