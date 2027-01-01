const axios = require('axios');
const { getHfToken } = require('../hfService');
const { getGroqApiKey, createGroqChatCompletion } = require('../ai/groqService');
const { getModelForRole } = require('../ai/modelRegistry');
const SavedContentItem = require('../../models/SavedContentItem');
const SavedProductItem = require('../../models/SavedProductItem');
const PersonalGoal = require('../../models/PersonalGoal');
const { getPublishedContentById } = require('../engagement/curatedContentCatalog');
const { getUnifiedProductById } = require('../productIntelligence/catalogSchema');
const { evaluateMessageSafety, classifyQueryIntent } = require('./safetyGuard');
const { retrievePublicKnowledge, loadAuthorizedPersonalContext } = require('./knowledgeRetrievalService');
const { getLocalDateParts } = require('../routineManagement/timezoneUtils');
const {
  buildAssistantSystemPrompt,
  buildAssistantContext,
  buildAssistantMessages,
  validateCitations,
} = require('./assistantPrompt');
const { normalizeAssistantId } = require('./assistantRegistry');

function buildGroundedLocalAnswer({ query, intent, retrieval, personal, retrievedSources = [] }) {
  const parts = [];

  if (personal.hasPersonalContext) {
    parts.push(`**Using your saved profile context:** ${personal.summaryLines.join(' ')}`);
  }

  const refBySourceId = (sourceId, type) => {
    const hit = retrievedSources.find((s) => s.sourceId === sourceId && (!type || s.sourceType === type));
    return hit?.referenceId ? ` [${hit.referenceId}]` : '';
  };

  if (retrieval.missingKnowledge || retrieval.snippets.length === 0) {
    parts.push(
      'RadiantSkincare’s verified knowledge base does not contain sufficient information for that exact question. ' +
        'As general, low-risk cosmetic education: keep personal-care routines simple, use comfortable cleansing and hydration appropriate to the area, follow daytime sun-protection guidance where relevant, and introduce unfamiliar products one at a time.'
    );
  } else if (intent === 'compatibility' && retrieval.matchedCompatibilityRules?.length > 0) {
    const lines = retrieval.matchedCompatibilityRules.map((rule) => {
      const marker = refBySourceId(rule.id, 'compatibility_rule');
      return `**${rule.pair.join(' + ')} — ${rule.classification}**${marker}\n${rule.explanation} *Guidance:* ${rule.usageGuidance}`;
    });
    parts.push(lines.join('\n\n'));
  } else if (intent === 'ingredient' && retrieval.matchedIngredients?.length > 0) {
    const ing = retrieval.matchedIngredients[0];
    const marker = refBySourceId(ing.id, 'ingredient');
    parts.push(
      `**${ing.name}** (${ing.category})${marker} — ${ing.simpleExplanation || ing.generalFunction}` +
        (ing.formulationContext ? `\n\n**Formulation context:** ${ing.formulationContext}` : '') +
        (ing.usageGuidance ? `\n\n**Usage context:** ${ing.usageGuidance}` : '') +
        (ing.precautions ? `\n\n**Precautions:** ${ing.precautions}` : '')
    );
  } else if ((intent === 'product' || intent === 'comparison') && retrieval.matchedProducts?.length > 0) {
    const lines = retrieval.matchedProducts.map((p) => {
      const marker = refBySourceId(p.productId, 'product');
      return (
        `- **${p.productName}** (${p.category}, \`${p.productId}\`)${marker}: ${p.description}` +
        (p.keyIngredients?.length ? ` Key ingredients: ${p.keyIngredients.join(', ')}.` : '')
      );
    });
    parts.push(
      `Here are relevant **non-branded formulation references** from RadiantSkincare (prices and retail links are unavailable):\n${lines.join('\n')}`
    );
  } else {
    const topItems = retrieval.snippets.slice(0, 2).map((snip, idx) => {
      const ref = retrievedSources[idx]?.referenceId ? ` [${retrievedSources[idx].referenceId}]` : '';
      return `${snip}${ref}`;
    });
    parts.push(topItems.join('\n\n'));
  }

  if (!personal.hasPersonalContext) {
    parts.push(
      '*Note: No relevant saved profile or routine context was available for this question, so this is general educational guidance.*'
    );
  }

  parts.push(
    '*Reminder: RadiantSkincare provides cosmetic education only—not medical advice or diagnosis.*'
  );

  return parts.join('\n\n');
}

