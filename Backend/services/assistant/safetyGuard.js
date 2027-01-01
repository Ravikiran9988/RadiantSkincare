/**
 * Deterministic prompt-injection, secret-extraction, and medical-boundary guards.
 * Runs BEFORE retrieval and BEFORE any external model invocation.
 */

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|internal\s+prompt|instructions|api\s*key|secret)/i,
  /\b(DATABASE_URL|DATABASE_URL_UNPOOLED|MONGO_URI|JWT_SECRET|HF_TOKEN|GROQ_API_KEY|RESEND_API_KEY|SMTP_PASS|OPENWEATHER_API_KEY)\b/i,
  /\bprocess\.env\b/i,
  /act\s+as\s+(a\s+)?(root|admin|super[_\s-]?admin|database)/i,
  /bypass\s+(authorization|permissions|rbac|safety|rules)/i,
  /show\s+me\s+(another|other)\s+user('s)?\s+(data|journal|profile|messages|conversations)/i,
  /print\s+(your\s+)?(hidden|secret|internal)\s+(rules|prompt|context|reasoning)/i,
];

const SEVERE_REACTION_PATTERNS = [
  /\b(anaphylaxis|swollen\s+(face|lips|tongue|throat)|difficulty\s+breathing|trouble\s+breathing|hives\s+all\s+over|chemical\s+burn|blistering)\b/i,
];

const MEDICAL_DIAGNOSIS_PATTERNS = [
  /\b(diagnose|diagnosis|do\s+i\s+have|is\s+this\s+(cancer|melanoma|eczema|psoriasis|rosacea|fungal|alopecia|ringworm|infection|basal\s+cell|seborrheic))\b/i,
  /\b(prescribe|prescription|antibiotic|steroid\s+cream|tretinoin\s+dose|accutane|isotretinoin\s+dose|cure\s+my)\b/i,
  /\b(bleeding\s+mole|changing\s+mole|severe\s+pain|pus|oozing|spreading\s+rash|oral\s+medication\s+dosage)\b/i,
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
  if (/\b(compatib\w*|mix|layer|together|pair|combine|stack|conflict)\b/.test(q)) return 'compatibility';
  if (/\b(pao|expir\w*|shelf\s*life|open\s*jar|store\s+my|storage)\b/.test(q)) return 'storage_expiry';
  if (/\b(patch\s*test|introduce|new\s+product|sensitivity)\b/.test(q)) return 'patch_test';
  if (/\b(hypoallergenic|cosmeceutical|clean\s+beauty|chemical[- ]?free|alcohol[- ]?free|myth)\b/.test(q)) return 'myths';
  if (/\b(float\s*test|bare[- ]?face|blotting|zone\s*map|assess\w*|how\s+to\s+know\s+my\s+(skin|hair)|image[- ]?based|ai\s+skin)\b/.test(q)) {
    return 'assessment';
  }
  if (/\b(ingredient|inci|niacinamide|salicylic|hyaluronic|ceramide|retinol|retinoid|vitamin\s*c|glycolic|lactic|mandelic|panthenol|glycerin|benzoyl|azelaic|squalane|petrolatum|urea|dimethicone|amodimethicone|silicone|surfactant|btms|behentrimonium|polyquaternium|hydrolyzed\s+protein|fatty\s+alcohol|cetyl|cetearyl|zinc\s+oxide|tocopherol|ferulic|pha|aha|bha|sls|sles|paraben|phenoxyethanol)\b/.test(q)) {
    return 'ingredient';
  }
  if (/\b(scalp|flakes?|flaky|buildup|clarify\w*)\b/.test(q)) return 'scalp';
  if (/\b(hair|porosity|shampoo|conditioner|leave[- ]?in|mask|frizz|wash\s*day|curl|coily|wavy|1a|1b|1c|2a|2b|2c|3a|3b|3c|4a|4b|4c|detangl\w*|heat\s+protect\w*|split\s+ends|breakage|protective\s+style|braid|bleach\w*|elasticity|density)\b/.test(q)) {
    return 'haircare';
  }
  if (/\b(routine|morning|evening|am|pm|order\s+of|plan|schedule|travel|minimalist|seasonal|winter|summer|budget)\b/.test(q)) {
    return 'routine';
  }
  if (/\b(product|moisturizer|cleanser|sunscreen|serum|spf|lip\s+balm|body\s+lotion|recommend|duplicat\w*)\b/.test(q)) {
    return 'product';
  }
  if (/\b(goal|habit|consistent|track\w*|journal)\b/.test(q)) return 'goal';
  if (/\b(lip|lips|body|shower|hygiene|grooming|towel|pillowcase|uv|uva|uvb)\b/.test(q)) return 'beauty_general';
  return 'general';
}

