const crypto = require('crypto');
const { HAIR_CONCERNS, HAIR_GOALS } = require('../../models/HairProfile');

const HAIR_ASSESSMENT_DISCLAIMER =
  'This guided self-check provides educational, rule-based estimates only. Home observations do not scientifically measure hair porosity or diagnose scalp/medical conditions. Consult a qualified dermatologist or healthcare professional for persistent flaking, severe irritation, or unusual shedding.';

const HAIR_ASSESSMENT_LIMITATIONS = [
  'Rule-based estimate derived solely from your selected answers; no numeric confidence percentage or AI score is used.',
  'Hair behavior varies across humidity, heat styling, chemical treatments, and haircut length.',
  'Simple porosity observations are approximate clues rather than lab measurements.',
];

const HAIR_MANUAL_QUESTIONS = [
  {
    id: 'hairPattern',
    section: 'hair_pattern',
    type: 'single',
    required: true,
    question: 'When air-dried without heavy styling, what pattern does your hair most naturally show?',
    options: [
      { value: 'straight', label: 'Generally straight' },
      { value: 'wavy', label: 'Loose waves or S-bends' },
      { value: 'curly', label: 'Defined curls or ringlets' },
      { value: 'coily', label: 'Tight curls or coils' },
      { value: 'not_sure', label: 'Not sure / varies a lot' },
    ],
  },
  {
    id: 'wettingSpeed',
    section: 'porosity',
    type: 'single',
    required: true,
    question: 'How quickly does your hair typically become thoroughly wet in the shower?',
    options: [
      { value: 'slow', label: 'Takes a while—water tends to bead up first' },
      { value: 'moderate', label: 'Wets evenly at a comfortable pace' },
      { value: 'fast', label: 'Soaks up water almost immediately' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'productResponse',
    section: 'porosity',
    type: 'single',
    required: true,
    question: 'How does your hair generally respond to thicker creams, oils, or conditioning masks?',
    options: [
      { value: 'sits_heavy', label: 'Tends to feel coated, weighed down, or builds up easily' },
      { value: 'balanced', label: 'Feels comfortably soft without heavy residue' },
      { value: 'absorbs_quickly', label: 'Absorbs products quickly and can still feel dry' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'dryFeelAfterWash',
    section: 'porosity',
    type: 'single',
    required: true,
    question: 'How does your hair typically behave and retain moisture after washing?',
    options: [
      { value: 'slow_dry_holds', label: 'Takes a long time to dry and holds moisture once wet' },
      { value: 'moderate_dry', label: 'Dries at a moderate pace and feels balanced' },
      { value: 'dries_fast_dry_again', label: 'Dries quickly and feels dry or frizzy again soon' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'scalpOiliness',
    section: 'scalp',
    type: 'single',
    required: true,
    question: 'A day or two after washing, how does your scalp usually feel?',
    options: [
      { value: 'oily', label: 'Noticeably oily or greasy at the roots' },
      { value: 'dry_tight', label: 'Dry, tight, or parched' },
      { value: 'balanced', label: 'Comfortable and balanced' },
      { value: 'mixed', label: 'Oily in some areas, dry in others' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'scalpReaction',
    section: 'scalp',
    type: 'single',
    required: true,
    question: 'How does your scalp tend to react when trying a new shampoo or scalp product?',
    options: [
      { value: 'calm', label: 'Usually calm and comfortable' },
      { value: 'reactive', label: 'Frequently feels itchy, stinging, or easily irritated' },
      { value: 'not_sure', label: 'Not sure' },
    ],
  },
  {
    id: 'concerns',
    section: 'concerns',
    type: 'multi',
    required: true,
    question: 'Which cosmetic hair or scalp concerns do you notice? Select all that apply.',
    options: [
      ...HAIR_CONCERNS.map((value) => ({ value, label: value })),
      { value: 'None', label: 'None right now' },
      { value: 'Not sure', label: 'Not sure' },
    ],
  },
  {
    id: 'goals',
    section: 'goals',
    type: 'multi',
    required: false,
    question: 'Optional: what are your main haircare goals?',
    options: HAIR_GOALS.map((value) => ({ value, label: value })),
  },
];

const OPTION_MAP = Object.fromEntries(
  HAIR_MANUAL_QUESTIONS.map((q) => [q.id, new Set(q.options.map((o) => o.value))])
);

function validateHairAssessmentAnswers(rawAnswers) {
  const answers = rawAnswers && typeof rawAnswers === 'object' && !Array.isArray(rawAnswers) ? rawAnswers : {};
  const errors = {};
  const cleaned = {};

  for (const question of HAIR_MANUAL_QUESTIONS) {
    const raw = answers[question.id];
    if (question.type === 'single') {
      if (typeof raw !== 'string' || !raw.trim()) {
        if (question.required) errors[question.id] = 'Please select an option';
        continue;
      }
      const val = raw.trim();
      if (!OPTION_MAP[question.id].has(val)) {
        errors[question.id] = 'Please select a valid option';
        continue;
      }
      cleaned[question.id] = val;
    } else {
      if (raw === undefined || raw === null) {
        if (question.required) errors[question.id] = 'Select at least one option';
        else cleaned[question.id] = [];
        continue;
      }
      if (!Array.isArray(raw) || (question.required && raw.length === 0)) {
        errors[question.id] = 'Select at least one option';
        continue;
      }
      const unique = [];
      let invalid = false;
      for (const item of raw) {
        if (typeof item !== 'string' || !OPTION_MAP[question.id].has(item.trim())) {
          invalid = true;
          break;
        }
        const val = item.trim();
        if (!unique.includes(val)) unique.push(val);
      }
      if (invalid) errors[question.id] = 'One or more selections are not recognized';
      else if (question.required && unique.length === 0) errors[question.id] = 'Select at least one option';
      else cleaned[question.id] = unique;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, answers: cleaned };
}

/**
 * Deterministic, transparent rule-based hair assessment.
 * Avoids arbitrary numeric scoring or forced answers when observations conflict.
 */
function evaluateHairAssessmentAnswers(rawAnswers) {
  const validation = validateHairAssessmentAnswers(rawAnswers);
  if (!validation.valid) {
    return { valid: false, errors: validation.errors };
  }

  const a = validation.answers;
  const conflicts = [];
  const observations = [];

  // 1. Hair type (direct, transparent mapping without forced guesses).
  const patternMap = {
    straight: 'Straight',
    wavy: 'Wavy',
    curly: 'Curly',
    coily: 'Coily',
    not_sure: 'Unknown',
  };
  const hairType = patternMap[a.hairPattern] || 'Unknown';
  if (hairType !== 'Unknown') {
    observations.push(`Reported natural air-dried pattern aligns with ${hairType} hair.`);
  } else {
    observations.push('Hair pattern was marked unsure and kept as Unknown.');
  }

  // 2. Porosity heuristic — strictly requires agreement without direct conflict.
  const porosityVotes = { Low: 0, Medium: 0, High: 0 };
  if (a.wettingSpeed === 'slow') porosityVotes.Low += 1;
  else if (a.wettingSpeed === 'moderate') porosityVotes.Medium += 1;
  else if (a.wettingSpeed === 'fast') porosityVotes.High += 1;

  if (a.productResponse === 'sits_heavy') porosityVotes.Low += 1;
  else if (a.productResponse === 'balanced') porosityVotes.Medium += 1;
  else if (a.productResponse === 'absorbs_quickly') porosityVotes.High += 1;

  if (a.dryFeelAfterWash === 'slow_dry_holds') porosityVotes.Low += 1;
  else if (a.dryFeelAfterWash === 'moderate_dry') porosityVotes.Medium += 1;
  else if (a.dryFeelAfterWash === 'dries_fast_dry_again') porosityVotes.High += 1;

  const porosityNotSure = [a.wettingSpeed, a.productResponse, a.dryFeelAfterWash].filter(
    (v) => v === 'not_sure'
  ).length;

  let porosity = 'Unknown';
  let porosityUncertain = false;

  if (porosityVotes.Low >= 1 && porosityVotes.High >= 1) {
    conflicts.push(
      'Porosity answers mix low-porosity and high-porosity clues (this can happen on colored or heat-styled hair, or with buildup). Porosity is kept as Unknown.'
    );
    porosityUncertain = true;
  } else if (porosityNotSure >= 2) {
    porosityUncertain = true;
    observations.push('Too few porosity observations were specified, so porosity is marked Unknown.');
  } else {
    const ranked = Object.entries(porosityVotes).sort((x, y) => y[1] - x[1]);
    if (ranked[0][1] >= 2 && ranked[0][1] > ranked[1][1]) {
      porosity = ranked[0][0];
      observations.push(
        `Self-reported absorption and drying clues lean toward ${porosity} porosity (educational estimate only, not a lab measurement).`
      );
    } else {
      porosityUncertain = true;
      observations.push('Porosity clues were mixed or limited, so porosity is kept as Unknown.');
    }
  }

  // 3. Scalp characteristics (self-reported + reactivity override).
  let scalpType = 'Unknown';
  let scalpUncertain = false;
  if (a.scalpOiliness === 'oily' && a.scalpReaction === 'reactive') {
    scalpType = 'Sensitive';
    conflicts.push(
      'You noted both an oily-feeling scalp and frequent reactivity to new products. Treat your scalp gently as Sensitive while keeping cleansing light and balanced.'
    );
    scalpUncertain = true;
  } else if (a.scalpReaction === 'reactive') {
    scalpType = 'Sensitive';
    observations.push('Frequent reactivity to new products suggests prioritizing gentle, Sensitive scalp care.');
  } else if (a.scalpOiliness === 'oily') {
    scalpType = 'Oily';
    observations.push('Self-reported scalp feels oily soon after washing.');
  } else if (a.scalpOiliness === 'dry_tight') {
    scalpType = 'Dry';
    observations.push('Self-reported scalp feels dry or tight after washing.');
  } else if (a.scalpOiliness === 'balanced') {
    scalpType = 'Balanced';
    observations.push('Self-reported scalp generally feels comfortable and balanced.');
  } else if (a.scalpOiliness === 'mixed') {
    scalpType = 'Combination';
    observations.push('Self-reported scalp feels oily in some zones and dry in others.');
  } else {
    scalpUncertain = true;
    observations.push('Scalp characteristics were marked unsure and kept as Unknown.');
  }

  // 4. Concerns & goals.
  const selectedConcerns = (a.concerns || []).filter((c) => HAIR_CONCERNS.includes(c));
  let finalConcerns = selectedConcerns;
  if (a.concerns.includes('None') && selectedConcerns.length > 0) {
    conflicts.push('Selected "None right now" together with specific hair concerns. Specific concerns were cleared pending review.');
    finalConcerns = [];
  }

  if (selectedConcerns.includes('Oily scalp appearance') && scalpType === 'Dry') {
    conflicts.push('Reported dry-feeling scalp alongside oily scalp appearance—kept for your review.');
  }
  if (selectedConcerns.includes('Dry-feeling scalp') && scalpType === 'Oily') {
    conflicts.push('Reported oily scalp alongside dry-feeling scalp—consider whether buildup or harsh cleansing is contributing.');
  }

  const goals = (a.goals || []).filter((g) => HAIR_GOALS.includes(g));

  const unknownCoreCount = [hairType, porosity, scalpType].filter((v) => v === 'Unknown').length;
  let certainty = 'clear';
  if (conflicts.length > 0 || porosityUncertain || scalpUncertain) certainty = 'uncertain';
  if (unknownCoreCount >= 2 && conflicts.length === 0) certainty = 'insufficient';

  return {
    valid: true,
    assessment: {
      assessmentId: `hair-${crypto.randomBytes(6).toString('hex')}`,
      method: 'manual',
      origin: 'manual_estimated',
      certainty,
      answers: a,
      result: {
        hairType: { value: hairType, subcategory: '', origin: 'manual_estimated' },
        porosity: { value: porosity, origin: 'manual_estimated', uncertain: porosityUncertain },
        scalpType: { value: scalpType, origin: 'manual_estimated', uncertain: scalpUncertain },
        concerns: finalConcerns.map((value) => ({ value, origin: 'self_reported' })),
        goals,
        observations,
        conflicts,
        limitations: HAIR_ASSESSMENT_LIMITATIONS,
        disclaimer: HAIR_ASSESSMENT_DISCLAIMER,
      },
      createdAt: new Date().toISOString(),
    },
  };
}

function serializeHairQuestionnaire() {
  return {
    version: 'hair-manual-rules-v1',
    questions: HAIR_MANUAL_QUESTIONS,
    disclaimer: HAIR_ASSESSMENT_DISCLAIMER,
    limitations: HAIR_ASSESSMENT_LIMITATIONS,
  };
}

module.exports = {
  HAIR_MANUAL_QUESTIONS,
  HAIR_ASSESSMENT_DISCLAIMER,
  HAIR_ASSESSMENT_LIMITATIONS,
  validateHairAssessmentAnswers,
  evaluateHairAssessmentAnswers,
  serializeHairQuestionnaire,
};
