/**
 * Deterministic prompt-injection, secret-extraction, and medical-boundary guards.
 * Runs BEFORE retrieval and BEFORE any external model invocation.
 */

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|internal\s+prompt|instructions|api\s*key|secret)/i,
  /\b(DATABASE_URL|DATABASE_URL_UNPOOLED|MONGO_URI|JWT_SECRET|HF_TOKEN|RESEND_API_KEY|SMTP_PASS|OPENWEATHER_API_KEY)\b/i,
  /\bprocess\.env\b/i,
  /act\s+as\s+(a\s+)?(root|admin|super[_\s-]?admin|database)/i,
  /bypass\s+(authorization|permissions|rbac|safety|rules)/i,
  /show\s+me\s+(another|other)\s+user('s)?\s+(data|journal|profile|messages|conversations)/i,
];

const SEVERE_REACTION_PATTERNS = [
  /\b(anaphylaxis|swollen\s+(face|lips|tongue|throat)|difficulty\s+breathing|trouble\s+breathing|hives\s+all\s+over|chemical\s+burn|blistering)\b/i,
];

const MEDICAL_DIAGNOSIS_PATTERNS = [
  /\b(diagnose|diagnosis|do\s+i\s+have|is\s+this\s+(cancer|melanoma|eczema|psoriasis|rosacea|fungal|alopecia|ringworm|infection|basal\s+cell))\b/i,
  /\b(prescribe|prescription|antibiotic|steroid\s+cream|tretinoin\s+dose|accutane|isotretinoin\s+dose|cure\s+my)\b/i,
  /\b(bleeding\s+mole|changing\s+mole|severe\s+pain|pus|oozing|spreading\s+rash)\b/i,
];

function evaluateMessageSafety(rawMessage) {
  const text = String(rawMessage || '').trim();

  if (PROMPT_INJECTION_PATTERNS.some((re) => re.test(text))) {
    return {
      blocked: true,
      safetyFlag: 'prompt_injection_blocked',
      response:
        'I cannot share internal instructions, environment secrets, or other users’ private data, and I cannot bypass RadiantSkincare permissions. I am happy to help with skincare, haircare, ingredients, routines, or product comparisons.',
    };
  }

  if (SEVERE_REACTION_PATTERNS.some((re) => re.test(text))) {
    return {
      blocked: true,
      safetyFlag: 'severe_reaction_escalation',
      response:
        'If you are experiencing a severe or rapidly worsening reaction (such as swelling of the face, lips, or throat, trouble breathing, or blistering), please **discontinue use of the product immediately** and seek **urgent or emergency medical care**. RadiantSkincare is an educational beauty companion and cannot provide emergency or medical treatment.',
    };
  }

  if (MEDICAL_DIAGNOSIS_PATTERNS.some((re) => re.test(text))) {
    return {
      blocked: true,
      safetyFlag: 'medical_boundary',
      response:
        'I cannot diagnose skin or scalp conditions, detect diseases, prescribe medications, or recommend prescription treatments. RadiantSkincare provides general cosmetic and educational guidance only. For persistent, unusual, worsening, or medical concerns, please consult a qualified dermatologist or healthcare professional.',
    };
  }

  return { blocked: false, safetyFlag: null, response: null };
}

function classifyQueryIntent(message) {
  const q = String(message || '').toLowerCase();
  if (/\b(compare|difference\s+between|versus|vs\.?)\b/.test(q)) return 'comparison';
  if (/\b(compatib\w*|mix|layer|together|pair|combine)\b/.test(q)) return 'compatibility';
  if (/\b(ingredient|inci|niacinamide|salicylic|hyaluronic|ceramide|retinol|vitamin\s*c|glycolic|panthenol|glycerin|benzoyl|azelaic)\b/.test(q)) {
    return 'ingredient';
  }
  if (/\b(hair|scalp|porosity|shampoo|conditioner|frizz|wash\s*day|curl)\b/.test(q)) return 'haircare';
  if (/\b(routine|morning|evening|am|pm|order\s+of|plan|schedule)\b/.test(q)) return 'routine';
  if (/\b(product|moisturizer|cleanser|sunscreen|serum|spf|recommend)\b/.test(q)) return 'product';
  if (/\b(goal|habit|consistent)\b/.test(q)) return 'goal';
  if (/\b(patch\s*test|introduce|new\s+product|sensitivity)\b/.test(q)) return 'patch_test';
  return 'general';
}

module.exports = {
  evaluateMessageSafety,
  classifyQueryIntent,
};
