const CATEGORY_USAGE_DEFAULTS = {
  Cleanser: {
    applicationOrder: 'Step 1 (first on bare skin)',
    applicationArea: 'Face and neck (avoiding direct eye contact unless label allows)',
    generalGuidance:
      'Apply gently with lukewarm water and rinse thoroughly according to product instructions. Pat dry with a clean towel rather than scrubbing.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions (commonly once or twice daily as tolerated).',
    patchTestGuidance:
      'Patch test on a small area (such as the inner forearm or behind the ear) for 24–48 hours before full-face use, especially if your skin is reactive.',
  },
  Essence: {
    applicationOrder: 'After cleansing, before heavier serums and moisturizers',
    applicationArea: 'Face and neck',
    generalGuidance:
      'Gently press a small amount onto clean, slightly damp skin using clean hands before moving to serum or moisturizer.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions.',
    patchTestGuidance:
      'Patch test before introducing a new formula and add only one new product at a time.',
  },
  Serum: {
    applicationOrder: 'After cleansing (and optional essence), before moisturizer',
    applicationArea: 'Face and neck (avoiding eyes unless formulated for eye area)',
    generalGuidance:
      'Layer thinner, water-based serums before richer creams. If a serum contains exfoliating acids or retinoids, introduce it gradually and check label instructions.',
    generalTiming: 'AM | PM (depends on active ingredients)',
    defaultFrequency: 'Follow product label directions; start slowly with active ingredients.',
    patchTestGuidance:
      'Patch test on a small area for 24–48 hours before full-face application, especially for active formulas.',
  },
  Treatment: {
    applicationOrder: 'Apply as directed on the product label (commonly after cleansing on targeted areas or before moisturizer)',
    applicationArea: 'Targeted areas or face as directed by the product label (avoid eyes and broken skin)',
    generalGuidance:
      'Targeted care often uses more concentrated cosmetic actives. Avoid introducing multiple new treatments at the same time and follow label pacing carefully.',
    generalTiming: 'PM (unless label directs otherwise)',
    defaultFrequency: 'Follow product label directions; gradual introduction helps reduce irritation.',
    patchTestGuidance:
      'Strongly recommended: patch test before use and stop if persistent stinging, burning, or peeling occurs.',
  },
  Moisturizer: {
    applicationOrder: 'After cleansing and serums (and before sunscreen in the morning)',
    applicationArea: 'Face and neck',
    generalGuidance:
      'Apply an appropriate amount evenly over slightly damp skin to help support hydration and comfort, adjusting coverage based on product directions.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions (commonly morning and evening).',
    patchTestGuidance:
      'Patch test new moisturizers on a small area before full-face use, especially if sensitive to fragrance or botanicals.',
  },
  Sunscreen: {
    applicationOrder: 'Final step of your morning skincare routine',
    applicationArea: 'Face, neck, ears, and other exposed skin',
    generalGuidance:
      'Daily sun protection helps defend against UV exposure. Use an adequate amount as instructed on the product label and reapply during prolonged outdoor exposure, after swimming, or after heavy sweating. Note: this non-branded catalog cannot verify specific SPF numbers, water resistance, or PA ratings of third-party products you buy.',
    generalTiming: 'AM',
    defaultFrequency: 'Daily in the morning and reapplied per product label directions during sun exposure.',
    patchTestGuidance:
      'Patch test before full-face use and check the packaging label to confirm broad-spectrum protection and expiry date.',
  },
  'Eye Care': {
    applicationOrder: 'After cleansing/watery serums, before heavier face moisturizer (or per label)',
    applicationArea: 'Under-eye and orbital bone area (avoid lash line and direct eye contact)',
    generalGuidance:
      'Apply gently without tugging delicate eye-area skin. Follow product-specific packaging instructions carefully.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions.',
    patchTestGuidance:
      'Because the eye area is often more sensitive, patch test cautiously before using near the eyes.',
  },
  'Body Care': {
    applicationOrder: 'Apply to clean body skin as directed on the label',
    applicationArea: 'Body (avoiding face unless product specifies facial use)',
    generalGuidance:
      'Use according to product directions, especially for body formulations that contain exfoliating acids or higher urea levels.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions.',
    patchTestGuidance: 'Patch test on a small skin area before applying widely.',
  },
};

