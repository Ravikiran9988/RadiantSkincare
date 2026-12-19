const { SKIN_CONCERNS } = require('../../models/SkinProfile');

const MANUAL_RESULT_DISCLAIMER =
  'This guided self-check is an educational, rule-based estimate. It is not an AI model score, medical diagnosis, or treatment plan. Consult a dermatologist for persistent, severe, or medical concerns.';

const MANUAL_LIMITATIONS = [
  'Rule-based estimate from your selected answers; no AI model or confidence score is used.',
  'Skin type can change with weather, season, products, and barrier health.',
  'This does not evaluate or diagnose any medical condition.',
];

const CONCERN_VALUES = new Set(SKIN_CONCERNS);
const CONCERN_SPECIAL = new Set(['None', 'Not sure']);

const MANUAL_QUESTIONS = [
  {
    id: 'afterCleanse',
    type: 'single',
    required: true,
    question: 'A few hours after cleansing without products, how does your skin usually feel?',
    options: [
      { value: 'tight_flaky', label: 'Tight, flaky, or rough' },
      { value: 'greasy_quickly', label: 'Greasy or shiny again quickly' },
      { value: 't_zone_oily', label: 'Oily in the T-zone, comfortable on cheeks' },
      { value: 'comfortable', label: 'Comfortable and balanced' },
      { value: 'irritated', label: 'Easily irritated, stinging, or reactive' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'shinePattern',
    type: 'single',
    required: true,
    question: 'Where do you usually notice shine by midday?',
    options: [
      { value: 'all_over', label: 'Mostly all over the face' },
      { value: 't_zone_only', label: 'Mainly forehead, nose, and chin' },
      { value: 'nose_only', label: 'Just the nose or a small area' },
      { value: 'rarely', label: 'Rarely or never' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'reaction',
    type: 'single',
    required: true,
    question: 'How does your skin usually react when you try a new skincare product?',
    options: [
      { value: 'calm', label: 'Usually calm and comfortable' },
      { value: 'occasional_redness', label: 'Occasional mild redness or warmth' },
      { value: 'frequent_stinging', label: 'Frequently stings, burns, or turns red' },
      { value: 'occasional_breakouts', label: 'Often develops small breakouts or congestion' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'concerns',
    type: 'multi',
    required: true,
    question: 'Which visible skin concerns do you notice? Select all that apply.',
    options: [
      ...SKIN_CONCERNS.map((value) => ({ value, label: value })),
      { value: 'None', label: 'None right now' },
      { value: 'Not sure', label: 'Not sure' },
    ],
  },
];

const OPTION_MAP = Object.fromEntries(
  MANUAL_QUESTIONS.map((q) => [q.id, new Set(q.options.map((o) => o.value))])
);

function sanitizeText(value, maxLen) {
  return typeof value === 'string'
    ? value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen)
    : '';
}

function validateManualAnswers(rawAnswers) {
  const answers = rawAnswers && typeof rawAnswers === 'object' && !Array.isArray(rawAnswers)
    ? rawAnswers
    : {};
  const errors = {};
  const cleaned = {};

  for (const question of MANUAL_QUESTIONS) {
    const raw = answers[question.id];
    if (question.type === 'single') {
      if (typeof raw !== 'string' || !raw.trim()) {
        errors[question.id] = 'Please select an answer';
        continue;
      }
      const value = raw.trim();
      if (!OPTION_MAP[question.id].has(value)) {
        errors[question.id] = 'Please select a valid option';
        continue;
      }
      cleaned[question.id] = value;
    } else {
      if (!Array.isArray(raw) || raw.length === 0) {
        errors[question.id] = 'Select at least one option';
        continue;
      }
      const unique = [];
      let invalid = false;
      for (const item of raw) {
        if (typeof item !== 'string') {
          invalid = true;
          continue;
        }
        const value = item.trim();
        if (!CONCERN_VALUES.has(value) && !CONCERN_SPECIAL.has(value)) {
          invalid = true;
          continue;
        }
        if (!unique.includes(value)) unique.push(value);
      }
      if (invalid) {
        errors[question.id] = 'One or more selected concerns are not recognized';
        continue;
      }
      if (unique.length === 0) {
        errors[question.id] = 'Select at least one option';
        continue;
      }
      cleaned[question.id] = unique;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    answers: cleaned,
  };
}

/**
 * Deterministic manual-assessment rule engine.
 *
 * Each answer contributes transparent, fixed weights to skin-type indicators.
 * Rules intentionally avoid inventing percentages: the result is either a
 * clearly supported estimate or `Uncertain` when answers conflict / tie /
 * lack enough information.
 */
function evaluateManualAnswers(rawAnswers) {
  const validation = validateManualAnswers(rawAnswers);
  if (!validation.valid) {
    return { valid: false, errors: validation.errors };
  }
  const answers = validation.answers;
  const scores = { Oily: 0, Dry: 0, Normal: 0, Combination: 0, Sensitive: 0 };
  const factors = [];
  const conflicts = [];

  const add = (type, points, factor) => {
    scores[type] += points;
    if (factor && !factors.includes(factor)) factors.push(factor);
  };

  switch (answers.afterCleanse) {
    case 'tight_flaky':
      add('Dry', 2, 'Tight or flaky feeling after cleansing leans dry');
      add('Sensitive', 1);
      break;
    case 'greasy_quickly':
      add('Oily', 2, 'Quickly greasy after cleansing leans oily');
      break;
    case 't_zone_oily':
      add('Combination', 2, 'T-zone oiliness with comfortable cheeks leans combination');
      break;
    case 'comfortable':
      add('Normal', 2, 'Comfortable, balanced feeling leans normal');
      break;
    case 'irritated':
      add('Sensitive', 2, 'Frequent irritation or stinging leans sensitive');
      add('Dry', 1);
      break;
    default:
      break;
  }

  switch (answers.shinePattern) {
    case 'all_over':
      add('Oily', 2, 'All-over midday shine leans oily');
      break;
    case 't_zone_only':
      add('Combination', 2, 'Shine mainly in the T-zone leans combination');
      break;
    case 'nose_only':
      add('Combination', 1);
      break;
    case 'rarely':
      add('Dry', 1);
      add('Normal', 1);
      break;
    default:
      break;
  }

  switch (answers.reaction) {
    case 'calm':
      add('Normal', 1);
      break;
    case 'occasional_redness':
      add('Sensitive', 1, 'Occasional redness to new products leans sensitive');
      break;
    case 'frequent_stinging':
      add('Sensitive', 2, 'Frequent stinging or redness to new products leans sensitive');
      break;
    case 'occasional_breakouts':
      add('Oily', 1, 'Frequent breakouts or congestion leans oily');
      break;
    default:
      break;
  }

  const concernSelections = answers.concerns.filter((c) => CONCERN_VALUES.has(c));
  let concerns = concernSelections;
  if (answers.concerns.includes('None') && concernSelections.length > 0) {
    conflicts.push('Selected "None right now" together with specific skin concerns.');
    concerns = [];
  }

  for (const concern of concerns) {
    if (concern === 'Dryness' || concern === 'Dehydration') add('Dry', 1);
    else if (concern === 'Oiliness') add('Oily', 1);
    else if (concern === 'Sensitivity' || concern === 'Redness') add('Sensitive', 1);
  }

  if (answers.afterCleanse === 'greasy_quickly' && answers.shinePattern === 'rarely') {
    conflicts.push('Skin feels greasy quickly after cleansing, but shine is rarely noticed.');
  }
  if (answers.afterCleanse === 'tight_flaky' && answers.shinePattern === 'all_over') {
    conflicts.push('Skin feels tight or flaky after cleansing, yet shine is noticed all over.');
  }

  const notSureCount = ['afterCleanse', 'shinePattern', 'reaction'].filter(
    (key) => answers[key] === 'not_sure'
  ).length;
  const insufficient = notSureCount >= 2;

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [topType, topScore] = ranked[0];
  const [, secondScore] = ranked[1];
  const margin = topScore - secondScore;

  let certainty = 'clear';
  let estimatedType = topType;
  let status = 'COMPLETED';
  let explanation = '';

  if (conflicts.length > 0) {
    certainty = 'uncertain';
    estimatedType = 'Uncertain';
    status = 'REQUIRES_REVIEW';
    explanation =
      'Some answers conflict with each other, so the rule-based skin type estimate is Uncertain. Review the flagged answers or treat your skin as needing gentle, adaptable care.';
  } else if (insufficient || topScore < 3 || margin < 2) {
    certainty = insufficient ? 'insufficient' : 'uncertain';
    estimatedType = 'Uncertain';
    status = 'REQUIRES_REVIEW';
    explanation = insufficient
      ? 'There is not enough information to estimate a skin type confidently. Choose more specific answers to receive a clearer rule-based estimate.'
      : 'Your answers point in more than one direction, so no single skin type is forced. The result is Uncertain; consider reassessing or choosing a balanced gentle routine.';
  } else {
    explanation = `Your answers most consistently align with a ${estimatedType} skin-type pattern based on the documented rule weights. This is a rule-based estimate, not a model confidence score or medical finding.`;
  }

  let sensitivityValue = 'Unsure';
  if (
    estimatedType === 'Sensitive' ||
    concerns.includes('Sensitivity') ||
    answers.reaction === 'frequent_stinging'
  ) {
    sensitivityValue = 'Yes';
  } else if (answers.reaction === 'calm' && certainty === 'clear') {
    sensitivityValue = 'No';
  }

  const normalizedConcerns = concerns.map((value) => ({
    value,
    origin: 'self_reported',
    confidence: null,
  }));

  return {
    valid: true,
    result: {
      method: 'manual',
      status,
      origin: 'manual_estimated',
      skinType: estimatedType,
      skinTypeOrigin: 'manual_estimated',
      skinTypeConfidence: null,
      confidence: null,
      certainty,
      concerns: normalizedConcerns,
      sensitivity: {
        value: sensitivityValue,
        origin: 'manual_estimated',
        confidence: null,
      },
      observations: factors,
      explanation,
      conflicts,
      warnings: conflicts.map((c) => `Conflicting answers: ${c}`),
      limitations: MANUAL_LIMITATIONS,
      disclaimer: MANUAL_RESULT_DISCLAIMER,
      scores: { ...scores },
    },
  };
}

function buildManualResultSummary(result) {
  if (!result) return '';
  const skinTypeText = result.skinType || 'Uncertain';
  const concernText = Array.isArray(result.concerns) && result.concerns.length > 0
    ? result.concerns.map((c) => c.value).join(', ')
    : 'no specific concerns selected';
  return `Rule-based estimate: ${skinTypeText} skin type; reported concerns: ${concernText}.`;
}

function serializeManualQuestionnaire() {
  return {
    version: 'manual-rules-v1',
    questions: MANUAL_QUESTIONS,
    disclaimer: MANUAL_RESULT_DISCLAIMER,
    limitations: MANUAL_LIMITATIONS,
  };
}

module.exports = {
  MANUAL_QUESTIONS,
  MANUAL_RESULT_DISCLAIMER,
  MANUAL_LIMITATIONS,
  validateManualAnswers,
  evaluateManualAnswers,
  buildManualResultSummary,
  serializeManualQuestionnaire,
};
