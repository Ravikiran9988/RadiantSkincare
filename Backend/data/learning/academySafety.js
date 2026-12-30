const { buildCourse } = require('./curriculumBuilder');

function L(lessonCode, title, cfg) {
  return { lessonCode, title, estimatedMinutes: 5, ...cfg };
}

const RAW_SAFETY_COURSES = [
  {
    courseCode: 'cosmetic-safety-foundations',
    academy: 'safety',
    category: 'Safety Basics',
    difficulty: 'beginner',
    featured: true,
    title: 'Cosmetic Safety Literacy: Facts Over Fearmongering',
    summary: 'Separate verified cosmetic safety science from online panic, understand CIR expert reviews, and assess dose, exposure, and real irritation risks.',
    overview: 'Good cosmetic safety education protects consumers cleanly without fueling fear over safe trace preservatives. Discover how independent toxicologists evaluate personal-care formulas.',
    objectives: [
      'Understand dose-and-exposure principles replacing viral "all-chemicals-are-toxic" headlines.',
      'Explain how independent Cosmetic Ingredient Review (CIR) assessments work.',
      'Focus safety habits on sterile handling, proper preservation, patch testing, and real allergies.',
    ],
    prerequisites: [],
    relatedCourses: ['cautious-patch-testing', 'preservatives-fragrance-layering', 'scientific-evidence-ingredient-research'],
    tags: ['safety', 'cir', 'toxicology', 'preservatives', 'beginner'],
    sourceIds: ['cir-about', 'fda-testing', 'medlineplus-cosmetics'],
    glossary: ['CIR Review', 'Dose Makes Exposure', 'Preservation Safety'],
    chapters: [
      { title: 'How Cosmetic Safety Science Works', summary: 'Exposure limits, safety testing, and toxicology principles.' },
      { title: 'Real Consumer Risks Worth Guarding Against', summary: 'Contamination, counterfeit sources, and true allergens.' },
    ],
    lessons: [
      L('safe-dose-exposure', 'The Principle of Dose, Exposure & Real Formulation Context', {
        intro: 'Even pure clean water becomes harmful when consumed excessively—while safe trace cosmetics used thoughtfully stay far inside healthy protective margins.',
        objectives: [
          'Distinguish hazard (theoretical property at massive doses) from real cosmetic risk (dose + contact duration).',
          'Contrast rinse-off dilution vs leave-on cosmetic tolerances.',
          'Look calmly past sensational chemical-fear app scores.',
        ],
        explanation: 'Consumer safety science evaluates how much chemical touches outer skin, whether formulas rinse cleanly in twenty seconds or remain hours overnight, and how little penetrates beneath intact barriers. A preservative safe at 0.5% inside water-based lotion could look scary when tested pure inside industrial lab tanks! Meanwhile, viral "dirty scanner apps" routinely penalize vital barrier helpers solely by hazard cherry-picking while giving sensitizing essential-oil cocktails spotless green stamps.',
        examples: [
          'Evaluating a safe rinse-off surfactant mildly instead of fearing raw factory safety sheet icons.',
          'Recognizing plain unpreserved jar mold poses infinitely greater acute harm than regulated gentle parabens or phenoxyethanol.',
        ],
        steps: [
          'Consider contact duration (rinse-off vs leave-on) and realistic low use percentages.',
          'Question mobile bar-code "toxic" apps ignoring dose and clinical context.',
          'Prioritize clean freshness, sun safety, and gentle soothing formulas.',
        ],
        mistakes: [
          'Fearing safe water-soluble molecules based strictly on complex Latin/chemical names.',
          'Trusting fear-driven consumer apps over transparent dermatologist consensus.',
        ],
        precautions: 'Always avoid applying unverified homemade or adulterated remedies near damaged skin and eyes.',
        takeaways: [
          'Dose and exposure govern cosmetic safety scientifically.',
          'Preservative science prevents real microbial infections in moist bathrooms.',
        ],
        related: ['CIR Safety Panel', 'Preservatives'],
        sourceIds: ['cir-about', 'fda-parabens'],
      }),
      L('safe-cir-review-process', 'How Cosmetic Ingredient Review (CIR) Evaluates Safety', {
        intro: 'Who checks thousands of cosmetic molecules independently? Understanding the Cosmetic Ingredient Review (CIR) cuts through wild internet claims instantly.',
        objectives: [
          'Describe the independent expert panel setup of the Cosmetic Ingredient Review.',
          'Understand verdicts like "Safe as Used," "Safe with Qualifications," and "Insufficient Data."',
          'Recognize safety reviews evolve calmly as fresh scientific studies arrive.',
        ],
        explanation: 'Established in 1976 alongside FDA and consumer participation, the Cosmetic Ingredient Review convenes independent dermatology, toxicology, and chemistry experts to inspect published safety data across cosmetic ingredients openly. Rather than issuing blanket thumbs-ups, panels specify safe upper percentages, irritation controls, or warn against aerosol inhalation. Reading whether an ingredient carries concentration limits explains why sensible limits matter far more than blanket internet bans.',
        examples: [
          'Understanding why certain AHAs hold concentration and pH caveats in CIR consumer panels.',
          'Learning why non-inhalation aerosol precautions protect lung health even when lotions test harmlessly on skin.',
        ],
        steps: [
          'Consult credible scientific bodies (AAD, FDA, CIR, MedlinePlus) before believing panic memes.',
          'Notice concentration and delivery-format qualifications (e.g., cream vs spray).',
          'Discard unverified mystery formulas failing open transparency.',
        ],
        mistakes: [
          'Assuming "safe on dry cheek cream" guarantees "safe sprayed into windy bathrooms for breathing."',
          'Mistaking ongoing scientific reassessment for sudden proof of imminent poison.',
        ],
        precautions: 'Respect aerosol spray warnings cleanly—apply in ventilated rooms away from mouths and babies.',
        takeaways: [
          'Independent toxicology panels publish transparent dose and use limits.',
          'Spray inhalation rules differ strictly from intact skin cream usage.',
        ],
        related: ['Scientific Literacy', 'Preservatives'],
        sourceIds: ['cir-about', 'fda-testing'],
      }),
      L('safe-real-threats', 'The Real Safety Threats Consumers Often Overlook', {
        intro: 'While online posts obsess over approved trace preservatives, real injuries repeatedly trace back to counterfeit jars, spoiled eye products, and essential oil sunlight burns.',
        objectives: [
          'Spot genuine cosmetic hazards: microbial contamination, expired eye inks, counterfeit online listings.',
          'Explain why cold-pressed citrus oils plus UV sun cause blistering phytophotodermatitis.',
          'Reject tempting DIY acid mixes from pantry lemons or baking soda.',
        ],
        explanation: 'Real clinical safety alerts center consistently on concrete blunders: water-mixed bottles growing unseen bacteria without proper preservatives, unverified internet whitening creams spiked illicitly with mercury or strong steroids, eye cosmetics kept years past opening, and homemade kitchen remedies scrubbing lime juice straight into sunshine! Staying alert to source authenticity, shelf freshness, clean applicators, and verified labeling guards daily wellness reliably.',
        examples: [
          'Skipping homemade kitchen lemon juice masks (harsh unpredictable citric acid + sun-blistering compounds).',
          'Buying cosmetics strictly from reputable direct or authorized retailers rather than sketchy unsealed third-party bargains.',
        ],
        steps: [
          'Inspect packaging safety seals carefully upon opening newly delivered products.',
          'Skip extreme DIY kitchen acids, crushed aspirin pastes, or baking soda scrubs.',
          'Keep citrus essential oils completely away from sun-exposed daytime skin.',
        ],
        mistakes: [
          'Chasing viral DIY kitchen toothpaste or lemon blemish tricks.',
          'Keeping cloudy separated natural lotions proudly for two extra humid years.',
        ],
        precautions: 'Avoid applying raw essential oils, kitchen vinegars, or bleach mixes anywhere on skin or scalp.',
        takeaways: [
          'Counterfeits, DIY citrus/alkalis, and spoiled unpreserved creams carry clear tangible risks.',
          'Authentic regulated packaging outperforms kitchen improvisation.',
        ],
        related: ['PAO & Expiry', 'Miracle Red Flags'],
        sourceIds: ['medlineplus-cosmetics', 'fda-testing'],
      }),
      L('safe-pregnancy-special', 'Thoughtful Caution During Sensitive Life Stages', {
        intro: 'Pregnant or nursing readers—and anyone managing complex medical prescriptions—deserve calm clarity over what stays simple vs what deserves clinician sign-off.',
        objectives: [
          'Explain why cautious prenatal routine guidance commonly skips cosmetic retinoids.',
          'Highlight gentle baseline alternatives (cleanser, glycerin, ceramides, mineral sunscreen).',
          'Direct all pregnancy and chronic-illness product checks firmly toward personal OB/PCP doctors.',
        ],
        explanation: 'Systemic prescription retinoids carry strict severe warnings during pregnancy, and cautious medical guidance universally extends to avoiding over-the-counter topical cosmetic retinols/retinaldehydes while expecting just to stay amply safe. Gentle basics like mild cleanser, plain moisturizer, soothing mineral zinc sunscreen, and conservative washing generally remain comfortable—yet personal medical history, allergies, and breastfeeding specifics must ALWAYS receive individualized approval from your physician or obstetrician.',
        examples: [
          'Pausing cosmetic retinol serums calmly and focusing on plain hydration + mineral SPF until cleared by an obstetrician.',
          'Bringing full ingredient photos safely into prenatal checkups.',
        ],
        steps: [
          'Share every leave-on cream and supplement openly with your healthcare doctor while pregnant or nursing.',
          'Pause non-essential strong exfoliants and retinoids conservatively until physician guidance.',
          'Keep personal routines gentle, odor-light, and well-hydrated.',
        ],
        mistakes: [
          'Assuming OTC non-prescription status equals zero relevance during pregnancy.',
          'Relying solely on anonymous internet forum lists for medical clearance.',
        ],
        precautions: 'RadiantSkincare cannot clear medications or active cosmetics for pregnancy, nursing, or children—consult qualified clinicians directly.',
        takeaways: [
          'Medical clinicians guide active skincare boundaries safely during pregnancy and nursing.',
          'Gentle hydration and mineral UV protection make sensible everyday placeholders.',
        ],
        related: ['When to Seek Care', 'Retinoid Guidance'],
        sourceIds: ['medlineplus-tretinoin', 'medlineplus-cosmetics'],
      }),
      L('safe-reporting-problems', 'What to Do If a Cosmetic Causes Harm & Adverse Reporting', {
        intro: 'Knowing how to rinse cleanly, photograph bottle lot codes, and notify manufacturers or regulators protects fellow shoppers smoothly.',
        objectives: [
          'Take calm immediate steps upon unexpected stinging, rash, or swelling.',
          'Preserve batch/lot codes rather than tossing evidence instantly.',
          'Report significant adverse cosmetic reactions through official channels.',
        ],
        explanation: 'If a shampoo or face lotion sparks unexpected swelling or burning rash, gently wash the skin clean with cool water and a mild neutral wash, pause EVERY non-essential skincare product immediately, and photograph the product front, full INCI panel, and stamped bottom batch/lot code cleanly before putting it aside. Serious or lingering symptoms require prompt medical care, while official cosmetic adverse-event portals let health authorities investigate unsafe contaminated batches across public distribution.',
        examples: [
          'Photographing lot numbers inside My Shelf notes cleanly when an allergic hive reaction happens.',
          'Seeking urgent medical support promptly for eyelid swelling or wheezing.',
        ],
        steps: [
          'Rinse skin gently with cool plain water right away—never scrub angrily.',
          'Record clear ingredient photos and bottle batch codes neatly.',
          'Consult clinical care for persisting swelling, infection, or blisters, and file public safety reports if needed.',
        ],
        mistakes: [
          'Throwing away suspect jars without saving INCI and batch photos before visiting a clinic.',
          'Applying leftover steroid creams borrowed from relatives silently over mystery rashes.',
        ],
        precautions: 'Treat breathing trouble, lip/tongue swelling, or rapid dizziness as immediate medical emergencies.',
        takeaways: [
          'Cool water rinse, pause all extras, and keep lot-code records cleanly.',
          'Clinics identify allergic triggers accurately when given original bottle INCI lists.',
        ],
        related: ['Irritation Signals', 'Seeking Care'],
        sourceIds: ['medlineplus-cosmetics', 'fda-testing'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which common homemade skincare hack carries clear tangible danger of skin irritation or sun blistering?',
          options: [
            'Rubbing straight kitchen lemon juice onto daytime faces exposed to sun.',
            'Patting mild fragrance-free lotion onto damp hands.',
            'Rinsing hair tools with gentle mild shampoo.',
            'Checking full INCI decks before opening jars.',
          ],
          correctOptionIndex: 0,
          explanation: 'Raw kitchen citrus combines harsh unpredictable acidity with phototoxic compounds that blister under sunlight.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Who should advise whether specific active skincare creams are acceptable during pregnancy or nursing?',
          options: [
            'Your own licensed obstetrician or primary healthcare clinician.',
            'Random beauty scanner apps.',
            'Unverified product seller chats.',
            'Marketing badges reading "clean."',
          ],
          correctOptionIndex: 0,
          explanation: 'Active retinoids and individualized prenatal tolerances require direct guidance from your personal clinician.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why is an unpreserved homemade water-based cream stored in warm bathrooms riskier than using properly preserved cosmetics?',
          options: [
            'Warm water breeds invisible molds and bacteria fast without safe preservation.',
            'Preservatives thicken lotions permanently into cement.',
            'Water changes into mineral oil automatically.',
            'Warm air strengthens unpreserved vitamin C safely.',
          ],
          correctOptionIndex: 0,
          explanation: 'Any water-containing cosmetic needs safe calibrated preservation to stop microbial growth cleanly.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What role does the independent Cosmetic Ingredient Review (CIR) perform?',
          options: [
            'Evaluates published scientific safety data on cosmetic ingredients openly and defines safe concentration limits.',
            'Sets luxury retail price caps.',
            'Replaces emergency doctors completely.',
            'Bans every Latin ingredient name.',
          ],
          correctOptionIndex: 0,
          explanation: 'CIR expert panels examine real toxicology data to establish practical safe concentrations and use conditions.',
        },
        {
          difficulty: 'advanced',
          prompt: 'If a newly tried cosmetic sparks unexpected hives or facial swelling, what practical detail helps clinics and safety checks afterwards?',
          options: [
            'Washing gently with cool water, pausing all extras, and saving clear photos of the INCI list and bottom lot/batch code.',
            'Applying raw apple cider vinegar straight over hives.',
            'Smearing an extra heavy scented oil mask over top.',
            'Deleting purchase receipts and discarding labels completely before seeing a doctor.',
          ],
          correctOptionIndex: 0,
          explanation: 'Original ingredient lists and lot numbers let clinicians identify exact allergen families accurately.',
        },
      ],
    },
  },
  {
    courseCode: 'cautious-patch-testing',
    academy: 'safety',
    category: 'Testing Protocols',
    difficulty: 'beginner',
    featured: true,
    title: 'How to Run a Practical Consumer Patch Test',
    summary: 'Execute step-by-step inner-arm and side-jaw patch tests cleanly, read delayed 48-hour reactions, and adjust cleanly for actives vs cleansers.',
    overview: 'Even gentle-looking products can catch individual allergies off-guard. Spending two quiet days testing a tiny spot saves weeks of uncomfortable facial recovery.',
    objectives: [
      'Run the standard two-zone consumer patch check: inner forearm then small discreet jaw/neck test.',
      'Explain why delayed allergic contact sensitivity can show up 24–72 hours later.',
      'Log results neatly inside My Shelf before broad facial use.',
    ],
    prerequisites: [],
    relatedCourses: ['recognizing-irritation-discontinuation', 'gradual-product-introduction'],
    tags: ['patch test', 'allergy', 'sensitivity', 'safety', 'practical'],
    sourceIds: ['aad-basic-care', 'medlineplus-cosmetics', 'fda-testing'],
    glossary: ['Inner Forearm Test', 'Delayed Hypersensitivity', 'ROAT Method'],
    chapters: [
      { title: 'Step-by-Step Consumer Patch Check', summary: 'Choosing spots, waiting patiently, and rinsing if triggered.' },
      { title: 'Nuances for Actives, Cleansers & Hair Dyes', summary: 'Adapting test windows across product types.' },
    ],
    lessons: [
      L('patch-why-48h', 'Why Waiting 24–72 Hours Catches Delayed Reactions', {
        intro: 'Immediate stinging happens in minutes, yet true allergic contact reactions routinely hide silently for one to three whole days before erupting itchy.',
        objectives: [
          'Distinguish fast irritant stinging from delayed allergic contact flares.',
          'Resist rushing onto full cheeks after just thirty quiet minutes.',
          'Use repeated open application checks calmly for fragrance-sensitive skin.',
        ],
        explanation: 'Skin holds two classic adverse pathways: rapid irritant disruption (sting, tight burn within minutes from strong acids or harsh soap) and slower immune-mediated contact allergy, where memory immune cells take 24 to 72 hours to trigger raised redness, bumps, or creeping itchiness! Checking a test dot cleanly over two consecutive days on the same small patch catches both quick stings and sneaky delayed allergies safely away from center cheeks.',
        examples: [
          'Dabbing a small spot of new night cream inside the inner elbow bend on Friday evening and watching cleanly through Sunday evening.',
          'Using My Shelf Patch Test dates cleanly so you never lose track halfway.',
        ],
        steps: [
          'Select clean un-lotions skin inside the inner forearm or just behind one ear.',
          'Apply a quarter-inch test dot once or twice daily over two to three consecutive days.',
          'Keep the area undisturbed—no harsh scented soaps over the test patch.',
        ],
        mistakes: [
          'Checking arm skin ten minutes later and slapping full cream everywhere immediately.',
          'Testing five brand-new bottles lined up tight without noting which spot held which jar.',
        ],
        precautions: 'Consumer patch checks never replace clinical diagnostic dermatologist patch-test clinics when tracing persistent eczema.',
        takeaways: [
          'Delayed reactions take up to 72 hours; quick 10-minute peeks miss contact allergies.',
          'Clean spacing separates candidate culprits cleanly.',
        ],
        related: ['Irritation vs Allergy', 'My Shelf'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('patch-step-guide', 'Step-by-Step Inner-Arm & Discreet Jawline Protocol', {
        intro: 'Arm skin runs tougher than facial cheeks—making a two-stage arm-then-jaw check smart before covering full faces.',
        objectives: [
          'Follow the clean 48-hour arm stage followed by a discrete small jawline trial.',
          'Cover cleanly without suffocating strong actives under tight plastic bandages.',
          'Interpret clear signs like hives, small water bumps, or persistent burn.',
        ],
        explanation: 'Begin strictly on clean thin inner forearm skin or behind the ear for 48 hours. Never cover strong exfoliating acids or retinoids tightly underneath waterproof adhesive tape—trapping potent actives artificially magnifies normal stinging wildly! Leave leave-on tests open to breathable air (Repeated Open Application style). Only once arm skin shows complete calm after 48 hours should you apply a tiny dime patch along your side jawline for two calm nights before full facial enjoyment.',
        examples: [
          'Testing new scented body cream on inner wrist cleanly for two calm evenings.',
          'Using open un-covered testing rather than taping strong salicylic acids shut.',
        ],
        steps: [
          'Clean and dry a quarter-sized test patch on the inner forearm.',
          'Apply a small dab of leave-on test product neatly and leave uncovered.',
          'Wait 48 hours watching for itch, redness, hives, or raised texture.',
          'Optionally verify one more discreet small side-jawline patch before full face application.',
        ],
        mistakes: [
          'Sealing glycolic acid under plastic wraps expecting accurate daily guidance.',
          'Testing directly across broken scratched cuts.',
        ],
        precautions: 'If stinging burns right away during a test, wash gently clean with plain cool water immediately—do not push through waiting 48 hours!',
        takeaways: [
          'Test on arm first, discreet jawline second—uncovered to air.',
          'Wash off any immediate hot burn instantly.',
        ],
        related: ['Gradual Introduction', 'Active Layering'],
        sourceIds: ['aad-basic-care', 'fda-testing'],
      }),
      L('patch-cleansers-hair', 'Adapting Patch Tests for Cleansers, Shampoos & Hair Dyes', {
        intro: 'Rinse-off cleansers shouldn’t sit un-washed on cheeks overnight, whereas home hair color labels carry specific mandatory pre-dye alerts.',
        objectives: [
          'Patch-test rinse-off washes cleanly using diluted brief skin exposure.',
          'Honor hair-dye manufacturer allergy strand and skin instructions every box.',
          'Identify common fragrance and surfactant sensitivities cleanly.',
        ],
        explanation: 'Don’t leave thick concentrated foaming gel wash smeared un-rinsed onto elbows for two days—ordinary detergent cleansers naturally sting if trapped un-washed! Instead, lather a tiny touch with tap water over inner wrist skin for thirty seconds, rinse thoroughly, and evaluate comfort over two calm days before using facially. Conversely, oxidative hair dyes contain powerful reactive paraphenylenediamine (PPD) compounds whose exact enclosed skin-check directions must be strictly honored 48 hours before every coloring session.',
        examples: [
          'Testing mild shampoo lather on inner wrist and rinsing after 30 seconds before testing full scalp washes.',
          'Following hair-dye enclosed elbow/behind-ear allergy tests every color box.',
        ],
        steps: [
          'Rinse cleansers/shampoos after normal 30-second test washes rather than drying soap onto skin overnight.',
          'Follow exact printed allergy test cards enclosed inside permanent hair dye boxes.',
          'Never skip hair-dye checks merely because you colored cleanly last year—allergies develop over time.',
        ],
        mistakes: [
          'Taping un-rinsed dish-soap-style cleanser straight onto wrist skin overnight.',
          'Skipping pre-dye safety tests simply because you used the brand five years ago.',
        ],
        precautions: 'Immediate scalp prickling, itching, or facial puffiness around hair dyes signals severe allergy—wash immediately and obtain urgent care.',
        takeaways: [
          'Rinse wash-off cleanser tests cleanly after normal washing seconds.',
          'Never bypass pre-color hair-dye safety check directions.',
        ],
        related: ['Hair Care Safety', 'Cleansers'],
        sourceIds: ['fda-testing', 'medlineplus-cosmetics'],
      }),
      L('patch-distinguish-reactions', 'Reading Test Patches: Calm, Dryness, Bumps or Allergy?', {
        intro: 'Knowing the exact difference between mild surface dryness and red itchy allergic blisters sharpens decision-making cleanly.',
        objectives: [
          'Recognize true allergic warning cues: intense itching, puffy swelling, tiny fluid blisters, hives.',
          'Distinguish minor cold-weather tightness vs true chemical sting.',
          'Record honest clear outcomes inside My Shelf patch fields.',
        ],
        explanation: 'A clear neutral test spot matches surrounding skin completely—no pinkness, itching, peeling rings, or small bumpy follicles. Occasional tiny mild dryness after repeated wash testing hints toward needing extra moisturizer afterwards, whereas clear burning, prickling itch, elevated hives, spreading red borders, or tiny itchy blisters indicate direct allergy or frank chemical intolerance—retire the formula promptly and keep ingredient lists cleanly saved.',
        examples: [
          'Spotting itchy tiny red bumps around Day 2 behind the ear and safely stopping the fragrant lotion before full face use.',
          'Seeing clear peaceful arm skin yet watching carefully along drier winter cheeks.',
        ],
        steps: [
          'Inspect test zone clearly in bright natural daylight at 24h, 48h, and 72h.',
          'Feel softly—sometimes subtle prickly bumps appear before color shifts clearly.',
          'Log "Pass," "Mild Caution," or "Stop / Irritated" inside My Shelf.',
        ],
        mistakes: [
          'Excusing itchy red hives on the wrist as "just skin detoxing."',
          'Ignoring tiny bumps merely because mild itching stops after scratching.',
        ],
        precautions: 'Cosmetics NEVER cause healthy "detox rashes"—itchy hives always mean stop use.',
        takeaways: [
          'Itchiness, swelling, hives, and blisters mean immediate stop.',
          'Skin does not "detox" via hives or rashes.',
        ],
        related: ['Recognizing Irritation', 'Label Literacy'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('patch-record-memory', 'Remembering Your Triggers Across Future Shopping', {
        intro: 'Every failed test builds valuable personal intelligence once common repeating fragrance, surfactant, or botanical culprits are written cleanly.',
        objectives: [
          'Log failed product ingredients inside personal notes to spot overlapping triggers.',
          'Bring calm factual patch timelines safely into dermatologist consultations.',
          'Approach new exploration calmly without chronic fear.',
        ],
        explanation: 'When three completely unrelated serums flare itchy reactions over two years, laying their three INCI lists beside one another cleanly inside Product Comparison often uncovers one quiet recurring suspect—like limonene, methylisothiazolinone, or rose extract! Tracking those discoveries transforms anxious trial-and-error shopping into calm confident ingredient filtering.',
        examples: [
          'Comparing two failed floral mists and flagging linalool/geraniol triggers cleanly in notes.',
          'Using Ingredient Intelligence before adding tempting new lotions to your cart.',
        ],
        steps: [
          'Keep INCI records of any failed patch items neatly tagged inside personal notes.',
          'Look up unfamiliar repeating molecules inside Ingredient Intelligence.',
          'Share exact suspect jars cleanly if visiting an allergy dermatologist.',
        ],
        mistakes: [
          'Swearing off all skincare moisturizers forever after one fragrant essential-oil rash.',
          'Ignoring repeat reactions across multiple fragrant shampoos.',
        ],
        precautions: 'True clinical patch allergy testing by a board-certified dermatologist confirms exact allergens beyond consumer guesswork.',
        takeaways: [
          'Failed patches teach exact personal avoidance cues cleanly.',
          'One bad bottle reflects its blend—not every moisturizer category.',
        ],
        related: ['Ingredient Intelligence', 'Allergy Care'],
        sourceIds: ['medlineplus-cosmetics', 'fda-fragrances'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'How long should a consumer check a small uncovered leave-on patch test to catch delayed allergic reactions?',
          options: [
            '48 to 72 hours across calm daily checks.',
            'Strictly five minutes after applying.',
            'Seven seconds under hot water.',
            'One month taped tightly under plastic.',
          ],
          correctOptionIndex: 0,
          explanation: 'Delayed immune contact sensitivities commonly need 24 to 72 hours before redness or itchiness shows.',
        },
        {
          difficulty: 'beginner',
          prompt: 'How do you patch-test a foaming facial cleanser properly?',
          options: [
            'Wash briefly with lukewarm water over an inner wrist spot, rinse cleanly, and observe over two days.',
            'Tape thick undiluted detergent gel onto wrists overnight.',
            'Apply straight into dry eyes.',
            'Never test gentle cleansers.',
          ],
          correctOptionIndex: 0,
          explanation: 'Testing wash-off surfactants using realistic 30-second water rinsing avoids artificial detergent burns.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'If a brand-new cosmetic product sparks itchy hives during a Day 2 test patch, how should you interpret "detoxing"?',
          options: [
            'Cosmetics do not trigger healthy "detox hives"—halt use immediately and note the ingredients.',
            'Apply three thicker scoops twice daily to push toxins out faster.',
            'Mix inside sunscreen cleanly.',
            'Scrub hives hard with sugar granules.',
          ],
          correctOptionIndex: 0,
          explanation: 'Itchy bumps and hives signal adverse intolerance or allergy, never beneficial "detoxing."',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why should strong exfoliating acids NEVER be covered tight beneath waterproof plastic bandages during DIY home tests?',
          options: [
            'Trapping potent acids under airtight plastic forces exaggerated chemical burning unlike real open use.',
            'Plastic washes acids completely away.',
            'Tape changes pH to alkaline soap.',
            'Air stops acids completely.',
          ],
          correctOptionIndex: 0,
          explanation: 'Leave-on consumer testing belongs uncovered to ambient air (ROAT style) to mirror everyday safe application.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What safety check inside home hair-dye packages remains vital even after five trouble-free dye years?',
          options: [
            'Complete the enclosed 48-hour skin allergy test cleanly each dye cycle because immune sensitization can emerge anytime.',
            'Skip tests forever once brand #1 worked once.',
            'Dye unwashed bleeding scalps directly.',
            'Double developer times quietly.',
          ],
          correctOptionIndex: 0,
          explanation: 'Contact allergies can develop suddenly even after years of past tolerance; honor enclosed dye instructions strictly.',
        },
      ],
    },
  },
  {
    courseCode: 'recognizing-irritation-discontinuation',
    academy: 'safety',
    category: 'Barrier Protection',
    difficulty: 'beginner',
    featured: false,
    title: 'Recognizing Irritation, Over-Exfoliation & Stopping Early',
    summary: 'Spot early tightness, stinging, shiny waxy over-exfoliation, and contact hives cleanly—plus step-by-step calming recovery protocols.',
    overview: 'Pushing through tingling, flaky burn, and stinging slows healing down into stubborn barrier distress. Learn exact signals telling you when to rest skin immediately.',
    objectives: [
      'Recognize subtle over-exfoliation clues—glossy waxy taut shine accompanied by stinging.',
      'Separate acute allergy warning flares from simple mild irritation dryness.',
      'Practice a calm gentle recovery reset until comfort stabilizes cleanly.',
    ],
    prerequisites: ['cautious-patch-testing'],
    relatedCourses: ['cautious-patch-testing', 'skin-structure-barrier', 'when-to-seek-professional-care'],
    tags: ['irritation', 'over-exfoliation', 'barrier repair', 'stinging'],
    sourceIds: ['aad-basic-care', 'aad-dry-skin', 'medlineplus-cosmetics'],
    glossary: ['Over-Exfoliation', 'Waxy Shine', 'Recovery Reset'],
    chapters: [
      { title: 'Spotting Over-Exfoliation vs True Allergy', summary: 'Reading tight shiny cheeks, itch, and sting.' },
      { title: 'Calm Barrier Reset Protocol', summary: 'Pausing extras safely and rebuilding moisture.' },
    ],
    lessons: [
      L('irr-overexfoliation-signs', 'Classic Signs of Over-Exfoliation & Barrier Fatigue', {
        intro: 'Strangely enough, an over-exfoliated face often gleams like polished plastic under bedroom lighting while screaming stiff, hot, and dry underneath.',
        objectives: [
          'Spot tight waxy unnatural polish before flaky redness erupts severely.',
          'Catch warm stinging from tap water and gentle lotions immediately.',
          'Trace cumulative acid load hidden inside scrubs, toners, cleansers, and masks.',
        ],
        explanation: 'Stripping too many protective surface skin layers leaves microscopic moisture escapes wide open. Skin looks mysteriously taut and shiny on high cheeks—sometimes mistaken falsely for "dewy glow"—yet stings sharply when gentle water, moisturizer, or outdoor breeze hits! Often culprits stack quietly: salicylic morning cleanser + glycolic toner + scrub brush + night retinol combine silently into an overwhelming daily chemical buffet.',
        examples: [
          'Feeling sharp stinging right across cheekbones when plain glycerin moisturizer goes on.',
          'Spotting sudden redness around nose corners and chin creases accompanied by fine paper peeling.',
        ],
        steps: [
          'Pause all AHAs, BHAs, scrubs, vitamin C, clay masks, and retinoids instantaneously upon stinging.',
          'Audit every cleanser and lotion for sneaky hidden acids.',
          'Keep skin protected cleanly from hot showers and piercing winds.',
        ],
        mistakes: [
          'Treating over-exfoliated flaking by scrubbing even harder to polish dead flakes off.',
          'Layering cooling peppermint essential oils onto stinging cheeks.',
        ],
        precautions: 'Stop harsh active tools completely for at least two to four calm weeks whenever chronic stinging begins.',
        takeaways: [
          'Shiny taut stinging skin screams over-exfoliation, not radiant glass health.',
          'Stop ALL exfoliants and actives promptly until tap water and plain lotion feel silent.',
        ],
        related: ['Barrier Lipids', 'Acid Stacking'],
        sourceIds: ['aad-dry-skin', 'fda-ahas'],
      }),
      L('irr-allergy-vs-irritant', 'Contact Allergy vs. Chemical Irritation: Key Visual Clues', {
        intro: 'Knowing whether skin simply hates harsh soap dryness or reacted allergically to floral oil redirects how quickly you recover—and what you never touch again.',
        objectives: [
          'Separate localized stinging dryness (irritant) from creeping itchy hives/swelling (allergy).',
          'Stop allergic offenders permanently instead of hoping skin "toughens up."',
          'Protect eyelids and necks especially prone to fragrance allergy flares.',
        ],
        explanation: 'Classic mild irritant dryness stays mostly where excess harsh formula touched, calming down rapidly once mild cream returns—and occasionally tolerates weaker sparse usage months later. Allergic contact dermatitis driven by fragrance, nail resin, hair dye, or preservatives typically itches persistently, forms puffy scaly borders or tiny clustered blisters, and spreads slightly outside exact brush lines—often worsening every time re-exposed even at microscopic strengths!',
        examples: [
          'Itchy dry scaly eyelids traced back cleanly to touching wet nail polish or fragrant hand creams rubbing sleepy eyes.',
          'Mild tight cheek warmth resolving calmly within 48 hours of skipping strong glycolic acid.',
        ],
        steps: [
          'Check whether intense itch, puffy eyelid swelling, or clustered blisters appear.',
          'Discard clear allergic suspects completely rather than trying tiny low doses again.',
          'Avoid rubbing scented hand lotions straight near thin eyelids.',
        ],
        mistakes: [
          'Thinking repeated allergic exposures slowly "build immunity" cleanly.',
          'Ignoring itchy scaly eyelids when facial cheeks look totally clear.',
        ],
        precautions: 'Seek clinical dermatology care whenever persistent scaly eyelid dermatitis or expanding blisters continue.',
        takeaways: [
          'Persistent itch, puffiness, and expanding red borders hint toward allergy—stop cleanly.',
          'Eyelids often signal hand-transferred cosmetic allergies first.',
        ],
        related: ['Fragrances & Allergens', 'Patch Testing'],
        sourceIds: ['medlineplus-cosmetics', 'fda-fragrances'],
      }),
      L('irr-recovery-reset', 'The Calm 14-Day Barrier Recovery Reset', {
        intro: 'When stressed skin rebels, resist throwing eight "barrier-repair miracle ampoules" onto it. Recovery loves minimalism, cool water, and plain bland comfort.',
        objectives: [
          'Run a super-lean 3-item calm recovery regimen smoothly for 14 days.',
          'Focus on neutral lipids (petrolatum, dimethicone, glycerin, ceramides) free of essential oils.',
          'Maintain gentle morning sun protection safely without stinging.',
        ],
        explanation: 'An angry disrupted barrier absorbs unfamiliar active extracts way too fast and reacts unpredictably even toward trendy "cica-herb" cocktails soaked in fragrant rosemary or tea tree! Drop straight back to a calm non-foaming wash (or plain cool water mornings), a deeply plain fragrance-free ceramide or petrolatum-kissed lotion onto slightly damp skin, and a mild soothing mineral zinc sunscreen outdoors—or brimmed shade hats indoors. Give calm rest two whole weeks before testing anything active.',
        examples: [
          'Dropping from six evening bottles strictly down to lukewarm water rinse + plain ceramide balm + hats for 14 soothing days.',
          'Saving stinging organic fluid SPF aside briefly in favor of calm bland mineral zinc lotion.',
        ],
        steps: [
          'Cut out all acids, vitamin C, retinoids, clay, brushes, fragrance, and hot steam immediately.',
          'Use lukewarm or cool tap water with gentle fingertip cleansing only.',
          'Wait until plain moisture feels zero-tingle calm for several straight days before changing anything.',
        ],
        mistakes: [
          'Buying five soothing botanical-scented calming masks every single evening during flares.',
          'Jumping right back onto strong 10% peels the very first day redness softens.',
        ],
        precautions: 'Consult licensed physicians promptly if oozing honey crusts, spreading intense heat, or high fever develops alongside skin pain.',
        takeaways: [
          'Quiet bland basics mend tired barriers faster than trendy botanical repair serums.',
          'Wait a full symptom-free stretch before re-testing actives gently.',
        ],
        related: ['Simple Baselines', 'Barrier Lipids'],
        sourceIds: ['aad-dry-skin', 'aad-basic-care', 'pmc-ceramides'],
      }),
      L('irr-purging-myth', 'Mythbusting "Purging": Never Excuse Painful Burn or Hives', {
        intro: 'Internet posts blame almost any angry rash on healthy "skin purging." Learn strict limits of that idea so genuine irritation never runs unchecked.',
        objectives: [
          'Recognize true mild temporary pore acceleration occurs strictly with cell-turnover actives—never plain lotions or cleansers.',
          'Spot genuine breakouts or allergic flares masquerading wrongly as "purging."',
          'Refuse waiting months through painful itchy inflammation.',
        ],
        explanation: 'Basic moisturizers, soothing sunscreens, hydrating hyaluronic serums, niacinamide toners, and gentle soaps NEVER "purge" skin! Mild brief turnover clustering belongs strictly to proven cell-turnover modifiers like salicylic acid or retinoids in areas where micro-comedones already sit—never triggering painful swollen cysts on bare cheeks, itching rashes, dry cracking peels, or hives! Whenever a plain moisturizer causes clogged bumps or itchy heat after two weeks, stop cleanly—the formula simply doesn’t suit you.',
        examples: [
          'Stopping a rich coconut-oil cream causing fresh chin whiteheads cleanly instead of waiting three helpless months.',
          'Recognizing sudden neck itch after shampooing as frank irritation, never helpful "purging."',
        ],
        steps: [
          'Ask immediately: does this bottle even contain turnover exfoliants or retinoids?',
          'If not—never tolerate fresh bumps, stings, or dry redness beyond two cautious weeks.',
          'Even with actives, step back cleanly whenever cracking, pain, or widespread itching erupts.',
        ],
        mistakes: [
          'Enduring three painful itchy months under harsh barrier-wrecker products due to bad social-media purging slogans.',
          'Assuming simple moisturizing balms somehow accelerate deep pore turnover.',
        ],
        precautions: 'Seek proper medical acne care smoothly when painful deep nodules, scarring, or persistent breakouts persist.',
        takeaways: [
          'Hydrators, creams, oils, and cleansers never "purge" skin.',
          'Pain, itchiness, hives, and cracking always require stopping.',
        ],
        related: ['Stopping Safely', 'Seeking Clinical Help'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('irr-restarting-safely', 'Returning Carefully After Irritation Calms Down', {
        intro: 'Jumping right back into the exact old seven-day active overload invites instant relapse. Restart cleanly one calm piece at a time.',
        objectives: [
          'Hold newly repaired calm skin completely simple for an extra stable buffer week.',
          'Reintroduce at most one gentle well-spaced product at lower frequency.',
          'Log recovery insights permanently inside Beauty Journal.',
        ],
        explanation: 'Think of recovering skin like mending a sprained ankle: the morning mild soreness stops isn’t the morning to run a steep sprint marathon! Enjoy calm minimal comfort for one extra full peaceful week before testing anything slowly. When ready, start gently with just one mild non-irritating formula spaced widely (say one night weekly buffered over soothing lotion), skipping whichever abrasive scrub or strong acid sparked the original trouble entirely.',
        examples: [
          'Replacing the harsh dual-acid toner permanently with plain gentle cleanser + once-weekly mild lotion.',
          'Keeping soothing Beauty Journal notes noting exact tolerated frequency.',
        ],
        steps: [
          'Stay bland cleanly one extra week past complete stinging disappearance.',
          'Retire clearly irritating culprits permanently.',
          'Restart at half frequency buffered lightly over soothing lotion.',
        ],
        mistakes: [
          'Opening the exact same aggressive 10% scrub peel the minute cheeks soften.',
          'Skipping sunscreen during healing recovery weeks.',
        ],
        precautions: 'Never push cosmetic actives again onto zones showing chronic dermatitis without medical doctor guidance.',
        takeaways: [
          'Add one calm buffer week past recovery before gentle re-trials.',
          'Simplify permanently what broke your tolerance.',
        ],
        related: ['Calm Maintenance', 'Journaling'],
        sourceIds: ['aad-basic-care', 'aad-dry-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which subtle surface appearance alongside stinging often flags barrier over-exfoliation?',
          options: [
            'Glossy, unnaturally tight waxy shine that burns when tap water or basic cream touches.',
            'Comfortable neutral soft elasticity.',
            'Even supple coolness.',
            'Completely silent absorption.',
          ],
          correctOptionIndex: 0,
          explanation: 'Waxy stretched skin burning under mild lotion indicates over-exfoliated thinned lipids.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Can plain gentle moisturizers, oils, or hyaluronic serums cause beneficial skin "purging"?',
          options: [
            'No—hydrating cosmetics never cause purging; sudden bumps or itching mean stop or adjust cleanly.',
            'Yes, every new lotion causes five months of purging hives.',
            'Only thick balm ointments purge pores cleanly.',
            'Purging happens strictly after drinking mineral water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Only turnover-accelerating actives trigger brief existing clog transitions; basic creams or soaps causing bumps/itch signal poor match or irritation.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'During a 14-day barrier recovery reset after over-exfoliation, what stays in your evening routine?',
          options: [
            'Only lukewarm gentle washing and plain bland fragrance-free moisturizer.',
            'Four calming herbal essential-oil masks plus glycolic scrub.',
            'Piping hot steam followed by tea tree oil.',
            'Dry vitamin C powder dusted straight over red cheeks.',
          ],
          correctOptionIndex: 0,
          explanation: 'Bland lukewarm water and fragrance-free barrier cream give irritated skin peace without unexpected botanical sparks.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why do subtle itchy scaly patches frequently show up on upper eyelids even if skincare creams weren’t smeared directly onto eyes?',
          options: [
            'Fingertip residue from nail products, shampoos, or fragrant hand lotions rubs easily onto thin eye skin.',
            'Eyelids lack outer barrier skin altogether.',
            'Sunlight heats hair conditioner into acid.',
            'Dry pillow cotton cures allergy instantly.',
          ],
          correctOptionIndex: 0,
          explanation: 'Thin delicate eyelids react sensitively to small unconscious touches transferring allergens from hands and hair.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why shouldn’t someone test small amounts again repeatedly after developing true itchy hives/blisters to a scented lotion?',
          options: [
            'Immune allergic contact hypersensitivity typically reactivates—often louder—even at minute re-exposures.',
            'Testing repeatedly permanently deletes allergies overnight.',
            'Adding strong salt neutralizes allergens cleanly.',
            'Allergy hives fade fastest inside sunny saunas.',
          ],
          correctOptionIndex: 0,
          explanation: 'True allergic memory cells trigger stronger inflammation upon repeated contact—retire clear allergens safely.',
        },
      ],
    },
  },
  {
    courseCode: 'storage-expiry-pao-management',
    academy: 'safety',
    category: 'Shelf Management',
    difficulty: 'beginner',
    featured: false,
    title: 'Product Storage, PAO Symbols & Expiry Management',
    summary: 'Decode Period-After-Opening (PAO) jar icons, printed expiration dates, temperature/steam traps, and clear spoilage signs on your shelf.',
    overview: 'Even gentle verified cosmetics spoil cleanly when cooked in steamy bathrooms or kept half-used for three forgotten summers. Master simple shelf hygiene and shelf life rules.',
    objectives: [
      'Read 6M, 12M, and 24M Period-After-Opening open-jar symbols cleanly.',
      'Spot why OTC drugs (sunscreens/acne) carry hard printed dates unlike plain lotions.',
      'Identify separation, color shift, and smell clues indicating immediate discard.',
    ],
    prerequisites: [],
    relatedCourses: ['gradual-product-introduction', 'sunscreen-labels-spf-guide'],
    tags: ['pao', 'expiry', 'storage', 'shelf life', 'fda'],
    sourceIds: ['fda-shelf-life', 'fda-testing', 'fda-sunscreen'],
    glossary: ['PAO Symbol', 'Hard Expiry Date', 'Steam Degradation'],
    chapters: [
      { title: 'PAO Icons vs Hard Expiration Dates', summary: 'Understanding open-life counters vs drug dates.' },
      { title: 'Smart Storage & Spoilage Spotting', summary: 'Protecting bottles cleanly from bathroom steam and sun.' },
    ],
    lessons: [
      L('exp-pao-vs-date', 'PAO Open-Jar Icons (6M/12M) vs. Hard Drug Expiry Dates', {
        intro: 'Ever flipped a face cream wondering why no expiration month sits anywhere near the barcode, only a tiny open-lid icon reading "12M"? Both follow clear shelf rules.',
        objectives: [
          'Distinguish Period-After-Opening (PAO) clocks from firm regulated OTC expiry dates.',
          'Track exact opening months cleanly inside My Shelf.',
          'Never keep old mascaras beyond crisp short 3–6M timelines.',
        ],
        explanation: 'Cosmetic regulations generally mandate fixed printed expiration dates specifically on OTC drug items—like sunscreens and salicylic acne formulas—because tested active stability degrades predictably over time. Standard cosmetics lacking hard printed expiries instead display a Period-After-Opening (PAO) open-jar graphic marked 3M, 6M, 12M, or 24M: indicating how many safe months formulas hold once exposed to oxygen and touch. Logging opening dates inside My Shelf stops mystery guesses totally.',
        examples: [
          'Retiring an open SPF 50 sunscreen strictly past its printed 2026 expiry month.',
          'Recording open date on a "6M" antioxidant dropper inside My Shelf cleanly.',
        ],
        steps: [
          'Search back panels for tiny open jar symbols ("6M", "12M") or stamped expiry crimps.',
          'Mark opening month directly onto bottle bottoms with tape or My Shelf tracking.',
          'Replace eye mascaras every 3 to 4 months faithfully.',
        ],
        mistakes: [
          'Thinking "12M" starts counting strictly on store shelves years before unboxing (wait—remember shelf-stored unopened stability still isn’t infinite!).',
          'Using crusty two-year-old eye pencils and mascaras.',
        ],
        precautions: 'Always discard expired broad-spectrum sunscreens; degraded filters fail quietly and expose skin to nasty burns.',
        takeaways: [
          'Drugs carry strict expiration stamps; ordinary cosmetics use PAO counters once opened.',
          'Eye products require tightest rotation windows cleanly.',
        ],
        related: ['My Shelf Tracking', 'Sunscreen Rules'],
        sourceIds: ['fda-shelf-life', 'fda-sunscreen'],
      }),
      L('exp-bathroom-heat-trap', 'Why Steamy Shower Windowsills Wreck Expensive Bottles', {
        intro: 'Storing daily vitamin C drops and creams right above boiling shower tiles turns clean bathroom convenience into an accelerated aging chamber.',
        objectives: [
          'Keep leave-on actives and jars inside cool, dry, shaded drawers cleanly.',
          'Leave only capped rinse-off shampoo/body bottles inside humid shower zones.',
          'Protect sunscreens out of scorching sunny windowsills and summer car trunks.',
        ],
        explanation: 'Heat, steam humidity, and window ultraviolet rays speed oxidation, break emulsion stability, dilute jars accidentally via water drips, and overwhelm gentle preservatives rapidly. Keep delicate serums, active moisturizers, facial sunscreens, and un-pumped cream jars tucked inside cool dark bedroom vanities or shaded medicine cabinets—keeping shower ledges tidy for water-tolerant body washes and shampoos strictly with tightly snapped lids.',
        examples: [
          'Moving vitamin C serums and daily SPF cleanly beside cool bedroom mirrors out of damp bathroom steam.',
          'Checking shower shampoo caps stay clicked tight so shower mist never fills jars inside.',
        ],
        steps: [
          'Relocate temperature-sensitive serums, retinoids, and creams cleanly away from hot steam.',
          'Avoid sunny bathroom windowsills totally.',
          'Never dilute dwindling soap or lotion bottles by shaking tap water inside them!',
        ],
        mistakes: [
          'Adding tap water inside nearly-empty shampoo/lotion bottles for one extra week—diluted preservatives invite swift bacterial bloom!',
          'Storing tubes atop warm radiators or sunny car dashboards.',
        ],
        precautions: 'NEVER pour tap water into bottled moisturizers or shampoos to stretch leftovers—tap microbes overwhelm weakened preservatives swiftly.',
        takeaways: [
          'Cool dark cabinets keep formulas potent cleanly.',
          'Never add plain tap water inside open bottles.',
        ],
        related: ['Preservatives', 'Dropper Care'],
        sourceIds: ['fda-shelf-life', 'fda-testing'],
      }),
      L('exp-spoilage-signs', 'Four Clear Signs a Product Has Turned and Must Go', {
        intro: 'When an open formula separates strangely, smells sharply sour, changes color unnaturally, or feels grainy—trust your senses over arbitrary dates.',
        objectives: [
          'Spot separation, weird odor changes, slimy mold specks, and unexpected discoloration early.',
          'Recognize normal bright-orange oxidation inside exposed pure L-ascorbic acid serums.',
          'Dispose spoiled creams cleanly without saving partial tops.',
        ],
        explanation: 'Preservation limits fail early in warm seasons or unwashed jars. Discard immediately whenever lotions split into curdled grease and watery puddles (other than explicitly labeled shake-before-use bi-phase cleansers), grow gray fuzzy flecks inside lids, smell suddenly rancid like stale crayons or vinegar, or feel gritty and stingy cleanly out of nowhere. Watch vitamin C especially: clear/pale yellow shifting steadily into dark coffee-brown signals oxidized inactive acid better tossed cleanly.',
        examples: [
          'Tossing a rancid facial oil smelling sharply like old paint crayons despite 4 months left on PAO.',
          'Checking inside cream lids weekly for strange moisture droplets.',
        ],
        steps: [
          'Check scent, consistent smooth cream texture, and expected color quickly before use.',
          'Verify whether dark vitamin C drops oxidized deeply past amber into muddy brown.',
          'Discard suspicious jars immediately—skincare savings never justify eye or skin infections.',
        ],
        mistakes: [
          'Stirring separated watery sludge back into expired tub creams with wooden spoons.',
          'Adding scented essential oils to cover rancid cream odors.',
        ],
        precautions: 'So-called "preservative-free" water bottles carry ultra-short weeks-long lives; guard and retire them ruthlessly.',
        takeaways: [
          'Texture splits, foul odor shifts, and dark color changes override calm calendar estimates.',
          'Never scoop around visible mold specks inside jars—throw the entire container out.',
        ],
        related: ['Preservatives', 'Cosmetic Hygiene'],
        sourceIds: ['fda-testing', 'fda-shelf-life'],
      }),
      L('exp-pump-vs-jar', 'Hygienic Dispensing: Pumps, Spatulas & Refrigerators', {
        intro: 'Are mini skincare fridges actually needed? Learn what genuinely benefits from cool shade vs unnecessary gadget hype.',
        objectives: [
          'Know ordinary cool home shelves beat freezing icy temperatures for standard emulsions.',
          'Use clean washed spatulas rather than dipped damp fingertips inside tub creams.',
          'Avoid storing oil-heavy balms in chilly fridges where wax crystallizes hard.',
        ],
        explanation: 'Standard cosmetic creams undergo rigorous stability freeze-thaw checks around steady room temperatures cleanly; freezing thick cold-fridge shelves can actually force soothing ceramide/wax creams to separate unevenly! Only dedicated chilled cooling gels—or unstabilized watery ascorbic serums inside blistering tropical heat waves lacking air conditioning—benefit mildly from cool storage. Far more impactful is clean hand-washing before dipping spatulas or buying sleek vacuum pumps.',
        examples: [
          'Keeping plain jars cool inside dark bedroom drawers around 68–72°F.',
          'Using clean alcohol-wiped or soap-washed acrylic spatulas for rich night tub creams.',
        ],
        steps: [
          'Choose airless tubes or pump tops over wide-open tubs whenever options match.',
          'Wash hands thoroughly before handling wide-open balm jars.',
          'Keep rooms temperate rather than freezing emulsions unnecessarily.',
        ],
        mistakes: [
          'Chilling heavy shea-butter hair balms until oils crystallize into gritty lumps.',
          'Leaving un-wiped wet spatulas resting inside damp bathroom cups.',
        ],
        precautions: 'Keep personal-care bottles clearly separate from kitchen refrigerator beverage/food shelves cleanly out of young children’s reach.',
        takeaways: [
          'Clean hands and shaded cabinets outperform expensive beauty mini-fridges.',
          'Pumps preserve stability more cleanly than wide open tubs.',
        ],
        related: ['Product Packaging', 'Smart Budgeting'],
        sourceIds: ['fda-shelf-life', 'fda-testing'],
      }),
      L('exp-quarterly-audit', 'Quarterly My Shelf Audits Without Waste', {
        intro: 'Five quiet minutes sorting bathroom shelves every change of season clears expired dangers early while motivating smart finishes.',
        objectives: [
          'Run quick quarterly checks aligned with Winter, Spring, Summer, and Autumn.',
          'Move soon-to-expire opened tubes smoothly into front priority focus.',
          'Keep backup stashes compact so bottles don’t age unopened in dark cupboards.',
        ],
        explanation: 'Seasonal shelf reviews stop half-open bottles silently drifting to four years old behind tall hairspray cans! Checking My Shelf status badges every season highlights items sitting with 30 days left on their PAO countdown—reminding you gently to enjoy what’s already open before unpacking new sales buys. Keeping max one spare backup item keeps collections crisp, potent, and waste-minimal.',
        examples: [
          'Spring audit: checking opened summer sunscreen dates cleanly before hiking weather hits.',
          'Retiring dried crusted eyebrow gels and stale loose serums neatly every October.',
        ],
        steps: [
          'Open My Shelf expiry overview quarterly cleanly.',
          'Pull near-date safe items cleanly to the front counter if still fresh.',
          'Stop buying "two backups on sale" unless finishing bottles inside 4 months cleanly.',
        ],
        mistakes: [
          'Stockpiling two-year hoards of oxidation-sensitive serums during discount black Fridays.',
          'Storing forgotten sunscreens from beach trips three summers ago.',
        ],
        precautions: 'Recycle clean empty plastic packaging properly per local municipal recycling symbols after wiping residues cleanly.',
        takeaways: [
          'Quarterly check-ins cut expired waste and protect sun protection reliability.',
          'Buy fresh as needed rather than hoarding two years ahead.',
        ],
        related: ['My Shelf', 'Smart Budgeting'],
        sourceIds: ['fda-shelf-life', 'aad-sunscreen-faqs'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'What does an open-jar symbol labeled "12M" on a facial moisturizer indicate?',
          options: [
            'The product is expected to stay fresh for about 12 months AFTER you first open its seal.',
            'Wait 12 months before opening the jar.',
            'Apply only 12 drops monthly.',
            'Guaranteed efficacy for 12 years open in showers.',
          ],
          correctOptionIndex: 0,
          explanation: 'PAO (Period After Opening) counts recommended freshness months starting the day exposure to air begins.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why should you NEVER pour plain tap water into a nearly empty shampoo or lotion bottle to make it last longer?',
          options: [
            'Tap water dilutes calibrated preservative systems and introduces microbial bacteria that multiply rapidly.',
            'Tap water converts gentle soaps into waterproof sunscreen.',
            'Water changes plastic bottles solid overnight.',
            'Preservatives multiply dangerously when diluted.',
          ],
          correctOptionIndex: 0,
          explanation: 'Adding unsterilized tap water breaks careful preservation balance cleanly—always discard or use neat bottles untouched.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which visual clue signals a pure L-ascorbic acid vitamin C serum has oxidized heavily and needs replacement?',
          options: [
            'The fluid has turned dark murky brown with a sharp oxidized metallic scent.',
            'It looks completely crystal clear or whisper-pale champagne.',
            'It absorbs gently without pilling.',
            'Its pump clicks nicely.',
          ],
          correctOptionIndex: 0,
          explanation: 'Advanced oxidation shifts ascorbic acid fluids deeply dark brown/coffee color and alters effectiveness.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why do regulated sunscreens carry hard printed expiration dates instead of open-jar PAO icons alone?',
          options: [
            'Sunscreens are regulated as OTC drugs whose active UV filters lose verified protection capacity over time.',
            'Sunscreens never use water.',
            'Plastic tubes only survive six days after manufacturing.',
            'PAO symbols are unlawful for lotions.',
          ],
          correctOptionIndex: 0,
          explanation: 'Active OTC drug products require strict printed stability expiration dates.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why can placing thick ceramide creams or shea hair balms inside icy mini skincare fridges backfire?',
          options: [
            'Excessive cold forces waxes to crystallize into grainy lumps or destabilize smooth emulsions designed for normal room temperatures.',
            'Fridges triple steam moisture automatically.',
            'Chilled air destroys opaque tubes immediately.',
            'Colder formulas raise sunscreen pH dangerously.',
          ],
          correctOptionIndex: 0,
          explanation: 'Most emulsions stabilize best at cool shady room temperatures (~68–72°F), not chilly fridge frost.',
        },
      ],
    },
  },
  {
    courseCode: 'scientific-evidence-ingredient-research',
    academy: 'safety',
    category: 'Evidence Literacy',
    difficulty: 'advanced',
    featured: false,
    title: 'Evaluating Scientific Studies & Ingredient Research',
    summary: 'Read skincare and haircare claims critically—distinguish test-tube cell models from real split-face human trials, bias, and anecdote.',
    overview: 'Not every "clinically proven" PDF warrants changing your shelf. Learn practical evidence hierarchies so published research empowers smart choices rather than confusing hype.',
    objectives: [
      'Rank evidence strength cleanly: in-vitro petri cells vs animal studies vs split-face human trials.',
      'Spot missing placebo controls, tiny participant pools, and sponsor conflicts transparently.',
      'Understand why RadiantSkincare links only verified primary official & NIH/PubMed publications.',
    ],
    prerequisites: ['label-literacy-claims-budget'],
    relatedCourses: ['label-literacy-claims-budget', 'cosmetic-vs-medical-claims', 'cosmetic-safety-foundations'],
    tags: ['research', 'studies', 'evidence', 'pubmed', 'critical thinking'],
    sourceIds: ['pmc-ceramides', 'pmc-niacinamide', 'cir-about', 'fda-claims'],
    glossary: ['In Vitro vs In Vivo', 'Split-Face Trial', 'Vehicle Control'],
    chapters: [
      { title: 'Climbing the Cosmetic Evidence Ladder', summary: 'Petri dishes versus randomized controlled human skin tests.' },
      { title: 'Checking Sample Sizes, Controls & Bias', summary: 'Reading abstracts honestly like a skeptical learner.' },
    ],
    lessons: [
      L('evid-hierarchy-ladder', 'From Petri Dish Cells to Human Skin: The Evidence Ladder', {
        intro: '"Lab-proven to double collagen 400%!" often describes floating fibroblasts bathed inside raw petri-dish extracts—a huge leap away from spreading gentle cream on cheeks.',
        objectives: [
          'Distinguish in-vitro lab dish tests from real living human in-vivo skin studies.',
          'Understand why living stratum corneum blocks most oversized molecules sitting on surface petri models.',
          'Value split-face double-blinded vehicle-controlled trials highest among cosmetic evidence.',
        ],
        explanation: 'A living face protects inward cells behind a tough multi-layered brick-and-mortar barrier! Something boosting collagen inside uncovered single cells swimming inside petri dishes (in vitro) often cannot cross intact stratum corneum at all when smoothed inside real lotion. Strong cosmetic research uses real living human subjects (in vivo), randomly assigning the test active formula against an identical inactive base lotion (vehicle control) on opposite cheek sides without patients or evaluators knowing which is which.',
        examples: [
          'Checking PubMed Central clinical moisturization trials measuring actual skin TEWL water-loss instruments on living volunteers.',
          'Spotting viral TikTok graphics citing fish-cell or test-tube extracts as human youth miracles.',
        ],
        steps: [
          'Ask immediately when seeing "proven in labs": tested on living human skin or uncovered cells in dishes?',
          'Notice whether active formula beat an identical plain moisturizer base—not bare dry unwashed skin!',
          'Prioritize ingredients supported consistently across multiple independent human trials.',
        ],
        mistakes: [
          'Treating isolated cell-culture molecule screens as equal to human split-face results.',
          'Comparing an active serum strictly against leaving one cheek totally dry and unwashed.',
        ],
        precautions: 'Remember even great clinical averages reflect group probabilities—individual allergy sensitivities always vary.',
        takeaways: [
          'Petri-dish results don’t guarantee living skin penetration.',
          'Comparing against matching plain cream vehicles proves true active contribution.',
        ],
        related: ['Ingredient Intelligence', 'Label Claims'],
        sourceIds: ['pmc-ceramides', 'pmc-emollient'],
      }),
      L('evid-vehicle-control', 'Why Plain "Vehicle Controls" Catch Hidden Moisturizer Tricks', {
        intro: 'Any rich moisturizing serum containing 10% glycerin makes dry rough cheeks smoother in two hours—even if its headline miracle peptide does practically zero work.',
        objectives: [
          'Understand what a vehicle control tests in skincare studies.',
          'Spot studies testing active creams purely against zero moisturizer ("no-treatment control").',
          'Recognize objective corneometer/TEWL readings vs flattering subjective questionnaires.',
        ],
        explanation: 'Suppose a cream advertises rare orchid extract smoothing fine dryness lines cleanly in seven days. If researchers compared Orchid Cream against washing with plain soap and applying NOTHING, plain glycerin and silicone inside the cream naturally plump dry surface lines on day one! Honest scientific papers compare Orchid+Base directly against Identical Plain Base (the vehicle control). That rigorous split isolates whether the expensive hero ingredient actually pulled weight beyond simple moisturizing lipids.',
        examples: [
          'Evaluating clinical niacinamide and hyaluronic trials measuring objective elasticity/hydration vs plain control lotions.',
          'Questioning ad charts displaying dramatic bars comparing luxury gel vs bare washed winter skin.',
        ],
        steps: [
          'Look inside published methods for "vehicle-controlled" or "placebo base" comparison groups.',
          'Value physical instrument readings (TEWL water loss, erythema redness meters) above fuzzy self-ratings.',
          'Recognize good plain moisturizers already solve most surface mild dryness nicely.',
        ],
        mistakes: [
          'Getting impressed whenever active-plus-glycerin beats completely unmoisturized dry skin.',
          'Ignoring dropout rates when half of trial users quit from stinging rash!',
        ],
        precautions: 'Check side-effect tolerability tables cleanly inside abstracts, not solely glowing effectiveness summaries.',
        takeaways: [
          'Vehicle controls test whether fancy extras actually add benefit past good basic cream.',
          'Always read tolerability and dropout notes.',
        ],
        related: ['Niacinamide Research', 'Dermatology Claims'],
        sourceIds: ['pmc-niacinamide', 'pmc-ha'],
      }),
      L('evid-percentage-match', 'Matching Studied Percentages to Bottle Reality', {
        intro: 'Clinical studies tested 5% niacinamide safely over eight weeks—meaning buying an irritating 20% megadose or a tiny 0.05% drop trace delivers totally different worlds.',
        objectives: [
          'Check whether retail bottles actually match percentages tested safely in studies.',
          'Spot ultra-low "fairy-dusting" concentrations tucked silently beneath 1% preservatives.',
          'Avoid "more percentage equals better" toxicity traps.',
        ],
        explanation: 'Remember INCI listing order reveals rough magnitude! If studies documented calm cosmetic benefits using 2% to 5% niacinamide, a bottle listing niacinamide way underneath phenoxyethanol (1% cap!) likely sits in microscopic "marketing fairy-dust" trace amounts. Conversely, cranking strength carelessly up to 15% or 20% invites sudden burning bumps with zero proven extra gain! Sweet-spot clinical dosing lives calmly in tested middle bands.',
        examples: [
          'Seeking reliable 2%–5% niacinamide comfort bands instead of 20% stinging booster liquids.',
          'Seeing soothing oats listed dead last below dye lines as minimal fragrance decoration.',
        ],
        steps: [
          'Compare studied effective percentages against disclosed retail concentration or INCI position.',
          'Avoid extreme outlier megadoses lacking safety advantage.',
          'Verify gentle preservation keeps middle-ground formulas smooth.',
        ],
        mistakes: [
          'Buying 15%–20% niacinamide bombs believing quadruple concentration doubles glow without stinging.',
          'Trusting "with Retinol!" front banners when retinol sits last after fragrance allergens.',
        ],
        precautions: 'Always prioritize steady irritation-free tolerance ahead of aggressive raw percentage arms races.',
        takeaways: [
          'Tested cosmetic sweet spots avoid both fairy-dust traces and harsh megadoses.',
          'Higher raw concentration frequently raises irritation faster than results.',
        ],
        related: ['INCI Order', 'Active Percentage Limits'],
        sourceIds: ['pmc-niacinamide', 'pmc-retinoids', 'cir-about'],
      }),
      L('evid-anecdote-vs-data', 'Personal Anecdotes, Before/After Photos & Confirmation Bias', {
        intro: 'One friend raving about a lotion—paired with flattering angled lighting shots—feels persuasive emotionally, yet stays silent on lighting shifts, cycles, and other steps.',
        objectives: [
          'Spot sneaky photography tricks in dramatic ads: rotated lighting, subtle makeup, tilted lenses, dry-vs-damp shine.',
          'Interpret glowing anonymous online 5-star reviews calmly amidst undisclosed sponsorships.',
          'Balance real science alongside personal skin tracking cleanly.',
        ],
        explanation: 'Human skin shifts noticeably across weather changes, monthly hormonal cycles, lighting direction, facial expression tension, and clean surface sheen after moisturizer! Dramatic before/after thumbnails regularly capture bare washed morning redness under harsh cool bulbs versus happy dewy lotion smeared softly in golden sunset windows—even with zero real underlying change. Respect single friends’ reviews neutrally as one personal tolerance hint while testing conservatively yourself.',
        examples: [
          'Noticing "After" photos glowing warm golden while smiling compared to shadowed harsh "Before" grimaces.',
          'Reading negative 3-star reviews calmly to spot fragrance heaviness or greasy pilling patterns.',
        ],
        steps: [
          'Check lighting equality, facial posture, and timeframe before trusting dramatic image carousels.',
          'Read detailed neutral product breakdowns focusing on texture and irritation warnings.',
          'Keep scientific basics anchored cleanly while adapting to your real individual feel.',
        ],
        mistakes: [
          'Purchasing pricey jars off one dramatic viral influencer transformation clip.',
          'Ignoring paid hashtag sponsorship disclosures.',
        ],
        precautions: 'Never assume an individual positive influencer video guarantees zero personal allergic risk for sensitive users.',
        takeaways: [
          'Lighting and camera angle manipulate skincare images effortlessly.',
          'Controlled studies + patient self-tracking beat dramatic internet anecdotes.',
        ],
        related: ['Consumer Literacy', 'Photography Consistency'],
        sourceIds: ['fda-claims', 'aad-healthier-skin'],
      }),
      L('evid-trustworthy-sources', 'Finding Trustworthy Public Science Without Falling for Fake Citations', {
        intro: 'Clicking an impressive-looking blog footnote occasionally dead-ends at broken links, unrelated rat feeds, or pure sales websites. Check primary origins cleanly.',
        objectives: [
          'Verify whether an article’s cited URL links genuinely to AAD, FDA, MedlinePlus, CIR, or PubMed Central.',
          'Distinguish non-profit dermatology consensus from sponsored brand whitepapers.',
          'Understand RadiantSkincare’s strict verified-sources-only editorial policy.',
        ],
        explanation: 'Credible educational sites cite exact real organizations openly: American Academy of Dermatology public guides, FDA Cosmetic Safety/Labeling guidance, National Library of Medicine MedlinePlus, Cosmetic Ingredient Review dossiers, and peer-reviewed NIH PubMed Central manuscripts. Every learning guide inside RadiantSkincare excludes fabricated study percentages or unverified dead citations deliberately—letting curious readers inspect real primary public health pages straight from every lesson reference card!',
        examples: [
          'Clicking PMC or FDA source cards directly below lessons to cross-read original consumer pages.',
          'Noticing paid advertorial "journals" masking pure store promotions behind lab coats.',
        ],
        steps: [
          'Open primary cited references directly whenever surprising science claims sound dramatic.',
          'Check funding disclosures and publisher credibility smoothly.',
          'Explore Learning Hub verified source banks whenever digging deeper.',
        ],
        mistakes: [
          'Citing vague "scientists proved" captions without verified primary links.',
          'Confusing paid brand whitepapers with independent peer-reviewed evaluation.',
        ],
        precautions: 'Even valid research abstracts cannot provide personalized clinical medical plans—use them cleanly for informed literacy.',
        takeaways: [
          'Primary public health and peer-reviewed sources outrank sponsored marketing pages.',
          'Genuine citations welcome direct click verification.',
        ],
        related: ['Verified Sources', 'When to Seek Care'],
        sourceIds: ['aad-basic-care', 'fda-claims', 'cir-about'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Why don’t glowing petri-dish cell culture results ("in vitro") automatically prove a face cream passes outer skin smoothly?',
          options: [
            'Living skin’s intact outer barrier blocks or limits large molecules that easily soak bare cells inside dishes.',
            'Cosmetic jars turn molecules solid inside pipes.',
            'Humans lack epidermal cells entirely.',
            'Sunlight turns all petri dishes into zinc.',
          ],
          correctOptionIndex: 0,
          explanation: 'Living stratum corneum serves as a formidable barrier; real human in-vivo tests verify real practical performance.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why do rigorous skincare trials test an active serum against its identical plain base cream ("vehicle control")?',
          options: [
            'To isolate whether the headline active adds genuine benefit beyond simple moisturizing lotion comfort alone.',
            'To prove tap water evaporates faster.',
            'To replace patient hygiene completely.',
            'To raise lotion manufacturing bills.',
          ],
          correctOptionIndex: 0,
          explanation: 'Since basic moisturizers naturally soothe dryness, comparing active-plus-base vs plain-base proves real incremental effect.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why can chasing an extreme 20% niacinamide serum often deliver worse real outcomes than well-studied 2%–5% formulas?',
          options: [
            'Extreme concentrations climb rapidly past comfortable tolerability with sharp burning risks and minimal extra benefit.',
            'Twenty percent converts directly into sunscreen.',
            'Two percent formulas carry double expiry speeds.',
            'Lower percentages cannot mix with glycerin.',
          ],
          correctOptionIndex: 0,
          explanation: 'Clinical evidence supports calm mid-band niacinamide concentrations; excessive dosing largely elevates irritation.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which subtle photographic bias commonly exaggerates viral social-media "Before / After" skin ads?',
          options: [
            'Harsh cold overhead shadows in the "Before" contrasting against dewy moisturizer + warm directional window light "After."',
            'Taking both photos identically beside grey walls.',
            'Measuring skin hydration objectively by instrument.',
            'Publishing exact split-face double-blind methods.',
          ],
          correctOptionIndex: 0,
          explanation: 'Lighting shifts, expression warmth, and damp sheen dramatically alter cosmetic appearance independently of biology.',
        },
        {
          difficulty: 'advanced',
          prompt: 'When checking a cosmetic article’s claim, which set represents reliable independent public health or toxicological authorities?',
          options: [
            'AAD, U.S. FDA, MedlinePlus (NIH), Cosmetic Ingredient Review (CIR), and peer-reviewed PMC articles.',
            'Anonymous countdown timer sales banners.',
            'Photoshopped comment thread rumors.',
            'Unregulated "miracle cure" pop-ups.',
          ],
          correctOptionIndex: 0,
          explanation: 'Transparent primary public health agencies and peer-reviewed literature anchor trustworthy education.',
        },
      ],
    },
  },
  {
    courseCode: 'ai-analysis-limitations-privacy',
    academy: 'safety',
    category: 'Digital Literacy & Privacy',
    difficulty: 'intermediate',
    featured: false,
    title: 'Understanding AI Skin Tools, Limitations & Privacy',
    summary: 'Explore what photo AI assessment honestly sees vs what it misses completely—lighting distortions, zero diagnosis guarantees, and personal data care.',
    overview: 'Image tools inside modern beauty platforms look helpful when framed honestly—and risky when mistaken for diagnostic medical gadgets. Learn realistic AI limits and privacy rights.',
    objectives: [
      'List environmental biases—lighting glare, camera smoothing, makeup filters—distorting facial skin photos.',
      'Understand plainly why AI cosmetic screening NEVER detects cancer, infections, or dermatology disease.',
      'Combine manual wash-and-wait observations alongside photo reflections calmly while protecting personal account data.',
    ],
    prerequisites: ['manual-skin-assessment-guide'],
    relatedCourses: ['manual-skin-assessment-guide', 'when-to-seek-professional-care'],
    tags: ['ai assessment', 'privacy', 'limitations', 'non-diagnostic', 'digital'],
    sourceIds: ['aad-basic-care', 'medlineplus-cosmetics', 'fda-claims'],
    glossary: ['Cosmetic Observation', 'Camera Smoothing', 'Non-Diagnostic Boundary'],
    chapters: [
      { title: 'What Skin Images Actually Show (And Hide)', summary: 'Lighting artifacts, compression, and manual tactile gaps.' },
      { title: 'Safety Boundaries, Consent & Data Control', summary: 'Never using consumer beauty tools as medical triage.' },
    ],
    lessons: [
      L('ai-lighting-artifacts', 'Why Camera Lighting & Phone Processing Can Fool Any AI', {
        intro: 'Ever snap one selfie smiling under shiny bathroom LEDs and another calmly beside a shaded bedroom window—looking like two totally different skin types?',
        objectives: [
          'Spot automatic smartphone "beauty smoothing" and HDR tone sharpening.',
          'See why glossy ceiling spotlights confuse sweat or fresh cream for oily sebum.',
          'Provide even diffuse daylight only when capturing calm cosmetic views.',
        ],
        explanation: 'Modern phone cameras apply aggressive noise reduction, contrast curves, and hidden auto-smoothing before software even saves a JPEG file! Bright directional glare creates specular highlights across cheeks—tricking visual classifiers into reading hydrated moisturizer gloss as chronic oily sebum. Likewise, cool cloudy blue tint makes pale normal skin appear blotchier than true tone. Clear neutral indirect daylight without makeup gives the cleanest cosmetic view—yet tactile skin sensation remains vital.',
        examples: [
          'Washing skin and resting thirty bare minutes before calm daytime window checks instead of shooting greasy night cream glare.',
          'Turning phone "beauty smoothing" filters completely off before skin check-ins.',
        ],
        steps: [
          'Avoid oily sunscreen flash or glossy studio LEDs right before capturing skin checks.',
          'Stand facing soft indirect daylight rather than harsh shadows.',
          'Compare visual impressions strictly alongside your real physical feel (tightness vs grease).',
        ],
        mistakes: [
          'Assuming automated computer shine percentages equal verified biological sebum tests.',
          'Testing photo classifiers while wearing highlighter cream or tinted concealer.',
        ],
        precautions: 'Treat automated image outputs strictly as supporting cosmetic observations rather than settled scientific measurements.',
        takeaways: [
          'Glare, phone filters, and room color shift image signals dramatically.',
          'Physical wash-and-wait feel corrects visual misreadings effortlessly.',
        ],
        related: ['Manual Skin Assessment', 'Journaling Light'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('ai-what-vision-cannot-feel', 'Sensory Truth: What Cameras Cannot Measure (Tightness, Itch, Sensitivity)', {
        intro: 'A lens spots visible redness or oily glare—yet zero camera on Earth can feel whether your cheeks sting tightly after tap water.',
        objectives: [
          'Identify crucial physical signals invisible to pixels: stinging, tightness, itching, razor prickle.',
          'Pair visual check-ins deliberately with guided Manual Assessment questions.',
          'Understand why RadiantSkincare never manufactures fabricated numerical certainty.',
        ],
        explanation: 'Two skins displaying subtle pale matte cheeks look identical to computer pixels—yet one feels perfectly comfortable all afternoon while the other aches paper-tight and stings under plain moisturizer! Furthermore, deeper melanin skin tones display irritation redness much more subtly in ordinary cameras, making manual comfort observation doubly essential for equitable safe care across every skin tone. Combine physical comfort cues with visual context every time.',
        examples: [
          'Recognizing mild dryness tightness around smiling cheeks cleanly through guided questionnaire despite looking fine on webcam.',
          'Noting subtle dull ashiness or irritation stinging manually across deeper complexions.',
        ],
        steps: [
          'Follow visual impressions calmly with manual feel check-ins.',
          'Prioritize sensory comfort feedback whenever camera pixels look ambiguous.',
          'Review confidence labels honestly—uncertain checks call cleanly for gentle basics.',
        ],
        mistakes: [
          'Letting a photo badge override real physical stinging across your face.',
          'Expecting cameras to detect underlying fragrance sensitivity before testing.',
        ],
        precautions: 'Uncertain or conflicting assessment impressions should always default patiently toward conservative gentle care.',
        takeaways: [
          'Physical comfort, sting, and tightness live completely outside pixel perception.',
          'Combining visual + tactile checks serves every skin tone equitably.',
        ],
        related: ['Manual Assessment', 'Sensitivity Check'],
        sourceIds: ['aad-basic-care', 'medlineplus-cosmetics'],
      }),
      L('ai-non-diagnostic-line', 'Zero Medical Diagnosis: What Skin AI Can NEVER Assess Safely', {
        intro: 'This boundary is life-critical: personal cosmetic beauty apps CANNOT diagnose melanoma, infections, precancers, rosacea stages, or hair loss disorders.',
        objectives: [
          'Recognize bright bright ethical limits separating beauty education from clinical dermatology.',
          'Understand why missing dermoscopy, medical biopsy, and history makes consumer photo "cancer checkers" dangerously flawed.',
          'Seek real qualified in-person examination promptly for worrying lesions.',
        ],
        explanation: 'Physicians diagnosing suspicious lesions examine physical texture, depth, medical family timeline, and specialized polarized dermoscopy magnification—often confirming truths exclusively through lab biopsies! Consumer selfie tools lack validated diagnostic accuracy and risk disastrous false reassurance when dangerous spots look deceptively tidy on phones. Accordingly, RadiantSkincare strictly restricts AI assistance to harmless cosmetic appearance cues, routine tips, and general education—zero cancer screening or clinical diagnosis.',
        examples: [
          'Booking a direct board-certified dermatologist check promptly for a changing dark spot instead of asking chatbots or filters.',
          'Using AI Beauty Assistant calmly strictly to explain cosmetic ingredient order or beginner hydration steps.',
        ],
        steps: [
          'Read clear educational scope notices inside AI Skin Assessment and AI Assistant pages.',
          'Never postpone doctor evaluation for bleeding, darkening, asymmetrical, or lingering medical lesions.',
          'Use digital tools purely for cosmetic literacy and habit planning.',
        ],
        mistakes: [
          'Testing concerning asymmetric moles inside general beauty selfie apps.',
          'Following conversational chatbot replies as prescription medication advice.',
        ],
        precautions: 'Any persistent, enlarging, bleeding, painful, or newly discolored spot requires prompt physical clinician diagnosis—never AI advice.',
        takeaways: [
          'Cosmetic AI never screens for skin cancer or prescribes medical cures.',
          'Changing lesions demand licensed in-person medical eyes.',
        ],
        related: ['When to Seek Care', 'Cosmetic vs Medical'],
        sourceIds: ['medlineplus-cosmetics', 'fda-claims'],
      }),
      L('ai-consent-privacy', 'Informed Photo Consent, Storage & Personal Data Respect', {
        intro: 'Clear biometric photos deserve transparent consent before uploading, clear retention limits, and smooth permanent user deletion control.',
        objectives: [
          'Look for explicit user consent toggles before uploading face images.',
          'Expect strict private owner-scoped access—nobody else views your shelf or checks.',
          'Know how account deletion scrubs private wellness profiles and history cleanly.',
        ],
        explanation: 'Thoughtful wellness tools treat user selfies and private skincare journals strictly as confidential personal notes, never silently harvested ad portraits! Users deserve clear explanation of what processing runs on uploaded previews, strict authentication ensuring private assessments stay confined strictly to your signed-in account, and single-click permanent removal rights via Account Settings whenever you decide to walk away.',
        examples: [
          'Reviewing clear privacy checkboxes cleanly prior to optional AI assessment submission.',
          'Using Delete Account cleanly if wanting complete erasure of personal history and saved notes.',
        ],
        steps: [
          'Read assessment consent text carefully before pressing upload.',
          'Avoid storing sensitive medical document scans inside consumer cosmetic beauty notes.',
          'Protect account logins securely using strong unique passwords.',
        ],
        mistakes: [
          'Sharing account logins casually across roommate browsers.',
          'Uploading full-resolution identifying pictures onto sketchy anonymous websites claiming "free clinical scans."',
        ],
        precautions: 'Avoid uploading minor children’s facial photos or unconsented third-party snapshots into online assessment screens.',
        takeaways: [
          'Respectful cosmetic privacy keeps assessment logs owner-only with clean deletion rights.',
          'Never upload unconsented or sensitive medical IDs into beauty apps.',
        ],
        related: ['Privacy Architecture', 'Account Security'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('ai-human-oversight', 'Staying the Pilot: Treating AI Output Strictly as Advisory Hints', {
        intro: 'Smart learners read algorithmic suggestions like helpful travel brochures—checking every recommendation personally against gentle common sense and real comfort.',
        objectives: [
          'Keep critical thinking switched on when reading AI assistant explanations.',
          'Cross-check ingredient or compatibility chats against structured verified databases.',
          'Remember your own lived comfort outranks any automated label.',
        ],
        explanation: 'Even well-grounded conversational AI assistants summarize patterns—they don’t know your hidden allergy until you check INCI decks, nor can they guarantee a gentle balm fits oily August sweat until you sample carefully! Treat RadiantSkincare’s Beauty Assistant cleanly as an approachable study guide linking you to verified courses, Compatibility Checkers, and calm routine checklists—always reserving final authority strictly for your own comfort and personal doctor.',
        examples: [
          'Asking AI Assistant what "humectant" means, then reading the cited Ingredient Intelligence card and course directly.',
          'Overriding a high-shine auto tag calmly after realizing cheeks actually feel super soft.',
        ],
        steps: [
          'Compare conversational suggestions directly against verified Product & Ingredient Explorer records.',
          'Patch-test any new product idea regardless of enthusiastic chat summaries.',
          'Consult humans—licensed clinicians—whenever real health concerns cross beyond comfort care.',
        ],
        mistakes: [
          'Treating chatbot routines as rigid prescriptions incapable of flaw.',
          'Skipping ingredient reading simply because a summary mentioned "suitable."',
        ],
        precautions: 'Verify allergens manually on physical product bottles right before touching skin.',
        takeaways: [
          'AI clarifies terminology cleanly; verified records and lived comfort guide safe choices.',
          'Always inspect real physical product labels right before applying.',
        ],
        related: ['Reading Research', 'Ingredient Intelligence'],
        sourceIds: ['aad-basic-care', 'fda-labeling'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which common camera distortion frequently tricks automated skin photo apps into misreading hydration glow?',
          options: [
            'Specular ceiling spotlights and smartphone auto-smoothing filters masking true surface feel.',
            'Reading INCI ingredients off bottles.',
            'Soft indirect morning window shade.',
            'Washing faces gently beforehand.',
          ],
          correctOptionIndex: 0,
          explanation: 'Bright glares mimic excess sebum shine while camera smoothing hides fine surface dry texture.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What crucial sensory clue MUST accompany cosmetic visual checks because zero camera pixel can detect it?',
          options: [
            'Tactile physical skin feelings such as post-wash tightness, burning sting, and tenderness.',
            'Bottle shelf sticker price.',
            'Hair curl circumference.',
            'Room ambient light angle.',
          ],
          correctOptionIndex: 0,
          explanation: 'Cameras observe visual light only; tight dry discomfort and mild stinging rely completely on manual tactile reporting.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why does RadiantSkincare strictly forbid using its AI Skin tools to check suspicious or changing skin spots?',
          options: [
            'Consumer beauty apps lack dermoscopic validation and must never falsely reassure or substitute for licensed clinician exams.',
            'Cosmetic software runs slower on dark spots.',
            'Skin spots never appear on digital screens.',
            'Dermatologists ban smartphone cameras completely.',
          ],
          correctOptionIndex: 0,
          explanation: 'Suspicious moles, bleeding growths, or suspected infections require dedicated clinical dermatologic assessment.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How should users treat conversational suggestions from an AI Beauty Assistant?',
          options: [
            'As helpful educational guidance to double-check against verified INCI records, patch tests, and personal comfort.',
            'As strict irreversible clinical prescriptions.',
            'As proof zero patch testing is needed.',
            'As emergency infection triage.',
          ],
          correctOptionIndex: 0,
          explanation: 'Always confirm physical ingredient decks on real labels and stay the final judge of skin tolerance.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why is combining physical comfort checks especially important across diverse skin tones when viewing facial photos?',
          options: [
            'Subtle surface redness and mild irritation appear far differently across lighter vs melanin-rich complexions in basic smartphone lighting.',
            'Dry skin never occurs in medium or deep skin tones.',
            'Oily shine vanishes completely in dark tones.',
            'Smartphones capture zero texture on bright cheeks.',
          ],
          correctOptionIndex: 0,
          explanation: 'Redness contrast differs widely across melanin levels under standard phone exposure, making tactile discomfort checking essential.',
        },
      ],
    },
  },
  {
    courseCode: 'when-to-seek-professional-care',
    academy: 'safety',
    category: 'Medical Boundaries',
    difficulty: 'beginner',
    featured: false,
    title: 'Recognizing Cosmetic Limits & Seeking Professional Care',
    summary: 'Know clear signs where beauty routines end and licensed dermatologists, primary doctors, or urgent clinicians step in—with practical clinic prep.',
    overview: 'Good self-care thrives on knowing cleanly what cosmetics handle effortlessly and where medical conditions need real clinical help without delay.',
    objectives: [
      'Recognize warning symptoms demanding licensed healthcare evaluation rather than another lotion.',
      'Explain clearly why home skincare should never delay care for changing lesions or stubborn infections.',
      'Prepare organized routine, allergy, and product notes smoothly ahead of dermatologist visits.',
    ],
    prerequisites: ['cosmetic-safety-foundations'],
    relatedCourses: ['cosmetic-vs-medical-claims', 'ai-analysis-limitations-privacy', 'recognizing-irritation-discontinuation'],
    tags: ['professional care', 'dermatologist', 'red flags', 'boundaries'],
    sourceIds: ['medlineplus-cosmetics', 'medlineplus-sun', 'aad-basic-care'],
    glossary: ['Medical Boundary', 'Warning Signs', 'Clinic Preparation'],
    chapters: [
      { title: 'Where Cosmetic Self-Care Stops Safely', summary: 'Clear physical symptoms calling promptly for licensed clinicians.' },
      { title: 'Preparing Smoothly for Real Clinic Visits', summary: 'Bringing ingredient lists and clear symptom timelines.' },
    ],
    lessons: [
      L('prof-where-cosmetics-stop', 'Clear Boundaries: Comfort Support vs. Medical Care', {
        intro: 'Moisturizers, gentle shampoos, and broad-spectrum sunscreens maintain happy everyday comfort brilliantly—yet they were never engineered to treat medical skin diseases.',
        objectives: [
          'Distinguish ordinary mild dryness or occasional shine from inflammatory medical issues.',
          'Resist wasting months and dollars swapping random serums onto persistent clinic conditions.',
          'Value calm timely healthcare over lonely DIY experimentation.',
        ],
        explanation: 'Cosmetic care supports healthy-looking hydration, gentle grime removal, soft curl manageability, and everyday UV prevention cleanly. Whenever persistent painful cystic bumps scar cheeks, scaly thick plaques resist weeks of bland lotion, widespread circular patchy hair loss appears, or unexplained persistent facial flushing worsens steadily—further boutique cosmetics rarely solve the root problem! Stepping smoothly into primary care or dermatology saves suffering, money, and potential long-term scarring.',
        examples: [
          'Choosing an expert dermatology check for persistent deep painful jawline cysts instead of buying twelve harsh internet spot washes.',
          'Visiting a clinician calmly when sudden localized patchy scalp hair thinning emerges.',
        ],
        steps: [
          'Keep cosmetics focused gently on cleansing, moisture, and sun shielding.',
          'Seek qualified clinicians cleanly whenever skin pain, cracking bleeding, or creeping changes persist past gentle weeks.',
          'Never delay healthcare due strictly to beauty-routine perfectionism.',
        ],
        mistakes: [
          'Chasing ten harsh OTC chemical exfoliants hoping to fix persistent scaly eyelid eczema.',
          'Assuming "natural clean" balms treat bacterial impetigo or stubborn fungal scalp infections.',
        ],
        precautions: 'Use urgent medical help swiftly for spreading red streaks, hot pus swelling, high fever, or sudden anaphylactic swelling.',
        takeaways: [
          'Cosmetics comfort intact skin; physicians diagnose and treat disease cleanly.',
          'Early clinical checks often require simpler care than delayed scar management.',
        ],
        related: ['Cosmetic vs Medical Law', 'Safety Foundations'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('prof-red-flag-symptoms', 'Red-Flag Skin & Scalp Symptoms Never to Mask with Cosmetics', {
        intro: 'Memorizing a straightforward checklist of clinical warning signs ensures dangerous conditions never hide behind heavy concealer or calming moisturizer.',
        objectives: [
          'Spot changing moles or unhealing sores calmly using ABCDE awareness principles.',
          'Recognize signs of active infection: pus crusts, expanding hot painful red rings, fever.',
          'Notice sudden unexplained diffuse shedding or scarred scalp patches promptly.',
        ],
        explanation: 'Dermatologists urge timely medical checks cleanly whenever moles change size, shape, or color, borders grow uneven, multiple colors mingle, sores bleed or crust endlessly without healing after weeks, or sharp painful rashes spread rapidly. Equally important: sudden painful swollen eyelids, honey-colored oozing skin crusts, blistering itchy rashes, or abrupt hair shedding in visible bald patches call cleanly for healthcare physicians rather than hair masks or soothing serums.',
        examples: [
          'Booking a prompt check cleanly on an oddly dark changing bleeding skin spot near the shoulder rather than bleaching it.',
          'Seeking medical scalp diagnosis cleanly before slathering hot rosemary oil onto scaly inflamed scalp patches.',
        ],
        steps: [
          'Know clear clinic signals: changing lesions, non-healing bleeding spots, spreading pus/warmth, sudden bald circles.',
          'Pause all active cosmetic products near angry inflamed sites while awaiting appointments.',
          'Keep skin covered softly from direct UV outdoors until checked.',
        ],
        mistakes: [
          'Applying brightening vitamin C serums over suspicious dark changing skin spots!',
          'Slathering occlusive makeup thickly over open weeping oozing sores.',
        ],
        precautions: 'Never rub abrasive scrubs, lightening serums, or home wart/mole removers onto unexamined moles or spots.',
        takeaways: [
          'Non-healing sores, changing spots, oozing heat, and bald patches need medical care immediately.',
          'Never self-bleach or burn suspicious pigmented moles at home.',
        ],
        related: ['Sun & UV Literacy', 'Safe Handling'],
        sourceIds: ['medlineplus-sun', 'medlineplus-cosmetics'],
      }),
      L('prof-hair-scalp-clues', 'When Hair Shedding or Scalp Flaking Needs a Doctor', {
        intro: 'Everyday shampooing lifts roughly 50 to 100 naturally shedding hairs cleanly—whereas sudden handful thinning, scalp sores, or scarred shine call for physicians.',
        objectives: [
          'Distinguish normal daily telogen hair shedding from alarming sudden diffuse clumps or discrete bald patches.',
          'Separate mild manageable scalp dandruff flakes from crusty bleeding scalp sores.',
          'Remember nutrition, thyroid, fever recovery, and stress commonly shape hair roots from inside.',
        ],
        explanation: 'Hair follicles grow cyclically deep beneath skin surfaces—meaning no topical peppermint shampoo can resolve internal iron deficiency, thyroid shifts, post-illness shedding, or autoimmune patchy hair loss! Mild flaking dandruff frequently answers nicely to consistent gentle OTC anti-dandruff washes left on briefly per directions, yet thick oozing yellow crusts, burning tender scalp scars, or coin-sized completely bare spots demand prompt clinical evaluation so follicles preserve healthy regrowth potential.',
        examples: [
          'Trying gentle labeled OTC dandruff wash for mild itch calmly—yet seeing a doctor if thick scaly bleeding redness continues after 4 weeks.',
          'Addressing sudden post-flu whole-head hair thinning gently with a physician instead of buying $200 scalp drops.',
        ],
        steps: [
          'Avoid panicking over ordinary 50–100 natural daily loose comb hairs after infrequent washes.',
          'Look closely for tender redness, pus bumps, or smooth coin-sized bald rings.',
          'Consult primary care or dermatology cleanly for stubborn or frightening hair changes.',
        ],
        mistakes: [
          'Counting wet curls detached over 5 unwashed days and thinking all 300 hairs fell inside one morning.',
          'Burning tender aching scalps with undiluted garlic or clove DIY rubs.',
        ],
        precautions: 'Protect thinning sun-exposed scalps gently with broad-brimmed ventilated hats or light scalp SPF outdoors.',
        takeaways: [
          'Topical cosmetics support shaft softness; medical hair loss causes live inside clinics.',
          'Coin-sized bald patches or sore oozing scalp redness need prompt physician eyes.',
        ],
        related: ['Scalp Tendencies', 'Wash-Day Cadence'],
        sourceIds: ['aad-dandruff', 'aad-hair-care'],
      }),
      L('prof-preparing-clinic-visit', 'How to Prepare an Organized Skincare Log for Appointments', {
        intro: 'Walking into a hurried fifteen-minute medical visit carrying a disorganized plastic shopping bag of half-erased tubes wastes precious doctor conversation.',
        objectives: [
          'Print or jot a neat one-page list of exact routines, active percentages, and start dates.',
          'Note past failed ingredient reactions clearly.',
          'Arrive freshly bare-skinned cleanly so clinicians examine unobstructed skin.',
        ],
        explanation: 'Clinicians assess rapidly when you walk in bare-faced cleanly (skipping makeup, shiny oils, and concealer if comfortable), holding crisp clear phone photos of active full INCI decks from every cream, cleanser, and shampoo used over the past month, alongside brief dates showing when symptoms started! Having your RadiantSkincare My Shelf and Beauty Journal observations handy turns hurried guesswork into confident crystal-clear collaborative planning.',
        examples: [
          'Exporting/reviewing concise start dates of recent creams + photo snapshots of back INCI panels ahead of check-in.',
          'Arriving makeup-free cleanly at dermatology offices so true baseline texture shines naturally.',
        ],
        steps: [
          'Arrive with clean bare un-made-up skin when attending scheduled skin appointments.',
          'Snapshot full front and back ingredient decks of current toiletries onto your phone.',
          'Write three clear concise timeline bullets: onset date, itch/pain feel, what helped/worsened.',
        ],
        mistakes: [
          'Covering angry cheek spots under heavy foundation right before dermatologists need to inspect them.',
          'Saying "I used a pink bottle something" with zero clear ingredient record.',
        ],
        precautions: 'Do not self-apply leftover old prescription tubes right before first clinic assessments unless already prescribed for that exact flare.',
        takeaways: [
          'Bare skin + snapped INCI photos + brief symptom dates supercharge clinic clarity.',
          'Bring calm questions rather than guessing self-diagnoses.',
        ],
        related: ['Beauty Journal', 'My Shelf'],
        sourceIds: ['aad-basic-care', 'medlineplus-cosmetics'],
      }),
      L('prof-combining-rx-and-cosmetics', 'Simplifying Daily Skincare Smoothly Alongside Prescriptions', {
        intro: 'Once a doctor prescribes medicated gel or topical cream, complicated six-serum cosmetic routines collide swiftly—minimalist support helps medicine work comfortably.',
        objectives: [
          'Drop extra cosmetic exfoliants and acids cleanly once prescriptions begin unless explicitly approved.',
          'Anchor prescriptions seamlessly around gentle fragrance-free wash, bland soothing lotion, and Broad Spectrum SPF.',
          'Confirm exact ordering with prescribing doctors or pharmacists.',
        ],
        explanation: 'Prescribed treatments carry calibrated pharmacological strength designed cleanly to change target skin behavior without needing backup OTC glycolic peels stacked on top! Most dermatologists recommend keeping the rest of your sink gloriously plain during prescription therapy: gentle non-foaming wash, rich fragrance-free soothing moisturizer to offset dry peeling cleanly, and daily Broad Spectrum SPF 30+ shielding healing skin reliably. Ask your pharmacist cleanly anytime whether cream goes before or after treatment drops.',
        examples: [
          'Retiring vitamin C and AHA toners peacefully into cabinets while adjusting comfortably to prescribed dermatologist creams.',
          'Asking retail pharmacists quickly about morning vs evening spacing at pickup windows.',
        ],
        steps: [
          'Confirm with your prescribing doctor whether cosmetic acids or scrubs must stop completely.',
          'Keep soothing cleanser, gentle bland moisturizer, and SPF 30+ comfortably steady.',
          'Report any alarming intolerance straight back to your clinician rather than self-mixing OTC substitutes.',
        ],
        mistakes: [
          'Layering aggressive cosmetic salicylic peels over brand-new prescription retinoids on Day 1.',
          'Giving up gentle sunscreen while on sun-sensitizing prescribed topicals.',
        ],
        precautions: 'Follow prescribed medical guidance strictly ahead of general cosmetic educational routines anytime both coexist.',
        takeaways: [
          'Bland gentle moisturizing cosmetics cushion medical prescriptions cleanly.',
          'Never stack extra harsh cosmetic acids atop prescription regimens unapproved.',
        ],
        related: ['Three-Step Baseline', 'Pharmacist Advice'],
        sourceIds: ['medlineplus-tretinoin', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which skin symptom clearly demands evaluation by a licensed clinician rather than testing cosmetic brightening serums?',
          options: [
            'A persistent dark spot changing shape/color or a non-healing bleeding sore.',
            'Slight cheek dryness after stepping out into freezing January wind.',
            'Light afternoon nose shine in August humidity.',
            'Slightly tangly curly hair ends after beach swimming.',
          ],
          correctOptionIndex: 0,
          explanation: 'Changing dark lesions and lingering bleeding sores require prompt in-person medical assessment, never brightening serums.',
        },
        {
          difficulty: 'beginner',
          prompt: 'How should you arrive for a scheduled dermatology appointment when possible?',
          options: [
            'With clean bare un-made-up skin plus phone snapshots of back ingredient lists and start dates.',
            'Wearing heavy full-coverage matte foundation and waterproof lip gloss over spots.',
            'After scrubbing cheeks briskly with coarse walnut polish that morning.',
            'Guessing random color bottle names from memory.',
          ],
          correctOptionIndex: 0,
          explanation: 'Clear bare skin and full INCI ingredient snapshots allow accurate examination and trigger troubleshooting swiftly.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'When starting a doctor-prescribed topical treatment, what happens to optional OTC exfoliating AHA/BHA serums unless cleared by your doctor?',
          options: [
            'Pause cosmetic scrubs and extra acids cleanly, sticking to gentle cleanser, bland moisturizer, and Broad Spectrum SPF.',
            'Double glycolic layers directly beneath prescriptions.',
            'Replace daily prescribed gels randomly with DIY kitchen pastes.',
            'Skip morning sunscreen permanently.',
          ],
          correctOptionIndex: 0,
          explanation: 'Stripping cosmetic extras protects prescribed treatment comfort cleanly and lowers peeling risk.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why don’t gentle botanical shampoos fix abrupt coin-sized circular scalp bald patches or post-illness internal hair shedding?',
          options: [
            'Topical shampoos clean non-living hair shafts safely, whereas follicle roots respond to internal health, immune, or medical conditions.',
            'Shampoos evaporate instantly past ear length.',
            'Hair follicles live totally outside blood circulation.',
            'Only thick coconut oils penetrate bone.',
          ],
          correctOptionIndex: 0,
          explanation: 'Targeted hair disorders and internal nutritional/autoimmune shifts require proper medical lab and clinical checkups.',
        },
        {
          difficulty: 'advanced',
          prompt: 'If mild OTC anti-dandruff scalp shampoo improves tiny flakes smoothly over two weeks, when should a doctor still take a look?',
          options: [
            'If painful oozing yellow crusts, intense burning sores, patchy bald circles, or stubborn red scaling persist cleanly past 4 calm weeks.',
            'Only once hair grows past shoulders.',
            'Never—scalp weeping is harmless daily oil.',
            'If dandruff stops completely.',
          ],
          correctOptionIndex: 0,
          explanation: 'Oozing crusts, severe painful inflammation, hair loss, or persistent resistance need clear clinical diagnosis.',
        },
      ],
    },
  },
  {
    courseCode: 'sun-uv-safety-literacy',
    academy: 'safety',
    category: 'Photoprotection Science',
    difficulty: 'beginner',
    featured: false,
    title: 'Sun & UV Safety Beyond the Bottle',
    summary: 'Integrate peak-hour shade, UV Index planning, UPF sun clothing, brimmed hats, and honest indoor window realities into effortless daily photoprotection.',
    overview: 'Sunscreen plays best as part of a practical daily defense team alongside clothing, hats, UV-blocking eyewear, and smart timing.',
    objectives: [
      'Read UV Index checks smoothly instead of guessing hazard strictly by outdoor heat.',
      'Combine UPF clothing, wide-brimmed hats, shade, and SPF neatly into practical routines.',
      'Avoid risky deliberate tanning beds and unregulated UV "base tan" myths.',
    ],
    prerequisites: ['sunscreen-labels-spf-guide'],
    relatedCourses: ['sunscreen-labels-spf-guide', 'sunscreen-and-concern-basics', 'seasonal-climate-care-adaptation'],
    tags: ['uv index', 'photoprotection', 'upf', 'shade', 'sun safety'],
    sourceIds: ['medlineplus-sun', 'aad-sunscreen-faqs', 'fda-sunscreen', 'medlineplus-aging'],
    glossary: ['UV Index', 'UPF Fabric', 'Peak Solar Hours'],
    chapters: [
      { title: 'Understanding Real-World UV Exposure', summary: 'UVA through glass, UV Index, and overcast rays.' },
      { title: 'Practical Multi-Layer Sun Habits', summary: 'Clothing, hats, shade, and zero tanning myths.' },
    ],
    lessons: [
      L('uv-uva-vs-uvb', 'UVA vs. UVB & Why Shade + Glass Differ', {
        intro: 'Ever gotten strangely tired pinkish cheeks riding inside an air-conditioned bus beside sunny car windows without ever stepping outdoors at noon? Blame invisible UVA.',
        objectives: [
          'Distinguish UVB burning rays blocked mostly by window glass from steady UVA rays passing through clear glass.',
          'Understand why cool breezy spring skies carry full midday UV intensity.',
          'Protect drivers’ window-side forearms, cheeks, and backs of hands effortlessly.',
        ],
        explanation: 'Sunlight reaches Earth primarily as energetic shorter UVB rays (chief driver of visible red sunburn, blocked heavily by standard clear laminated glass) and longer deeper-penetrating UVA rays present brightly from sunrise to dusk, piercing light overcast mist and untinted side car/office windows seamlessly! Cumulative UVA slowly wears dermal elasticity and shifts uneven pigment patterns without painful hot stinging alerts beforehand—making morning Broad Spectrum SPF alongside sunglasses comfortable everyday armor.',
        examples: [
          'Noticing commuter hands beside open sunny car panes aging or freckling quicker without mild morning SPF.',
          'Remembering Broad Spectrum applies daily right past spring sunshine regardless of cool winds.',
        ],
        steps: [
          'Check morning UV Index right alongside local rain/temperature weather tiles.',
          'Apply Broad Spectrum SPF 30+ across face, neck, and commuter hands on high-UV window-commute days.',
          'Seat work desks slightly out of blazing direct window glare when comfortable.',
        ],
        mistakes: [
          'Checking strictly outdoor temperature ("It’s only 16°C today, no UV exists!").',
          'Thinking overcast gray summer afternoons carry zero ultraviolet rays.',
        ],
        precautions: 'Sensitive phototoxic reactions from certain medications or fresh AHA acids escalate sharply even near sunny bright windows.',
        takeaways: [
          'UVA passes easily through light clouds and ordinary untinted side glass.',
          'UV Index tells radiation hazard far honestly than thermometer chills.',
        ],
        related: ['Broad Spectrum SPF', 'Sunburn Alerts'],
        sourceIds: ['medlineplus-sun', 'aad-sunscreen-faqs'],
      }),
      L('uv-upf-clothing-hats', 'Hats, Sunglasses & UPF Clothing: Zero-Reapply Shields', {
        intro: 'Sunscreen rubs away unevenly when swimming or sweating—tightly woven clothing and a clean wide-brimmed hat never lose SPF strength by lunch!',
        objectives: [
          'Contrast ordinary sheer white summer tees against dense dark weaves and rated UPF garments.',
          'Choose wide-brimmed hats (around 3 inches+) over tiny baseball brims leaving ears and cheeks bare.',
          'Protect eyes and delicate eyelid skin cleanly with wraparound UV400 sunglasses.',
        ],
        explanation: 'Physical fabric shielding delivers remarkably steady effortless UV protection cleanly without sticky reapplication reminders! While an ordinary wet thin white cotton t-shirt may transmit surprising UV straight through stretched fibers (~SPF 5–7 equivalent), darker tightly woven fabrics or tested UPF 50 garments block 98%+ cleanly even wet during active kayaking. Pairing breathable long sleeves, a wide-brimmed floppy/safari hat (shielding tops of ears and side necks where baseball caps fall short!), and proper UV-rated sunglasses turns long sunny trips totally relaxing.',
        examples: [
          'Slipping into a breathable lightweight UPF 50 swim shirt during beach hikes instead of contorting awkwardly to coat your own upper back every 80 minutes.',
          'Wearing polarized UV400 sunglasses cleanly outdoors so squinting lines and eyelid skin rest comfortably.',
        ],
        steps: [
          'Hold summer shirts up briefly toward bright lights—dense opaque weaves shield vastly better than loose see-through knits.',
          'Grab wide-brimmed hats over bare ears and neck edges whenever hiking midday.',
          'Verify sunglasses clearly state 100% UVA/UVB or UV400 blocking—not merely dark fashion plastic tints.',
        ],
        mistakes: [
          'Relying on tiny baseball caps while forgetting burning tops of ears and rear necks.',
          'Wearing un-rated dark fashion sunglasses that dilate pupils wide while letting raw UV pour inside eyes!',
        ],
        precautions: 'Dark untinted plastic glasses lacking real UV filtration widen your pupils dangerously under sun glare—always confirm tested UV400 ratings.',
        takeaways: [
          'Clothing, wide hats, and UV400 eyewear shield gently with zero reapplication friction.',
          'Verify actual UVA/UVB protection labels on dark sunglasses.',
        ],
        related: ['Outdoor Routines', 'Eye Care'],
        sourceIds: ['aad-sunscreen-faqs', 'medlineplus-sun'],
      }),
      L('uv-peak-hours-shade', 'Smart Timing & Seeking Practical Shade (10 AM–4 PM)', {
        intro: 'Watching your own crisp afternoon shadow explains solar intensity instantly—without fancy apps or math.',
        objectives: [
          'Apply the classic simple "short shadow" UV rule outdoors.',
          'Schedule active jogging, gardening, or outdoor walks cleanly in gentle morning or late-afternoon golden windows when flexible.',
          'Know shade still passes partial bounce UV from sand, pools, and concrete.',
        ],
        explanation: 'Solar UV radiation spikes sharply near solar noon, typically peaking broadly between 10 AM and 4 PM when your shadow on flat ground shrinks shorter than your physical height! Shifting vigorous dog walks, outdoor runs, or backyard gardening cleanly earlier before 9:30 AM or later past 4 PM slices UV dosage automatically while boosting outdoor coolness. Under beach umbrellas too, notice pale dry sand and rippling pool surfaces reflect diffused UV sideways—meaning hats and sunscreen still add wise peace of mind.',
        examples: [
          'Scheduling outdoor weekend cricket or trail hikes early at 7:30 AM comfortably instead of roasting at 1 PM.',
          'Keeping morning SPF on under park picnic canopies because bright pavement reflects sky scatter.',
        ],
        steps: [
          'Glance at shadow length outside: shorter shadow equals urgent shade/hat/SPF time.',
          'Favor covered awnings, shaded tree trails, and earlier/later outdoor workout times.',
          'Pair umbrellas smoothly with sunscreen near reflective water, sand, or snowy paths.',
        ],
        mistakes: [
          'Assuming open-sided tiny beach umbrellas stop 100% UV bounced bright off white seaside sand.',
          'Baking intentionally directly at noon chasing quick bronze skin.',
        ],
        precautions: 'Heat exhaustion compounds sunburn fast outdoors—stay hydrated and rest promptly in cool shade if dizzy.',
        takeaways: [
          'Short shadows (10 AM–4 PM) call loudly for shade, hats, clothing, and Broad Spectrum SPF.',
          'Reflective ground surfaces bounce diffuse UV underneath open umbrellas.',
        ],
        related: ['Climate Adaptation', 'Outdoor Comfort'],
        sourceIds: ['medlineplus-sun', 'aad-sunscreen-faqs'],
      }),
      L('uv-tanning-myths', 'Mythbusting "Base Tans," Tanning Beds & Vitamin D Balance', {
        intro: 'Two stubborn myths lure millions toward preventable damage: believing tanning beds build safe "base protection" and avoiding all sun protection to chase vitamin D.',
        objectives: [
          'Understand visibly tanned skin actually represents visible biological DNA sun-stress response, never healthy armor.',
          'Reject intense artificial UV tanning lamps completely.',
          'Maintain safe vitamin D thoughtfully via normal diet, fortified foods, or doctor-guided supplements without burning skin.',
        ],
        explanation: 'Any noticeable sun tan signals epidermal melanocytes firing protective pigment after ultraviolet damage already disturbed skin cell DNA! A so-called pre-vacation "base tan" adds a minuscule roughly SPF 2–3 buffer while depositing heavy permanent photoaging and elevating lifetime skin cancer risk substantially—especially under concentrated commercial tanning beds. Meanwhile, health authorities consistently affirm that balanced dietary vitamin D (fatty fish, fortified milks, cereals) or safe inexpensive doctor-advised supplements meet vitamin D needs cleanly without trading skin DNA damage.',
        examples: [
          'Choosing zero-UV tinted self-tanning lotion safely when wanting warm summer bronze glow without harmful lamp stress.',
          'Checking regular blood vitamin D status calmly with your physician rather than burning bare backs midday.',
        ],
        steps: [
          'Avoid indoor commercial tanning salons completely across every age group.',
          'Choose safe topical gradual DHA self-tanners if craving a sun-kissed look for weddings.',
          'Review any vitamin D concerns directly with routine physician blood checks and diet.',
        ],
        mistakes: [
          'Paying for indoor pre-holiday UV booth packages to "prevent sunburns cleanly."',
          'Refusing sunglasses and Broad Spectrum SPF solely out of fear of vitamin D shortage.',
        ],
        precautions: 'Remember topical cosmetic DHA self-tanners carry ZERO real UV SPF value—still apply Broad Spectrum sunscreen over faux glows outdoors!',
        takeaways: [
          'Both deliberate tanning and indoor booths represent clear preventable skin injury.',
          'Food and doctor-approved supplements support vitamin D safely without UV damage.',
        ],
        related: ['Aging Skin Care', 'Medical Guidance'],
        sourceIds: ['medlineplus-sun', 'medlineplus-aging', 'aad-sunscreen-faqs'],
      }),
      L('uv-after-sun-care', 'Calm Gentle Care If Unexpected Sunburn Happens', {
        intro: 'Even diligent planners miscalculate breeze clouds on lakesides occasionally. Handle unexpected red sunburn smoothly without turning kitchen cabinets into stinging experiments.',
        objectives: [
          'Step into deep indoor shade swiftly the minute mild skin tingling or pink glow emerges.',
          'Soothe hot tender skin with cool lukewarm baths, plain gentle soothing lotion, and abundant drinking water.',
          'Avoid greasy ice butter, harsh benzocaine sprays, scrubbing, or popping blisters.',
        ],
        explanation: 'If sunburn arrives unexpectedly, get straight indoors out of sunlight immediately! Cool down skin warmth via short calm cool-to-lukewarm baths or damp cold compresses, seal hydration cleanly onto damp surface layers using gentle soothing fragrance-free moisturizer or pure soothing aloe-glycerin gel free of alcohol or numbing benzocaine allergies, and drink plenty of fresh water since sunburns pull fluid straight toward skin surfaces! Never pop protective fluid blisters (they shield healing underlying skin), never rub abrasive scrubs, and skip harsh active exfoliants cleanly until skin calms completely.',
        examples: [
          'Cooling sunburned shoulders delicately with damp cool towels + plain ceramide moisturizer + sipping cool water indoors.',
          'Pausing all retinoids, scrubs, and vitamin C cleanly across pink sunburned faces for two gentle weeks.',
        ],
        steps: [
          'Get cleanly out of sun completely at first pink glow—sunburns peak slowly 12–24 hours later.',
          'Cool softly with damp cool cloths and apply soothing bland alcohol-free cream gently.',
          'Never pop blisters, scrub dead peels, or apply thick greasy home butter.',
        ],
        mistakes: [
          'Applying icy butter sticks or stinging menthol sprays onto hot raw sunburns.',
          'Peeling loose skin sheets forcefully with dry fingernails.',
        ],
        precautions: 'Seek prompt medical care swiftly if wide blistering spreads, high chills/fever hit, dizziness strikes, or severe face/eye swelling occurs.',
        takeaways: [
          'Cool water + plain moisture + indoor shade + abundant hydration support calm sunburn healing.',
          'Leave protective blisters untouched and obtain urgent help for severe feverish burns.',
        ],
        related: ['Barrier Recovery', 'Seeking Care'],
        sourceIds: ['medlineplus-sun', 'aad-dry-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which daily environmental habit reliably reduces unprotected sun exposure without requiring messy reapplication every two hours?',
          options: [
            'Wearing dense UPF or dark tightly woven long sleeves, wide-brimmed hats, and UV400 sunglasses.',
            'Checking only outside air temperature degrees.',
            'Switching strictly to thin damp sheer white mesh tops.',
            'Relying strictly on small visors without sun lenses.',
          ],
          correctOptionIndex: 0,
          explanation: 'Opaque woven clothing, broad-brimmed hats, and tested UV400 glasses shield effortlessly all day.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why should indoor pre-holiday UV tanning booth "base tans" be strictly avoided?',
          options: [
            'Visible tanning shows cellular DNA UV damage already occurred and gives minimal ~SPF 2 protection while increasing aging and skin cancer risk.',
            'Indoor booths erase vitamin D permanently.',
            'Booth lights turn hair orange instantaneously.',
            'Base tans seal out hydration forever.',
          ],
          correctOptionIndex: 0,
          explanation: 'Both indoor booths and outdoor deliberate tanning harm skin DNA steadily with negligible protective benefit.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which UV wavelength slips steadily through clear untinted car side windows and cloud haze without causing rapid painful sunburn alarms?',
          options: [
            'UVA radiation.',
            'Pure visible green light.',
            'Room ceiling LED bounce.',
            'Cold air breeze.',
          ],
          correctOptionIndex: 0,
          explanation: 'UVA waves travel comfortably through ordinary clear side glass and light clouds, driving premature aging and uneven pigment.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How does checking your shadow length explain peak solar UV hazard cleanly?',
          options: [
            'When your outdoor shadow shrinks shorter than your height (roughly 10 AM–4 PM), UV exposure spikes steeply.',
            'Long midnight streetlamp shadows burn fastest.',
            'Shadow color predicts fragrance allergies.',
            'Zero shadow means zero daytime UV.',
          ],
          correctOptionIndex: 0,
          explanation: 'Overhead high midday sun compresses shadows short and delivers peak UV dosage.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What safe immediate step should NEVER be done if an accidental blistering sunburn occurs?',
          options: [
            'Popping protective blisters, scrubbing peeling skin, or painting stinging benzocaine/butter home mixes on hot raw skin.',
            'Moving strictly inside cool indoor shade.',
            'Applying plain soothing fragrance-free moisturizer gently onto cool damp areas.',
            'Drinking extra fresh hydration fluids.',
          ],
          correctOptionIndex: 0,
          explanation: 'Intact blisters protect sterile delicate healing skin underneath; keep burns cool, moisturized, hydrated, and sheltered.',
        },
      ],
    },
  },
];

const SAFETY_ACADEMY_COURSES = RAW_SAFETY_COURSES.map((course, idx) =>
  buildCourse(course, idx + 43)
);

module.exports = { SAFETY_ACADEMY_COURSES };