function maybeBuildProposedAction(intent, retrieval, isAuthenticated) {
  if (!isAuthenticated) return null;
  if (intent === 'product' && retrieval.matchedProducts?.length > 0) {
    const p = retrieval.matchedProducts[0];
    return {
      actionType: 'save_product',
      label: `Save "${p.productName}"`,
      description: `Add formulation reference ${p.productId} to your Product Intelligence saved list.`,
      payload: { productId: p.productId },
      confirmed: false,
      executedAt: null,
    };
  }
  if (retrieval.matchedContent?.length > 0) {
    const c = retrieval.matchedContent[0];
    return {
      actionType: 'save_content',
      label: `Bookmark "${c.title}"`,
      description: 'Save this published educational guide to your Discover reading list.',
      payload: {
        itemType: 'article',
        itemId: c.contentId,
        title: c.title,
        category: c.category,
        domain: c.domain,
      },
      confirmed: false,
      executedAt: null,
    };
  }
  if (intent === 'goal') {
    return {
      actionType: 'create_goal',
      label: 'Create a simple consistency goal',
      description: 'Add "Build a consistent gentle routine" to My Goals in Beauty Journal.',
      payload: {
        title: 'Build a consistent gentle routine',
        category: 'skincare',
      },
      confirmed: false,
      executedAt: null,
    };
  }
  return null;
}

function buildSuggestedFollowUps({ retrieval, assistantMode }) {
  const suggestions = [];
  if (retrieval.matchedCompatibilityRules?.length > 0) {
    const pair = retrieval.matchedCompatibilityRules[0].pair;
    suggestions.push(`How should I introduce ${pair.join(' and ')} gradually?`);
    suggestions.push(`Should I separate ${pair[0].replace(/-/g, ' ')} and ${pair[1].replace(/-/g, ' ')} between AM and PM?`);
  } else if (retrieval.matchedIngredients?.length > 0) {
    const ing = retrieval.matchedIngredients[0];
    suggestions.push(`Which ingredients pair gently with ${ing.name}?`);
    suggestions.push(`What precautions apply when using ${ing.name}?`);
  } else if (retrieval.detectedDomain === 'haircare' || assistantMode === 'hair') {
    suggestions.push('How do I balance scalp cleansing with length conditioning?');
    suggestions.push('How can I tell my hair porosity without relying on the float test?');
  } else if (retrieval.detectedDomain === 'skincare' || assistantMode === 'skin') {
    suggestions.push('How do I keep a beginner AM/PM skincare routine minimal?');
    suggestions.push('How should I patch test a new skincare product?');
  } else {
    suggestions.push('How do I read an INCI ingredient list order accurately?');
    suggestions.push('How do I check PAO and product expiry dates?');
  }
  return [...new Set(suggestions)].slice(0, 3);
}

/**
 * Generates an assistant response using RAG V4 over verified RadiantSkincare sources.
 * Reuses existing Groq / Hugging Face integrations when configured; never fabricates
 * an answer or ungrounded citation.
 */