const BEGINNER_EDUCATION_MODULES = [
  {
    id: 'skin-types',
    title: 'Understanding skin types',
    summary: 'Skin types describe general oil and comfort tendencies (oily, dry, combination, normal, sensitive)—not permanent labels or diagnoses.',
    details:
      'Your skin can feel oilier in humid weather and drier in cold air. If you are unsure, start with gentle, balanced basics and update your profile once you observe how your skin feels a few hours after cleansing.',
  },
  {
    id: 'simple-routine',
    title: 'Building a simple skincare routine',
    summary: 'Most people only need three steady morning steps—cleanser, moisturizer, and sunscreen—and a simple cleanse + moisturize evening base.',
    details:
      'Starting with fewer products makes it easier to notice what feels comfortable and lowers the chance of irritation. Optional targeted serums or treatments can always come later.',
  },
  {
    id: 'cleansing-basics',
    title: 'Cleansing basics',
    summary: 'Cleanse gently with lukewarm water to lift dirt, sweat, and sunscreen without leaving skin feeling tight or raw.',
    details:
      'Hot water and harsh scrubbing can leave your moisture barrier uncomfortable. Follow the rinse and contact instructions printed on your actual cleanser label.',
  },
  {
    id: 'moisturizing',
    title: 'Moisturizing',
    summary: 'Every skin type—including oily skin—can benefit from a comfortable moisturizer suited to how heavy or light it feels.',
    details:
      'Applying moisturizer onto slightly damp skin helps hold onto hydration. Lightweight gels may feel better in humid weather, while richer creams often feel better in dry or cold air.',
  },
  {
    id: 'sunscreen-basics',
    title: 'Sunscreen basics',
    summary: 'Sun protection is the final step of a morning routine and supports overall skin tone and long-term comfort.',
    details:
      'Always follow the actual product label for application amount, wait time, and reapplication during outdoor exposure, sweating, or swimming. Pair sunscreen with shade and protective clothing when UV exposure is high.',
  },
  {
    id: 'gradual-introduction',
    title: 'Introducing new skincare products gradually',
    summary: 'Add one new product at a time and wait before adding another so you can clearly observe how your skin responds.',
    details:
      'If multiple active products start on the same week, it becomes difficult to tell which formula caused stinging, flaking, or breakouts. Start stronger actives slowly per packaging directions.',
  },
  {
    id: 'patch-testing',
    title: 'Patch testing',
    summary: 'Test a small amount of any new product on a discreet area before applying it to your full face.',
    details:
      'Many people apply a small dab to the inner forearm or behind the ear and watch for redness, itching, or stinging over 24–48 hours. Patch testing helps catch sensitivities early, though it cannot rule out every reaction.',
  },
  {
    id: 'product-labels',
    title: 'Understanding product labels',
    summary: 'Always verify the real packaging ingredient list (INCI), directions, warnings, and expiry/PAO symbol before using a product.',
    details:
      'Non-branded formulation references in RadiantSkincare cannot confirm whether a retail product you buy is fragrance-free, hypoallergenic, non-comedogenic, or what percentage of an active ingredient it contains.',
  },
  {
    id: 'avoid-overcomplicating',
    title: 'Avoiding unnecessarily complicated routines',
    summary: 'More steps do not automatically lead to better-looking skin—and stacking strong actives raises irritation risk.',
    details:
      'Using multiple exfoliating acids, retinoids, or scrubs at once often leads to redness and dryness. Keep your core steady and treat targeted actives as optional tools.',
  },
  {
    id: 'results-vary',
    title: 'Understanding that skincare results vary',
    summary: 'Individual skin responds differently and changes gradually with environment, habits, and consistency.',
    details:
      'No cosmetic routine guarantees specific outcomes or timelines. Discontinue a product if it causes persistent irritation, and consult a qualified dermatologist for ongoing or severe skin concerns.',
  },
];

/**
 * Builds clear, honest usage education distinguishing general cosmetic guidance
 * from catalog/manufacturer instructions without inventing quantities or claims.
 */
function buildUsageGuidance(category, product = null) {
  const defaults = CATEGORY_USAGE_DEFAULTS[category] || {
    applicationOrder: 'Follow product label instructions',
    applicationArea: 'Follow product label instructions',
    generalGuidance: 'Use gently according to the actual product label directions.',
    generalTiming: 'AM | PM',
    defaultFrequency: 'Follow product label directions.',
    patchTestGuidance: 'Patch test new skincare products before full application.',
  };

  const catalogInstruction =
    product && typeof product.howToUse === 'string' && product.howToUse.trim()
      ? product.howToUse.trim()
      : null;

  const precautions = [];
  if (product && typeof product.safetyNotes === 'string' && product.safetyNotes.trim()) {
    precautions.push(product.safetyNotes.trim());
  }
  precautions.push('Always follow the printed directions and warnings on the actual retail product packaging.');
  if (category === 'Sunscreen') {
    precautions.push(
      'Catalog entries cannot confirm specific retail SPF ratings or water-resistance durations.'
    );
  }

  return {
    applicationOrder: defaults.applicationOrder,
    applicationArea: defaults.applicationArea,
    recommendedAmount: null,
    recommendedAmountNote:
      'Exact dosage is not standardized in this non-branded catalog—use the amount printed on the actual product label.',
    frequency: defaults.defaultFrequency,
    generalTiming: (product && product.routine) || defaults.generalTiming,
    generalGuidance: defaults.generalGuidance,
    generalGuidanceLabel: 'General educational guidance',
    manufacturerInstructions: catalogInstruction,
    manufacturerInstructionsAvailable: Boolean(catalogInstruction),
    manufacturerInstructionsNote: catalogInstruction
      ? 'Reference formulation instructions from catalog (not brand-specific manufacturer leaflet directions; verify actual packaging).'
      : 'Specific manufacturer instructions are unavailable in this catalog; follow the retail packaging label.',
    patchTestGuidance: defaults.patchTestGuidance,
    precautions: [...new Set(precautions)],
  };
}

module.exports = {
  CATEGORY_USAGE_DEFAULTS,
  BEGINNER_EDUCATION_MODULES,
  buildUsageGuidance,
};