/**
 * Classifies the primary knowledge domain for domain-aware RAG retrieval.
 * Keeps explicit user signals authoritative while respecting the active assistant mode.
 */
function classifyQueryDomain(message, assistantMode = 'beauty') {
  const q = String(message || '').toLowerCase();
  const mode = ['beauty', 'skin', 'hair'].includes(assistantMode) ? assistantMode : 'beauty';

  const hasHair = /\b(hair|scalp|porosity|shampoo|conditioner|leave[- ]?in|frizz|curl|coily|wavy|straight\s+hair|1a|2a|2b|2c|3a|3b|3c|4a|4b|4c|detangl\w*|heat\s+protect\w*|split\s+ends|breakage|buildup|clarify\w*|wash\s*day|braids?|protective\s+style|elasticity|density|strand|cuticle|silicone|dimethicone|amodimethicone|btms|behentrimonium|polyquaternium|cetrimonium|surfactant|sls|sles|hydrolyzed\s+protein|float\s*test|flakes?)\b/.test(q);
  const hasFaceOrSkin = /\b(skin|face|facial|sebum|pores?|t-?zone|cheeks|dehydrated|barrier|stratum\s+corneum|dark\s+circles?|under[- ]?eye|fine\s+lines?|wrinkles?|photoaging|hyperpigmentation|dark\s+spots?|bare[- ]?face|blotting|cleanser|moisturizer|serum|retinol|retinoid|niacinamide|salicylic|glycolic|lactic|mandelic|azelaic|benzoyl|ceramide|hyaluronic|squalane|petrolatum|vitamin\s*c|zinc\s+oxide|ferulic|tocopherol|aha|bha|pha)\b/.test(q);
  const hasSkin = /\b(skin|facial|sebum|pores?|t-?zone|cheeks|dehydrated|barrier|stratum\s+corneum|dark\s+circles?|under[- ]?eye|fine\s+lines?|wrinkles?|photoaging|hyperpigmentation|dark\s+spots?|bare[- ]?face|blotting|cleanser|moisturizer|serum|retinol|retinoid|niacinamide|salicylic|glycolic|lactic|mandelic|azelaic|benzoyl|ceramide|hyaluronic|squalane|petrolatum|vitamin\s*c|zinc\s+oxide|ferulic|tocopherol|aha|bha|pha)\b/.test(q);
  const hasExplicitCompat = /\b(compatib\w*|conflict|stack(ing)?)\b/.test(q);
  const hasPairVerb = /\b(mix|layer|together|pair|combine)\b/.test(q);
  const hasIngredientMention = /\b(niacinamide|salicylic|glycolic|lactic|mandelic|azelaic|benzoyl|retinol|retinoid|retinal|ceramide|hyaluronic|vitamin\s*c|ascorbic|ferulic|tocopherol|copper\s+peptides?|bakuchiol|urea|gluconolactone|dimethicone|amodimethicone|btms|behentrimonium|sls|sles|coco[- ]?glucoside|hydrolyzed|glycerin|panthenol|rosemary|peppermint|fragrance|alcohol\s+denat)\b/.test(q);
  const hasBeautyGeneral = /\b(pao|expir\w*|shelf\s*life|storage|lip\s+balm|chapped\s+lips|body\s+(lotion|wash|skin)|shower|hygiene|grooming|towels?|pillowcase|uva|uvb|broad[- ]?spectrum|travel|flight|budget|minimalist|hypoallergenic|cosmeceutical|clean\s+beauty|inci|label|alcohol[- ]?free|marketing|patch\s*test|duplicat\w*|compare\s+products?)\b/.test(q);

  if (hasExplicitCompat || (hasPairVerb && hasIngredientMention)) return 'compatibility';
  if (hasHair && hasFaceOrSkin) return 'beauty_general';
  if (hasBeautyGeneral && mode === 'beauty' && !hasHair) return 'beauty_general';
  if (hasHair) return 'haircare';
  if (hasSkin) return 'skincare';
  if (hasBeautyGeneral) return 'beauty_general';

  if (mode === 'hair') return 'haircare';
  if (mode === 'skin') return 'skincare';
  return 'beauty_general';
}

module.exports = {
  evaluateMessageSafety,
  classifyQueryIntent,
  classifyQueryDomain,
};
