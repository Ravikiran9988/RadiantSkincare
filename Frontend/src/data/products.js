// ============================================================
// RADIANTSKINCARE — NON-BRANDED SKINCARE PRODUCT CATALOG
// 210 formulation-based skincare options
// No brand names · No prices · No fake URLs
// Informational purposes only — not medical advice
// ============================================================

export const PRODUCT_TYPES = [
  'Any Product',
  'Cleanser',
  'Toner',
  'Essence',
  'Serum',
  'Moisturizer',
  'Sunscreen',
  'Exfoliant',
  'Face Mask',
  'Treatment',
  'Eye Care',
  'Lip Care',
  'Body Care',
  'Complete Routine',
];

export const SKIN_TYPES = [
  'Oily',
  'Dry',
  'Combination',
  'Normal',
  'Sensitive',
  'Not Sure',
];

export const SKIN_CONCERNS = [
  'Acne & Breakouts',
  'Dryness',
  'Dehydration',
  'Oiliness',
  'Redness',
  'Dark Spots',
  'Uneven Texture',
  'Sensitivity',
  'Signs of Aging',
  'Dullness',
  'Pores',
  'Barrier Support',
  'Not Sure',
];

const products = [
  // ─────────────────────────────────────────────
  // CLEANSERS
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD001',
    product_name: 'Gentle Hydrating Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Glycerin', 'Panthenol', 'Ceramides'],
    description:
      'A mild, low-lather cleanser formulation designed for dry and sensitive skin. Helps cleanse without disrupting the moisture barrier.',
    why_recommended:
      'Relevant for users seeking a gentle, hydrating cleanser formulation that minimises moisture loss during cleansing.',
    how_to_use:
      'Apply a small amount to damp skin, massage gently, then rinse with lukewarm water. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Avoid hot water when cleansing — lukewarm water is gentler on the skin barrier.',
    safety_notes:
      'Patch testing is recommended when introducing any new cleanser. Discontinue use if irritation occurs.',
  },
  {
    product_id: 'PROD002',
    product_name: 'Foaming Gel Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores'],
    key_ingredients: ['Salicylic Acid', 'Niacinamide', 'Tea Tree Extract'],
    description:
      'A foaming gel cleanser formulation commonly used in oily and acne-prone skin routines. Helps remove excess surface oil during cleansing.',
    why_recommended:
      'Relevant for users with oily or combination skin looking for a gel-textured cleansing option.',
    how_to_use:
      'Lather with water, massage gently onto face, rinse thoroughly. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Over-cleansing can trigger excess oil production. Cleanse twice daily and no more.',
    safety_notes:
      'If the formula contains salicylic acid, introduce gradually. Not typically recommended for dry or sensitive skin types.',
  },
  {
    product_id: 'PROD003',
    product_name: 'Salicylic Acid Cleansing Gel',
    product_type: 'Cleanser',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Uneven Texture', 'Pores'],
    key_ingredients: ['Salicylic Acid (BHA)', 'Zinc PCA', 'Glycerin'],
    description:
      'A BHA-based cleansing gel formulation designed to assist with congestion, excess oil, and skin texture as part of a targeted skincare routine.',
    why_recommended:
      'Relevant for oily, blemish-focused routines. Salicylic acid is commonly used in formulations to support pore care and skin texture.',
    how_to_use:
      'Use once or twice daily. Massage gently onto damp skin and rinse. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Use sunscreen during daytime when incorporating BHA-containing products in your routine.',
    safety_notes:
      'Not suitable for sensitive or dry skin. Introduce gradually. Discontinue if irritation develops.',
  },
  {
    product_id: 'PROD004',
    product_name: 'Cream Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Shea Butter', 'Ceramides', 'Oat Extract'],
    description:
      'A creamy, low-foam cleanser formulation designed for dry, sensitive, or compromised skin. Provides a comfortable cleansing experience while supporting the skin barrier.',
    why_recommended:
      'Relevant for users seeking a non-stripping cream cleanser for dry or sensitive skin routines.',
    how_to_use:
      'Apply to dry or damp skin, gently massage, and rinse or remove with a damp cloth. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Cream cleansers are well-suited for dry or sensitised skin that may react to foam-based formulas.',
    safety_notes:
      'Patch test recommended. Avoid if any ingredient causes a known reaction.',
  },
  {
    product_id: 'PROD005',
    product_name: 'Low-pH Gentle Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Oily', 'Combination', 'Normal', 'Sensitive'],
    concerns: ['Acne & Breakouts', 'Sensitivity', 'Oiliness'],
    key_ingredients: ['Glycerin', 'Centella Asiatica', 'Betaine'],
    description:
      'A mild low-pH gel cleanser formulation suitable for most skin types. Commonly recommended in routines that include active ingredients to help maintain skin pH after cleansing.',
    why_recommended:
      'Relevant for users looking for a gentle pH-balanced cleansing option that works well alongside active skincare products.',
    how_to_use:
      'Apply to damp skin, massage gently, and rinse. Suitable for morning and evening use. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'A low-pH cleanser may help preserve the effectiveness of actives applied after cleansing.',
    safety_notes: 'Generally suitable for most skin types. Patch test recommended for sensitive skin.',
  },
  {
    product_id: 'PROD006',
    product_name: 'Micellar Cleansing Water',
    product_type: 'Cleanser',
    skin_types: ['Normal', 'Sensitive', 'Dry', 'Combination'],
    concerns: ['Sensitivity', 'Dryness', 'Redness'],
    key_ingredients: ['Micelles', 'Glycerin', 'Panthenol'],
    description:
      'A gentle micellar water formulation that removes surface impurities without rinsing. Suitable as a first-step cleanser or a gentle standalone option for sensitive skin.',
    why_recommended:
      'Relevant for sensitive skin routines or as a gentle makeup-removing step before a main cleanser.',
    how_to_use:
      'Apply to a cotton pad and gently wipe across the skin. No rinsing required for standalone use. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'For a thorough cleanse, follow with a rinse-off cleanser in the evening.',
    safety_notes: 'Generally gentle and suitable for sensitive skin. Patch test recommended.',
  },

  // ─────────────────────────────────────────────
  // SERUMS / ESSENCES
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD007',
    product_name: 'Niacinamide Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores', 'Dark Spots', 'Uneven Texture'],
    key_ingredients: ['Niacinamide', 'Zinc PCA'],
    description:
      'A lightweight serum formulation with niacinamide, commonly used in skincare routines focused on oiliness, blemish-prone skin, and uneven-looking tone.',
    why_recommended:
      'Relevant for oily and blemish-focused routines. Niacinamide is widely used in formulations designed to support the appearance of pores, oiliness, and uneven tone.',
    how_to_use:
      'Apply a few drops to clean skin before moisturiser. Follow product label instructions and introduce gradually.',
    routine: 'AM | PM',
    tips: 'Niacinamide is generally well-tolerated and can be used alongside most other active skincare ingredients.',
    safety_notes:
      'Patch test recommended when starting a new active serum. Discontinue use if significant irritation occurs.',
  },
  {
    product_id: 'PROD008',
    product_name: 'Hyaluronic Acid Hydrating Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Signs of Aging', 'Dullness', 'Sensitivity'],
    key_ingredients: ['Hyaluronic Acid', 'Sodium Hyaluronate', 'Glycerin'],
    description:
      'A hydration-focused serum formulation with hyaluronic acid, a humectant commonly used to help attract and retain moisture in the skin.',
    why_recommended:
      'Relevant for users seeking a lightweight hydrating serum. Hyaluronic acid is commonly used in routines designed to support skin comfort and hydration.',
    how_to_use:
      'Apply to slightly damp skin before moisturiser. Follow with a moisturiser to help seal in hydration. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Apply to damp skin and follow immediately with a moisturiser for best results.',
    safety_notes: 'Generally suitable for all skin types. Patch test recommended for sensitive skin.',
  },
  {
    product_id: 'PROD009',
    product_name: 'Vitamin C Brightening Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Dry'],
    concerns: ['Dark Spots', 'Dullness', 'Signs of Aging'],
    key_ingredients: ['L-Ascorbic Acid (Vitamin C)', 'Vitamin E', 'Ferulic Acid'],
    description:
      'An antioxidant serum formulation with vitamin C, commonly used in morning routines focused on uneven-looking skin tone and dull-looking skin.',
    why_recommended:
      'Relevant for users looking for a vitamin C serum option for morning routines. L-ascorbic acid is commonly used in formulations supporting the appearance of brighter-looking skin.',
    how_to_use:
      'Apply in the morning to clean skin before moisturiser and sunscreen. Follow product label instructions.',
    routine: 'AM',
    tips: 'Always follow a vitamin C serum with broad-spectrum sunscreen in the morning routine.',
    safety_notes:
      'Vitamin C formulations can oxidise over time. Store properly. Some skin types may experience mild tingling initially — patch test recommended.',
  },
  {
    product_id: 'PROD010',
    product_name: 'Azelaic Acid Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination', 'Sensitive'],
    concerns: ['Acne & Breakouts', 'Redness', 'Dark Spots', 'Uneven Texture'],
    key_ingredients: ['Azelaic Acid', 'Niacinamide'],
    description:
      'A multi-tasking serum formulation with azelaic acid, commonly used in routines focused on blemish-prone skin, uneven tone, and redness.',
    why_recommended:
      'Relevant for users seeking an active serum for blemish-prone or redness-prone skin routines. Azelaic acid is commonly used in formulations designed for sensitive, acne-prone, or uneven-tone skin.',
    how_to_use:
      'Apply to clean skin, morning or evening. Follow product label instructions and introduce gradually.',
    routine: 'AM | PM',
    tips: 'Azelaic acid is generally well-tolerated compared to many other actives and may suit sensitive skin types.',
    safety_notes:
      'Patch test recommended. Start with low frequency and increase gradually. Avoid direct eye area.',
  },
  {
    product_id: 'PROD011',
    product_name: 'Barrier Support Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Ceramides', 'Panthenol', 'Glycerin', 'Centella Asiatica'],
    description:
      'A serum formulation designed to support the skin barrier, commonly used in routines for dry, compromised, or sensitivity-prone skin.',
    why_recommended:
      'Relevant for users looking to support skin barrier function. Ceramides and panthenol are commonly used in barrier-focused skincare formulations.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Layer a barrier serum under your moisturiser for added hydration support.',
    safety_notes: 'Generally gentle and suitable for sensitive skin. Patch test recommended.',
  },
  {
    product_id: 'PROD012',
    product_name: 'Peptide Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Signs of Aging', 'Dryness', 'Dullness'],
    key_ingredients: ['Peptide Complex', 'Hyaluronic Acid', 'Niacinamide'],
    description:
      'A serum formulation containing peptides, commonly used in anti-aging routines to support the appearance of skin firmness and overall skin condition.',
    why_recommended:
      'Relevant for users looking for a peptide-based serum option. Peptides are commonly used in formulations focused on skin appearance and routine support.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Peptide serums can generally be layered with other hydrating and active ingredients.',
    safety_notes: 'Generally well-tolerated. Patch test recommended.',
  },
  {
    product_id: 'PROD013',
    product_name: 'Tranexamic Acid Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Sensitive'],
    concerns: ['Dark Spots', 'Dullness', 'Redness'],
    key_ingredients: ['Tranexamic Acid', 'Niacinamide', 'Vitamin C'],
    description:
      'A serum formulation with tranexamic acid, commonly used in routines focused on uneven-looking skin tone and post-blemish marks.',
    why_recommended:
      'Relevant for users seeking a serum option for uneven tone and dark spot-focused routines. Tranexamic acid is increasingly used in formulations supporting the appearance of more even-looking skin.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions and introduce gradually.',
    routine: 'AM | PM',
    tips: 'Pair with daily sunscreen for best results when targeting uneven skin tone.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD014',
    product_name: 'Centella Asiatica Calming Essence',
    product_type: 'Essence',
    skin_types: ['Sensitive', 'Normal', 'Dry'],
    concerns: ['Redness', 'Sensitivity', 'Dryness'],
    key_ingredients: ['Centella Asiatica', 'Madecassoside', 'Panthenol'],
    description:
      'A calming essence formulation with centella asiatica, commonly used in routines for redness-prone or sensitivity-prone skin.',
    why_recommended:
      'Relevant for users with sensitive or reactive skin looking for a gentle, calming essence. Centella asiatica is commonly used in formulations supporting the appearance of calm, comfortable skin.',
    how_to_use:
      'Apply to clean skin by gently patting in. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Centella-based essences are often suitable for post-procedure or post-irritation routines.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },

  // ─────────────────────────────────────────────
  // MOISTURIZERS
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD015',
    product_name: 'Lightweight Gel Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores', 'Dryness'],
    key_ingredients: ['Hyaluronic Acid', 'Niacinamide', 'Glycerin'],
    description:
      'A water-based gel moisturiser formulation suitable for oily and combination skin types. Provides lightweight hydration without heavy texture.',
    why_recommended:
      'Relevant for oily or combination skin routines where a non-greasy moisturiser formulation is preferred.',
    how_to_use:
      'Apply to clean skin morning and evening after serum. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Even oily skin benefits from moisturising — skipping moisturiser may lead to increased oil production.',
    safety_notes: 'Generally well-tolerated. Patch test recommended.',
  },
  {
    product_id: 'PROD016',
    product_name: 'Ceramide Barrier Cream',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Sensitivity', 'Redness', 'Signs of Aging'],
    key_ingredients: ['Ceramides NP/AP/EOP', 'Cholesterol', 'Fatty Acids', 'Glycerin'],
    description:
      'A rich barrier-supporting cream formulation with ceramides, commonly used in dry and sensitive skin routines to help support skin barrier integrity.',
    why_recommended:
      'Relevant for users with dry or compromised skin looking for a ceramide-based moisturiser. Ceramides are commonly used in formulations designed to support the skin barrier.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Ceramide creams are generally suitable for compromised or dry skin and may help with comfort during colder months.',
    safety_notes: 'Generally gentle. Patch test recommended for sensitive skin.',
  },
  {
    product_id: 'PROD017',
    product_name: 'Hydrating Cream Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Signs of Aging', 'Sensitivity'],
    key_ingredients: ['Glycerin', 'Shea Butter', 'Squalane', 'Hyaluronic Acid'],
    description:
      'A nourishing cream moisturiser formulation designed for dry and normal skin types, providing long-lasting hydration.',
    why_recommended:
      'Relevant for users seeking a richer moisturiser for dry skin routines. Shea butter and glycerin are commonly used in formulations for dry, comfortable-feeling skin.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Apply while skin is still slightly damp after serum for enhanced moisture absorption.',
    safety_notes: 'Generally suitable for dry and normal skin types. Patch test recommended.',
  },
  {
    product_id: 'PROD018',
    product_name: 'Oil-Free Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores'],
    key_ingredients: ['Niacinamide', 'Zinc PCA', 'Hyaluronic Acid'],
    description:
      'A non-comedogenic, oil-free moisturiser formulation designed for oily or acne-prone skin types.',
    why_recommended:
      'Relevant for oily or acne-prone skin routines where a lightweight, non-comedogenic moisturiser is preferred.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Look for "non-comedogenic" labels when selecting a moisturiser for oily or acne-prone skin.',
    safety_notes: 'Patch test recommended. Discontinue if breakouts increase.',
  },
  {
    product_id: 'PROD019',
    product_name: 'Sensitive Skin Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Sensitive', 'Normal', 'Dry'],
    concerns: ['Sensitivity', 'Redness', 'Dryness'],
    key_ingredients: ['Oat Extract', 'Allantoin', 'Glycerin', 'Panthenol'],
    description:
      'A fragrance-free, gentle moisturiser formulation designed for reactive and sensitive skin types.',
    why_recommended:
      'Relevant for sensitive skin routines where minimal, gentle ingredients are preferred. Oat extract and allantoin are commonly used in formulations for reactive skin.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Choose fragrance-free formulations when managing sensitive or reactive skin.',
    safety_notes: 'Patch test recommended. Avoid formulas with known irritants for sensitive skin.',
  },
  {
    product_id: 'PROD020',
    product_name: 'Rich Overnight Repair Cream',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Normal'],
    concerns: ['Dryness', 'Signs of Aging', 'Dullness'],
    key_ingredients: ['Squalane', 'Peptide Complex', 'Shea Butter', 'Hyaluronic Acid'],
    description:
      'A richer overnight moisturiser formulation designed to support skin comfort and appearance during the evening routine.',
    why_recommended:
      'Relevant for evening routines focused on hydration and skin repair support. Squalane and peptides are commonly used in overnight formulations.',
    how_to_use:
      'Apply as the final step of your evening routine. Follow product label instructions.',
    routine: 'PM',
    tips: 'Overnight moisturisers are typically richer than daytime formulations — choose based on your skin type.',
    safety_notes: 'Patch test recommended. Not typically suitable as a daytime formulation.',
  },

  // ─────────────────────────────────────────────
  // SUNSCREENS
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD021',
    product_name: 'Broad-Spectrum SPF 50 Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Dark Spots', 'Signs of Aging', 'Dullness'],
    key_ingredients: ['UV Filters (Broad-Spectrum)', 'Glycerin', 'Vitamin E'],
    description:
      'A broad-spectrum SPF 50 sunscreen formulation that helps protect the skin from UVA and UVB exposure. Suitable for daily use.',
    why_recommended:
      'Relevant for all daytime skincare routines. Daily sun protection is a foundational step in skincare.',
    how_to_use:
      'Apply generously as the final step of your morning skincare routine. Reapply approximately every 2 hours when outdoors. Follow product label instructions.',
    routine: 'AM',
    tips: 'Sun protection is one of the most important steps in any skincare routine. Apply every morning.',
    safety_notes: 'Do not rely solely on sunscreen for sun protection. Seek shade and protective clothing where appropriate.',
  },
  {
    product_id: 'PROD022',
    product_name: 'Lightweight Gel Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores'],
    key_ingredients: ['UV Filters (Broad-Spectrum)', 'Niacinamide', 'Hyaluronic Acid'],
    description:
      'A lightweight gel-textured sunscreen formulation designed for oily and combination skin types. Provides broad-spectrum protection with a non-greasy finish.',
    why_recommended:
      'Relevant for oily skin routines where a lightweight, non-comedogenic sunscreen option is preferred.',
    how_to_use:
      'Apply generously as the final step of your morning routine. Reapply every 2 hours during sun exposure. Follow product label instructions.',
    routine: 'AM',
    tips: 'Oily skin types may prefer gel or water-based sunscreen formulations over heavier cream options.',
    safety_notes: 'Patch test recommended. Choose formulas labelled non-comedogenic for oily/acne-prone skin.',
  },
  {
    product_id: 'PROD023',
    product_name: 'Sensitive Skin Mineral Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Sensitive', 'Dry'],
    concerns: ['Sensitivity', 'Redness', 'Dryness'],
    key_ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Centella Asiatica'],
    description:
      'A mineral-filter sunscreen formulation using zinc oxide and titanium dioxide, commonly recommended for sensitive and reactive skin types.',
    why_recommended:
      'Relevant for sensitive skin routines. Mineral sunscreen filters are commonly considered a suitable option for reactive or redness-prone skin.',
    how_to_use:
      'Apply generously before sun exposure and reapply every 2 hours. Follow product label instructions.',
    routine: 'AM',
    tips: 'Mineral sunscreens may leave a white cast on deeper skin tones — look for tinted mineral options where appropriate.',
    safety_notes: 'Generally well-tolerated by sensitive skin. Patch test recommended.',
  },
  {
    product_id: 'PROD024',
    product_name: 'Broad-Spectrum SPF 30+ Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Normal', 'Combination', 'Oily'],
    concerns: ['Dark Spots', 'Signs of Aging'],
    key_ingredients: ['UV Filters (Broad-Spectrum)', 'Glycerin', 'Panthenol'],
    description:
      'A broad-spectrum SPF 30 sunscreen formulation suitable for everyday use as part of a morning skincare routine.',
    why_recommended:
      'Relevant for daily daytime routines. SPF 30 is the commonly recommended minimum for daily sun protection.',
    how_to_use:
      'Apply generously as the last step of your morning routine. Reapply every 2 hours during sun exposure. Follow product label instructions.',
    routine: 'AM',
    tips: 'Higher SPF provides more protection — SPF 50 is generally recommended for extended outdoor exposure.',
    safety_notes:
      'No sunscreen blocks 100% of UV rays. Combine with shade and protective clothing for comprehensive protection.',
  },

  // ─────────────────────────────────────────────
  // TREATMENTS
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD025',
    product_name: 'Salicylic Acid Spot Treatment',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Pores', 'Oiliness', 'Uneven Texture'],
    key_ingredients: ['Salicylic Acid 2%', 'Zinc PCA'],
    description:
      'A targeted salicylic acid treatment formulation commonly used in blemish-focused skincare routines to address localised breakouts and pore congestion.',
    why_recommended:
      'Relevant for oily and blemish-prone routines. Salicylic acid is a commonly used BHA exfoliant in formulations designed to support the appearance of pores and skin texture.',
    how_to_use:
      'Apply sparingly to affected areas. Follow product label instructions. Do not apply to large areas unless directed.',
    routine: 'PM',
    tips: 'Use targeted spot treatments sparingly — applying to the entire face is not always necessary.',
    safety_notes:
      'Not recommended for sensitive or dry skin. Discontinue if irritation or excessive dryness develops. Use with sunscreen.',
  },
  {
    product_id: 'PROD026',
    product_name: 'Azelaic Acid Treatment',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination', 'Sensitive'],
    concerns: ['Acne & Breakouts', 'Redness', 'Dark Spots', 'Uneven Texture'],
    key_ingredients: ['Azelaic Acid 10–15%', 'Niacinamide'],
    description:
      'A targeted azelaic acid treatment formulation commonly used for blemish-prone, redness-prone, or uneven-tone skin routines.',
    why_recommended:
      'Relevant for users with acne-prone, redness-prone, or uneven-tone skin. Azelaic acid is commonly used in formulations designed to support the appearance of blemish-prone and sensitive skin.',
    how_to_use:
      'Apply to affected areas or the full face as needed. Introduce gradually. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Azelaic acid is generally considered one of the better-tolerated active ingredients for sensitive skin.',
    safety_notes: 'Patch test recommended. Consult a skincare professional for high-concentration formulations.',
  },
  {
    product_id: 'PROD027',
    product_name: 'Benzoyl Peroxide Acne Treatment',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts'],
    key_ingredients: ['Benzoyl Peroxide 2.5–5%'],
    description:
      'A targeted acne treatment formulation with benzoyl peroxide, commonly used in blemish-focused routines.',
    why_recommended:
      'Relevant for routines specifically targeting active breakouts. Benzoyl peroxide is commonly used in formulations for blemish-prone skin.',
    how_to_use:
      'Apply a small amount to affected areas only. Introduce gradually — begin with low frequency. Follow product label instructions closely.',
    routine: 'PM',
    tips: 'Benzoyl peroxide can bleach fabrics — use white towels and pillowcases when using BP-containing products.',
    safety_notes:
      'Can cause dryness and irritation. Not suitable for sensitive skin. Introduce very gradually. Start with a low concentration (2.5%). Discontinue if severe irritation develops.',
  },
  {
    product_id: 'PROD028',
    product_name: 'Retinol-Based Treatment Serum',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Combination', 'Oily'],
    concerns: ['Signs of Aging', 'Uneven Texture', 'Dark Spots', 'Dullness'],
    key_ingredients: ['Retinol', 'Bakuchiol', 'Squalane'],
    description:
      'A retinoid-based treatment serum formulation commonly used in evening routines focused on skin texture, fine lines, and uneven-looking skin tone.',
    why_recommended:
      'Relevant for evening routines targeting skin texture and aging concerns. Retinol is widely used in formulations focused on the appearance of skin renewal.',
    how_to_use:
      'Apply only in the evening to clean, dry skin. Begin with low concentration once or twice per week and gradually increase frequency. Follow product label instructions.',
    routine: 'PM',
    tips: 'Always use broad-spectrum sunscreen every morning when using retinol in your routine.',
    safety_notes:
      'Retinol can cause dryness, peeling, and sensitivity, especially when starting. Not suitable for sensitive or compromised skin without professional guidance. Not recommended during pregnancy — consult a healthcare professional.',
  },
  {
    product_id: 'PROD029',
    product_name: 'AHA Exfoliating Treatment',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['Glycolic Acid', 'Lactic Acid', 'Panthenol'],
    description:
      'An AHA-based exfoliating treatment formulation with glycolic or lactic acid, commonly used in routines focused on skin texture and dull-looking skin.',
    why_recommended:
      'Relevant for users targeting dull or uneven skin texture. Alpha hydroxy acids are commonly used in formulations supporting the appearance of skin brightness and texture.',
    how_to_use:
      'Apply to clean, dry skin in the evening. Start once or twice per week and increase gradually. Follow product label instructions.',
    routine: 'PM',
    tips: 'Always use sunscreen the morning after using an AHA exfoliant — AHAs increase photosensitivity.',
    safety_notes:
      'Not suitable for sensitive or reactive skin without professional guidance. Introduce gradually. Do not combine with retinoids or other strong actives without building tolerance first.',
  },
  {
    product_id: 'PROD030',
    product_name: 'Barrier Repair Treatment',
    product_type: 'Treatment',
    skin_types: ['Dry', 'Sensitive'],
    concerns: ['Sensitivity', 'Redness', 'Dryness'],
    key_ingredients: ['Ceramides', 'Fatty Acids', 'Cholesterol', 'Oat Extract'],
    description:
      'A targeted barrier repair formulation commonly used when the skin barrier is compromised, reactive, or dry. Supports the appearance of comfortable, calmer-looking skin.',
    why_recommended:
      'Relevant for routines focused on sensitive or compromised skin. Ceramide and fatty acid combinations are commonly used in formulations designed to support the skin barrier.',
    how_to_use:
      'Apply to clean skin as a targeted treatment or as a moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'When the skin barrier is compromised, simplify your routine and focus on gentle, barrier-supporting formulations before reintroducing active products.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD031',
    product_name: 'Bakuchiol Serum (Retinol Alternative)',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Signs of Aging', 'Dullness', 'Uneven Texture'],
    key_ingredients: ['Bakuchiol', 'Squalane', 'Vitamin E'],
    description:
      'A bakuchiol serum formulation commonly discussed as a gentler plant-derived alternative to retinol for aging-focused routines.',
    why_recommended:
      'Relevant for users interested in an anti-aging-focused serum that may be more suitable for sensitive skin than retinol-based formulations.',
    how_to_use:
      'Apply to clean skin before moisturiser. Can be used morning or evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Bakuchiol is generally considered more gentle than retinol and may be suitable for sensitive skin types seeking anti-aging options.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD032',
    product_name: 'Alpha Arbutin Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Dry'],
    concerns: ['Dark Spots', 'Dullness'],
    key_ingredients: ['Alpha Arbutin', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'A serum formulation containing alpha arbutin, commonly used in routines focused on the appearance of dark spots and uneven skin tone.',
    why_recommended:
      'Relevant for users seeking a serum targeting uneven-looking skin tone. Alpha arbutin is commonly used in formulations for post-mark fading and tone support.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Pair with daily sunscreen for best results when targeting uneven skin tone and dark spots.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD033',
    product_name: 'Squalane Facial Oil',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Signs of Aging', 'Sensitivity'],
    key_ingredients: ['Squalane'],
    description:
      'A squalane facial oil formulation commonly used as a lightweight oil step to support skin hydration and comfort.',
    why_recommended:
      'Relevant for dry or normal skin routines where additional oil-based hydration support is needed. Squalane is commonly used in formulations for dry, comfortable-feeling skin.',
    how_to_use:
      'Apply a few drops to clean skin, alone or mixed with moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Squalane is derived from sugarcane in many formulations and is generally suitable for most skin types, including sensitive skin.',
    safety_notes: 'Generally well-tolerated. Patch test recommended.',
  },

  // ─────────────────────────────────────────────
  // BODY / SUPPORTIVE CARE
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD034',
    product_name: 'Gentle Fragrance-Free Body Wash',
    product_type: 'Body Care',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Dryness', 'Redness'],
    key_ingredients: ['Glycerin', 'Oat Extract', 'Panthenol'],
    description:
      'A gentle, fragrance-free body wash formulation suitable for sensitive and dry body skin. Designed for daily use without stripping moisture.',
    why_recommended:
      'Relevant for sensitive body skin routines. Fragrance-free formulations are commonly recommended for reactive or dry body skin.',
    how_to_use:
      'Use daily during bathing. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Choose fragrance-free body wash formulations for sensitive or eczema-prone body skin.',
    safety_notes: 'Patch test recommended. Discontinue if irritation develops.',
  },
  {
    product_id: 'PROD035',
    product_name: 'Body Moisturiser Lotion',
    product_type: 'Body Care',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Dryness'],
    key_ingredients: ['Glycerin', 'Shea Butter', 'Vitamin E'],
    description:
      'A daily body moisturiser lotion formulation designed to support comfortable, hydrated body skin.',
    why_recommended:
      'Relevant for daily body care routines, particularly for those with dry or normal body skin.',
    how_to_use:
      'Apply to clean body skin after bathing. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Apply body moisturiser immediately after bathing while skin is still slightly damp for better absorption.',
    safety_notes: 'Patch test recommended. Avoid application to broken or irritated skin.',
  },
  {
    product_id: 'PROD036',
    product_name: 'Urea Moisturiser (10%)',
    product_type: 'Body Care',
    skin_types: ['Dry', 'Sensitive'],
    concerns: ['Dryness', 'Uneven Texture'],
    key_ingredients: ['Urea 10%', 'Glycerin', 'Ceramides'],
    description:
      'A urea-based moisturiser formulation commonly used for very dry or rough body skin. Urea is a humectant and mild keratolytic commonly used in formulations supporting skin softness and texture.',
    why_recommended:
      'Relevant for very dry or rough skin routines. Urea-based formulations are commonly used for rough, thickened, or extremely dry skin.',
    how_to_use:
      'Apply to dry body areas as needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Urea formulations are commonly used on areas such as heels, elbows, or knees prone to rough or thickened skin.',
    safety_notes:
      'Higher urea concentrations may cause initial tingling. Not typically suitable for broken or acutely irritated skin. Patch test recommended.',
  },
  {
    product_id: 'PROD037',
    product_name: 'Fragrance-Free Barrier Body Cream',
    product_type: 'Body Care',
    skin_types: ['Sensitive', 'Dry'],
    concerns: ['Sensitivity', 'Dryness', 'Redness'],
    key_ingredients: ['Ceramides', 'Petrolatum', 'Oat Extract'],
    description:
      'A thick, fragrance-free barrier cream formulation for sensitive or dry body skin. Commonly used in supportive care routines for very dry or reactive body skin.',
    why_recommended:
      'Relevant for sensitive or very dry body skin routines. Ceramide and petrolatum-based formulations are commonly used to support skin barrier integrity.',
    how_to_use:
      'Apply to affected body areas as needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Barrier creams are thicker than standard moisturisers — particularly useful for very dry or sensitive body skin areas.',
    safety_notes: 'Patch test recommended. Consult a healthcare professional for ongoing or severe dry skin conditions.',
  },

  // ─────────────────────────────────────────────
  // ADDITIONAL SERUMS / TREATMENTS
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD038',
    product_name: 'Kojic Acid Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Dry'],
    concerns: ['Dark Spots', 'Dullness'],
    key_ingredients: ['Kojic Acid', 'Glycerin', 'Niacinamide'],
    description:
      'A serum formulation with kojic acid, commonly used in routines targeting the appearance of uneven-looking skin tone and post-blemish marks.',
    why_recommended:
      'Relevant for users targeting uneven-looking skin tone. Kojic acid is commonly used in formulations supporting the appearance of more even-looking skin.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions and introduce gradually.',
    routine: 'PM',
    tips: 'Use alongside daily sunscreen for best results when targeting pigmentation.',
    safety_notes: 'Patch test recommended. Some individuals may find kojic acid irritating — introduce gradually.',
  },
  {
    product_id: 'PROD039',
    product_name: 'Lactic Acid Exfoliant',
    product_type: 'Treatment',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Uneven Texture', 'Dullness', 'Dryness'],
    key_ingredients: ['Lactic Acid', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'A lactic acid exfoliant formulation commonly used for a gentler AHA exfoliating option that also provides hydration alongside exfoliation.',
    why_recommended:
      'Relevant for users seeking a gentler exfoliating option. Lactic acid is generally considered a milder AHA suitable for dry or sensitive skin types compared to glycolic acid.',
    how_to_use:
      'Apply to clean skin in the evening. Introduce gradually — once or twice per week initially. Follow product label instructions.',
    routine: 'PM',
    tips: 'Lactic acid is generally considered more hydrating than glycolic acid, making it potentially more suitable for dry skin exfoliation.',
    safety_notes:
      'Use sunscreen the following morning. Do not combine with other exfoliating actives without building tolerance. Patch test recommended.',
  },
  {
    product_id: 'PROD040',
    product_name: 'Mandelic Acid Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Uneven Texture', 'Dark Spots'],
    key_ingredients: ['Mandelic Acid', 'Niacinamide'],
    description:
      'A mandelic acid serum formulation, commonly used as a gentler exfoliating option for blemish-prone or sensitive skin routines.',
    why_recommended:
      'Relevant for users seeking a gentler exfoliating serum option. Mandelic acid is often considered suitable for sensitive or blemish-prone skin due to its larger molecular size.',
    how_to_use:
      'Apply to clean skin in the evening. Introduce gradually. Follow product label instructions.',
    routine: 'PM',
    tips: 'Mandelic acid may be a suitable exfoliating option for skin types that find glycolic acid too strong.',
    safety_notes: 'Use sunscreen the following morning. Patch test recommended.',
  },
  {
    product_id: 'PROD041',
    product_name: 'Panthenol Hydrating Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Dryness', 'Redness', 'Sensitivity'],
    key_ingredients: ['Panthenol (Provitamin B5)', 'Glycerin', 'Allantoin'],
    description:
      'A hydrating serum formulation with panthenol (provitamin B5), commonly used in routines focused on skin comfort and hydration support.',
    why_recommended:
      'Relevant for sensitive or dry skin routines. Panthenol is widely used in formulations for its humectant and soothing properties.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Panthenol is generally well-tolerated and can be a good addition to sensitive skin routines.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD042',
    product_name: 'Green Tea Antioxidant Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Dullness', 'Acne & Breakouts'],
    key_ingredients: ['Green Tea Extract (EGCG)', 'Niacinamide', 'Hyaluronic Acid'],
    description:
      'An antioxidant serum formulation with green tea extract, commonly used in routines focused on oily skin and overall skin condition.',
    why_recommended:
      'Relevant for oily and combination skin routines. Green tea extract is commonly used in formulations for its antioxidant properties.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Antioxidant serums are generally best applied in the morning routine.',
    safety_notes: 'Generally well-tolerated. Patch test recommended.',
  },
  {
    product_id: 'PROD043',
    product_name: 'Rosehip Seed Oil',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Dark Spots', 'Signs of Aging', 'Dryness'],
    key_ingredients: ['Rosehip Seed Oil', 'Vitamin A (naturally occurring)', 'Vitamin E'],
    description:
      'A facial oil formulation with rosehip seed oil, commonly used in evening routines for dry or aging-focused skin concerns.',
    why_recommended:
      'Relevant for dry or aging-focused evening routines. Rosehip seed oil is commonly used in formulations targeting the appearance of uneven tone and dry skin.',
    how_to_use:
      'Apply a few drops to clean skin in the evening. Follow product label instructions.',
    routine: 'PM',
    tips: 'Rosehip oil can be used alone or layered under a richer moisturiser in dry skin routines.',
    safety_notes:
      'Not suitable as a sole daytime product. Patch test recommended. May not suit acne-prone skin types due to oil content.',
  },
  {
    product_id: 'PROD044',
    product_name: 'Glycolic Acid Toner',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Oily', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Pores', 'Dark Spots'],
    key_ingredients: ['Glycolic Acid 5–7%', 'Aloe Vera', 'Glycerin'],
    description:
      'A glycolic acid toner formulation commonly used as an exfoliating step in routines focused on skin texture, brightness, and pore appearance.',
    why_recommended:
      'Relevant for normal and oily skin routines targeting texture and dullness. Glycolic acid is the smallest AHA molecule and is commonly used in exfoliating formulations.',
    how_to_use:
      'Apply to clean skin with a cotton pad in the evening. Introduce gradually. Follow product label instructions.',
    routine: 'PM',
    tips: 'Do not use a glycolic acid toner on the same evening as other exfoliating actives.',
    safety_notes:
      'Not typically suitable for sensitive or dry skin. Use sunscreen the following morning. Patch test recommended.',
  },
  {
    product_id: 'PROD045',
    product_name: 'Pore-Minimising Primer Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Pores', 'Oiliness'],
    key_ingredients: ['Niacinamide', 'Silica', 'Zinc PCA'],
    description:
      'A serum formulation with niacinamide and silica, commonly used in routines targeting the appearance of visible pores and surface oiliness.',
    why_recommended:
      'Relevant for oily and combination skin routines targeting pore appearance. Niacinamide and zinc are commonly used in formulations for pore and oil control.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Pore minimising products address the appearance of pores — enlarged pores are largely determined by genetics and skin type.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD046',
    product_name: 'Calamine Soothing Lotion',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Oily', 'Combination'],
    concerns: ['Redness', 'Sensitivity', 'Acne & Breakouts'],
    key_ingredients: ['Calamine', 'Zinc Oxide', 'Glycerin'],
    description:
      'A soothing treatment formulation with calamine, commonly used for redness-prone and reactive skin to support the appearance of calmer-looking skin.',
    why_recommended:
      'Relevant for sensitive or redness-prone skin routines. Calamine and zinc oxide are commonly used in supportive formulations for reactive skin.',
    how_to_use:
      'Apply to affected areas as needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Calamine formulations can be soothing as a spot treatment or overall application for reactive skin.',
    safety_notes: 'Patch test recommended. Consult a healthcare professional for persistent or severe skin redness.',
  },
  {
    product_id: 'PROD047',
    product_name: 'Licorice Root Extract Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Sensitive'],
    concerns: ['Dark Spots', 'Redness', 'Dullness'],
    key_ingredients: ['Licorice Root Extract', 'Niacinamide', 'Hyaluronic Acid'],
    description:
      'A serum formulation with licorice root extract, commonly used in routines targeting uneven-looking skin tone and redness-prone skin.',
    why_recommended:
      'Relevant for routines targeting the appearance of uneven tone and redness. Licorice root extract is commonly used in formulations for tone-supporting skincare.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Pairing a tone-targeting serum with daily sunscreen supports best results over time.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD048',
    product_name: 'Snail Mucin Essence',
    product_type: 'Essence',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Signs of Aging', 'Dullness', 'Uneven Texture'],
    key_ingredients: ['Snail Secretion Filtrate', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'An essence formulation with snail secretion filtrate, commonly used in multi-step skincare routines for hydration and skin comfort support.',
    why_recommended:
      'Relevant for hydration and skin texture-focused routines. Snail mucin is commonly used in formulations for its humectant and skin-conditioning properties.',
    how_to_use:
      'Apply to clean skin before serum and moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Essences are typically applied after toning and before serums in a multi-step routine.',
    safety_notes: 'Not suitable for those with shellfish or snail allergies. Patch test recommended.',
  },
  {
    product_id: 'PROD049',
    product_name: 'Retinal Serum (Retinaldehyde)',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Combination'],
    concerns: ['Signs of Aging', 'Uneven Texture', 'Dullness'],
    key_ingredients: ['Retinaldehyde', 'Squalane', 'Ceramides'],
    description:
      'A retinaldehyde-based treatment serum formulation. Retinaldehyde is commonly discussed as a potent form of vitamin A that may be better tolerated than prescription retinoids for some users.',
    why_recommended:
      'Relevant for advanced anti-aging evening routines. Retinaldehyde is a form of vitamin A used in formulations for skin texture and renewal support.',
    how_to_use:
      'Apply only in the evening. Begin with low frequency and introduce very gradually. Follow product label instructions.',
    routine: 'PM',
    tips: 'Use daily sunscreen every morning when using retinaldehyde in your evening routine.',
    safety_notes:
      'Can cause irritation, peeling, and dryness. Not suitable for sensitive or dry skin without professional guidance. Not recommended during pregnancy — consult a healthcare professional.',
  },
  {
    product_id: 'PROD050',
    product_name: 'Vitamin B5 Healing Gel',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness'],
    key_ingredients: ['Panthenol (Vitamin B5)', 'Centella Asiatica', 'Glycerin'],
    description:
      'A panthenol-based healing gel formulation commonly used to support the appearance of irritated or compromised skin in supportive skincare routines.',
    why_recommended:
      'Relevant for routines focused on soothing and supporting sensitive or compromised skin. Panthenol is widely used in formulations for its humectant and calming properties.',
    how_to_use:
      'Apply to clean skin as needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Vitamin B5 gels can be used as a simple, minimal-ingredient step when the skin is reactive or irritated.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },

  // ── CLEANSERS (gap fill) ──
  {
    product_id: 'PROD051',
    product_name: 'Gentle Daily Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Dryness', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Glycerin', 'Panthenol', 'Amino Acids'],
    description:
      'A simple, everyday cleanser formulation suitable for most skin types. Designed for users who want a straightforward daily cleansing step without harsh surfactants.',
    why_recommended:
      'Relevant for beginners or anyone seeking a basic daily cleanser that works across common skin types.',
    how_to_use:
      'Apply to damp skin, massage gently, and rinse with lukewarm water. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'A gentle daily cleanser is often enough for simple morning and evening routines.',
    safety_notes: 'Patch test recommended when trying any new cleanser.',
  },
  {
    product_id: 'PROD052',
    product_name: 'Sensitive Skin Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Oat Extract', 'Allantoin', 'Glycerin', 'Ceramides'],
    description:
      'A fragrance-free cleanser formulation specifically designed for reactive and easily irritated skin. Minimises potential irritants while effectively removing daily buildup.',
    why_recommended:
      'Relevant for sensitive skin routines where a dedicated, minimal-ingredient cleanser is preferred over general formulas.',
    how_to_use:
      'Apply to damp skin using gentle circular motions, then rinse. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Look for fragrance-free and low-foam formulas when managing sensitive skin.',
    safety_notes: 'Patch test recommended. Discontinue if stinging or redness increases.',
  },
  {
    product_id: 'PROD053',
    product_name: 'Oil Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Squalane', 'Vitamin E', 'Grape Seed Oil'],
    description:
      'An oil-based cleanser formulation used as a first cleanse to dissolve sunscreen, makeup, and surface oil without stripping the skin.',
    why_recommended:
      'Relevant for double-cleansing routines or dry skin types that benefit from oil-based cleansing before a water-based cleanser.',
    how_to_use:
      'Apply to dry skin, massage gently, then emulsify with water and rinse. Follow with a second cleanser if desired. Follow product label instructions.',
    routine: 'PM',
    tips: 'Oil cleansing can be especially helpful for removing sunscreen and long-wear makeup in the evening.',
    safety_notes: 'Patch test recommended. Avoid if you have known allergies to listed plant oils.',
  },
  {
    product_id: 'PROD054',
    product_name: 'Barrier-Support Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Barrier Support', 'Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Ceramides', 'Cholesterol', 'Fatty Acids', 'Panthenol'],
    description:
      'A barrier-focused cleanser formulation that cleanses while supporting the skin moisture barrier. Suitable for compromised or dryness-prone skin.',
    why_recommended:
      'Relevant when the skin barrier needs extra support during cleansing, such as after over-exfoliation or during seasonal dryness.',
    how_to_use:
      'Apply to damp skin, massage gently, and rinse. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Pair with a barrier-support moisturiser for a cohesive routine when skin feels reactive or tight after cleansing.',
    safety_notes: 'Generally gentle. Patch test recommended for sensitive skin.',
  },
  {
    product_id: 'PROD055',
    product_name: 'Hydrating Gel Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Combination', 'Normal', 'Oily', 'Dry'],
    concerns: ['Dehydration', 'Dryness', 'Oiliness'],
    key_ingredients: ['Hyaluronic Acid', 'Glycerin', 'Aloe Vera'],
    description:
      'A non-foaming gel cleanser that provides hydration during cleansing. Suitable for combination and dehydrated skin that needs moisture without heavy residue.',
    why_recommended:
      'Relevant for combination or dehydrated skin that finds foaming cleansers too drying but still wants a lightweight gel texture.',
    how_to_use:
      'Massage onto damp skin and rinse thoroughly. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Hydrating gel cleansers can suit skin that feels tight after foaming formulas.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD056',
    product_name: 'Amino Acid Gentle Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Dryness', 'Redness', 'Barrier Support'],
    key_ingredients: ['Amino Acid Surfactants', 'Glycerin', 'Betaine'],
    description:
      'A mild amino acid-based cleanser formulation that produces a soft lather while maintaining skin comfort. Commonly used in gentle skincare routines.',
    why_recommended:
      'Relevant for users seeking a gentle cleanser with amino acid surfactants, which are often considered milder than traditional foaming agents.',
    how_to_use:
      'Lather with water, apply to damp skin, and rinse. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Amino acid cleansers are a popular choice for sensitive-skin routines in many regions.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD057',
    product_name: 'Purifying Clay Cleanser',
    product_type: 'Cleanser',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Kaolin Clay', 'Bentonite', 'Niacinamide', 'Glycerin'],
    description:
      'A clay-based cleanser formulation that helps absorb excess surface oil while cleansing. Suitable for oily and combination skin types.',
    why_recommended:
      'Relevant for oily skin routines where a clay cleanser can help manage surface oiliness without a separate mask step.',
    how_to_use:
      'Apply to damp skin, massage briefly, and rinse. Use as directed on the product label — typically not daily for all skin types.',
    routine: 'PM',
    tips: 'Clay cleansers may be best used a few times per week rather than twice daily for some users.',
    safety_notes: 'Can be drying. Not recommended for dry or sensitive skin. Patch test recommended.',
  },
  {
    product_id: 'PROD058',
    product_name: 'Centella Cleansing Balm',
    product_type: 'Cleanser',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Centella Asiatica', 'Ceramides', 'Shea Butter'],
    description:
      'A balm-to-oil cleanser with centella asiatica for sensitive skin double cleansing. Melts away makeup and sunscreen while supporting calm-looking skin.',
    why_recommended:
      'Relevant for sensitive skin users who want the benefits of balm cleansing with soothing centella ingredients.',
    how_to_use:
      'Massage onto dry skin until balm melts, add water to emulsify, then rinse. Follow product label instructions.',
    routine: 'PM',
    tips: 'Balm cleansers work well as the first step in a double-cleanse routine.',
    safety_notes: 'Patch test recommended. Avoid if allergic to any balm base ingredients.',
  },

  // ── ESSENCES / TONERS ──
  {
    product_id: 'PROD059',
    product_name: 'Hydrating Facial Toner',
    product_type: 'Essence',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dehydration', 'Dryness', 'Dullness', 'Barrier Support'],
    key_ingredients: ['Hyaluronic Acid', 'Glycerin', 'Panthenol'],
    description:
      'A lightweight hydrating toner formulation applied after cleansing to replenish moisture before serums and moisturiser.',
    why_recommended:
      'Relevant for dehydrated or dry skin routines where an extra hydration step after cleansing supports overall skin comfort.',
    how_to_use:
      'Apply to clean skin with hands or a cotton pad. Follow with serum and moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Applying toner to slightly damp skin can help humectants work more effectively.',
    safety_notes: 'Generally suitable for most skin types. Patch test recommended for sensitive skin.',
  },
  {
    product_id: 'PROD060',
    product_name: 'Niacinamide Balancing Toner',
    product_type: 'Essence',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts', 'Dark Spots'],
    key_ingredients: ['Niacinamide', 'Zinc PCA', 'Glycerin'],
    description:
      'A balancing toner formulation with niacinamide for oily and combination skin. Helps prep skin before targeted treatments.',
    why_recommended:
      'Relevant for oily and combination skin routines seeking a toner step focused on oil balance and pore appearance.',
    how_to_use:
      'Apply to clean skin after cleansing. Follow with moisturiser and sunscreen in the morning. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Niacinamide toners can complement (not replace) a dedicated niacinamide serum in some routines.',
    safety_notes: 'Patch test recommended. Introduce gradually if new to niacinamide.',
  },
  {
    product_id: 'PROD061',
    product_name: 'Centella Soothing Toner',
    product_type: 'Essence',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Redness', 'Sensitivity', 'Barrier Support', 'Dryness'],
    key_ingredients: ['Centella Asiatica', 'Madecassoside', 'Panthenol', 'Glycerin'],
    description:
      'A soothing toner formulation with centella asiatica for redness-prone and sensitive skin. Provides a calming hydration step after cleansing.',
    why_recommended:
      'Relevant for sensitive or redness-prone routines where a centella-based toner adds a gentle soothing step.',
    how_to_use:
      'Pat onto clean skin with hands or a soft cotton pad. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Centella toners are commonly used when skin feels reactive or after sun exposure.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD062',
    product_name: 'Barrier Repair Essence',
    product_type: 'Essence',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Barrier Support', 'Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Ceramides', 'Cholesterol', 'Fatty Acids', 'Panthenol'],
    description:
      'A barrier-focused essence formulation with ceramides and lipids to support skin barrier integrity after cleansing.',
    why_recommended:
      'Relevant for routines prioritising barrier repair, especially when skin feels compromised or overly dry.',
    how_to_use:
      'Apply to clean skin before serum and moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Layer barrier essences under ceramide moisturisers for complementary barrier support.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD063',
    product_name: 'pH-Balancing Hydrating Toner',
    product_type: 'Essence',
    skin_types: ['Normal', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Sensitivity', 'Dehydration', 'Acne & Breakouts'],
    key_ingredients: ['Betaine', 'Glycerin', 'Centella Asiatica'],
    description:
      'A pH-balanced hydrating toner formulation designed to restore skin comfort after cleansing and before active products.',
    why_recommended:
      'Relevant for routines that include actives, where maintaining skin pH after cleansing may support overall routine tolerance.',
    how_to_use:
      'Apply to clean skin immediately after cleansing. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'pH-balancing toners are often used in routines with acids or retinoids.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD064',
    product_name: 'Oil-Control Clarifying Toner',
    product_type: 'Essence',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Witch Hazel', 'Niacinamide', 'Zinc PCA', 'Glycerin'],
    description:
      'A clarifying toner formulation for oily skin that helps remove residual impurities after cleansing while supporting oil balance.',
    why_recommended:
      'Relevant for oily skin routines where a clarifying toner step helps manage shine and pore appearance.',
    how_to_use:
      'Apply to clean skin with a cotton pad or pat in with hands. Follow with moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Avoid over-using clarifying toners if skin feels tight or stripped.',
    safety_notes: 'Can be drying. Not recommended for dry or sensitive skin. Patch test recommended.',
  },
  {
    product_id: 'PROD065',
    product_name: 'Fermented Hydrating Essence',
    product_type: 'Essence',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dehydration', 'Dullness', 'Dryness', 'Signs of Aging'],
    key_ingredients: ['Galactomyces Ferment', 'Hyaluronic Acid', 'Niacinamide'],
    description:
      'A fermented essence formulation that provides lightweight hydration and supports the appearance of smoother, more radiant-looking skin.',
    why_recommended:
      'Relevant for users interested in fermented skincare ingredients for hydration and overall skin appearance.',
    how_to_use:
      'Pat onto clean skin after toner (if used) and before serum. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Fermented essences are typically applied early in a routine for maximum absorption.',
    safety_notes: 'Patch test recommended. Discontinue if irritation occurs.',
  },
  {
    product_id: 'PROD066',
    product_name: 'Beta-Glucan Hydrating Essence',
    product_type: 'Essence',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Dehydration', 'Sensitivity', 'Redness', 'Barrier Support'],
    key_ingredients: ['Beta-Glucan', 'Hyaluronic Acid', 'Panthenol'],
    description:
      'A hydrating essence with beta-glucan, a polysaccharide commonly used in formulations for sensitive and dehydrated skin.',
    why_recommended:
      'Relevant for sensitive or dehydrated skin seeking a soothing hydration step beyond basic hyaluronic acid.',
    how_to_use:
      'Apply to clean skin and pat in gently. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Beta-glucan is often considered soothing and may suit reactive skin better than some other humectants.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD067',
    product_name: 'Combination Skin Rebalancing Toner',
    product_type: 'Essence',
    skin_types: ['Combination', 'Normal'],
    concerns: ['Oiliness', 'Dryness', 'Dehydration', 'Pores'],
    key_ingredients: ['Niacinamide', 'Hyaluronic Acid', 'Green Tea Extract'],
    description:
      'A rebalancing toner formulation designed for combination skin that needs hydration in dry areas and oil control in the T-zone.',
    why_recommended:
      'Relevant specifically for combination skin routines that need both hydration and oil balance in one toner step.',
    how_to_use:
      'Apply to clean skin, focusing on areas as needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Combination skin may benefit from applying richer products to dry areas and lighter products to the T-zone.',
    safety_notes: 'Patch test recommended.',
  },

  // ── SERUMS (gap fill) ──
  {
    product_id: 'PROD068',
    product_name: 'Daily Hydrating Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Dry', 'Combination', 'Sensitive', 'Oily'],
    concerns: ['Dehydration', 'Dryness', 'Dullness', 'Barrier Support'],
    key_ingredients: ['Hyaluronic Acid', 'Glycerin', 'Panthenol'],
    description:
      'A straightforward hydrating serum for everyday use. Suitable for users who want a simple hydration boost without active ingredients.',
    why_recommended:
      'Relevant for beginners or anyone building a basic routine who needs a simple, well-tolerated hydrating serum.',
    how_to_use:
      'Apply a few drops to clean, slightly damp skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'A basic hydrating serum pairs well with most other skincare products.',
    safety_notes: 'Generally suitable for all skin types. Patch test recommended.',
  },
  {
    product_id: 'PROD069',
    product_name: 'Dehydration Recovery Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Combination', 'Normal', 'Oily'],
    concerns: ['Dehydration', 'Dryness', 'Dullness', 'Barrier Support'],
    key_ingredients: ['Sodium Hyaluronate', 'Panthenol', 'Aloe Vera', 'Glycerin'],
    description:
      'A targeted serum formulation for dehydrated skin that lacks water (not oil). Helps replenish moisture levels and improve skin comfort.',
    why_recommended:
      'Relevant when skin feels tight, looks dull, or shows fine dehydration lines despite using moisturiser — a sign of water loss rather than oil deficiency.',
    how_to_use:
      'Apply to damp skin before moisturiser. Can be layered under richer products. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Dehydrated skin often benefits from layering humectant serums under occlusive moisturisers.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD070',
    product_name: 'Combination Skin Balancing Serum',
    product_type: 'Serum',
    skin_types: ['Combination', 'Normal'],
    concerns: ['Oiliness', 'Dryness', 'Dehydration', 'Pores'],
    key_ingredients: ['Niacinamide', 'Hyaluronic Acid', 'Zinc PCA'],
    description:
      'A dual-action serum formulation balancing hydration for dry areas and oil control for the T-zone on combination skin.',
    why_recommended:
      'Relevant specifically for combination skin that needs both moisture and oil management in a single serum step.',
    how_to_use:
      'Apply to clean skin, adjusting amount by area if needed. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Apply more product to dry cheek areas and less to the oily T-zone if your skin varies significantly.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD071',
    product_name: 'Copper Peptide Firming Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Signs of Aging', 'Dullness', 'Uneven Texture'],
    key_ingredients: ['Copper Peptides (GHK-Cu)', 'Hyaluronic Acid', 'Squalane'],
    description:
      'A peptide serum formulation with copper peptides, commonly used in anti-aging routines focused on skin firmness and overall appearance.',
    why_recommended:
      'Relevant for users seeking peptide-based anti-aging options beyond standard retinol or bakuchiol formulations.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Copper peptides may not combine well with strong acids or vitamin C in the same routine — introduce one active at a time.',
    safety_notes: 'Patch test recommended. Avoid combining with strong acids initially.',
  },
  {
    product_id: 'PROD072',
    product_name: 'Resveratrol Antioxidant Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Dry', 'Combination', 'Sensitive'],
    concerns: ['Signs of Aging', 'Dullness', 'Redness'],
    key_ingredients: ['Resveratrol', 'Vitamin E', 'Ferulic Acid'],
    description:
      'An antioxidant serum with resveratrol for environmental protection and support of overall skin appearance in morning routines.',
    why_recommended:
      'Relevant for users seeking antioxidant protection beyond vitamin C, especially those who find L-ascorbic acid irritating.',
    how_to_use:
      'Apply in the morning to clean skin before moisturiser and sunscreen. Follow product label instructions.',
    routine: 'AM',
    tips: 'Antioxidant serums are generally best used in the morning to support daytime environmental protection.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD073',
    product_name: 'PHA Gentle Exfoliating Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Uneven Texture', 'Dullness', 'Dryness', 'Sensitivity'],
    key_ingredients: ['Gluconolactone (PHA)', 'Lactobionic Acid', 'Hyaluronic Acid'],
    description:
      'A PHA-based exfoliating serum formulation offering gentler exfoliation than AHAs or BHAs, with added hydration.',
    why_recommended:
      'Relevant for sensitive or dry skin types that want texture improvement without the intensity of glycolic or salicylic acid.',
    how_to_use:
      'Apply in the evening to clean skin. Start once or twice weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'PHAs are generally considered gentler exfoliants suitable for sensitive skin compared to AHAs and BHAs.',
    safety_notes: 'Use sunscreen during daytime. Patch test recommended. Introduce gradually.',
  },
  {
    product_id: 'PROD074',
    product_name: 'Beta-Glucan Soothing Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Beta-Glucan', 'Panthenol', 'Centella Asiatica', 'Allantoin'],
    description:
      'A soothing serum with beta-glucan for reactive skin that needs calming support alongside hydration.',
    why_recommended:
      'Relevant for sensitive skin routines where soothing ingredients are prioritised over active treatments.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Soothing serums can be helpful when reintroducing actives after a skin barrier recovery period.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD075',
    product_name: 'Ectoin Protective Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Barrier Support', 'Dehydration'],
    key_ingredients: ['Ectoin', 'Hyaluronic Acid', 'Panthenol'],
    description:
      'A protective serum with ectoin, an ingredient commonly used in formulations for sensitive and environmentally stressed skin.',
    why_recommended:
      'Relevant for sensitive skin exposed to pollution, temperature changes, or other environmental stressors.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Ectoin is often used in formulations designed for urban or pollution-exposed skin.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD076',
    product_name: 'Gentle Vitamin C Derivative Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Normal', 'Dry', 'Combination'],
    concerns: ['Dark Spots', 'Dullness', 'Signs of Aging'],
    key_ingredients: ['Sodium Ascorbyl Phosphate', 'Vitamin E', 'Ferulic Acid'],
    description:
      'A vitamin C derivative serum (SAP) that offers antioxidant benefits with typically less irritation than L-ascorbic acid formulations.',
    why_recommended:
      'Relevant for users who want vitamin C benefits but find pure L-ascorbic acid too irritating or unstable.',
    how_to_use:
      'Apply in the morning to clean skin before moisturiser and sunscreen. Follow product label instructions.',
    routine: 'AM',
    tips: 'Vitamin C derivatives are generally more stable and gentler than L-ascorbic acid.',
    safety_notes: 'Patch test recommended. Always follow with sunscreen in the morning.',
  },
  {
    product_id: 'PROD077',
    product_name: 'N-Acetyl Glucosamine Brightening Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Combination', 'Dry', 'Sensitive'],
    concerns: ['Dark Spots', 'Dullness', 'Uneven Texture'],
    key_ingredients: ['N-Acetyl Glucosamine', 'Niacinamide', 'Hyaluronic Acid'],
    description:
      'A brightening serum with N-acetyl glucosamine, commonly paired with niacinamide in formulations targeting uneven skin tone.',
    why_recommended:
      'Relevant for users seeking tone-evening options beyond alpha arbutin or kojic acid, with generally good tolerance.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Pair with daily sunscreen when targeting uneven skin tone.',
    safety_notes: 'Patch test recommended. Generally well-tolerated.',
  },
  {
    product_id: 'PROD078',
    product_name: 'Succinic Acid Blemish Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination', 'Sensitive'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Redness'],
    key_ingredients: ['Succinic Acid', 'Niacinamide', 'Zinc PCA'],
    description:
      'A blemish-focused serum with succinic acid, a gentler alternative sometimes used in formulations for acne-prone and sensitive skin.',
    why_recommended:
      'Relevant for blemish-prone skin that may not tolerate stronger acids like salicylic or benzoyl peroxide.',
    how_to_use:
      'Apply to clean skin, focusing on breakout-prone areas. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Succinic acid is generally considered milder than many traditional blemish treatments.',
    safety_notes: 'Patch test recommended. Introduce gradually.',
  },
  {
    product_id: 'PROD079',
    product_name: 'Allantoin Soothing Serum',
    product_type: 'Serum',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Allantoin', 'Panthenol', 'Glycerin', 'Oat Extract'],
    description:
      'A minimal-ingredient soothing serum with allantoin for reactive skin needing gentle daily support.',
    why_recommended:
      'Relevant for highly reactive skin that needs a very simple, soothing serum without actives.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Allantoin is commonly used in formulations for its skin-conditioning properties.',
    safety_notes: 'Generally very gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD080',
    product_name: 'Multi-Weight Hyaluronic Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Dehydration', 'Dryness', 'Signs of Aging'],
    key_ingredients: ['Hyaluronic Acid (Multi-Molecular Weight)', 'Sodium Hyaluronate', 'Panthenol'],
    description:
      'A hyaluronic acid serum with multiple molecular weights for hydration at different skin depths.',
    why_recommended:
      'Relevant for users who want enhanced hydration beyond a single-weight hyaluronic acid formula.',
    how_to_use:
      'Apply to damp skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Multi-weight HA serums aim to hydrate both surface and deeper skin layers.',
    safety_notes: 'Patch test recommended. Apply to damp skin for best results.',
  },
  {
    product_id: 'PROD081',
    product_name: 'Ceramide Niacinamide Dual Serum',
    product_type: 'Serum',
    skin_types: ['Combination', 'Normal', 'Oily', 'Dry'],
    concerns: ['Barrier Support', 'Oiliness', 'Dehydration', 'Pores'],
    key_ingredients: ['Ceramides', 'Niacinamide', 'Hyaluronic Acid'],
    description:
      'A dual-action serum combining barrier-support ceramides with oil-balancing niacinamide for comprehensive routine support.',
    why_recommended:
      'Relevant for users who want both barrier support and oil control in one serum step.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'This combination addresses both barrier health and oil balance — two common concerns in one step.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD082',
    product_name: 'CoQ10 Antioxidant Defense Serum',
    product_type: 'Serum',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Signs of Aging', 'Dullness', 'Dryness'],
    key_ingredients: ['Coenzyme Q10 (Ubiquinone)', 'Vitamin E', 'Squalane'],
    description:
      'An antioxidant serum with coenzyme Q10 for aging-focused routines and support against environmental oxidative stress.',
    why_recommended:
      'Relevant for anti-aging routines seeking antioxidant options beyond vitamin C and green tea.',
    how_to_use:
      'Apply in the morning or evening to clean skin. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'CoQ10 levels in skin naturally decline with age — topical formulations may support overall skin appearance.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD083',
    product_name: 'Oil-Control Mattifying Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Niacinamide', 'Zinc PCA', 'Silica', 'Kaolin'],
    description:
      'A mattifying serum formulation designed to reduce the appearance of surface oil and shine throughout the day.',
    why_recommended:
      'Relevant for oily skin users who need dedicated oil control beyond a standard niacinamide serum.',
    how_to_use:
      'Apply to clean skin in the morning before moisturiser and sunscreen. Follow product label instructions.',
    routine: 'AM',
    tips: 'Mattifying serums work best under lightweight, oil-free moisturisers and gel sunscreens.',
    safety_notes: 'Patch test recommended. Not recommended for dry skin.',
  },
  {
    product_id: 'PROD084',
    product_name: 'Collagen Support Peptide Serum',
    product_type: 'Serum',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Signs of Aging', 'Dryness', 'Dullness'],
    key_ingredients: ['Matrixyl (Peptide Complex)', 'Hyaluronic Acid', 'Ceramides'],
    description:
      'A collagen-support peptide serum focused on the appearance of skin firmness and elasticity in aging routines.',
    why_recommended:
      'Relevant for users seeking peptide-based firming support as an alternative or complement to retinol.',
    how_to_use:
      'Apply to clean skin before moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Peptide serums can generally be used alongside retinol when introduced gradually.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD085',
    product_name: 'Tea Tree Clarifying Serum',
    product_type: 'Serum',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores'],
    key_ingredients: ['Tea Tree Extract', 'Niacinamide', 'Zinc PCA'],
    description:
      'A clarifying serum with tea tree extract for blemish-prone and oily skin routines.',
    why_recommended:
      'Relevant for oily, acne-prone routines seeking a natural-leaning clarifying ingredient alongside niacinamide.',
    how_to_use:
      'Apply to clean skin, focusing on breakout-prone areas. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Tea tree is commonly used in blemish-focused formulations — patch test first as some individuals are sensitive to it.',
    safety_notes: 'Patch test essential. Discontinue if irritation occurs. Avoid undiluted tea tree oil on skin.',
  },

  // ── MOISTURIZERS (gap fill) ──
  {
    product_id: 'PROD086',
    product_name: 'Daily Hydrating Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Normal', 'Dry', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Sensitivity', 'Barrier Support'],
    key_ingredients: ['Glycerin', 'Hyaluronic Acid', 'Squalane'],
    description:
      'An everyday moisturiser for daily hydration without heavy texture. A straightforward option for basic skincare routines.',
    why_recommended:
      'Relevant for beginners or anyone needing a reliable daily moisturiser without specialised actives.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'A daily moisturiser is a core step in any routine — apply even if your skin feels oily in some areas.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD087',
    product_name: 'Lightweight Everyday Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Dehydration', 'Acne & Breakouts'],
    key_ingredients: ['Hyaluronic Acid', 'Glycerin', 'Aloe Vera'],
    description:
      'A featherlight moisturiser that hydrates without adding heaviness. Ideal for users who dislike rich cream textures.',
    why_recommended:
      'Relevant for oily or combination skin users who want hydration without a greasy finish.',
    how_to_use:
      'Apply a thin layer to clean skin. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Lightweight moisturisers can be layered under sunscreen without feeling heavy.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD088',
    product_name: 'Combination Skin Gel-Cream',
    product_type: 'Moisturizer',
    skin_types: ['Combination', 'Normal'],
    concerns: ['Oiliness', 'Dryness', 'Dehydration', 'Pores'],
    key_ingredients: ['Niacinamide', 'Hyaluronic Acid', 'Ceramides'],
    description:
      'A gel-cream moisturiser balancing lightweight texture with adequate hydration for combination skin types.',
    why_recommended:
      'Relevant specifically for combination skin that needs a moisturiser addressing both oily T-zone and dry cheek areas.',
    how_to_use:
      'Apply to clean skin, adjusting amount by facial area. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Gel-cream textures often suit combination skin better than heavy creams or very light gels alone.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD089',
    product_name: 'Basic Barrier Cream',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Barrier Support', 'Dryness', 'Sensitivity', 'Redness'],
    key_ingredients: ['Ceramides', 'Petrolatum', 'Glycerin', 'Panthenol'],
    description:
      'A no-frills barrier cream for skin that needs straightforward protection and moisture. Suitable for compromised or reactive skin.',
    why_recommended:
      'Relevant for users prioritising barrier repair with a simple, effective moisturiser without unnecessary additives.',
    how_to_use:
      'Apply to clean skin as the final moisturising step. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'When skin is compromised, a basic barrier cream may be all you need until skin recovers.',
    safety_notes: 'Generally gentle. Patch test recommended.',
  },
  {
    product_id: 'PROD090',
    product_name: 'Probiotic Soothing Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Barrier Support', 'Dryness'],
    key_ingredients: ['Probiotics (Lactobacillus Ferment)', 'Prebiotics', 'Ceramides', 'Oat Extract'],
    description:
      'A moisturiser with probiotic and prebiotic ingredients to support the skin microbiome and comfort for sensitive skin.',
    why_recommended:
      'Relevant for sensitive skin routines interested in microbiome-supporting skincare formulations.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Probiotic skincare is an emerging area — results vary and consistency matters.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD091',
    product_name: 'Triple Ceramide Rich Cream',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Barrier Support', 'Signs of Aging', 'Sensitivity'],
    key_ingredients: ['Ceramides NP/AP/EOP', 'Cholesterol', 'Fatty Acids', 'Shea Butter'],
    description:
      'A rich cream with three ceramide types plus cholesterol and fatty acids — the lipid combination commonly used in advanced barrier repair formulations.',
    why_recommended:
      'Relevant for very dry or barrier-compromised skin needing intensive lipid replenishment.',
    how_to_use:
      'Apply generously to clean skin, especially in the evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'The ceramide-cholesterol-fatty acid ratio mimics the skin natural lipid structure.',
    safety_notes: 'Patch test recommended. May feel heavy for oily skin types.',
  },
  {
    product_id: 'PROD092',
    product_name: 'Water Cream Lightweight Moisturizer',
    product_type: 'Moisturizer',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Dehydration', 'Pores'],
    key_ingredients: ['Hyaluronic Acid', 'Glycerin', 'Dimethicone'],
    description:
      'A water-cream moisturiser that bursts into a lightweight, fresh texture on application. Provides hydration without occlusive heaviness.',
    why_recommended:
      'Relevant for oily skin users who want a moisturiser that feels weightless yet provides adequate hydration.',
    how_to_use:
      'Apply to clean skin and allow to absorb. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Water creams are popular in oily-skin routines for their fresh, non-greasy finish.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD093',
    product_name: 'Dry Skin Intensive Cream',
    product_type: 'Moisturizer',
    skin_types: ['Dry', 'Normal'],
    concerns: ['Dryness', 'Dehydration', 'Signs of Aging', 'Barrier Support'],
    key_ingredients: ['Shea Butter', 'Squalane', 'Ceramides', 'Hyaluronic Acid'],
    description:
      'An intensive cream moisturiser for persistently dry skin that needs more than a standard lotion.',
    why_recommended:
      'Relevant for very dry skin types or seasonal dryness that requires richer, more occlusive hydration.',
    how_to_use:
      'Apply generously to clean skin, especially in the evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Very dry skin may benefit from applying this cream over a hydrating serum on damp skin.',
    safety_notes: 'Patch test recommended. May be too rich for oily skin.',
  },
  {
    product_id: 'PROD094',
    product_name: 'Niacinamide Hydrating Gel-Cream',
    product_type: 'Moisturizer',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Pores', 'Dehydration', 'Dark Spots'],
    key_ingredients: ['Niacinamide', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'A gel-cream moisturiser with niacinamide for oil balance and hydration in one step.',
    why_recommended:
      'Relevant for users who want niacinamide benefits in their moisturiser rather than a separate serum.',
    how_to_use:
      'Apply to clean skin morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'If you already use a niacinamide serum, check total niacinamide exposure across your routine.',
    safety_notes: 'Patch test recommended.',
  },

  // ── SUNSCREENS (gap fill) ──
  {
    product_id: 'PROD095',
    product_name: 'Daily Sunscreen SPF 50',
    product_type: 'Sunscreen',
    skin_types: ['Normal', 'Dry', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Dark Spots', 'Signs of Aging', 'Dullness', 'Redness'],
    key_ingredients: ['UV Filters (Broad-Spectrum SPF 50)', 'Glycerin', 'Panthenol'],
    description:
      'A straightforward daily sunscreen for everyday UV protection. Suitable for most skin types as a basic morning routine final step.',
    why_recommended:
      'Relevant for beginners or anyone needing a simple, daily SPF 50 option without specialised features.',
    how_to_use:
      'Apply generously as the last step of your morning routine. Reapply every 2 hours during sun exposure. Follow product label instructions.',
    routine: 'AM',
    tips: 'Daily sunscreen is the single most impactful step for long-term skin health.',
    safety_notes: 'Reapply as directed. Sunscreen alone does not provide complete sun protection.',
  },
  {
    product_id: 'PROD096',
    product_name: 'Hydrating Sunscreen Lotion',
    product_type: 'Sunscreen',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Sensitivity', 'Dark Spots'],
    key_ingredients: ['UV Filters (Broad-Spectrum)', 'Hyaluronic Acid', 'Ceramides', 'Glycerin'],
    description:
      'A hydrating sunscreen lotion that combines UV protection with moisture-supporting ingredients for dry skin types.',
    why_recommended:
      'Relevant for dry skin users who find standard sunscreens too drying or tight-feeling.',
    how_to_use:
      'Apply generously in the morning as the final skincare step. Follow product label instructions.',
    routine: 'AM',
    tips: 'Hydrating sunscreens can reduce the need for a separate moisturiser in the morning for some dry skin types.',
    safety_notes: 'Patch test recommended. Reapply every 2 hours during sun exposure.',
  },
  {
    product_id: 'PROD097',
    product_name: 'Matte Finish Oil-Control Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts', 'Dark Spots'],
    key_ingredients: ['UV Filters (Broad-Spectrum SPF 50)', 'Silica', 'Niacinamide', 'Zinc PCA'],
    description:
      'A matte-finish sunscreen designed for oily skin that provides SPF 50 protection without adding shine.',
    why_recommended:
      'Relevant for oily skin users who struggle to find sunscreens that do not increase surface oiliness.',
    how_to_use:
      'Apply as the final morning step. Reapply as directed. Follow product label instructions.',
    routine: 'AM',
    tips: 'Matte sunscreens can double as a primer under makeup for oily skin.',
    safety_notes: 'Patch test recommended. Choose non-comedogenic formulas for acne-prone skin.',
  },
  {
    product_id: 'PROD098',
    product_name: 'Tinted Mineral Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Redness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Iron Oxides (Tint)'],
    description:
      'A tinted mineral sunscreen that provides broad-spectrum protection while helping to even the appearance of skin tone and reduce white cast.',
    why_recommended:
      'Relevant for mineral sunscreen users who experience white cast, or those wanting light coverage with sun protection.',
    how_to_use:
      'Apply evenly as the final morning step. Reapply every 2 hours. Follow product label instructions.',
    routine: 'AM',
    tips: 'Tinted mineral sunscreens can help offset the white cast common with untinted mineral formulas.',
    safety_notes: 'Patch test recommended. Choose a tint shade appropriate for your skin tone where possible.',
  },
  {
    product_id: 'PROD099',
    product_name: 'Fragrance-Free Daily Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Redness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['UV Filters (Broad-Spectrum SPF 50)', 'Glycerin', 'Allantoin'],
    description:
      'A fragrance-free daily sunscreen formulated for sensitive skin that reacts to scented products.',
    why_recommended:
      'Relevant for sensitive skin routines where fragrance-free sun protection is essential.',
    how_to_use:
      'Apply generously every morning. Reapply during extended sun exposure. Follow product label instructions.',
    routine: 'AM',
    tips: 'Fragrance is a common irritant — fragrance-free sunscreens are widely recommended for reactive skin.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD100',
    product_name: 'Invisible Finish Gel Sunscreen',
    product_type: 'Sunscreen',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Pores', 'Dark Spots'],
    key_ingredients: ['UV Filters (Broad-Spectrum SPF 50)', 'Hyaluronic Acid', 'Niacinamide'],
    description:
      'An invisible-finish gel sunscreen that absorbs quickly without white cast or greasy residue.',
    why_recommended:
      'Relevant for users who dislike the feel or appearance of traditional cream sunscreens.',
    how_to_use:
      'Apply as the final morning step. Allow to dry before makeup. Follow product label instructions.',
    routine: 'AM',
    tips: 'Gel sunscreens often work well under makeup due to their lightweight, fast-absorbing texture.',
    safety_notes: 'Patch test recommended. Reapply as directed.',
  },

  // ── TREATMENTS / EXFOLIANTS (gap fill) ──
  {
    product_id: 'PROD101',
    product_name: 'BHA Liquid Exfoliant 2%',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Acne & Breakouts', 'Pores', 'Oiliness', 'Uneven Texture'],
    key_ingredients: ['Salicylic Acid 2%', 'Green Tea Extract', 'Methylpropanediol'],
    description:
      'A leave-on BHA liquid exfoliant with 2% salicylic acid for pore care, oil control, and skin texture improvement.',
    why_recommended:
      'Relevant for oily and blemish-prone routines needing a dedicated leave-on BHA step distinct from BHA cleansers.',
    how_to_use:
      'Apply to clean skin in the evening with a cotton pad or hands. Start once or twice weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Leave-on BHA exfoliants work differently from rinse-off BHA cleansers — do not use both on the same evening initially.',
    safety_notes: 'Not for sensitive or dry skin. Use sunscreen daily. Introduce gradually.',
  },
  {
    product_id: 'PROD102',
    product_name: 'PHA Exfoliating Solution',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Uneven Texture', 'Dullness', 'Sensitivity', 'Dryness'],
    key_ingredients: ['Gluconolactone (PHA)', 'Lactobionic Acid', 'Aloe Vera'],
    description:
      'A leave-on PHA exfoliating solution for gentle texture refinement on sensitive or dry skin.',
    why_recommended:
      'Relevant for users who need exfoliation but cannot tolerate AHA or BHA leave-on products.',
    how_to_use:
      'Apply to clean skin in the evening. Start once weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'PHAs provide hydration alongside exfoliation — a dual benefit for dry or sensitive skin.',
    safety_notes: 'Use sunscreen during daytime. Patch test recommended.',
  },
  {
    product_id: 'PROD103',
    product_name: 'Enzyme Exfoliating Powder',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Normal', 'Dry', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Sensitivity'],
    key_ingredients: ['Papain (Papaya Enzyme)', 'Bromelain (Pineapple Enzyme)', 'Rice Powder'],
    description:
      'A powder-to-foam enzyme exfoliant activated with water. Provides very gentle physical and enzymatic exfoliation.',
    why_recommended:
      'Relevant for sensitive skin users who want occasional gentle exfoliation without acids.',
    how_to_use:
      'Mix a small amount with water to create a foam, massage gently, and rinse. Use 1–2 times weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Enzyme exfoliants work on the skin surface and are generally gentler than chemical exfoliants.',
    safety_notes: 'Avoid scrubbing aggressively. Patch test recommended.',
  },
  {
    product_id: 'PROD104',
    product_name: 'Sulfur Blemish Treatment',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination', 'Sensitive'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Redness'],
    key_ingredients: ['Sulfur 3–10%', 'Niacinamide', 'Kaolin'],
    description:
      'A sulfur-based blemish treatment commonly used as an alternative to benzoyl peroxide for spot treatment of breakouts.',
    why_recommended:
      'Relevant for blemish-prone skin that does not tolerate benzoyl peroxide or salicylic acid well.',
    how_to_use:
      'Apply a thin layer to affected areas. Use as directed on the product label.',
    routine: 'PM',
    tips: 'Sulfur has a distinctive smell — this is normal for sulfur-based formulations.',
    safety_notes: 'Patch test recommended. Avoid if allergic to sulfur. Can be drying.',
  },
  {
    product_id: 'PROD105',
    product_name: 'Triple Acid Resurfacing Treatment',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Oily', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dark Spots', 'Pores'],
    key_ingredients: ['Glycolic Acid', 'Lactic Acid', 'Salicylic Acid'],
    description:
      'A multi-acid resurfacing treatment combining AHA and BHA for comprehensive texture and tone improvement.',
    why_recommended:
      'Relevant for experienced users with tolerant skin seeking stronger exfoliation than single-acid products.',
    how_to_use:
      'Apply in the evening to clean skin. Start once weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Multi-acid treatments are for experienced users — build tolerance with single acids first.',
    safety_notes: 'Not for sensitive or dry skin. Use sunscreen daily. Do not combine with retinol initially.',
  },
  {
    product_id: 'PROD106',
    product_name: 'Overnight Hydrating Sleep Mask',
    product_type: 'Treatment',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dehydration', 'Dryness', 'Dullness', 'Barrier Support'],
    key_ingredients: ['Hyaluronic Acid', 'Ceramides', 'Squalane', 'Panthenol'],
    description:
      'An overnight hydrating mask applied as the final evening step to lock in moisture while you sleep.',
    why_recommended:
      'Relevant for dehydrated or dry skin needing an intensive hydration boost 1–3 times per week.',
    how_to_use:
      'Apply a generous layer as the last step of your evening routine. Rinse or leave on as directed. Follow product label instructions.',
    routine: 'PM',
    tips: 'Sleep masks are not daily moisturisers — use them as an occasional intensive hydration treatment.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD107',
    product_name: 'Kaolin Clay Purifying Mask',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Kaolin Clay', 'Bentonite', 'Niacinamide', 'Tea Tree Extract'],
    description:
      'A weekly clay mask formulation that absorbs excess oil and helps clarify congested pores.',
    why_recommended:
      'Relevant for oily skin routines wanting a dedicated weekly purifying treatment beyond daily cleansing.',
    how_to_use:
      'Apply an even layer to clean skin, leave for 10–15 minutes, then rinse. Use 1–2 times weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Do not leave clay masks on until fully dry and cracking — this can over-dry the skin.',
    safety_notes: 'Can be drying. Not for dry or sensitive skin. Patch test recommended.',
  },
  {
    product_id: 'PROD108',
    product_name: '10% Glycolic Acid Treatment',
    product_type: 'Treatment',
    skin_types: ['Normal', 'Oily', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['Glycolic Acid 10%', 'Aloe Vera', 'Glycerin'],
    description:
      'A higher-strength glycolic acid treatment for experienced users targeting significant texture and tone concerns.',
    why_recommended:
      'Relevant for users who have built tolerance to lower-strength glycolic products and need stronger resurfacing.',
    how_to_use:
      'Apply to clean skin in the evening. Start once weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Build up from lower-strength glycolic products before using 10% formulations.',
    safety_notes: 'Not for sensitive or dry skin. Mandatory daily sunscreen. Introduce very gradually.',
  },
  {
    product_id: 'PROD109',
    product_name: 'Gentle Enzyme Exfoliating Gel',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Normal', 'Dry'],
    concerns: ['Uneven Texture', 'Dullness', 'Sensitivity'],
    key_ingredients: ['Papain', 'Bromelain', 'Glycerin', 'Panthenol'],
    description:
      'A rinse-off enzyme exfoliating gel for gentle surface exfoliation without acids.',
    why_recommended:
      'Relevant for sensitive skin needing occasional exfoliation without AHA, BHA, or PHA ingredients.',
    how_to_use:
      'Apply to damp skin, massage gently for 1–2 minutes, rinse. Use 1–2 times weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Enzyme gels provide a middle ground between no exfoliation and chemical exfoliants.',
    safety_notes: 'Patch test recommended. Do not use on broken or irritated skin.',
  },
  {
    product_id: 'PROD110',
    product_name: 'Tea Tree Blemish Gel',
    product_type: 'Treatment',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Redness'],
    key_ingredients: ['Tea Tree Extract', 'Salicylic Acid', 'Zinc PCA'],
    description:
      'A targeted blemish gel combining tea tree and salicylic acid for localised breakout treatment.',
    why_recommended:
      'Relevant for spot-treating individual blemishes with a combination of clarifying ingredients.',
    how_to_use:
      'Apply a small amount directly to blemishes. Follow product label instructions.',
    routine: 'PM',
    tips: 'Spot treatments work best on individual blemishes rather than as all-over applications.',
    safety_notes: 'Patch test recommended. Avoid applying to large areas unless directed.',
  },
  {
    product_id: 'PROD111',
    product_name: 'Lactic Acid 5% Treatment',
    product_type: 'Treatment',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Uneven Texture', 'Dullness', 'Dryness', 'Dark Spots'],
    key_ingredients: ['Lactic Acid 5%', 'Hyaluronic Acid', 'Panthenol'],
    description:
      'A mid-strength lactic acid treatment that exfoliates while providing hydration — suited to dry skin types.',
    why_recommended:
      'Relevant for dry skin users wanting AHA exfoliation with less dryness than glycolic acid typically causes.',
    how_to_use:
      'Apply in the evening to clean skin. Start once weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Lactic acid is generally considered the most hydrating AHA.',
    safety_notes: 'Use sunscreen daily. Patch test recommended. Introduce gradually.',
  },
  {
    product_id: 'PROD112',
    product_name: 'Mandelic Acid 10% Treatment',
    product_type: 'Treatment',
    skin_types: ['Sensitive', 'Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Uneven Texture', 'Dark Spots'],
    key_ingredients: ['Mandelic Acid 10%', 'Niacinamide', 'Glycerin'],
    description:
      'A leave-on mandelic acid treatment at 10% concentration for gentle exfoliation on sensitive or blemish-prone skin.',
    why_recommended:
      'Relevant for users who want leave-on exfoliation but find glycolic or salicylic acid too strong.',
    how_to_use:
      'Apply to clean skin in the evening. Start once or twice weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Mandelic acid has a larger molecule size, which may make it gentler for some skin types.',
    safety_notes: 'Use sunscreen daily. Patch test recommended.',
  },

  // ── EYE CARE ──
  {
    product_id: 'PROD113',
    product_name: 'Hydrating Eye Cream',
    product_type: 'Eye Care',
    skin_types: ['Dry', 'Normal', 'Sensitive', 'Combination'],
    concerns: ['Dryness', 'Dehydration', 'Signs of Aging'],
    key_ingredients: ['Hyaluronic Acid', 'Ceramides', 'Squalane', 'Peptide Complex'],
    description:
      'A hydrating eye cream for the delicate eye area, addressing dryness and fine lines around the eyes.',
    why_recommended:
      'Relevant for users needing dedicated eye-area hydration beyond facial moisturiser.',
    how_to_use:
      'Apply a small amount around the orbital bone using your ring finger. Avoid direct contact with eyes. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Use your ring finger for the gentlest application pressure around the eye area.',
    safety_notes: 'Avoid getting product directly in the eyes. Patch test recommended.',
  },
  {
    product_id: 'PROD114',
    product_name: 'Caffeine Depuffing Eye Gel',
    product_type: 'Eye Care',
    skin_types: ['Oily', 'Combination', 'Normal', 'Dry'],
    concerns: ['Signs of Aging', 'Dullness', 'Dehydration'],
    key_ingredients: ['Caffeine', 'Peptide Complex', 'Hyaluronic Acid'],
    description:
      'A lightweight caffeine eye gel commonly used in morning routines to address the appearance of puffiness around the eyes.',
    why_recommended:
      'Relevant for morning routines where eye-area puffiness is a concern. Caffeine is commonly used in eye formulations for its depuffing properties.',
    how_to_use:
      'Apply in the morning to clean skin around the eye area. Follow product label instructions.',
    routine: 'AM',
    tips: 'Caffeine eye gels are typically used in the morning — puffiness is often more visible upon waking.',
    safety_notes: 'Avoid direct eye contact. Patch test recommended.',
  },
  {
    product_id: 'PROD115',
    product_name: 'Peptide Firming Eye Cream',
    product_type: 'Eye Care',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Signs of Aging', 'Dryness', 'Dullness'],
    key_ingredients: ['Matrixyl (Peptide Complex)', 'Retinol (Low Concentration)', 'Ceramides'],
    description:
      'A peptide and low-concentration retinol eye cream for aging-focused eye area care.',
    why_recommended:
      'Relevant for users targeting fine lines and firmness around the eyes with peptide and retinol ingredients.',
    how_to_use:
      'Apply in the evening to clean skin around the eye area. Follow product label instructions.',
    routine: 'PM',
    tips: 'Introduce retinol eye products gradually — the eye area can be more sensitive than facial skin.',
    safety_notes: 'Use sunscreen during daytime. Not recommended during pregnancy. Patch test recommended.',
  },
  {
    product_id: 'PROD116',
    product_name: 'Sensitive Skin Eye Cream',
    product_type: 'Eye Care',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Oat Extract', 'Allantoin', 'Ceramides', 'Panthenol'],
    description:
      'A fragrance-free eye cream formulated for sensitive eye-area skin that reacts to standard eye products.',
    why_recommended:
      'Relevant for users whose eye area is particularly reactive and needs a minimal, soothing formula.',
    how_to_use:
      'Apply gently around the orbital bone morning and evening. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'The eye area is often more sensitive than the rest of the face — choose gentle, fragrance-free formulas.',
    safety_notes: 'Patch test recommended. Avoid direct eye contact.',
  },
  {
    product_id: 'PROD117',
    product_name: 'Retinol Eye Treatment',
    product_type: 'Eye Care',
    skin_types: ['Normal', 'Combination', 'Dry'],
    concerns: ['Signs of Aging', 'Dark Spots', 'Uneven Texture'],
    key_ingredients: ['Retinol (Eye-Safe Concentration)', 'Ceramides', 'Peptide Complex'],
    description:
      'A retinol-based eye treatment for aging concerns around the eyes, formulated at concentrations suitable for the delicate eye area.',
    why_recommended:
      'Relevant for users with established retinol tolerance seeking targeted eye-area anti-aging treatment.',
    how_to_use:
      'Apply in the evening only. Start once or twice weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Always use sunscreen in the morning when using retinol products, including eye-area retinol.',
    safety_notes: 'Not for sensitive skin without professional guidance. Not recommended during pregnancy. Patch test essential.',
  },

  // ── BODY / LIP CARE ──
  {
    product_id: 'PROD118',
    product_name: 'Simple Hydrating Lip Balm',
    product_type: 'Body Care',
    skin_types: ['Dry', 'Normal', 'Sensitive', 'Combination', 'Oily'],
    concerns: ['Dryness', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Beeswax', 'Shea Butter', 'Vitamin E', 'Lanolin'],
    description:
      'A basic hydrating lip balm for everyday lip moisture. Suitable for all skin types.',
    why_recommended:
      'Relevant for anyone needing straightforward daily lip hydration as part of a complete skincare routine.',
    how_to_use:
      'Apply to lips as needed throughout the day. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Reapply lip balm after eating, drinking, or exposure to dry or cold conditions.',
    safety_notes: 'Avoid if allergic to beeswax or lanolin. Patch test on a small lip area first.',
  },
  {
    product_id: 'PROD119',
    product_name: 'Barrier Repair Lip Treatment',
    product_type: 'Body Care',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Barrier Support', 'Sensitivity'],
    key_ingredients: ['Ceramides', 'Petrolatum', 'Shea Butter', 'Panthenol'],
    description:
      'An intensive lip treatment with ceramides and occlusive ingredients for very dry or cracked lips.',
    why_recommended:
      'Relevant when lips are persistently dry, cracked, or compromised and need more than a basic balm.',
    how_to_use:
      'Apply a generous layer to lips, especially before bed. Follow product label instructions.',
    routine: 'PM',
    tips: 'Apply as an overnight lip mask for intensive repair of very dry lips.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD120',
    product_name: 'SPF Lip Balm',
    product_type: 'Body Care',
    skin_types: ['Normal', 'Dry', 'Sensitive', 'Combination', 'Oily'],
    concerns: ['Dark Spots', 'Dryness', 'Signs of Aging'],
    key_ingredients: ['UV Filters (Broad-Spectrum)', 'Beeswax', 'Shea Butter', 'Vitamin E'],
    description:
      'A lip balm with broad-spectrum SPF protection for lips exposed to daily sun.',
    why_recommended:
      'Relevant because lips are often overlooked in sun protection routines despite being susceptible to UV damage.',
    how_to_use:
      'Apply to lips before sun exposure and reapply every 2 hours. Follow product label instructions.',
    routine: 'AM',
    tips: 'Lips need sun protection too — especially during outdoor activities.',
    safety_notes: 'Reapply after eating or drinking. Patch test recommended.',
  },
  {
    product_id: 'PROD121',
    product_name: 'Gentle Body Exfoliating Scrub',
    product_type: 'Body Care',
    skin_types: ['Normal', 'Dry', 'Combination', 'Oily'],
    concerns: ['Uneven Texture', 'Dryness', 'Dullness'],
    key_ingredients: ['Sugar Crystals', 'Glycerin', 'Shea Butter', 'Vitamin E'],
    description:
      'A gentle physical body scrub for smoothing rough body skin. Suitable for most skin types when used occasionally.',
    why_recommended:
      'Relevant for body care routines targeting rough elbows, knees, or general body texture.',
    how_to_use:
      'Massage onto damp body skin in the shower, then rinse. Use 1–2 times weekly. Follow product label instructions.',
    routine: 'PM',
    tips: 'Follow body exfoliation with moisturiser while skin is still damp.',
    safety_notes: 'Avoid on broken or irritated skin. Do not use on the face.',
  },
  {
    product_id: 'PROD122',
    product_name: 'AHA Smoothing Body Lotion',
    product_type: 'Body Care',
    skin_types: ['Normal', 'Dry', 'Oily', 'Combination'],
    concerns: ['Uneven Texture', 'Dryness', 'Dullness', 'Dark Spots'],
    key_ingredients: ['Lactic Acid', 'Glycolic Acid', 'Urea', 'Glycerin'],
    description:
      'A body lotion with AHA ingredients for smoothing rough body skin texture, including keratosis pilaris-prone areas.',
    why_recommended:
      'Relevant for rough body skin, bumpy upper arms, or uneven body texture that regular lotion does not address.',
    how_to_use:
      'Apply to clean body skin daily or as directed. Follow product label instructions.',
    routine: 'PM',
    tips: 'AHA body lotions can make skin more sun-sensitive — use body sunscreen if applying to exposed areas.',
    safety_notes: 'Avoid on broken skin. Use sun protection on treated areas. Patch test recommended.',
  },
  {
    product_id: 'PROD123',
    product_name: 'Hand Repair Cream',
    product_type: 'Body Care',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Barrier Support', 'Sensitivity'],
    key_ingredients: ['Ceramides', 'Shea Butter', 'Glycerin', 'Panthenol'],
    description:
      'An intensive hand cream for dry, cracked, or frequently washed hands needing barrier support.',
    why_recommended:
      'Relevant for hands exposed to frequent washing, sanitiser, or cold weather that compromises skin barrier.',
    how_to_use:
      'Apply to hands as needed, especially after washing. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Apply hand cream after every hand wash for best results with very dry hands.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD124',
    product_name: 'Gentle Daily Body Moisturizer',
    product_type: 'Body Care',
    skin_types: ['Normal', 'Dry', 'Sensitive', 'Combination'],
    concerns: ['Dryness', 'Sensitivity', 'Dehydration'],
    key_ingredients: ['Glycerin', 'Shea Butter', 'Oat Extract', 'Vitamin E'],
    description:
      'A simple, everyday body moisturiser for daily body skin hydration without heavy fragrance or actives.',
    why_recommended:
      'Relevant for beginners or anyone wanting a basic daily body moisturiser as part of overall skin care.',
    how_to_use:
      'Apply to clean body skin after bathing. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Daily body moisturising helps maintain comfortable body skin, especially in dry climates.',
    safety_notes: 'Patch test recommended.',
  },
  {
    product_id: 'PROD125',
    product_name: 'Salicylic Acid Body Wash',
    product_type: 'Body Care',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Acne & Breakouts', 'Uneven Texture', 'Oiliness'],
    key_ingredients: ['Salicylic Acid 2%', 'Tea Tree Extract', 'Glycerin'],
    description:
      'A body wash with salicylic acid for body acne, back breakouts, and rough body texture.',
    why_recommended:
      'Relevant for body acne or congested body skin that needs BHA cleansing beyond facial products.',
    how_to_use:
      'Use in the shower on affected body areas. Follow product label instructions.',
    routine: 'PM',
    tips: 'Body acne often responds to the same BHA ingredients used in facial blemish routines.',
    safety_notes: 'Avoid on broken or irritated skin. Patch test recommended.',
  },
  {
    product_id: 'PROD126',
    product_name: 'Soothing Oat Body Lotion',
    product_type: 'Body Care',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Dryness', 'Redness', 'Barrier Support'],
    key_ingredients: ['Colloidal Oatmeal', 'Ceramides', 'Glycerin', 'Panthenol'],
    description:
      'A soothing oat-based body lotion for sensitive or reactive body skin prone to dryness and irritation.',
    why_recommended:
      'Relevant for sensitive body skin that reacts to standard body lotions or fragrances.',
    how_to_use:
      'Apply to clean body skin daily. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Colloidal oatmeal is commonly used in formulations for eczema-prone or reactive body skin.',
    safety_notes: 'Patch test recommended. Consult a healthcare professional for persistent skin conditions.',
  },
  {
    product_id: 'PROD127',
    product_name: 'Urea Foot Cream (20%)',
    product_type: 'Body Care',
    skin_types: ['Dry', 'Normal'],
    concerns: ['Dryness', 'Uneven Texture'],
    key_ingredients: ['Urea 20%', 'Lactic Acid', 'Shea Butter', 'Glycerin'],
    description:
      'A high-concentration urea foot cream for very dry, cracked heels and rough foot skin.',
    why_recommended:
      'Relevant for persistently rough or cracked foot skin that standard body lotion does not soften.',
    how_to_use:
      'Apply to clean, dry feet, especially heels. Use as directed on the product label.',
    routine: 'PM',
    tips: 'Apply before bed and wear cotton socks for enhanced absorption on very dry feet.',
    safety_notes: 'Higher urea concentrations may tingle initially. Not for use on broken skin. Patch test recommended.',
  },

  // ── COMPLETE ROUTINES (beginner-friendly) ──
  {
    product_id: 'PROD128',
    product_name: 'Simple Morning Skincare Routine',
    product_type: 'Complete Routine',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Oiliness', 'Dark Spots', 'Dullness'],
    key_ingredients: ['Gentle Cleanser', 'Hydrating Serum', 'Moisturizer', 'Broad-Spectrum SPF'],
    description:
      'A basic three-to-four step morning routine: cleanse, hydrate (serum), moisturise, and apply sunscreen. Suitable as a starting point for most skin types.',
    why_recommended:
      'Relevant for beginners who want a simple, structured morning routine without needing to select individual products.',
    how_to_use:
      '1) Cleanse with a gentle cleanser. 2) Apply hydrating serum to damp skin. 3) Apply moisturiser. 4) Finish with broad-spectrum SPF 30+. Follow product label instructions for each step.',
    routine: 'AM',
    tips: 'Consistency matters more than complexity — a simple routine used daily often outperforms a complex routine used sporadically.',
    safety_notes: 'Choose formulations suited to your skin type. Patch test new products individually before combining.',
  },
  {
    product_id: 'PROD129',
    product_name: 'Simple Evening Skincare Routine',
    product_type: 'Complete Routine',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Signs of Aging', 'Uneven Texture', 'Acne & Breakouts'],
    key_ingredients: ['Gentle Cleanser', 'Treatment Serum (optional)', 'Moisturizer'],
    description:
      'A basic evening routine: cleanse, optionally treat with one active serum, and moisturise. A manageable starting point for PM skincare.',
    why_recommended:
      'Relevant for beginners building an evening routine. Introduce one active product at a time.',
    how_to_use:
      '1) Cleanse thoroughly (double cleanse if wearing sunscreen or makeup). 2) Apply one treatment serum if using actives. 3) Apply moisturiser. Follow product label instructions.',
    routine: 'PM',
    tips: 'Introduce active products one at a time in the evening — this makes it easier to identify what works for your skin.',
    safety_notes: 'Do not introduce multiple actives simultaneously. Patch test each new product.',
  },
  {
    product_id: 'PROD130',
    product_name: 'Sensitive Skin Starter Routine',
    product_type: 'Complete Routine',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Fragrance-Free Cleanser', 'Barrier Serum', 'Sensitive Moisturizer', 'Mineral Sunscreen'],
    description:
      'A minimal routine designed for sensitive skin: gentle cleanse, barrier-support serum, sensitive moisturiser, and mineral sunscreen.',
    why_recommended:
      'Relevant for sensitive skin users who need a curated, low-irritant routine without navigating individual product selection.',
    how_to_use:
      'AM: Gentle cleanse → barrier serum → sensitive moisturiser → mineral SPF. PM: Gentle cleanse → barrier serum → sensitive moisturiser. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Keep sensitive skin routines minimal — fewer products means fewer potential irritants.',
    safety_notes: 'Patch test each product individually before starting the full routine. Consult a healthcare professional for persistent sensitivity.',
  },
  {
    product_id: 'PROD131',
    product_name: 'Oily Skin Starter Routine',
    product_type: 'Complete Routine',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores', 'Dehydration'],
    key_ingredients: ['Gel Cleanser', 'Niacinamide Serum', 'Oil-Free Moisturizer', 'Gel Sunscreen'],
    description:
      'A structured routine for oily and combination skin: gel cleanse, niacinamide serum, oil-free moisturiser, and lightweight gel sunscreen.',
    why_recommended:
      'Relevant for oily skin users wanting a complete routine framework focused on oil control and hydration balance.',
    how_to_use:
      'AM: Gel cleanser → niacinamide serum → oil-free moisturiser → gel SPF. PM: Gel cleanser → niacinamide serum → oil-free moisturiser. Add BHA treatment 1–2x weekly once tolerated. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Oily skin still needs moisturiser and sunscreen — skipping these can worsen oiliness.',
    safety_notes: 'Introduce BHA or other actives gradually. Patch test each product.',
  },
  {
    product_id: 'PROD132',
    product_name: 'Dry Skin Starter Routine',
    product_type: 'Complete Routine',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Barrier Support', 'Signs of Aging'],
    key_ingredients: ['Cream Cleanser', 'Hyaluronic Serum', 'Ceramide Moisturizer', 'Hydrating Sunscreen'],
    description:
      'A hydration-focused routine for dry skin: cream cleanse, hyaluronic serum, ceramide moisturiser, and hydrating sunscreen.',
    why_recommended:
      'Relevant for dry skin users needing a complete routine framework prioritising moisture and barrier support.',
    how_to_use:
      'AM: Cream cleanser → HA serum on damp skin → ceramide moisturiser → hydrating SPF. PM: Cream cleanser → HA serum → richer moisturiser or overnight cream. Follow product label instructions.',
    routine: 'AM | PM',
    tips: 'Layer hydration: serum on damp skin, then moisturiser to seal it in.',
    safety_notes: 'Patch test each product. Introduce retinol very gradually if adding to this routine.',
  },

  // ─────────────────────────────────────────────
  // EXPANDED SKINCARE FORMULATION LIBRARY (PROD133–PROD210)
  // Cleansers, Balms, Oils, Toners, Serums, SPF, Masks, Eye, Lip & Body Care
  // ─────────────────────────────────────────────
  {
    product_id: 'PROD133',
    product_name: 'Silk Emulsifying Makeup Cleansing Oil',
    product_type: 'Cleanser',
    subcategory: 'Oil Cleanser',
    formulation_type: 'Emulsifying Oil',
    texture: 'Oil',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Pores', 'Barrier Support'],
    key_ingredients: ['Squalane', 'Glycerin', 'Vitamin E (Tocopherol)', 'Sunflower Seed Oil'],
    description:
      'A lightweight rinsing cleansing oil designed to loosen water-resistant sunscreen and surface makeup before rinsing cleanly into a milky emulsion.',
    why_recommended:
      'Ideal first evening cleanse for users who wear daily sunscreen or makeup and want thorough removal without harsh rubbing.',
    how_to_use:
      'Massage onto dry skin with dry hands for 30–45 seconds, add lukewarm water to emulsify, rinse well, and follow with a mild water-based cleanser if double cleansing.',
    routine: 'PM',
    usage_frequency: 'Daily evening (as needed)',
    tips: 'Always apply oil cleansers to dry skin first so surfactants bond effectively with sunscreen oils before adding water.',
    safety_notes:
      'Non-branded cosmetic cleansing oil reference; fragrance status is unspecified unless labeled fragrance-free. Avoid direct eye contact if lenses are worn.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD134',
    product_name: 'Fragrance-Free Oat Lipid Cleansing Balm',
    product_type: 'Cleanser',
    subcategory: 'Cleansing Balm',
    formulation_type: 'Solid-to-Oil Balm',
    texture: 'Balm',
    skin_types: ['Dry', 'Sensitive', 'Normal', 'Combination'],
    concerns: ['Dryness', 'Sensitivity', 'Barrier Support'],
    key_ingredients: ['Colloidal Oatmeal', 'Shea Butter', 'Squalane', 'Glycerin'],
    description:
      'A solid fragrance-free balm cleanser that melts on contact with skin warmth to gently lift daily sunscreen, sebum, and debris while cushioning delicate skin.',
    why_recommended:
      'Suits dry or sensitive skin types that find liquid micelles tugging or traditional foaming washes too stripping.',
    how_to_use:
      'Warm a pea-sized scoop between dry fingertips, massage gently over dry face, rinse with lukewarm water using a soft damp cloth or second gentle cleanser.',
    routine: 'PM',
    usage_frequency: 'Daily evening',
    tips: 'Rinse thoroughly along the hairline and jawline to avoid lingering balm residue.',
    safety_notes:
      'Fragrance-free formulation reference. Patch test behind the ear for 24–48 hours before widespread use.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD135',
    product_name: 'Fragrance-Free Barrier Micellar Cleanser',
    product_type: 'Cleanser',
    subcategory: 'Micellar Water',
    formulation_type: 'Micellar Solution',
    texture: 'Liquid',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Redness', 'Dehydration'],
    key_ingredients: ['Glycerin', 'Panthenol', 'Allantoin', 'Poloxamer'],
    description:
      'An isotonic fragrance-free micellar solution combining mild non-ionic cleansing micelles with barrier-comforting panthenol and glycerin.',
    why_recommended:
      'Helpful for mornings or sensitive travel routines when minimizing tap-water friction and preserving hydration is important.',
    how_to_use:
      'Saturate a soft reusable cotton pad, sweep gently without rubbing across skin, and rinse briefly with cool or lukewarm water if skin feels sensitive to leave-on surfactants.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and/or evening',
    tips: 'Even gentle micellar waters can leave tiny surfactant traces if not rinsed on very reactive skin.',
    safety_notes:
      'Fragrance-free reference; cosmetic cleansing water only. Discontinue if stinging persists around delicate eye skin.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD136',
    product_name: 'Gentle Cream-to-Foam Amino Cleanser',
    product_type: 'Cleanser',
    subcategory: 'Cream-to-Foam Cleanser',
    formulation_type: 'Amino Surfactant Cream',
    texture: 'Cream',
    skin_types: ['Normal', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Dehydration', 'Barrier Support', 'Oiliness'],
    key_ingredients: ['Glycerin', 'Amino Acids', 'Ceramides', 'Panthenol'],
    description:
      'A pH-balanced cream cleanser formulated with mild amino-acid derived surfactants that transform with water into a cushioned micro-foam without leaving skin squeaky.',
    why_recommended:
      'Bridges the gap for combination skin users who want fresh rinsing satisfaction without tight cheeks.',
    how_to_use:
      'Dispense a small dollop into wet palms, lather gently with water, massage for 20–30 seconds, and rinse cleanly with lukewarm water.',
    routine: 'AM | PM',
    usage_frequency: '1–2 times daily',
    tips: 'Keep water temperature moderate; lukewarm rinsing prevents rebound tightness.',
    safety_notes:
      'Patch test recommended when introducing new cleansing surfactants; full ingredient concentration percentages are unavailable.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD137',
    product_name: 'Colloidal Oatmeal Milky Non-Foaming Wash',
    product_type: 'Cleanser',
    subcategory: 'Milky Cleanser',
    formulation_type: 'Non-Foaming Emulsion',
    texture: 'Lotion',
    skin_types: ['Dry', 'Sensitive'],
    concerns: ['Dryness', 'Redness', 'Sensitivity', 'Barrier Support'],
    key_ingredients: ['Colloidal Oatmeal', 'Glycerin', 'Squalane', 'Allantoin'],
    description:
      'A completely non-foaming milky emulsion wash anchored by soothing oat extract and humectants to support tight, easily flushed complexions.',
    why_recommended:
      'Built for fragile or wind-chapped barriers that tolerate zero lather during morning cleansing.',
    how_to_use:
      'Massage over damp or dry skin in gentle circular motions, then rinse away carefully with tepid water and pat dry with a soft towel.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Works especially well as a soothing morning refresh after evening retinoid or acid nights.',
    safety_notes:
      'Does not contain verified gluten-free testing unless specified by the manufacturer; check oat allergy sensitivity before use.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD138',
    product_name: 'Green Tea & Zinc Sebum-Control Foaming Wash',
    product_type: 'Cleanser',
    subcategory: 'Foaming Cleanser',
    formulation_type: 'Gel-to-Foam Wash',
    texture: 'Foam',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Green Tea', 'Zinc PCA', 'Niacinamide', 'Glycerin'],
    description:
      'An acid-free refreshing gel-to-foam wash formulated with antioxidant green tea and zinc salts to lift excess T-zone sebum without exfoliating acids.',
    why_recommended:
      'Good option for oily skin users already using leave-on acids or retinoids who want oil control in a wash step without double exfoliating.',
    how_to_use:
      'Lather a dime-sized amount between wet hands, cleanse oily zones first for 20 seconds, and rinse completely.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and/or evening',
    tips: 'Follow promptly with a lightweight moisturizer so balanced skin does not feel dehydrated.',
    safety_notes:
      'Cosmetic cleanser only; does not treat clinical acne vulgaris. Patch test before regular use.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD139',
    product_name: 'PHA Mild Resurfacing Gel Cleanser',
    product_type: 'Cleanser',
    subcategory: 'Mild Exfoliating Cleanser',
    formulation_type: 'Short-Contact Gel Wash',
    texture: 'Gel',
    skin_types: ['Normal', 'Combination', 'Sensitive', 'Dry'],
    concerns: ['Uneven Texture', 'Dullness', 'Pores'],
    key_ingredients: ['Gluconolactone (PHA)', 'Glycerin', 'Panthenol'],
    description:
      'A gentle polyhydroxy acid short-contact gel cleanser providing light surface smoothing and humectant hydration in a rinse-off format.',
    why_recommended:
      'Larger PHA molecules exfoliate gently on surface skin without the sharper sting often associated with glycolic acid washes.',
    how_to_use:
      'Massage over damp face for 30 seconds in the evening and rinse thoroughly; start 3 evenings per week.',
    routine: 'PM',
    usage_frequency: '3–4 evenings per week',
    tips: 'Pair with daily broad-spectrum morning sunscreen even though PHA cleansers rinse off quickly.',
    safety_notes:
      'Reduce frequency to weekly or pause if flaking or tightness appears alongside leave-on exfoliants.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD140',
    product_name: 'Squalane Melt-Away Waterproof SPF & Makeup Balm',
    product_type: 'Cleanser',
    subcategory: 'Cleansing Balm',
    formulation_type: 'Oil-Rich Balm Cleanser',
    texture: 'Balm',
    skin_types: ['Oily', 'Combination', 'Normal', 'Dry'],
    concerns: ['Pores', 'Acne & Breakouts', 'Dehydration'],
    key_ingredients: ['Squalane', 'Glycerin', 'Bisabolol'],
    description:
      'A non-greasy squalane-based balm cleanser tailored to dissolve tenacious mineral UV filters and water-resistant makeup without pore-clogging heavy waxes.',
    why_recommended:
      'Allows oily and combination skin users to double cleanse comfortably before a gel wash.',
    how_to_use:
      'Massage thoroughly onto dry skin, rinse away with lukewarm water, and follow immediately with a gentle foaming or gel wash.',
    routine: 'PM',
    usage_frequency: 'Evening (when wearing heavy sunscreen or makeup)',
    tips: 'Avoid scrubbing aggressively around active blemishes; let the oil melt sunscreen gently.',
    safety_notes:
      'Complete INCI list and non-comedogenic testing certifications vary by finished commercial product.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD141',
    product_name: 'Benzoyl Peroxide 2.5% Short-Contact Wash',
    product_type: 'Cleanser',
    subcategory: 'Clarifying Wash',
    formulation_type: 'Active Wash Emulsion',
    texture: 'Lotion',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Acne & Breakouts', 'Oiliness'],
    key_ingredients: ['Benzoyl Peroxide', 'Glycerin'],
    description:
      'A lower-percentage short-contact clarifying cleanser formulation created for blemish-prone skin where leave-on benzoyl peroxide feels too drying.',
    why_recommended:
      'Brief wash contact helps limit prolonged dryness compared with all-night leave-on spot creams while supporting pore hygiene.',
    how_to_use:
      'Apply thinly onto damp skin, leave on for 60 seconds, rinse cleanly with cool/lukewarm water using white towels to avoid fabric bleaching.',
    routine: 'AM | PM',
    usage_frequency: 'Every other evening or as tolerated',
    tips: 'Benzoyl peroxide bleaches colored pillowcases and towels—use white linens and rinse thoroughly.',
    safety_notes:
      'Do not apply simultaneously with leave-on L-ascorbic Vitamin C or strong retinoids; discontinue if stinging or peeling intensifies.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD142',
    product_name: 'Fragrance-Free Minimal Syndet Facial Cleansing Bar',
    product_type: 'Cleanser',
    subcategory: 'Syndet Bar',
    formulation_type: 'Soap-Free Solid Syndet',
    texture: 'Stick / Solid',
    skin_types: ['Normal', 'Sensitive', 'Dry', 'Combination'],
    concerns: ['Barrier Support', 'Sensitivity', 'Dryness'],
    key_ingredients: ['Glycerin', 'Ceramides', 'Colloidal Oatmeal'],
    description:
      'A pH-balanced soap-free synthetic detergent bar formulated with skin-conditioning lipids and glycerin for travel-friendly low-waste facial cleansing.',
    why_recommended:
      'True syndet bars avoid high alkaline soap pH, offering balanced skin comfort without harsh tightness.',
    how_to_use:
      'Rub gently between wet hands to create a soft milky lather, apply lather to damp face, and rinse clean; store bar on a draining dish.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Keep soap-free bars dry between uses on a slotted soap tray so the bar lasts longer.',
    safety_notes:
      'Fragrance-free formulation reference; inspect packaging pH note to distinguish true syndets from alkaline traditional soaps.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD143',
    product_name: 'Ceramide & Cholesterol Milky Barrier Toner',
    product_type: 'Toner',
    subcategory: 'Milky Toner',
    formulation_type: 'Micro-Emulsion Toner',
    texture: 'Lotion',
    skin_types: ['Dry', 'Sensitive', 'Normal', 'Combination'],
    concerns: ['Dryness', 'Barrier Support', 'Dehydration', 'Redness'],
    key_ingredients: ['Ceramides', 'Cholesterol', 'Glycerin', 'Panthenol'],
    description:
      'A milky lipid-infused toner combining humectant water hydration with light barrier ceramides to soften tight, dehydrated skin right after cleansing.',
    why_recommended:
      'Acts like a weightless liquid lotion when skin needs extra cushion under serums or lightweight moisturizers.',
    how_to_use:
      'Pour several drops into clean palms and gently press across face and neck right after cleansing while skin is still slightly damp.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Skip cotton rounds when applying milky toners—pressing with clean hands wastes less product and reduces friction.',
    safety_notes:
      'Rich emulsion toners may feel overly moisturizing for very oily summer skin; patch test first.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD144',
    product_name: 'Green Tea & Willow Bark Calming Balancing Toner',
    product_type: 'Toner',
    subcategory: 'Balancing Toner',
    formulation_type: 'Botanical Water Toner',
    texture: 'Liquid',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Redness', 'Pores'],
    key_ingredients: ['Green Tea', 'Panthenol', 'Glycerin', 'Niacinamide'],
    description:
      'A refreshing alcohol-free aqueous toner designed to calm midday shine appearance and rebalance skin feel after foaming cleansing.',
    why_recommended:
      'Offers lightweight hydration and oil-calming comfort without astringent denatured alcohol sting.',
    how_to_use:
      'Pat gently across face after cleansing using fingertips or a soft pad before lightweight serum or gel moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Look for formulas free of high denatured alcohol if skin turns red easily.',
    safety_notes:
      'Check full INCI labels if sensitive to botanical extracts; non-medicated cosmetic balancing lotion.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD145',
    product_name: 'Multi-Molecular Panthenol Cloud Mist Toner',
    product_type: 'Toner',
    subcategory: 'Hydrating Mist',
    formulation_type: 'Aerosol-Free Mist Toner',
    texture: 'Spray / Mist',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dehydration', 'Sensitivity', 'Dryness'],
    key_ingredients: ['Panthenol', 'Hyaluronic Acid', 'Glycerin', 'Beta-Glucan'],
    description:
      'A fine hydrating facial mist featuring Provitamin B5 and multi-weight humectants to dampen skin cleanly before serum application.',
    why_recommended:
      'Prepares damp skin effortlessly between cleansing and hyaluronic acid steps in arid or air-conditioned spaces.',
    how_to_use:
      'Mist lightly onto clean skin from arm distance, then press gently with palms and seal quickly with serum or moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily before humectant serums',
    tips: 'Never let watery mists air-dry repeatedly in arid air without moisturizing afterward, as evaporation can feel drying.',
    safety_notes:
      'Keep eyes gently closed during misting. Complete preservation system depends on the chosen retail product.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD146',
    product_name: 'Ectoin & Trehalose Climate Recovery Toner',
    product_type: 'Toner',
    subcategory: 'Hydrating Toner',
    formulation_type: 'Humectant Water Toner',
    texture: 'Liquid',
    skin_types: ['Dry', 'Sensitive', 'Normal', 'Combination'],
    concerns: ['Dehydration', 'Barrier Support', 'Redness'],
    key_ingredients: ['Ectoin', 'Glycerin', 'Allantoin', 'Hyaluronic Acid'],
    description:
      'An osmolyte-focused soothing toner blending ectoin and classic humectants to buffer surface hydration against cold wind or dry office cabins.',
    why_recommended:
      'Targets environmental water-loss discomfort cleanly without heavy occlusive grease or fragrances.',
    how_to_use:
      'Layer 1–2 thin splashes onto damp cleansed skin morning and evening before creams or oils.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Combine with a ceramide moisturizer when indoor heating lowers room humidity.',
    safety_notes:
      'Patch test behind the ear if skin is experiencing active flare-ups; not a medical skin barrier treatment.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD147',
    product_name: 'Licorice & Niacinamide Brightening Prep Toner',
    product_type: 'Toner',
    subcategory: 'Tone-Evening Toner',
    formulation_type: 'Aqueous Brightening Toner',
    texture: 'Liquid',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Dark Spots', 'Dullness', 'Uneven Texture'],
    key_ingredients: ['Licorice Root', 'Niacinamide', 'Glycerin', 'Panthenol'],
    description:
      'A non-acid hydrating brightening toner using soothing licorice root extract and moderate niacinamide to support more even-looking tone.',
    why_recommended:
      'Offers acid-free radiance support suitable for daytime routines alongside morning sunscreen.',
    how_to_use:
      'Press lightly onto clean skin morning and evening prior to targeted serums and daily SPF.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Tone-evening ingredients work slowly alongside strict daily broad-spectrum sun protection.',
    safety_notes:
      'Educational cosmetic tone support; does not treat melasma or clinical hyperpigmentation disorders.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD148',
    product_name: 'Mugwort & Centella Water Calming Essence',
    product_type: 'Essence',
    subcategory: 'Soothing Essence',
    formulation_type: 'Botanical Essence',
    texture: 'Liquid',
    skin_types: ['Sensitive', 'Oily', 'Combination', 'Normal'],
    concerns: ['Redness', 'Sensitivity', 'Dehydration'],
    key_ingredients: ['Centella Asiatica', 'Panthenol', 'Glycerin', 'Beta-Glucan'],
    description:
      'A cooling fluid essence focused on soothing botanical cica and mugwort hydration for flushed, tight, or post-sun-exposed feeling skin.',
    why_recommended:
      'Lightweight watery viscosity calms redness appearance without congesting oil-prone areas.',
    how_to_use:
      'Apply a thin palmful after cleansing and gently press until absorbed before heavier creams.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Refrigerating soothing essences slightly (never freezing) can enhance cool surface comfort.',
    safety_notes:
      'Individuals with ragweed or botanical pollen allergies should patch test mugwort extracts carefully.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD149',
    product_name: 'Rice Bran & Amino Acid Radiant Barrier Essence',
    product_type: 'Essence',
    subcategory: 'Hydrating Essence',
    formulation_type: 'Milky Fluid Essence',
    texture: 'Liquid',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Dullness', 'Dryness', 'Dehydration'],
    key_ingredients: ['Niacinamide', 'Glycerin', 'Panthenol', 'Vitamin E (Tocopherol)'],
    description:
      'A silky rice-derived essence pairing amino hydration with gentle skin-conditioning lipids for softer texture and subtle luminosity.',
    why_recommended:
      'A soothing prep layer for dry or dull complexions seeking luminosity without tingling exfoliating acids.',
    how_to_use:
      'Pat 1–2 layers gently onto damp skin after cleansing or toning.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Works seamlessly before Vitamin C or peptide serums in minimal brightening routines.',
    safety_notes:
      'Check finished product labels for added fragrance or essential oils if sensitivity-prone.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD150',
    product_name: 'Bifida Ferment & Peptide Resilience Essence',
    product_type: 'Essence',
    subcategory: 'Barrier Essence',
    formulation_type: 'Ferment & Peptide Essence',
    texture: 'Liquid',
    skin_types: ['Normal', 'Dry', 'Combination', 'Sensitive'],
    concerns: ['Barrier Support', 'Signs of Aging', 'Dehydration'],
    key_ingredients: ['Peptides', 'Hyaluronic Acid', 'Panthenol', 'Glycerin'],
    description:
      'A silky ferment-rich essence blended with conditioning peptides and humectants to help resilient-feeling mature or barrier-fatigued skin stay supple.',
    why_recommended:
      'Reinforces daytime hydration and comfortable elasticity appearance prior to facial creams.',
    how_to_use:
      'Apply gently across face and neck morning and evening before eye cream and moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Introduce fermented extracts separately if you notice clogged pores with ferment formulas.',
    safety_notes:
      'Cosmetic conditioning reference; patch test on the neck before full facial use.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD151',
    product_name: 'Vitamin C 10% + Ferulic Antioxidant Morning Serum',
    product_type: 'Serum',
    subcategory: 'Antioxidant Serum',
    formulation_type: 'Low-pH Antioxidant Serum',
    texture: 'Serum',
    skin_types: ['Normal', 'Combination', 'Oily'],
    concerns: ['Dullness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['Vitamin C', 'Vitamin E (Tocopherol)', 'Glycerin'],
    description:
      'A moderate-strength morning L-ascorbic acid and antioxidant vitamin E fluid formulated to brighten dull appearance and complement daytime UV defense.',
    why_recommended:
      '10% pure L-ascorbic offers antioxidant defense with milder sting potential than 15%–20% high-acid serums.',
    how_to_use:
      'Apply 3–4 drops to clean dry morning skin before hydrating moisturizer and broad-spectrum SPF 30+.',
    routine: 'AM',
    usage_frequency: 'Every morning (or every other morning if building tolerance)',
    tips: 'Store tightly sealed out of bathroom humidity and sunlight; discontinue if serum turns dark brown and smells metallic.',
    safety_notes:
      'Low-pH ascorbic acid can sting sensitized barriers. Do not layer in the same step as AHAs, BHAs, or benzoyl peroxide.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD152',
    product_name: 'Multi-Peptide & Hyaluronic Acid Plumping Serum',
    product_type: 'Serum',
    subcategory: 'Peptide Serum',
    formulation_type: 'Aqueous Peptide Gel-Serum',
    texture: 'Serum',
    skin_types: ['Normal', 'Dry', 'Combination', 'Sensitive'],
    concerns: ['Signs of Aging', 'Dehydration', 'Barrier Support'],
    key_ingredients: ['Peptides', 'Hyaluronic Acid', 'Glycerin', 'Panthenol'],
    description:
      'A silky water-based peptide concentrate enriched with moisture-binding hyaluronic acid to plump fine dehydration lines and cushion skin softness.',
    why_recommended:
      'Non-irritating firming-appearance support for those avoiding retinoids or alternating off active exfoliant nights.',
    how_to_use:
      'Smooth 2–3 drops onto damp cleansed skin morning and/or evening prior to cream moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Pairs cleanly with gentle moisturizers, sunscreens, and niacinamide without active acid conflicts.',
    safety_notes:
      'Cosmetic appearance softening only; does not permanently eliminate deep wrinkles or mimic medical procedures.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD153',
    product_name: 'Centella + Madecassoside Post-Blemish Calm Drops',
    product_type: 'Serum',
    subcategory: 'Soothing Serum',
    formulation_type: 'Calming Gel Serum',
    texture: 'Serum',
    skin_types: ['Sensitive', 'Oily', 'Combination', 'Dry'],
    concerns: ['Redness', 'Acne & Breakouts', 'Sensitivity', 'Barrier Support'],
    key_ingredients: ['Centella Asiatica', 'Panthenol', 'Allantoin', 'Niacinamide'],
    description:
      'A cool light gel serum focusing on high-purity centella fractions and panthenol to comfort reactive skin and ease the look of lingering red marks.',
    why_recommended:
      'Calms stressed skin after blemish cycles or cold exposure without occlusive pore heaviness.',
    how_to_use:
      'Apply a thin layer morning and evening after calming toner, followed by moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Layer comfortably on nights between salicylic acid or retinoid applications.',
    safety_notes:
      'Fragrance status depends on commercial product labeling; patch test first on reactive areas.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD154',
    product_name: 'Zinc PCA + B5 Light Oil-Balance Drop Serum',
    product_type: 'Serum',
    subcategory: 'Oil-Balance Serum',
    formulation_type: 'Watery Balancing Serum',
    texture: 'Serum',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Zinc', 'Panthenol', 'Niacinamide', 'Glycerin'],
    description:
      'An ultralight oil-free balancing serum blending gentle zinc PCA with moderate niacinamide and hydrating B5 to support comfortable T-zone shine balance.',
    why_recommended:
      'Gives oily skin users comfortable hydration and matte finish balance without drying alcohol or harsh clays.',
    how_to_use:
      'Use 2–3 drops morning and evening across oily areas before gel moisturizer and daytime SPF.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and/or evening',
    tips: 'Use sparingly—over-applying concentrated niacinamide/zinc blends can pill under silicone sunscreens.',
    safety_notes:
      'Cosmetic oil-balancing support; patch test if sensitive to niacinamide.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD155',
    product_name: 'Encapsulated Gentle Retinol (0.2%) Beginner Serum',
    product_type: 'Serum',
    subcategory: 'Retinoid Serum',
    formulation_type: 'Encapsulated Retinol Emulsion',
    texture: 'Serum',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Signs of Aging', 'Uneven Texture', 'Pores'],
    key_ingredients: ['Retinol', 'Ceramides', 'Squalane', 'Bisabolol'],
    description:
      'A low-strength slow-release encapsulated retinol emulsion buffered with ceramides and squalane to ease first-time evening introduction.',
    why_recommended:
      'Slow-release delivery reduces sudden stinging and visible flaking compared with high-percentage unbuffered retinol drops.',
    how_to_use:
      'Apply a pea-sized amount to completely dry skin 2 evenings per week, wait 2 minutes, and sandwich with moisturizer.',
    routine: 'PM',
    usage_frequency: '2–3 evenings per week initially',
    tips: 'Never apply retinoids on wet skin right after cleansing if you experience tingling.',
    safety_notes:
      'Do not combine on the same night with AHAs/BHAs. Avoid during pregnancy or nursing and consult a clinician; always wear daily SPF 30+.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD156',
    product_name: 'Azelaic 5% + Panthenol Calm Tone Serum',
    product_type: 'Serum',
    subcategory: 'Tone-Evening Serum',
    formulation_type: 'Gentle Emulsion Serum',
    texture: 'Serum',
    skin_types: ['Sensitive', 'Combination', 'Dry', 'Normal'],
    concerns: ['Redness', 'Dark Spots', 'Uneven Texture'],
    key_ingredients: ['Azelaic Acid', 'Panthenol', 'Allantoin', 'Glycerin'],
    description:
      'A gentler 5% cosmetic azelaic acid serum formulation softened with panthenol and allantoin for redness-prone or uneven-tone beginners.',
    why_recommended:
      'Lower-level cosmetic azelaic support helps ease redness and uneven tone appearance with far less dryness than 10%–15% pastes.',
    how_to_use:
      'Apply 1 thin layer in the evening (or morning under SPF) after cleansing, starting every other day.',
    routine: 'AM | PM',
    usage_frequency: 'Every other day to daily as tolerated',
    tips: 'Apply over dry moisturizer if your cheeks tingle easily during first weeks.',
    safety_notes:
      'Cosmetic toning reference only; does not diagnose or treat clinical rosacea. Wear daily SPF.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD157',
    product_name: 'Tranexamic 3% + Arbutin Spot Clarity Serum',
    product_type: 'Serum',
    subcategory: 'Dark-Spot Serum',
    formulation_type: 'Watery Spot-Tone Serum',
    texture: 'Serum',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Dark Spots', 'Dullness'],
    key_ingredients: ['Tranexamic Acid', 'Alpha Arbutin', 'Niacinamide', 'Glycerin'],
    description:
      'A non-exfoliating brightening concentrate pairing tranexamic acid and alpha arbutin to gradually soften the look of lingering dark spots.',
    why_recommended:
      'Non-acid approach avoids the stinging and peeling risk of harsh skin-bleaching regimens or high-percentage peels.',
    how_to_use:
      'Apply 2–3 drops across the full face or localized tone areas morning and evening before sunscreen or cream.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Consistent daily sunscreen is essential—even small UV spikes darken post-blemish spots again.',
    safety_notes:
      'Cosmetic tone-brightening serum; results are gradual and never permanent if sun protection is skipped.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD158',
    product_name: 'Colloidal Oat & Squalane Barrier Cushion Serum',
    product_type: 'Serum',
    subcategory: 'Barrier Lipid Serum',
    formulation_type: 'Milky Lipid Serum',
    texture: 'Serum',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Barrier Support', 'Sensitivity', 'Dryness', 'Redness'],
    key_ingredients: ['Colloidal Oatmeal', 'Squalane', 'Ceramides', 'Panthenol'],
    description:
      'A comforting milky barrier concentrate combining biomimetic squalane, ceramides, and oat soothing fractions for tight or over-exfoliated skin.',
    why_recommended:
      'Replaces tingling multi-active serums cleanly when skin needs rest and moisture recovery.',
    how_to_use:
      'Press 3 drops into damp skin morning and evening whenever barrier tightness appears.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM as needed',
    tips: 'Use as your primary serum for 2 weeks if your skin recently became sensitized by strong actives.',
    safety_notes:
      'Avoid if you have known oat sensitivities; check actual label for fragrance additions.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD159',
    product_name: 'Mandelic 5% + Allantoin Smooth Night Drop',
    product_type: 'Serum',
    subcategory: 'Gentle Exfoliating Serum',
    formulation_type: 'Mild AHA Drop',
    texture: 'Serum',
    skin_types: ['Dry', 'Sensitive', 'Normal', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dark Spots'],
    key_ingredients: ['Mandelic Acid', 'Allantoin', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'A slow-penetrating 5% mandelic AHA serum cushioned with humectants to softly refine bumpy texture and dull appearance with minimal sting.',
    why_recommended:
      'Mandelic acid has a larger molecular size than glycolic acid, making it more comfortable for reactive or melanin-rich complexions.',
    how_to_use:
      'Apply 2–3 drops on dry evening skin 1–2 times weekly and follow with barrier moisturizer.',
    routine: 'PM',
    usage_frequency: '1–2 evenings per week',
    tips: 'Do not combine on the same night with salicylic acid, glycolic acid, or retinol.',
    safety_notes:
      'AHAs raise UV sensitivity—daily broad-spectrum SPF 30+ is mandatory every morning.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD160',
    product_name: 'Ectoin + Beta-Glucan Hydration Concentrate',
    product_type: 'Serum',
    subcategory: 'Hydrating Concentrate',
    formulation_type: 'Soothing Aqueous Gel',
    texture: 'Gel',
    skin_types: ['Dry', 'Sensitive', 'Oily', 'Combination', 'Normal'],
    concerns: ['Dehydration', 'Barrier Support', 'Sensitivity'],
    key_ingredients: ['Ectoin', 'Beta-Glucan', 'Glycerin', 'Hyaluronic Acid'],
    description:
      'An oil-free soothing hydration serum built around beta-glucan and ectoin to bind water deeply in dry or shiny dehydrated skin alike.',
    why_recommended:
      'Offers weightless comfort without clogging oily T-zones while relieving dry tightness.',
    how_to_use:
      'Smooth over slightly damp face morning and night and seal immediately with lotion or cream.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Excellent buffer underneath stronger evening active treatments once skin feels ready.',
    safety_notes:
      'Minimal irritation profile; check full retail formula for fragrance or preservative triggers.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD161',
    product_name: 'Hyaluronic & Green Tea Oil-Free Water Gel',
    product_type: 'Moisturizer',
    subcategory: 'Water Gel Moisturizer',
    formulation_type: 'Oil-Free Hydro-Gel',
    texture: 'Gel',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Dehydration', 'Oiliness', 'Pores'],
    key_ingredients: ['Hyaluronic Acid', 'Green Tea', 'Glycerin', 'Panthenol'],
    description:
      'A translucent oil-free water gel moisturizer that bursts into cool hydration on contact and absorbs cleanly with a soft, shine-free finish.',
    why_recommended:
      'Gives oily and humid-climate users real hydration so skin feels plump without feeling coated.',
    how_to_use:
      'Smooth evenly over face and neck morning and night after serums (followed by SPF in AM).',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Store at cool room temperature for extra soothing freshness after exercise.',
    safety_notes:
      'No non-comedogenic laboratory claim is attached; check full retail INCI if sensitive to specific silicones.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD162',
    product_name: 'Squalane & Panthenol Weightless Fluid Lotion',
    product_type: 'Moisturizer',
    subcategory: 'Lightweight Lotion',
    formulation_type: 'Oil-in-Water Fluid',
    texture: 'Lotion',
    skin_types: ['Normal', 'Combination', 'Sensitive', 'Oily'],
    concerns: ['Barrier Support', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Squalane', 'Panthenol', 'Glycerin', 'Ceramides'],
    description:
      'A pourable everyday barrier lotion supplying skin-identical squalane and B5 without heavy waxes or thick balm drag.',
    why_recommended:
      'Ideal year-round layer under sunscreen for normal or combination skin seeking breathability plus true barrier care.',
    how_to_use:
      'Pump a nickel-sized amount into palms and spread gently over damp face and neck AM and PM.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Great daytime moisturizer when richer night creams feel too thick under mineral SPF.',
    safety_notes:
      'Cosmetic barrier moisturizer; verify label for fragrance-free confirmation.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD163',
    product_name: 'Madecassoside & Zinc Light Recovery Gel-Cream',
    product_type: 'Moisturizer',
    subcategory: 'Soothing Gel-Cream',
    formulation_type: 'Calming Gel-Cream',
    texture: 'Gel',
    skin_types: ['Sensitive', 'Oily', 'Combination'],
    concerns: ['Redness', 'Acne & Breakouts', 'Sensitivity'],
    key_ingredients: ['Centella Asiatica', 'Zinc', 'Panthenol', 'Allantoin'],
    description:
      'A cool light gel-cream moisturizer featuring centella madecassoside and soothing zinc to comfort blemish-prone yet easily irritated skin.',
    why_recommended:
      'Calms red-looking post-blemish skin and dry active patches without heavy occlusive oils.',
    how_to_use:
      'Apply evenly after gentle cleansing and hydrating serums AM and PM.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Pair with a mild cleanser instead of harsh scrubs for calmer-looking cheeks and jawlines.',
    safety_notes:
      'Patch test behind the ear; consult a healthcare professional for painful or deep skin symptoms.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD164',
    product_name: 'Oat & Shea Fragrance-Free Comfort Balm',
    product_type: 'Moisturizer',
    subcategory: 'Barrier Balm',
    formulation_type: 'Rich Lipid Balm',
    texture: 'Balm',
    skin_types: ['Dry', 'Sensitive'],
    concerns: ['Dryness', 'Barrier Support', 'Redness', 'Sensitivity'],
    key_ingredients: ['Colloidal Oatmeal', 'Shea Butter', 'Panthenol', 'Ceramides'],
    description:
      'A concentrated fragrance-free barrier cream-balm tailored for cold wind, dry winter patches, and sensitized flaky zones.',
    why_recommended:
      'Higher lipid content protects chapped areas against environmental dryness far longer than fluid gels.',
    how_to_use:
      'Warm a small amount between fingertips and press gently onto dry patches or the full face as the last PM step.',
    routine: 'PM',
    usage_frequency: 'Nightly or as needed in cold dry weather',
    tips: 'Can be applied strictly onto dry cheeks while keeping oily T-zone lighter.',
    safety_notes:
      'Fragrance-free reference; heavy balms may feel overly rich on oily or congestion-prone skin.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD165',
    product_name: 'Triple Lipid (Ceramide-Cholesterol-Fatty Acid) Night Cream',
    product_type: 'Moisturizer',
    subcategory: 'Night Cream',
    formulation_type: 'Physiological Lipid Emulsion',
    texture: 'Cream',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Signs of Aging', 'Barrier Support'],
    key_ingredients: ['Ceramides', 'Cholesterol', 'Fatty Acids', 'Squalane'],
    description:
      'A rich biomimetic evening cream uniting ceramides, cholesterol, and free fatty acids to comfort mature or dry complexions overnight.',
    why_recommended:
      'Supports soft, supple morning skin comfort especially when using gentle retinoids or winter heating.',
    how_to_use:
      'Smooth over face and neck as your final evening moisturizing step after water-based serums.',
    routine: 'PM',
    usage_frequency: 'Every evening',
    tips: 'Apply thinly over damp skin or buffer directly over retinoids if dryness shows up.',
    safety_notes:
      'Exact lipid ratios vary across retail manufacturers; complete formula details are unavailable here.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD166',
    product_name: 'Urea 5% Facial Hydration & Flake-Comfort Cream',
    product_type: 'Moisturizer',
    subcategory: 'Urea Face Cream',
    formulation_type: 'Humectant Comfort Cream',
    texture: 'Cream',
    skin_types: ['Dry', 'Normal', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Uneven Texture', 'Barrier Support'],
    key_ingredients: ['Urea', 'Glycerin', 'Ceramides', 'Squalane'],
    description:
      'A gentle 5% urea facial moisturizer delivering deep water binding and mild surface softening for tight, flaky facial skin without strong acid sting.',
    why_recommended:
      'Low-strength 5% urea serves primarily as a moisture-binding humectant suitable for facial barriers (unlike high-strength 20% foot creams).',
    how_to_use:
      'Apply a thin even layer over clean damp face morning and/or evening.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and/or PM',
    tips: 'Do not confuse 5% facial urea with 10%–20% rough-heel body creams meant only for thick skin.',
    safety_notes:
      'Patch test carefully if your skin is raw or broken, as urea can sting compromised cracks temporarily.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD167',
    product_name: 'Niacinamide & Peptides Balanced Day Lotion',
    product_type: 'Moisturizer',
    subcategory: 'Day Lotion',
    formulation_type: 'Multi-Tasking Day Lotion',
    texture: 'Lotion',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Signs of Aging', 'Dullness', 'Barrier Support'],
    key_ingredients: ['Niacinamide', 'Peptides', 'Squalane', 'Glycerin'],
    description:
      'A satin-finish daytime lotion offering balanced ceramide-friendly hydration and peptides in one step under daily sunscreen.',
    why_recommended:
      'Streamlines morning routines for busy users who prefer combining moisturizing and peptide support in one simple step.',
    how_to_use:
      'Smooth evenly onto cleansed face and neck every morning prior to SPF 30+.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Wait 1–2 minutes after applying lotion before layering sunscreen so filters spread uniformly.',
    safety_notes:
      'Patch test first; check packaging if avoiding added fragrance.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD168',
    product_name: 'Fragrance-Free Petrolatum & Ceramide Lock Ointment',
    product_type: 'Moisturizer',
    subcategory: 'Occlusive Ointment',
    formulation_type: 'Semi-Occlusive Protective Ointment',
    texture: 'Balm',
    skin_types: ['Dry', 'Sensitive'],
    concerns: ['Dryness', 'Barrier Support', 'Sensitivity'],
    key_ingredients: ['Petrolatum', 'Ceramides', 'Panthenol'],
    description:
      'A fragrance-free protective cosmetic ointment designed to trap moisture over dry winter patches, windburn feel, or post-cleansing dehydration.',
    why_recommended:
      'Petrolatum minimizes overnight transepidermal water loss efficiently over hydrating layers.',
    how_to_use:
      'Apply a tiny pea-sized veil strictly as your final night step over dry areas or damp moisturizer.',
    routine: 'PM',
    usage_frequency: 'As needed over dry areas in PM',
    tips: 'Never trap strong prescription or high-percentage exfoliating acids under heavy ointments unless advised by a clinician—it increases irritation.',
    safety_notes:
      'Fragrance-free reference; purely cosmetic moisture shield—not a sterile wound dressing.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD169',
    product_name: 'Azelaic & Centella Redness-Comfort Cream',
    product_type: 'Moisturizer',
    subcategory: 'Calming Cream',
    formulation_type: 'Soft Calming Emulsion',
    texture: 'Cream',
    skin_types: ['Sensitive', 'Normal', 'Combination', 'Dry'],
    concerns: ['Redness', 'Sensitivity', 'Dark Spots'],
    key_ingredients: ['Azelaic Acid', 'Centella Asiatica', 'Allantoin', 'Glycerin'],
    description:
      'A buffered cream moisturizer incorporating cosmetic azelaic derivatives and cica to visibly calm flushed skin tone comfortably.',
    why_recommended:
      'Delivers moisturizing cushion while softly toning visible redness look without drying gels.',
    how_to_use:
      'Apply thinly over clean face morning and evening (follow with broad-spectrum SPF in AM).',
    routine: 'AM | PM',
    usage_frequency: 'Once or twice daily as tolerated',
    tips: 'Keep morning sunscreen consistent alongside tone-supporting formulas.',
    safety_notes:
      'Not a medical treatment for rosacea or inflammatory skin diseases; seek professional evaluation for persistent flushing or bumps.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD170',
    product_name: '100% Mineral Zinc Oxide Sheer Fluid SPF 45',
    product_type: 'Sunscreen',
    subcategory: 'Mineral Sunscreen',
    formulation_type: 'Shake-Well Mineral Fluid',
    texture: 'Fluid',
    skin_types: ['Sensitive', 'Combination', 'Normal', 'Oily'],
    concerns: ['Sensitivity', 'Redness', 'Signs of Aging', 'Dark Spots'],
    key_ingredients: ['Zinc Oxide', 'Squalane', 'Vitamin E (Tocopherol)'],
    description:
      'A shake-well fluid mineral sunscreen formulated solely with UV-shielding zinc oxide in a lighter emollient carrier to help reduce chalky thickness.',
    why_recommended:
      'Mineral zinc filters are often favored around sensitive eye skin or when chemical filters cause stinging.',
    how_to_use:
      'Shake bottle thoroughly before dispensing two finger-lengths onto face and neck 15 minutes before sun exposure; reapply every 2 hours outdoors.',
    routine: 'AM',
    usage_frequency: 'Daily every morning',
    tips: 'Wait briefly and gently pat rather than rubbing hard so mineral fluids set evenly with minimal white cast.',
    safety_notes:
      'Sheerness varies across deeper skin tones—look for tinted mineral variations if white cast appears.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD171',
    product_name: 'Fragrance-Free Mineral Sensitive-Comfort SPF 50 Cream',
    product_type: 'Sunscreen',
    subcategory: 'Sensitive Mineral Sunscreen',
    formulation_type: 'Zinc & Titanium Barrier Cream',
    texture: 'Cream',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Sensitivity', 'Dryness', 'Barrier Support', 'Signs of Aging'],
    key_ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Ceramides', 'Colloidal Oatmeal'],
    description:
      'A cushioned fragrance-free mineral sunscreen enriched with soothing ceramides and oat to shield dry, reactive faces comfortably.',
    why_recommended:
      'Combines moisturizing barrier comfort with gentle non-stinging mineral broad-spectrum UV protection.',
    how_to_use:
      'Apply generously as your final morning routine step over moisturizer (or solo if skin is comfortable) and reapply during direct sun.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Use a mild oil or balm cleanser at night to remove water-resistant mineral sunscreens completely.',
    safety_notes:
      'Fragrance-free formulation reference; inspect water-resistance hours on packaging outdoors.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD172',
    product_name: 'Hybrid UV Filter Hydrating Dewy Lotion SPF 50',
    product_type: 'Sunscreen',
    subcategory: 'Hybrid Sunscreen',
    formulation_type: 'Hydrating Milk Lotion SPF',
    texture: 'Lotion',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Dehydration', 'Dullness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['UV Filters', 'Hyaluronic Acid', 'Panthenol', 'Niacinamide'],
    description:
      'A cosmetic-friendly hybrid sunscreen combining organic and mineral UV protection with niacinamide and panthenol for zero white cast and radiant comfort.',
    why_recommended:
      'Works nicely across deeper and lighter skin tones seeking moisturizing daily broad-spectrum coverage without chalkiness.',
    how_to_use:
      'Apply generously across face, ears, and neck every morning; reapply every 2 hours with prolonged sun exposure.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Can often double as your morning moisturizer when humidity is moderate to high.',
    safety_notes:
      'Individuals with reactive eyes should check whether organic UV filters sting near lash lines.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD173',
    product_name: 'Oil-Control Dry-Touch Matte Fluid SPF 50',
    product_type: 'Sunscreen',
    subcategory: 'Matte Sunscreen',
    formulation_type: 'Sebum-Absorbing Fluid SPF',
    texture: 'Fluid',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Acne & Breakouts', 'Pores', 'Dark Spots'],
    key_ingredients: ['UV Filters', 'Silica', 'Niacinamide', 'Green Tea'],
    description:
      'A fast-setting dry-touch fluid sunscreen incorporating oil-absorbing silica microspheres and niacinamide for humid weather and shine-prone T-zones.',
    why_recommended:
      'Helps reduce midday greasiness so oily skin users feel comfortable reapplying daily UV protection.',
    how_to_use:
      'Apply generously across clean or lightly moisturized morning skin and allow 2 minutes to set to a soft-matte finish.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Avoid heavy layers underneath matte sunscreens to minimize pilling.',
    safety_notes:
      'Matte finishes with silica or alcohol derivatives can feel tight on dry cheeks.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD174',
    product_name: 'Water-Resistant Outdoor Face & Body SPF 50 Lotion',
    product_type: 'Sunscreen',
    subcategory: 'Sport / Outdoor Sunscreen',
    formulation_type: 'Water-Resistant Emulsion',
    texture: 'Lotion',
    skin_types: ['Normal', 'Dry', 'Combination', 'Oily'],
    concerns: ['Dark Spots', 'Signs of Aging', 'Dullness'],
    key_ingredients: ['UV Filters', 'Glycerin', 'Vitamin E (Tocopherol)'],
    description:
      'A durable sweat- and water-resistant broad-spectrum lotion designed for outdoor commutes, swimming, and extended daytime sun activity.',
    why_recommended:
      'Stays evenly anchored better than ultra-sheer indoor fluids during sweating or water exposure.',
    how_to_use:
      'Apply liberally 15 minutes before sun exposure and reapply immediately after swimming, heavy sweating, or towel drying (at least every 2 hours).',
    routine: 'AM',
    usage_frequency: 'Daily for outdoor activities',
    tips: 'Remove thoroughly every evening with an oil cleanse or generous gentle wash.',
    safety_notes:
      'No sunscreen blocks 100% of UV rays; pair with shade, hats, and sunglasses outdoors.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD175',
    product_name: 'Universal Iron-Oxide Tinted Mineral Barrier SPF 40',
    product_type: 'Sunscreen',
    subcategory: 'Tinted Mineral Sunscreen',
    formulation_type: 'Zinc + Iron Oxide Lotion',
    texture: 'Lotion',
    skin_types: ['Normal', 'Dry', 'Sensitive', 'Combination'],
    concerns: ['Dark Spots', 'Redness', 'Signs of Aging'],
    key_ingredients: ['Zinc Oxide', 'Iron Oxides', 'Squalane', 'Niacinamide'],
    description:
      'A sheer iron-oxide tinted mineral UV lotion helping neutralize mineral cast while offering gentle visible-light defense helpful for uneven pigment routines.',
    why_recommended:
      'Iron oxides add light-tone coverage and help shield stubborn dark spots from visible daylight.',
    how_to_use:
      'Blend evenly across face and jawlines as your morning final step, ensuring adequate quantity rather than tiny dots.',
    routine: 'AM',
    usage_frequency: 'Daily every morning',
    tips: 'If tint appears uneven in shade tone, pair untinted broad-spectrum SPF underneath.',
    safety_notes:
      'Tinted SPF must still be applied in full sunscreen thickness—not sparingly like makeup.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD176',
    product_name: 'No-Sting Mineral Stick SPF 50 for Eyes & Reapplication',
    product_type: 'Sunscreen',
    subcategory: 'Sunscreen Stick',
    formulation_type: 'Solid Wax-Ester Mineral Stick',
    texture: 'Stick / Solid',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Signs of Aging', 'Dark Spots'],
    key_ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Squalane', 'Candelilla Wax'],
    description:
      'A portable solid mineral UV stick formulated without runny eye-stinging solvents for messy-free touch-ups around eye areas, lips edges, and hands.',
    why_recommended:
      'Ideal companion tool for convenient daytime UV reapplication over bare skin or skincare without liquid leaks.',
    how_to_use:
      'Glide evenly back-and-forth 4 passes per area outdoors every 2 hours and blend edges gently with clean fingers.',
    routine: 'AM',
    usage_frequency: 'Daily morning & midday reapplication',
    tips: 'Wipe stick surface with a clean tissue periodically to keep it hygienic.',
    safety_notes:
      'Solid sticks require multiple overlapping swipes to reach labeled SPF thickness; better for targeted spots and reapplication.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD177',
    product_name: 'Niacinamide Dewy Sunscreen Serum Drops SPF 40',
    product_type: 'Sunscreen',
    subcategory: 'Serum Sunscreen',
    formulation_type: 'Fluid Serum-UV Emulsion',
    texture: 'Fluid',
    skin_types: ['Normal', 'Combination', 'Dry'],
    concerns: ['Dullness', 'Dehydration', 'Dark Spots'],
    key_ingredients: ['UV Filters', 'Niacinamide', 'Hyaluronic Acid', 'Glycerin'],
    description:
      'A featherweight fluid sunscreen-serum hybrid delivering broad-spectrum UV defense with skin-plumping humectants and zero heavy cream film.',
    why_recommended:
      'Appeals to users who dislike thick lotions and want effortless morning layering.',
    how_to_use:
      'Shake well if fluid, measure full two-finger amount, and apply across face and neck every morning.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Liquid serum sunscreens spread fast—always apply enough quantity rather than 3 tiny drops.',
    safety_notes:
      'Not water-resistant unless stated; use sport-resistant SPF for swimming or workouts.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD178',
    product_name: 'Gluconolactone (PHA 4%) Sensitive Exfoliating Toner',
    product_type: 'Exfoliant',
    subcategory: 'PHA Exfoliating Toner',
    formulation_type: 'Mild Polyhydroxy Acid Liquid',
    texture: 'Liquid',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Gluconolactone (PHA)', 'Lactobionic Acid', 'Panthenol', 'Glycerin'],
    description:
      'A mild polyhydroxy acid leave-on toner formulated to softly refine rough surface flakes while acting simultaneously as a water-binding humectant.',
    why_recommended:
      'Significantly gentler than glycolic or salicylic liquids for delicate or dry skin wanting smooth radiance.',
    how_to_use:
      'Pat thinly onto clean evening skin 2–3 nights per week before soothing moisturizer.',
    routine: 'PM',
    usage_frequency: '2–3 evenings per week',
    tips: 'Avoid pairing with strong retinoids on the same night until tolerance is clearly confirmed.',
    safety_notes:
      'Patch test behind ear; wear daily broad-spectrum morning SPF whenever using exfoliating acids.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD179',
    product_name: 'Mandelic 8% + Licorice Gentle Evening Liquid Exfoliant',
    product_type: 'Exfoliant',
    subcategory: 'Mandelic AHA Liquid',
    formulation_type: 'Leave-On Mild AHA',
    texture: 'Liquid',
    skin_types: ['Normal', 'Combination', 'Sensitive', 'Dry'],
    concerns: ['Uneven Texture', 'Dark Spots', 'Dullness', 'Acne & Breakouts'],
    key_ingredients: ['Mandelic Acid', 'Licorice Root', 'Allantoin', 'Glycerin'],
    description:
      'An 8% mandelic acid toning exfoliant buffered with soothing licorice and allantoin to help smooth uneven texture and fade post-blemish dullness look.',
    why_recommended:
      'Slower surface penetration makes mandelic an approachable first AHA for reactive or deeper skin tones.',
    how_to_use:
      'Swipe or press thinly over clean dry skin 1–2 nights per week and moisturize afterward.',
    routine: 'PM',
    usage_frequency: '1–2 evenings per week',
    tips: 'Never apply directly onto freshly shaved or broken skin.',
    safety_notes:
      'Increases sun sensitivity—morning SPF 30+ is essential.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD180',
    product_name: 'Salicylic Acid 1% + Oat Low-Strength BHA Toner',
    product_type: 'Exfoliant',
    subcategory: 'Low-Strength BHA',
    formulation_type: 'Buffered 1% BHA Solution',
    texture: 'Liquid',
    skin_types: ['Combination', 'Sensitive', 'Oily', 'Normal'],
    concerns: ['Pores', 'Acne & Breakouts', 'Oiliness', 'Sensitivity'],
    key_ingredients: ['Salicylic Acid', 'Colloidal Oatmeal', 'Green Tea', 'Glycerin'],
    description:
      'A gentle 1% salicylic acid clarifying toner cushioned with oat and green tea for congested T-zones that find 2% BHA liquids overly drying.',
    why_recommended:
      'Allows combination or slightly reactive skin types to care for visible pores softly without dehydration lines.',
    how_to_use:
      'Apply thinly onto congested T-zone areas 2 evenings per week and follow with moisturizer.',
    routine: 'PM',
    usage_frequency: '2 evenings per week',
    tips: 'Spot-applying strictly on nose/chin preserves comfort on drier cheeks.',
    safety_notes:
      'Patch test; consult a healthcare professional before using salicylic acid leave-ons during pregnancy.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD181',
    product_name: 'Lactic Acid 7% + Hyaluronic Smoothing Milk Peel',
    product_type: 'Exfoliant',
    subcategory: 'Lactic Acid Exfoliant',
    formulation_type: 'Buffered Creamy AHA Liquid',
    texture: 'Lotion',
    skin_types: ['Dry', 'Normal', 'Combination'],
    concerns: ['Uneven Texture', 'Dullness', 'Dark Spots', 'Signs of Aging'],
    key_ingredients: ['Lactic Acid', 'Hyaluronic Acid', 'Squalane', 'Glycerin'],
    description:
      'A cushioned lactic acid night treatment formulated with humectants to softly resurface dry surface dullness without alcohol sting.',
    why_recommended:
      'Lactic acid provides gentle smoothing paired with water-binding conditioning ideal for dry dullness.',
    how_to_use:
      'Smooth a thin layer over dry clean face once or twice weekly in the evening, followed by cream.',
    routine: 'PM',
    usage_frequency: '1–2 evenings per week',
    tips: 'Wait 15 minutes after showering before applying AHAs on warm flushed skin.',
    safety_notes:
      'Do not combine on the same night with retinol, vitamin C (L-ascorbic), or glycolic peels. Wear daily SPF.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD182',
    product_name: 'Azelaic Acid 10% + Bisabolol Cosmetic Suspension',
    product_type: 'Treatment',
    subcategory: 'Azelaic Suspension',
    formulation_type: 'Velvet Cream Suspension',
    texture: 'Cream',
    skin_types: ['Oily', 'Combination', 'Normal', 'Sensitive'],
    concerns: ['Redness', 'Dark Spots', 'Uneven Texture', 'Acne & Breakouts'],
    key_ingredients: ['Azelaic Acid', 'Bisabolol', 'Glycerin'],
    description:
      'A 10% cosmetic azelaic cream-gel suspension paired with chamomile-derived bisabolol to smooth uneven bumpy feel and brighten tone appearance.',
    why_recommended:
      'Offers non-bleaching tone brightening and texture comfort in an adaptable PM or AM step.',
    how_to_use:
      'Apply a thin pea-sized layer over moisturized or clean dry skin once daily in the evening initially.',
    routine: 'PM',
    usage_frequency: '3–7 evenings per week as tolerated',
    tips: 'Apply AFTER lightweight hydrating serum/moisturizer if you experience brief mild itching during the first week.',
    safety_notes:
      'Cosmetic formulation only; does not treat medical conditions or prescription dermatologic disorders.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD183',
    product_name: 'Hydrocolloid Targeted Blemish Patch (Unmedicated)',
    product_type: 'Treatment',
    subcategory: 'Hydrocolloid Patch',
    formulation_type: 'Adhesive Moisture-Absorbing Patch',
    texture: 'Stick / Solid',
    skin_types: ['Oily', 'Combination', 'Normal', 'Sensitive', 'Dry'],
    concerns: ['Acne & Breakouts', 'Barrier Support'],
    key_ingredients: ['Hydrocolloid Polymer'],
    description:
      'Ultra-thin adhesive hydrocolloid patches (free of drying acids or harsh irritants) designed to shield isolated blemishes from picking and absorb surface fluid.',
    why_recommended:
      'Creates a protective barrier over surface blemishes safely even for very reactive users avoiding active spot acids.',
    how_to_use:
      'Clean and dry skin completely (before serums/creams), press patch cleanly over target spot for 6–8 hours, and peel off gently with warm water.',
    routine: 'PM',
    usage_frequency: 'As needed on isolated spots',
    tips: 'Stick directly on clean dry skin before moisturizer so edges adhere neatly.',
    safety_notes:
      'Cosmetic protective shield; seek medical care for deep, painful bumps or skin infections.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD184',
    product_name: 'Colloidal Sulfur 3% + Kaolin Rinse-Off Spot Paste',
    product_type: 'Treatment',
    subcategory: 'Sulfur Spot Paste',
    formulation_type: 'Short-Contact Clay Spot Mask',
    texture: 'Clay / Paste',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores'],
    key_ingredients: ['Sulfur', 'Kaolin', 'Zinc Oxide', 'Glycerin'],
    description:
      'A rinse-off purifying clay and low-percentage sulfur spot paste helping calm occasional shiny congestion spots gently without fabric bleaching.',
    why_recommended:
      'Wash-off spot care limits extended dry peeling while gently helping excess oil settle.',
    how_to_use:
      'Dab onto cleansed problem spots for 10 minutes max, rinse thoroughly with lukewarm water, and moisturize.',
    routine: 'PM',
    usage_frequency: '2–3 times weekly on active spots only',
    tips: 'Mild mineral sulfur scent is normal—rinse completely and avoid eye contours.',
    safety_notes:
      'Avoid if allergic to topical sulfur preparations; discontinue immediately if over-drying or redness occurs.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD185',
    product_name: 'Cica-Zinc Overnight Soothing Barrier Repair Paste',
    product_type: 'Treatment',
    subcategory: 'Calming Recovery Paste',
    formulation_type: 'Zinc & Centella Recovery Paste',
    texture: 'Balm',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Redness', 'Sensitivity', 'Barrier Support'],
    key_ingredients: ['Zinc', 'Centella Asiatica', 'Panthenol', 'Shea Butter'],
    description:
      'A concentrated non-acid soothing zinc and cica paste built for calming visible windburn-feel areas, chafed skin around nostrils, and minor irritation spots.',
    why_recommended:
      'Physically cushions reactive patches without harsh preservatives or active exfoliants.',
    how_to_use:
      'Pat a pea-sized dab gently over clean localized sensitive patches as the last step before bed.',
    routine: 'PM',
    usage_frequency: 'As needed during barrier irritation periods',
    tips: 'Warm slightly on clean fingertips before tapping rather than dragging across delicate red areas.',
    safety_notes:
      'Not intended for open bleeding wounds or severe dermatologic infections.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD186',
    product_name: 'Colloidal Oatmeal & Panthenol Calming Cream Mask',
    product_type: 'Face Mask',
    subcategory: 'Soothing Wash-Off Mask',
    formulation_type: 'Rich Oat Recovery Mask',
    texture: 'Cream',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Colloidal Oatmeal', 'Panthenol', 'Allantoin', 'Glycerin'],
    description:
      'A fragrance-free creamy wash-off soothing mask formulated to hydrate and settle irritated-feeling skin within 10–15 minutes.',
    why_recommended:
      'Restores cool comfort after dry travel flights, seasonal wind, or inadvertent over-exfoliation.',
    how_to_use:
      'Smooth a generous coat over clean damp face, leave for 10–15 minutes, and rinse softly with lukewarm water.',
    routine: 'PM',
    usage_frequency: '1–2 times weekly',
    tips: 'Follow immediately with your calming moisturizer while face remains subtly dewy.',
    safety_notes:
      'Patch test for oat compatibility; non-medical comfort mask only.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD187',
    product_name: 'Pink Kaolin & Rice Starch Gentle Pore Mask',
    product_type: 'Face Mask',
    subcategory: 'Clay Mask',
    formulation_type: 'Creamy Non-Cracking Clay Mask',
    texture: 'Clay / Paste',
    skin_types: ['Combination', 'Oily', 'Normal', 'Sensitive'],
    concerns: ['Pores', 'Oiliness', 'Dullness'],
    key_ingredients: ['Kaolin', 'Glycerin', 'Allantoin', 'Green Tea'],
    description:
      'A cushioned pink kaolin clay mask infused with glycerin so it absorbs T-zone oil cleanly without drying into a stiff, tight crackled crust.',
    why_recommended:
      'Softens oil-clogged T-zones gently for combination skin that finds bentonite or charcoal clays too harsh.',
    how_to_use:
      'Apply a thin layer across T-zone or face for 8–10 minutes max, rinsing with warm water while still slightly pliable.',
    routine: 'PM',
    usage_frequency: 'Once weekly',
    tips: 'Do not wait until clay turns rock-hard and flaky—rinse when it begins looking matte.',
    safety_notes:
      'Follow with hydrating serum and moisturizer; never use on actively peeling skin.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD188',
    product_name: 'Aloe, Beta-Glucan & Green Tea Cooling Gel Mask',
    product_type: 'Face Mask',
    subcategory: 'Hydrating Gel Mask',
    formulation_type: 'Water-Rich Jelly Mask',
    texture: 'Gel',
    skin_types: ['Oily', 'Combination', 'Normal', 'Sensitive', 'Dry'],
    concerns: ['Dehydration', 'Redness', 'Dullness'],
    key_ingredients: ['Aloe Vera', 'Beta-Glucan', 'Green Tea', 'Hyaluronic Acid'],
    description:
      'A chilled bouncy gel wash-off mask packing oil-free humectants and antioxidant green tea for quick hydration relief after warm outdoor days.',
    why_recommended:
      'Delivers immediate water plumpness without pore heaviness for oily or warm-weather skin.',
    how_to_use:
      'Smooth a cool even layer over clean skin, relax 10 minutes, rinse gently, and seal in with lotion.',
    routine: 'PM',
    usage_frequency: '1–3 times weekly',
    tips: 'Ideal before daytime events or following hot humid commutes.',
    safety_notes:
      'Check actual formula preservative & fragrance profile before applying around eyes.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD189',
    product_name: 'Ceramide & Squalane Overnight Sleeping Barrier Mask',
    product_type: 'Face Mask',
    subcategory: 'Overnight Mask',
    formulation_type: 'Leave-On Night Gel-Cream Mask',
    texture: 'Cream',
    skin_types: ['Dry', 'Normal', 'Combination', 'Sensitive'],
    concerns: ['Dryness', 'Dehydration', 'Barrier Support', 'Signs of Aging'],
    key_ingredients: ['Ceramides', 'Squalane', 'Hyaluronic Acid', 'Panthenol'],
    description:
      'A leave-on sleeping mask that forms a breathable moisture cocoon overnight so dry skin wakes soft and calm.',
    why_recommended:
      'Locks in hydration serums in dry winter air without oily pillow transfers typical of raw heavy waxes.',
    how_to_use:
      'Smooth over or in place of night cream 2–3 nights weekly as your final evening step.',
    routine: 'PM',
    usage_frequency: '2–3 nights per week',
    tips: 'Wait 5 minutes before resting your cheek on your pillow so the barrier layer sets cleanly.',
    safety_notes:
      'Avoid layering thickly directly over high-strength exfoliants if skin heats or stings easily.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD190',
    product_name: 'Charcoal & Salicylic T-Zone Purifying Clay Mask',
    product_type: 'Face Mask',
    subcategory: 'Clarifying Clay Mask',
    formulation_type: 'Oil-Control Clay Mask',
    texture: 'Clay / Paste',
    skin_types: ['Oily', 'Combination'],
    concerns: ['Oiliness', 'Pores', 'Acne & Breakouts'],
    key_ingredients: ['Kaolin', 'Salicylic Acid', 'Niacinamide', 'Green Tea'],
    description:
      'A targeted charcoal-kaolin and gentle BHA clarifying clay mask made specifically for congested nose, forehead, and chin zones.',
    why_recommended:
      'Helps lift trapped oil film on extra-oily zones once a week when used strictly on oily areas.',
    how_to_use:
      'Apply thinly over oily T-zone only for 7–10 minutes max, rinse gently with lukewarm water, and moisturize thoroughly.',
    routine: 'PM',
    usage_frequency: 'Once weekly (maximum)',
    tips: 'Skip cheeks entirely if you have combination skin—multi-mask with an oat cream mask on cheeks instead.',
    safety_notes:
      'Avoid combining with leave-on exfoliating serums or retinoids on the same evening.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD191',
    product_name: 'Rice Enzyme & Oat Micro-Polishing Wash-Off Powder',
    product_type: 'Exfoliant',
    subcategory: 'Enzyme Powder Exfoliant',
    formulation_type: 'Water-Activated Enzyme Powder',
    texture: 'Powder',
    skin_types: ['Normal', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Uneven Texture', 'Dullness', 'Pores'],
    key_ingredients: ['Colloidal Oatmeal', 'Allantoin', 'Rice Enzymes'],
    description:
      'A soft water-activated enzyme cleansing powder delivering gentle surface smoothing without abrasive nut-shell or plastic scratch beads.',
    why_recommended:
      'Water ratio adjusts cushion strength effortlessly; acid-free polishing fits users avoiding AHAs or BHAs.',
    how_to_use:
      'Pour half-teaspoon into wet palms, work with water until creamy foam forms (dissolving grit completely), massage gently 20 seconds, rinse.',
    routine: 'PM',
    usage_frequency: '1–2 times weekly',
    tips: 'Add extra water if skin feels dry—never scrub undissolved powder against bare skin.',
    safety_notes:
      'Keep bottle dry inside cupboards away from direct shower steam; patch test sensitive cheeks.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD192',
    product_name: 'Ceramide & Squalane Rich Eye Barrier Balm',
    product_type: 'Eye Care',
    subcategory: 'Eye Barrier Cream',
    formulation_type: 'Fragrance-Free Lipid Eye Cream',
    texture: 'Cream',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Barrier Support', 'Sensitivity', 'Signs of Aging'],
    key_ingredients: ['Ceramides', 'Squalane', 'Shea Butter', 'Panthenol'],
    description:
      'A rich cushioning fragrance-free under-eye cream designed to comfort dryness and tightness around delicate eye contours without fragrance sting.',
    why_recommended:
      'Eye skin has fewer oil glands; targeted ceramides soften fine dryness lines softly day and night.',
    how_to_use:
      'Tap half a grain-of-rice dot gently along the orbital bone using your ring finger morning and night.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM and PM',
    tips: 'Keep product along the bony rim—product migrates naturally without getting inside eyes.',
    safety_notes:
      'Avoid pulling or rubbing delicate eye tissue; rinse gently with cool water if cream migrates into eyes.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD193',
    product_name: 'Green Tea & Niacinamide Bright-Look Eye Serum',
    product_type: 'Eye Care',
    subcategory: 'Brightening Eye Gel-Serum',
    formulation_type: 'Cooling Antioxidant Eye Gel',
    texture: 'Gel',
    skin_types: ['Oily', 'Combination', 'Normal', 'Sensitive'],
    concerns: ['Dullness', 'Dark Spots', 'Dehydration'],
    key_ingredients: ['Green Tea', 'Niacinamide', 'Hyaluronic Acid', 'Panthenol'],
    description:
      'A featherweight hydrating eye gel uniting niacinamide and antioxidant green tea to help refresh tired-looking morning eye contours.',
    why_recommended:
      'Lightweight watery texture wears invisibly underneath daytime sunscreen without creasing.',
    how_to_use:
      'Pat gently along clean under-eye area morning and evening prior to daytime SPF.',
    routine: 'AM | PM',
    usage_frequency: 'Daily morning and evening',
    tips: 'Does not replace broad-spectrum sunglasses and sun protection outdoors.',
    safety_notes:
      'Cosmetic brightening only; hereditary or vascular dark circles depend on anatomy and lifestyle rather than creams alone.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD194',
    product_name: 'Bakuchiol 0.5% Gentle Smooth-Look Eye Cream',
    product_type: 'Eye Care',
    subcategory: 'Bakuchiol Eye Cream',
    formulation_type: 'Botanical Smooth-Look Cream',
    texture: 'Cream',
    skin_types: ['Dry', 'Normal', 'Sensitive', 'Combination'],
    concerns: ['Signs of Aging', 'Dryness', 'Uneven Texture'],
    key_ingredients: ['Bakuchiol', 'Peptides', 'Ceramides', 'Squalane'],
    description:
      'A fragrance-free retinol-alternative eye cream blending mild bakuchiol and peptides inside a rich ceramide base for gentle evening eye comfort.',
    why_recommended:
      'Supports smoother-looking eye texture for users who find true retinol eye creams too irritating.',
    how_to_use:
      'Tap a grain-of-rice dot gently along dry orbital eye bones in the evening.',
    routine: 'PM',
    usage_frequency: '3–7 evenings per week',
    tips: 'Start 3 evenings a week even with gentle botanical retinol alternatives around thin eyelid areas.',
    safety_notes:
      'Wear daytime sunglasses and gentle mineral sunscreen around eyes; stop if stinging persists.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD195',
    product_name: 'Panthenol & Colloidal Oat Ultra-Mild Eyelid Care Cream',
    product_type: 'Eye Care',
    subcategory: 'Sensitive Eyelid Balm',
    formulation_type: 'Minimalist Soothing Eye Emulsion',
    texture: 'Cream',
    skin_types: ['Sensitive', 'Dry', 'Normal'],
    concerns: ['Sensitivity', 'Redness', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Panthenol', 'Colloidal Oatmeal', 'Glycerin', 'Squalane'],
    description:
      'An ultra-minimal soothing eye cream containing zero acids, retinoids, or added perfume for dry, reactive eyelid zones.',
    why_recommended:
      'Comforts delicate dry contours when active serums migrate inadvertently or seasonal allergies irritate skin externally.',
    how_to_use:
      'Gently tap a thin film across dry external eye areas after cleansing.',
    routine: 'AM | PM',
    usage_frequency: 'Daily as needed',
    tips: 'Keep active exfoliating serums well away from orbital rims when eyelids feel sensitive.',
    safety_notes:
      'Not an ophthalmic medication; consult an eye specialist or physician for eye swelling, itching, or discharge.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD196',
    product_name: 'Shea, Squalane & Peptide Overnight Lip Mask',
    product_type: 'Lip Care',
    subcategory: 'Overnight Lip Mask',
    formulation_type: 'Rich Occlusive Lip Mask',
    texture: 'Balm',
    skin_types: ['Dry', 'Normal', 'Sensitive', 'Combination', 'Oily'],
    concerns: ['Dryness', 'Dehydration', 'Barrier Support'],
    key_ingredients: ['Shea Butter', 'Squalane', 'Peptides', 'Ceramides'],
    description:
      'A dense, cushiony overnight lip mask formulated with barrier lipids and peptides to trap moisture across chapped lips overnight.',
    why_recommended:
      'Stays put longer than thin daytime sticks when dry bedroom air dries lips overnight.',
    how_to_use:
      'Smooth a generous cushion across clean lips right before sleep.',
    routine: 'PM',
    usage_frequency: 'Nightly',
    tips: 'Apply over slightly dampened lips after brushing teeth so water locks cleanly inside the balm.',
    safety_notes:
      'Watch out for added mint, menthol, or cinnamates on retail products if your lips chap easily.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD197',
    product_name: 'Fragrance-Free Ceramide Barrier Lip Salve',
    product_type: 'Lip Care',
    subcategory: 'Barrier Lip Balm',
    formulation_type: 'Minimalist Ceramide Salve',
    texture: 'Balm',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination', 'Oily'],
    concerns: ['Sensitivity', 'Dryness', 'Barrier Support'],
    key_ingredients: ['Ceramides', 'Petrolatum', 'Squalane', 'Shea Butter'],
    description:
      'An unscented soothing lip balm free of tingling cooling agents, helping restore calm feel to dry cracked lips.',
    why_recommended:
      'Zero flavorings or irritating menthol makes it safe for users whose lips worsen from scented balms.',
    how_to_use:
      'Apply evenly to lips throughout the day as comfort fades.',
    routine: 'AM | PM',
    usage_frequency: 'Daily as needed',
    tips: 'Avoid licking lips frequently—saliva evaporates and accelerates chapping.',
    safety_notes:
      'Fragrance-free formulation reference; check doctor if severe persistent lip fissures occur.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD198',
    product_name: 'Mineral Zinc Oxide SPF 30 Everyday Lip Shield',
    product_type: 'Lip Care',
    subcategory: 'Sunscreen Lip Balm',
    formulation_type: 'Broad-Spectrum Mineral Lip Stick',
    texture: 'Stick / Solid',
    skin_types: ['Normal', 'Dry', 'Sensitive', 'Combination', 'Oily'],
    concerns: ['Signs of Aging', 'Sensitivity', 'Dryness'],
    key_ingredients: ['Zinc Oxide', 'Shea Butter', 'Vitamin E (Tocopherol)'],
    description:
      'A gentle mineral-filter lip stick protecting thin lip skin from outdoor UV exposure without bitter organic filter taste.',
    why_recommended:
      'Mineral filters avoid the sharp taste many organic sunscreen lip balms leave behind.',
    how_to_use:
      'Glide generously over upper and lower lips 15 minutes before heading outdoors and reapply after eating or drinking.',
    routine: 'AM',
    usage_frequency: 'Daily outdoors',
    tips: 'Keep one inside daytime pockets alongside a plain balm for evening.',
    safety_notes:
      'Cosmetic lip UV shield; consult a healthcare professional for stubborn non-healing lip spots.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD199',
    product_name: 'Fine Sugar & Jojoba Gentle Lip Polish Balm',
    product_type: 'Lip Care',
    subcategory: 'Lip Exfoliating Balm',
    formulation_type: 'Dissolving Lipid Lip Scrub',
    texture: 'Balm',
    skin_types: ['Normal', 'Dry', 'Combination'],
    concerns: ['Uneven Texture', 'Dryness'],
    key_ingredients: ['Jojoba Oil', 'Shea Butter', 'Vitamin E (Tocopherol)'],
    description:
      'A fine dissolving sugar-and-lipid lip polish designed to gently loosen dry surface flakes prior to barrier balm sealing.',
    why_recommended:
      'Dissolving fine sugar particles leave cushioned plant lipids rather than harsh gritty plastic microbeads.',
    how_to_use:
      'Massage lightly across damp lips for 10 seconds once a week, rinse with lukewarm water, and seal immediately with lip balm.',
    routine: 'PM',
    usage_frequency: 'Once weekly max (skip on cracked lips)',
    tips: 'Never exfoliate actively bleeding or raw chapped lips—focus solely on healing balms first.',
    safety_notes:
      'External cosmetic care; discontinue if irritation or micro-abrasions appear.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD200',
    product_name: 'Fragrance-Free Creamy Colloidal Oat Body Wash',
    product_type: 'Body Care',
    subcategory: 'Cream Body Wash',
    formulation_type: 'Soothing Syndet Body Cleanser',
    texture: 'Lotion',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Sensitivity', 'Redness', 'Barrier Support'],
    key_ingredients: ['Colloidal Oatmeal', 'Glycerin', 'Panthenol', 'Shea Butter'],
    description:
      'A mild fragrance-free creamy body wash formulated with colloidal oatmeal and glycerin to cleanse cleanly without dry-leg tightness after showering.',
    why_recommended:
      'Ideal daily shower swap for anyone experiencing dry shins, itchy winter shoulders, or sensitivity to perfumed body gels.',
    how_to_use:
      'Massage gently over wet body skin with palms rather than abrasive loofahs, then rinse with warm (never scalding) water.',
    routine: 'AM | PM',
    usage_frequency: 'Daily in shower',
    tips: 'Apply body lotion within 3 minutes of patting dry for best moisture retention.',
    safety_notes:
      'Fragrance-free formulation reference; check oat sensitivity if reactive.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD201',
    product_name: 'Lactic Acid & Glycerin Gentle Smoothing Body Wash',
    product_type: 'Body Care',
    subcategory: 'Exfoliating Body Wash',
    formulation_type: 'Mild AHA Body Gel',
    texture: 'Gel',
    skin_types: ['Normal', 'Oily', 'Combination', 'Dry'],
    concerns: ['Uneven Texture', 'Dullness', 'Acne & Breakouts'],
    key_ingredients: ['Lactic Acid', 'Glycerin', 'Allantoin'],
    description:
      'A cushioned body cleanser pairing lactic acid with glycerin to help soften bumpy skin texture on arms, shoulders, and thighs without gritty scrubs.',
    why_recommended:
      'Non-abrasive mild chemical smoothing helps soften rough patches far more evenly than rough bath brushes.',
    how_to_use:
      'Work onto damp rough body areas for 30–60 seconds during shower 3–4 times weekly and rinse cleanly.',
    routine: 'PM',
    usage_frequency: '3–4 times weekly',
    tips: 'Follow with an unscented moisturizer after patting dry; cover exposed arms with SPF outdoors.',
    safety_notes:
      'Do not use on freshly shaved legs or irritated scratches to avoid brief sting.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD202',
    product_name: 'Ceramide & Niacinamide Daily Weightless Body Milk',
    product_type: 'Body Care',
    subcategory: 'Lightweight Body Lotion',
    formulation_type: 'Fast-Absorbing Fluid Milk',
    texture: 'Lotion',
    skin_types: ['Normal', 'Combination', 'Oily', 'Sensitive'],
    concerns: ['Dehydration', 'Barrier Support', 'Dullness'],
    key_ingredients: ['Ceramides', 'Niacinamide', 'Glycerin', 'Squalane'],
    description:
      'A fast-drying body lotion emulsion blending barrier ceramides and brightening-support niacinamide for humid summer days or quick dressing.',
    why_recommended:
      'Hydrates without lingering sticky residue under tight clothing or warm climates.',
    how_to_use:
      'Smooth across slightly damp skin after bathing; wait 60 seconds before dressing.',
    routine: 'AM | PM',
    usage_frequency: 'Daily after showering',
    tips: 'Great daily moisturizer for chest, arms, and hands in summer humidity.',
    safety_notes:
      'Check retail labels for added perfume if skin is fragrance-sensitive.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD203',
    product_name: 'Shea, Ceramide & Urea 5% Dry-Body Intensive Balm',
    product_type: 'Body Care',
    subcategory: 'Rich Body Balm',
    formulation_type: 'Lipid-Rich Body Balm',
    texture: 'Balm',
    skin_types: ['Dry', 'Sensitive', 'Normal'],
    concerns: ['Dryness', 'Uneven Texture', 'Barrier Support'],
    key_ingredients: ['Shea Butter', 'Urea', 'Ceramides', 'Glycerin'],
    description:
      'A whipped intensive body balm teaming shea lipids and 5% smoothing urea to soften rough knees, elbows, and dry winter shins.',
    why_recommended:
      'Offers richer sealing power and comfortable softening than light water lotions.',
    how_to_use:
      'Massage generously onto slightly damp elbows, knees, and dry body skin right after showering.',
    routine: 'PM',
    usage_frequency: 'Daily or every evening',
    tips: 'Keep away from facial areas unless formula explicitly states face-safe testing.',
    safety_notes:
      'Avoid broken skin; cosmetic moisture comfort only.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD204',
    product_name: 'Benzoyl Peroxide 4% Back & Chest Shower Wash',
    product_type: 'Body Care',
    subcategory: 'Blemish Body Wash',
    formulation_type: 'Short-Contact Clarifying Shower Wash',
    texture: 'Lotion',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores'],
    key_ingredients: ['Benzoyl Peroxide', 'Glycerin'],
    description:
      'A creamy short-contact 4% benzoyl peroxide cleanser designed specifically for thick back, shoulder, and chest skin prone to workout sweat breakouts.',
    why_recommended:
      'Thicker body skin often tolerates short shower contact better than facial areas while targeting body congestion.',
    how_to_use:
      'Apply to clean damp shoulders/back for 1–2 minutes in shower, rinse completely clean, and dry with a WHITE towel.',
    routine: 'PM',
    usage_frequency: '3–5 times weekly after workouts',
    tips: 'Always rinse cleanly before touching colored towels or clothing, as BP residue fades fabric dye permanently.',
    safety_notes:
      'Too strong for delicate facial or neck contours on most skin types; discontinue if severe irritation appears.',
    beginner_friendly: false,
  },
  {
    product_id: 'PROD205',
    product_name: 'Fragrance-Free Barrier Hand & Cuticle Recovery Cream',
    product_type: 'Body Care',
    subcategory: 'Hand Cream',
    formulation_type: 'Water-Resistant Barrier Cream',
    texture: 'Cream',
    skin_types: ['Dry', 'Sensitive', 'Normal', 'Combination', 'Oily'],
    concerns: ['Dryness', 'Barrier Support', 'Sensitivity'],
    key_ingredients: ['Glycerin', 'Shea Butter', 'Ceramides', 'Allantoin'],
    description:
      'A non-greasy unscented hand cream that absorbs smoothly onto palms and cuticles to protect frequently washed hands from detergent dryness.',
    why_recommended:
      'Frequent hand-washing strips skin lipids quickly; soothing allantoin and ceramides rebuild comfortable softness.',
    how_to_use:
      'Massage a pea-sized dab across backs of hands and cuticles after every wash or before sleeping.',
    routine: 'AM | PM',
    usage_frequency: 'Daily after washing hands',
    tips: 'Layer a thicker coat over hands right before bed for overnight cuticle relief.',
    safety_notes:
      'Fragrance-free formulation reference; non-medicated skin comfort only.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD206',
    product_name: 'Aloe, Panthenol & Centella After-Sun Cooling Body Gel',
    product_type: 'Body Care',
    subcategory: 'Cooling Body Gel',
    formulation_type: 'Alcohol-Free Soothing Gel',
    texture: 'Gel',
    skin_types: ['Normal', 'Dry', 'Sensitive', 'Combination', 'Oily'],
    concerns: ['Redness', 'Dehydration', 'Sensitivity'],
    key_ingredients: ['Aloe Vera', 'Panthenol', 'Centella Asiatica', 'Glycerin'],
    description:
      'A refreshing alcohol-free soothing body gel combining aloe leaf, calming cica, and panthenol to cool warm wind- or sun-exposed shoulders and arms.',
    why_recommended:
      'Soothes heat feel gently without stinging menthol or greasy cream residue.',
    how_to_use:
      'Apply generously over warm skin after showering indoors and seal with light body lotion if skin feels dry.',
    routine: 'PM',
    usage_frequency: 'After outdoor warmth or sun days',
    tips: 'Does not replace broad-spectrum SPF outdoors—reapply sunscreen every 2 hours in sunlight.',
    safety_notes:
      'Cosmetic skin cooling only; seek medical care for blistering sunburns or fever.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD207',
    product_name: 'Minimalist 3-Step Fragrance-Free Barrier Reset Routine',
    product_type: 'Complete Routine',
    subcategory: 'Minimalist Barrier Routine',
    formulation_type: 'Routine outline',
    texture: 'Routine outline',
    skin_types: ['Sensitive', 'Dry', 'Normal', 'Combination'],
    concerns: ['Sensitivity', 'Redness', 'Barrier Support', 'Dryness'],
    key_ingredients: ['Non-Foaming Cleanser', 'Ceramide Cream', 'Mineral SPF 50'],
    description:
      'A restorative, zero-active 3-step routine stripping away exfoliants and fragrance while giving sensitized or confused skin 2–4 calm weeks to recover.',
    why_recommended:
      'Helps users reset gracefully after stacking too many acids or trying too many new bottles at once.',
    how_to_use:
      'AM: Lukewarm rinse or milky cleanser → fragrance-free ceramide cream → mineral SPF. PM: Milky cleanser → ceramide cream (+ oat balm on dry spots).',
    routine: 'AM | PM',
    usage_frequency: 'Daily for 2–4 weeks reset',
    tips: 'Pause exfoliants, peels, scrubs, and retinoids completely while running a barrier reset.',
    safety_notes:
      'Fragrance-free routine outline only; patch test any unfamiliar gentle bottle individually.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD208',
    product_name: 'Combination Skin Balanced AM/PM Zone Routine',
    product_type: 'Complete Routine',
    subcategory: 'Combination Routine',
    formulation_type: 'Routine outline',
    texture: 'Routine outline',
    skin_types: ['Combination', 'Normal'],
    concerns: ['Oiliness', 'Dehydration', 'Pores', 'Dryness'],
    key_ingredients: ['Amino Acid Cleanser', 'Hyaluronic Serum', 'Gel-Cream + Richer Cheek Seal', 'Fluid SPF'],
    description:
      'A strategic zone-aware morning and evening framework keeping oily T-zones matte while feeding dry cheeks the extra lipids they crave.',
    why_recommended:
      'Teaches combination-skin beginners that you can buffer dry cheeks slightly heavier instead of starving the whole face.',
    how_to_use:
      'AM: Gentle amino wash → hyaluronic serum → light fluid moisturizer → fluid SPF. PM: Gel/oil wash → targeted BHA on nose/chin 2x/wk → richer lotion on dry cheeks only.',
    routine: 'AM | PM',
    usage_frequency: 'Daily AM & PM',
    tips: 'Zone-treat pores rather than covering dry cheeks with clarifying clay or BHA.',
    safety_notes:
      'Educational outline; introduce active BHA step only on nights skin feels comfortable.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD209',
    product_name: 'Beginner Anti-Dullness Morning Antioxidant Routine',
    product_type: 'Complete Routine',
    subcategory: 'Brightening Routine',
    formulation_type: 'Routine outline',
    texture: 'Routine outline',
    skin_types: ['Normal', 'Combination', 'Oily', 'Dry'],
    concerns: ['Dullness', 'Dark Spots', 'Signs of Aging', 'Dehydration'],
    key_ingredients: ['Hydrating Cleanser', 'Gentle Vitamin C or Niacinamide Serum', 'Light Moisturizer', 'Tinted/Hybrid SPF 50'],
    description:
      'A practical morning radiance structure centering daily antioxidant defense and consistent broad-spectrum UV protection to keep uneven tone calm.',
    why_recommended:
      'Connects antioxidant care directly to sunscreen so dullness care works steadily without harsh peels.',
    how_to_use:
      'AM: Gentle rinse/cleanse → Vitamin C derivative or Niacinamide serum → lightweight moisturizer → generous SPF 30–50.',
    routine: 'AM',
    usage_frequency: 'Daily morning',
    tips: 'Choose gentle Vitamin C derivatives or niacinamide if pure L-ascorbic acid tingles.',
    safety_notes:
      'Informational outline only; uneven tone fades slowly and varies widely by sun habits.',
    beginner_friendly: true,
  },
  {
    product_id: 'PROD210',
    product_name: 'Humid-Climate Breathable Skincare Routine',
    product_type: 'Complete Routine',
    subcategory: 'Climate-Adapted Routine',
    formulation_type: 'Routine outline',
    texture: 'Routine outline',
    skin_types: ['Oily', 'Combination', 'Normal'],
    concerns: ['Oiliness', 'Dehydration', 'Pores'],
    key_ingredients: ['Foaming Amino Cleanser', 'Watery Niacinamide Serum', 'Water-Gel Moisturizer', 'Matte Dry-Touch SPF 50'],
    description:
      'A lightweight layering structure calibrated for humid rainy or tropical heat when heavy creams trap sweat and feel uncomfortable.',
    why_recommended:
      'Substitutes water-gels and breathable niacinamide fluids so humid-climate users still protect their barrier and UV shield cleanly.',
    how_to_use:
      'AM: Gentle gel/amino cleanse → light niacinamide/panthenol serum → dry-touch gel SPF (skip heavy day cream if SPF already moisturizes). PM: Cleanser → water-gel moisturizer.',
    routine: 'AM | PM',
    usage_frequency: 'Daily during warm/humid weather',
    tips: 'Do not skip sunscreen in humid weather—pick fluid or water-gel sunscreens instead.',
    safety_notes:
      'Adjust moisture upward again whenever transitioning into strong indoor air-conditioning.',
    beginner_friendly: true,
  },
];

export default products;