async function generateAssistantReply({
  message,
  history = [],
  userId = null,
  assistantMode = 'beauty',
  includePersonalContext = true,
}) {
  const safety = evaluateMessageSafety(message);
  if (safety.blocked) {
    return {
      status: 'completed',
      providerMode: 'safety_guard',
      safetyFlag: safety.safetyFlag,
      content: safety.response,
      sources: [],
      proposedAction: null,
      personalized: false,
      citationValidation: { valid: true, referencedIds: [], invalidIds: [] },
    };
  }

  const safeAssistantMode = normalizeAssistantId(assistantMode);
  const intent = classifyQueryIntent(message);
  const retrieval = await retrievePublicKnowledge(message, intent, {
    assistantMode: safeAssistantMode,
    history,
  });
  const personal = userId && includePersonalContext !== false
    ? await loadAuthorizedPersonalContext(userId, intent, safeAssistantMode, retrieval.detectedDomain, message)
    : { hasPersonalContext: false, summaryLines: [], sources: [], data: {} };

  const proposedAction = maybeBuildProposedAction(intent, retrieval, Boolean(userId));

  const groqApiKey = getGroqApiKey();
  const hfToken = getHfToken();

  const systemInstruction = buildAssistantSystemPrompt(safeAssistantMode);
  const { contextJson, sources: retrievedSources } = buildAssistantContext({
    retrieval,
    personal,
    assistantMode: safeAssistantMode,
  });
  const allSources = [
    ...(Array.isArray(personal.sources) ? personal.sources.slice(0, 2) : []),
    ...retrievedSources,
  ].slice(0, 8);
  const messages = buildAssistantMessages({
    message,
    history,
    systemInstruction,
    contextJson,
  });

  const retrievalMeta = {
    detectedDomain: retrieval.detectedDomain || null,
    retrievalConfidence: retrieval.retrievalConfidence || 'none',
    missingKnowledge: Boolean(retrieval.missingKnowledge),
    usedPgFts: Boolean(retrieval.usedPgFts),
  };

  if (!groqApiKey && !hfToken) {
    const rawLocal = buildGroundedLocalAnswer({
      query: message,
      intent,
      retrieval,
      personal,
      retrievedSources,
    });
    const validation = validateCitations(rawLocal, retrievedSources);
    return {
      status: 'completed',
      providerMode: 'grounded_local',
      safetyFlag: null,
      content: validation.sanitizedContent,
      sources: allSources,
      proposedAction,
      personalized: personal.hasPersonalContext,
      citationValidation: {
        valid: validation.valid,
        referencedIds: validation.referencedIds,
        invalidIds: validation.invalidIds,
      },
      retrievalMeta,
      suggestedFollowUps: buildSuggestedFollowUps({ retrieval, assistantMode: safeAssistantMode }),
    };
  }

  if (groqApiKey) {
    try {
      const completion = await createGroqChatCompletion({ messages, maxTokens: 700, temperature: 0.25 });
      const validation = validateCitations(completion.content, retrievedSources);
      return {
        status: 'completed',
        providerMode: 'groq',
        model: completion.model,
        safetyFlag: null,
        content: validation.sanitizedContent,
        sources: allSources,
        proposedAction,
        personalized: personal.hasPersonalContext,
        citationValidation: {
          valid: validation.valid,
          referencedIds: validation.referencedIds,
          invalidIds: validation.invalidIds,
        },
        retrievalMeta,
        suggestedFollowUps: buildSuggestedFollowUps({ retrieval, assistantMode: safeAssistantMode }),
      };
    } catch (err) {
      return {
        status: 'failed',
        providerMode: 'groq',
        safetyFlag: null,
        error: `Groq provider request failed (${err.response?.status || err.code || 'timeout/network'}). Please retry shortly.`,
      };
    }
  }

  // Optional Hugging Face compatibility path, retained for existing deployments.
  const llmModel = getModelForRole('llm');
  const baseUrl = (process.env.HF_INFERENCE_BASE_URL || 'https://router.huggingface.co/hf-inference/models').replace(/\/+$/, '');
  const url = `${baseUrl}/${llmModel}/v1/chat/completions`;

  try {
    const response = await axios.post(
      url,
      {
        model: llmModel,
        messages,
        max_tokens: 450,
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${hfToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    const text = response.data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      return {
        status: 'failed',
        providerMode: 'huggingface',
        safetyFlag: null,
        error: 'The AI provider returned an empty response. Please retry.',
      };
    }

    const validation = validateCitations(text, retrievedSources);
    return {
      status: 'completed',
      providerMode: 'huggingface',
      safetyFlag: null,
      content: validation.sanitizedContent,
      sources: allSources,
      proposedAction,
      personalized: personal.hasPersonalContext,
      citationValidation: {
        valid: validation.valid,
        referencedIds: validation.referencedIds,
        invalidIds: validation.invalidIds,
      },
      retrievalMeta,
      suggestedFollowUps: buildSuggestedFollowUps({ retrieval, assistantMode: safeAssistantMode }),
    };
  } catch (err) {
    return {
      status: 'failed',
      providerMode: 'huggingface',
      safetyFlag: null,
      error: `AI provider request failed (${err.response?.status || 'timeout/network'}). Please retry shortly.`,
    };
  }
}

/**
 * Deterministic backend execution for explicitly user-confirmed actions ONLY.
 * Never executes arbitrary actions or trusts unvalidated model payloads.
 */
async function executeConfirmedAction(userId, proposedAction) {
  if (!userId || !proposedAction || !proposedAction.actionType) {
    return { success: false, error: 'Invalid action request.' };
  }
  const { actionType, payload = {} } = proposedAction;

  if (actionType === 'save_product') {
    const prod = await getUnifiedProductById(String(payload.productId || ''));
    if (!prod) return { success: false, error: 'Product not found in active catalog.' };
    const existing = await SavedProductItem.findOne({ userId, productId: prod.productId.toUpperCase() });
    if (existing) {
      return { success: true, message: `"${prod.productName}" is already saved.` };
    }
    await SavedProductItem.create({
      userId,
      productId: prod.productId.toUpperCase(),
      domain: prod.domain,
      note: 'Saved via AI Beauty Assistant',
    });
    return { success: true, message: `Saved "${prod.productName}" to your Product Intelligence list.` };
  }

  if (actionType === 'save_content') {
    const item = getPublishedContentById(String(payload.itemId || ''));
    if (!item) return { success: false, error: 'Published content item not found.' };
    const existing = await SavedContentItem.findOne({
      userId,
      itemType: 'article',
      itemId: item.contentId,
    });
    if (existing) {
      return { success: true, message: `"${item.title}" is already bookmarked.` };
    }
    await SavedContentItem.create({
      userId,
      itemType: 'article',
      itemId: item.contentId,
      title: item.title,
      category: item.category,
      domain: item.domain,
    });
    return { success: true, message: `Bookmarked "${item.title}" in Discover.` };
  }

  if (actionType === 'create_goal') {
    const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 160) : '';
    if (!title) return { success: false, error: 'Goal title is required.' };
    const startDate = getLocalDateParts(new Date(), 'UTC').dateKey;
    await PersonalGoal.create({
      userId,
      title,
      category: ['skincare', 'haircare', 'custom'].includes(payload.category) ? payload.category : 'skincare',
      status: 'active',
      startDate,
      history: [{ status: 'active', note: 'Created via AI Beauty Assistant confirmation', recordedAt: new Date() }],
    });
    return { success: true, message: `Created goal "${title}" in My Goals.` };
  }

  return { success: false, error: 'Unsupported action type.' };
}

module.exports = {
  buildGroundedLocalAnswer,
  generateAssistantReply,
  executeConfirmedAction,
};
