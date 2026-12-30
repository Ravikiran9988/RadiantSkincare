const { buildCourse } = require('./curriculumBuilder');

function L(lessonCode, title, cfg) {
  return { lessonCode, title, estimatedMinutes: 5, ...cfg };
}

const RAW_SKINCARE_COURSES = [
  {
    courseCode: 'skincare-fundamentals',
    academy: 'skincare',
    category: 'Foundations',
    difficulty: 'beginner',
    featured: true,
    title: 'Skincare Fundamentals for Beginners',
    summary: 'Master the three essential daily habits—gentle cleansing, moisturizing, and morning sun protection—before experimenting with extras.',
    overview: 'A dependable personal-care routine starts with consistency, gentle handling, and learning how your skin responds before layering complex treatments.',
    objectives: [
      'Identify the three core roles of a baseline routine.',
      'Select lukewarm water and fingertip cleansing techniques to respect surface lipids.',
      'Apply a paced single-product introduction strategy.',
    ],
    prerequisites: [],
    relatedCourses: ['skin-structure-barrier', 'three-step-routine-mastery'],
    tags: ['beginner', 'cleansing', 'moisturizer', 'sunscreen'],
    sourceIds: ['aad-basic-care', 'aad-face-washing'],
    chapters: [
      { title: 'Baseline Skincare Philosophy', summary: 'Why starting simple beats high-step trend routines.' },
      { title: 'Everyday Habits & Observation', summary: 'Turning daily washing, hydration, and protection into calm routines.' },
    ],
    lessons: [
      L('skin-101-core-steps', 'The Three Core Daily Steps', {
        intro: 'Many beginners assume effective skincare requires eight bottles every morning and night. In reality, three thoughtfully chosen habits perform almost all everyday maintenance for healthy-looking, comfortable skin.',
        objectives: [
          'Distinguish cleansing, moisturizing, and sun protection by purpose.',
          'Understand why evening cleansing removes accumulated daytime layers.',
          'Keep expectations focused on cosmetic comfort rather than overnight transformation.',
        ],
        explanation: 'A balanced baseline consists of cleansing, moisturizing, and broad-spectrum daytime UV protection. Gentle cleansing lifts sweat, excess oil, dust, and yesterday\'s sunscreen without stripping structural lipids. Moisturizers add surface hydration and comfort by slowing water evaporation after washing. Broad-spectrum SPF 30 or higher protects against UV-driven photoaging and uneven tone appearance during daylight hours.',
        examples: [
          'Morning baseline: rinse with lukewarm water or wash briefly with a mild cleanser, apply a light lotion, finish with SPF 30+.',
          'Evening baseline: cleanse away daytime sunscreen and sweat gently, then seal in moisture on slightly damp skin.',
        ],
        steps: [
          'Wash with fingertips and lukewarm water rather than abrasive scrub cloths.',
          'Pat dry softly with a clean towel and apply moisturizer within a minute while skin feels damp.',
          'Apply generous broad-spectrum sunscreen every morning before sun exposure.',
        ],
        mistakes: [
          'Buying exfoliants, masks, and multiple serums before owning a gentle daily moisturizer and sunscreen.',
          'Scrubbing vigorously with hot water until skin feels tight or squeaky.',
        ],
        precautions: 'This course offers cosmetic self-care education only; evaluate persistent pain, swelling, or unexplained rashes with a healthcare professional.',
        takeaways: [
          'Three steady steps outperform complicated routines practiced inconsistently.',
          'Comfortable, calm cleansing sets every other product up for success.',
        ],
        related: ['Three-Step Routine Mastery', 'Face Washing Technique'],
        sourceIds: ['aad-basic-care', 'aad-face-washing'],
      }),
      L('skin-101-patch-testing', 'Introducing New Products Calmly', {
        intro: 'Excitement over new bottles often leads people to swap an entire shelf in a single evening. When stinging or congestion appears three days later, you cannot tell which formula caused the issue.',
        objectives: [
          'Practice adding one new product at a time on a predictable schedule.',
          'Use small-area observation before committing to full-face wear.',
          'Document reactions factually inside a personal journal.',
        ],
        explanation: 'Formulas contain dozens of supporting solvents, emulsifiers, fragrances, and active compounds. Introducing items sequentially—giving at least one to two weeks between additions unless irritation develops sooner—creates clear feedback. A calm patch-test period on the inner forearm or jaw also helps flag immediate surface reactivity before full application.',
        examples: [
          'Keep cleanser and SPF unchanged while trialing one new evening moisturizer for 14 days.',
          'Note mild temporary tingling after dry winter air separately from persistent itching.',
        ],
        steps: [
          'Pick a stable week where weather, travel, and other products remain constant.',
          'Test a small amount on an inconspicuous area for 24–72 hours first.',
          'Record the start date and daily skin feel in My Shelf or Journal Hub.',
        ],
        mistakes: [
          'Switching cleanser, serum, and night cream simultaneously after reading a review.',
          'Powering through burning discomfort because a label calls an active "tingly."',
        ],
        precautions: 'Consumer patch testing observes cosmetic tolerance and never substitutes for clinical allergy testing by a medical specialist.',
        takeaways: [
          'One change at a time yields trustworthy feedback.',
          'Stop using any product cleanly if redness, itching, or burning escalates.',
        ],
        related: ['Cautious Patch Testing', 'Beauty Journal Tracking'],
        sourceIds: ['fda-testing', 'aad-healthier-skin'],
      }),
      L('skin-101-water-temperature', 'Washing Technique, Water Temperature & Tools', {
        intro: 'How you physically wash your face affects barrier comfort almost as much as what cleanser sits inside your bottle.',
        objectives: [
          'Explain why hot water and friction stress surface lipids.',
          'Adopt fingertip cleansing duration habits.',
          'Avoid over-washing after mild daily activity.',
        ],
        explanation: 'Very hot shower streams soften and dissolve helpful stratum corneum lipids while increasing immediate transepidermal water loss once you step into drier room air. Rough washcloths, silicone scrubbing bristles, and walnut-shell polishes create unnecessary micro-friction. Using clean fingertips with lukewarm water for 20 to 30 seconds removes daily residue comfortably.',
        examples: [
          'Wash at the sink with lukewarm water after finishing a warm shower rather than exposing your face to prolonged shower heat.',
          'Rinse thoroughly around the hairline and sides of the nose where foaming surfactant traces tend to linger.',
        ],
        steps: [
          'Wet hands and face with comfortable lukewarm water.',
          'Emulsify a small amount of cleanser between palms before touching skin.',
          'Massage softly with fingertips for 20–30 seconds, rinse cleanly, and blot dry.',
        ],
        mistakes: [
          'Washing three to four times a day thinking extra cleansing prevents shine.',
          'Leaving unwashed surfactant residue around the jawline and eyebrows.',
        ],
        precautions: 'Avoid letting strong foaming cleansers run into eyes; check package directions if using specialized cosmetic washes.',
        takeaways: [
          'Lukewarm water and bare fingertips minimize mechanical and thermal barrier strain.',
          'Rinse completely to prevent leftover surfactant irritation.',
        ],
        related: ['Skin Structure & Barrier', 'Surfactants Explained'],
        sourceIds: ['aad-face-washing', 'aad-dry-skin'],
      }),
      L('skin-101-moisturizing-basics', 'Why Every Skin Profile Needs Moisture Balance', {
        intro: 'Even naturally oily skin loses water from the upper skin layers throughout an air-conditioned workday. Skipping moisturizer altogether often leaves skin feeling tight underneath surface oil.',
        objectives: [
          'Recognize moisturizer texture options from light gels to creams.',
          'Time application right after washing to hold water near the surface.',
          'Adapt moisturizer weight to humid vs dry weather.',
        ],
        explanation: 'Moisturizers help smooth rough corneocyte edges and reduce moisture evaporation. Lightweight oil-free gel lotions hydrate oily or humid-climate skin comfortably without heaviness, while richer creams and ceramide lotions comfort dry or winter-exposed skin. Applying moisturizer while skin remains slightly damp improves slip and lowers friction.',
        examples: [
          'Using a sheer water-gel moisturizer on T-zone areas in July while adding a richer lotion around dry cheeks in January.',
          'Skipping heavy facial oils during daytime so sunscreen spreads in an even protective layer.',
        ],
        steps: [
          'Pat wet skin only partially dry after cleansing.',
          'Dot a pea-to-nickel amount evenly across forehead, cheeks, nose, and neck.',
          'Observe comfort two hours later to judge whether the formula feels too light or too rich.',
        ],
        mistakes: [
          'Using zero moisturizer on oily skin and experiencing rebound flaking from harsh acne washes.',
          'Applying thick occlusive balms underneath daytime chemical sunscreens.',
        ],
        precautions: 'If skin looks persistently scaly, cracked, or painful despite moisturizer, consult a clinician.',
        takeaways: [
          'Texture choice—not skipping moisture completely—balances oily and dry skin alike.',
          'Applying onto damp skin maximizes everyday cosmetic comfort.',
        ],
        related: ['Moisturizer Textures', 'Hydration vs Oiliness'],
        sourceIds: ['aad-oily-skin', 'aad-dry-skin'],
      }),
      L('skin-101-routine-expectations', 'Setting Realistic Cosmetic Timelines', {
        intro: 'Social media before-and-after posts compress months of lighting tweaks into seven-day promises. Grounding expectations protects your wallet and your skin barrier.',
        objectives: [
          'Distinguish immediate surface softness from gradual routine benefits.',
          'Appreciate the roughly monthly skin renewal pace.',
          'Track steady observations over impulsive bottle switching.',
        ],
        explanation: 'Surface hydration and smoothness from a supportive moisturizer feel noticeable within minutes to days. By contrast, cosmetic tone evening or gradual texture support typically requires multiple weeks of consistent protection—especially daily sunscreen. Abandoning gentle habits after five days usually restarts irritation loops rather than solving them.',
        examples: [
          'Noting reduced afternoon tightness within a week of switching to a gentler cleanser.',
          'Giving a steady 3-step routine four calm weeks before assessing subtle tone clarity.',
        ],
        steps: [
          'Capture honest baseline notes on texture, shine, and dryness today.',
          'Stick consistently to your core AM/PM steps for 21–28 days.',
          'Re-evaluate comfort in your Beauty Journal before changing formulas.',
        ],
        mistakes: [
          'Stacking two peeling acids because three days produced no dramatic change.',
          'Comparing indoor mirror checks directly against studio-lit product ads.',
        ],
        precautions: 'Cosmetics cleanse, hydrate, and beautify skin appearance; they never deliver medical cures or instant biological alterations.',
        takeaways: [
          'Patience and steady sun protection drive sustainable cosmetic improvements.',
          'Evaluate comfort and consistency across weeks rather than hours.',
        ],
        related: ['Realistic Care Goals', 'Evaluating Marketing Claims'],
        sourceIds: ['aad-healthier-skin', 'fda-claims'],
      }),
    ],
    quiz: {
      title: 'Skincare Fundamentals Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which three habits establish a reliable everyday beginner routine?',
          options: [
            'Peel, scrub, and clay mask',
            'Gentle cleanser, moisturizer, and broad-spectrum sunscreen',
            'Alcohol toner, facial oil, and sheet mask',
          ],
          correctOptionIndex: 1,
          explanation: 'Cleansing, moisturizing, and daytime broad-spectrum SPF cover everyday cleansing, hydration, and UV protection.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Why should new skincare products be introduced one at a time?',
          options: [
            'It helps pinpoint clearly which formula feels comfortable or triggers irritation',
            'It forces ingredients to absorb twice as deeply',
            'It guarantees clinical skin disease prevention',
          ],
          correctOptionIndex: 0,
          explanation: 'Changing one variable at a time makes it clear which product caused any observed improvement or irritation.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'What washing habit best preserves surface barrier lipids during daily cleansing?',
          options: [
            'Hot water paired with a textured loofah',
            'Lukewarm water applied softly with clean fingertips',
            'Washing four times per day until skin feels tight',
          ],
          correctOptionIndex: 1,
          explanation: 'Lukewarm water and gentle fingertip massage avoid thermal stripping and mechanical friction.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Why might someone with oily skin still benefit from a lightweight moisturizer?',
          options: [
            'Oiliness does not prevent water loss or tightness after cleansing',
            'Moisturizer permanently shuts down oil glands',
            'Sunscreen cannot legally be sold without moisturizer underneath',
          ],
          correctOptionIndex: 0,
          explanation: 'Surface oil and surface water hydration are distinct; light gel/lotion moisturizers prevent post-wash dehydration.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'How soon should a beginner typically judge whether a gentle baseline routine improves overall comfort and surface clarity?',
          options: [
            'After 24 hours',
            'Over roughly 3 to 4 consistent weeks while maintaining daily sun protection',
            'Only after applying at least five concentrated serums',
          ],
          correctOptionIndex: 1,
          explanation: 'Immediate comfort changes quickly, while broader surface smoothness and tone support emerge gradually over weeks.',
        },
      ],
    },
  },
  {
    courseCode: 'skin-structure-barrier',
    academy: 'skincare',
    category: 'Skin Biology',
    difficulty: 'beginner',
    featured: true,
    title: 'Understanding Skin Structure & the Skin Barrier',
    summary: 'Explore the epidermis, stratum corneum lipid mortar, surface pH balance, and practical signs of barrier comfort versus over-stripping.',
    objectives: [
      'Describe the epidermis, dermis, and protective stratum corneum layers.',
      'Explain the brick-and-mortar model of corneocytes and physiological lipids.',
      'Recognize lifestyle and routine habits that strain the skin barrier.',
    ],
    prerequisites: ['skincare-fundamentals'],
    relatedCourses: ['ceramides-and-barrier-lipids', 'hydration-vs-oiliness'],
    tags: ['skin barrier', 'tewl', 'stratum corneum', 'ph'],
    sourceIds: ['pmc-ceramides', 'pmc-emollient'],
    lessons: [
      L('barrier-101-anatomy', 'Epidermis, Dermis & Outermost Stratum Corneum', {
        intro: 'Every topical cream or cleanser meets the outermost millimeter of skin first. Knowing basic skin layers explains why cosmetic care operates primarily at the surface.',
        objectives: [
          'Distinguish the epidermis from deeper dermal support tissue.',
          'Identify why stratum corneum integrity governs outward glow and comfort.',
          'See how cosmetics focus on superficial appearance and moisture retention.',
        ],
        explanation: 'Skin contains three broad layers: the outermost epidermis, the underlying collagen-rich dermis, and deeper subcutaneous tissue. Cosmetic cleansers, humectants, and moisturizers work predominantly within the epidermis—especially its topmost stratum corneum. When those flat surface cells stay hydrated and smoothly aligned, light reflects evenly and skin looks calm rather than flaky.',
        examples: [
          'Moisturizers soften dry, lifting surface corneocytes visibly without altering deeper tissue structure.',
          'Broad-spectrum sunscreens protect epidermal and dermal integrity by blocking UV wavelengths at the surface.',
        ],
        steps: [
          'Prioritize gentle topical care over aggressive physical scraping at the surface.',
          'Observe flakiness or rough light reflection as surface barrier dryness signals.',
          'Match daily hydration to top-layer moisture needs first.',
        ],
        mistakes: [
          'Assuming cosmetic moisturizers penetrate into deep muscle layers.',
          'Using harsh gritty scrubs to manually scrape off dry patches.',
        ],
        precautions: 'Articles intended to alter deep physiological structure or treat disease fall outside cosmetic boundaries.',
        takeaways: [
          'The stratum corneum drives everyday softness, smoothness, and cosmetic comfort.',
          'Protecting the top layer delivers visible everyday benefits calmly.',
        ],
        related: ['Barrier Lipids', 'Cosmetic vs Drug Scope'],
        sourceIds: ['pmc-ceramides', 'fda-cosmetic-vs-drug'],
      }),
      L('barrier-101-brick-mortar', 'The Brick-and-Mortar Barrier Model & Lipids', {
        intro: 'Skin scientists frequently compare the outermost barrier to a brick wall where tough protein-rich cells sit sealed inside oily lipid mortar.',
        objectives: [
          'Understand corneocytes ("bricks") and lipid matrix ("mortar").',
          'Name the three native lipid families: ceramides, cholesterol, and free fatty acids.',
          'See how stripping the lipid mortar increases water escape.',
        ],
        explanation: 'Flattened, keratin-filled corneocytes provide durable structural bricks, while surrounding bilayers of ceramides, cholesterol, and free fatty acids seal gaps between them. When strong detergents, cold dry winds, or excessive alcohol-heavy toners dissolve that mortar, microscopic channels open up, leaving nerve endings exposed to stinging and surface moisture escaping rapidly.',
        examples: [
          'Lipid depletion after dishwashing without gloves mirrors facial tightness after overly harsh foaming cleansers.',
          'Replenishing lotions combine emollients and ceramides to fill rough surface gaps smoothly.',
        ],
        steps: [
          'Switch out tight-feeling foaming washes when dry patches appear.',
          'Look for barrier-supportive emollients like squalane, glycerin, and ceramides.',
          'Limit prolonged hot-water exposure in dry climates.',
        ],
        mistakes: [
          'Exfoliating flaky skin repeatedly instead of restoring lipids and moisture.',
          'Confusing temporary surface oiliness with intact barrier sealing.',
        ],
        precautions: 'Cracked or bleeding skin barriers warrant gentle cessation of actives and professional clinical advice.',
        takeaways: [
          'Both bricks (hydration) and mortar (lipids) keep the skin barrier comfortable.',
          'Preserving lipids is easier than repairing an irritated barrier.',
        ],
        related: ['Ceramides & Lipids', 'Dry vs Dehydrated Skin'],
        sourceIds: ['pmc-ceramides', 'pmc-emollient'],
      }),
      L('barrier-101-tewl', 'Transepidermal Water Loss (TEWL) in Everyday Life', {
        intro: 'Water continuously evaporates from living tissues underneath into dry surrounding air—a quiet natural process known as transepidermal water loss, or TEWL.',
        objectives: [
          'Define transepidermal water loss accurately.',
          'Identify everyday triggers that accelerate surface dehydration.',
          'Use balanced humectant-plus-occlusive habits to moderate TEWL.',
        ],
        explanation: 'Measured clinically in dermatology research, TEWL increases whenever the lipid barrier weakens or ambient humidity plummets—such as heated bedrooms, airplane cabins, or gusty winter mornings. Pure humectants attract water well in humid climates, yet in arid air they work far better when sealed beneath an emollient or light occlusive film.',
        examples: [
          'Applying a hydrating serum on damp face before bed inside a heated room, sealed with cream so morning skin stays supple.',
          'Experiencing tight cheeks after a long flight when relying on bare water mist without a moisturizer seal.',
        ],
        steps: [
          'Notice when indoor AC or winter heating leaves cheeks feeling paper-tight by afternoon.',
          'Layer a cream or lotion directly over hydrating serums to reduce evaporation.',
          'Avoid repeated facial misting in dry rooms without sealing moisture afterward.',
        ],
        mistakes: [
          'Spritzing bare tap water onto dry skin repeatedly hoping it will moisturize.',
          'Blaming weather alone while leaving harsh leave-on acids daily in routine.',
        ],
        precautions: 'RadiantSkincare explains TEWL conceptually; consumer photos or quizzes cannot directly measure clinical TEWL rates.',
        takeaways: [
          'Balanced routines lower unnecessary water escape by combining water attractors and surface seals.',
          'Indoor climate strongly shifts how thirsty your barrier feels.',
        ],
        related: ['Humectants & Occlusives', 'Seasonal Routine Adaptation'],
        sourceIds: ['pmc-emollient', 'aad-dry-skin'],
      }),
      L('barrier-101-ph', 'Surface Acid Mantle & Cleansing pH Balance', {
        intro: 'Healthy skin carries a mildly acidic surface film—commonly called the acid mantle—that supports enzyme activity and friendly surface flora.',
        objectives: [
          'Explain why mildly acidic cleansers preserve comfort better than traditional alkaline bar soaps.',
          'Understand typical pH ranges without over-obsessing over home test strips.',
          'Recognize tight "squeaky clean" feel as an alkaline warning cue.',
        ],
        explanation: 'Typical facial skin surfaces lean mildly acidic (around pH 4.5 to 5.5). Traditional true saponified soaps sit strongly alkaline (often pH 9–10), which temporarily swells surface proteins, disrupts protective lipids, and slows lipid recovery. Synthetic detergent ("syndet") bars and mild liquid cleansers are formulated closer to skin\'s natural pH range.',
        examples: [
          'Comparing an alkaline true soap bar that leaves tightness vs a mild pH-balanced gel or cream wash.',
          'Checking FDA guidance explaining how traditional soap differs legally and chemically from modern cosmetic cleansers.',
        ],
        steps: [
          'Observe how your skin feels 10 minutes after washing without products.',
          'Replace cleansers that leave a taut, chalky pull with milder low-foaming options.',
          'Avoid stacking multiple low-pH acid toners directly after cleansing if stinging starts.',
        ],
        mistakes: [
          'Buying alkaline soap bars for facial use solely because they feel strongly degreasing.',
          'Chasing ultra-low pH leave-on acids every single evening thinking lower pH always equals better skin.',
        ],
        precautions: 'Individual acid products carry distinct pH irritation risks; follow usage timings carefully.',
        takeaways: [
          'Gentle pH-balanced cleansing supports lipid stability naturally.',
          'Post-wash tightness signals your cleanser may be overly stripping.',
        ],
        related: ['Surfactants Explained', 'FDA Soap vs Cosmetic Definition'],
        sourceIds: ['fda-cosmetic-vs-drug', 'aad-face-washing'],
      }),
      L('barrier-101-recovery', 'Spotting & Supporting a Stressed Barrier', {
        intro: 'When a routine goes slightly overboard, your skin communicates clearly: ordinary moisturizer stings, cheeks flush easily, and flaky texture lingers simultaneously with oil.',
        objectives: [
          'List common everyday indicators of barrier overwork.',
          'Know how to strip back to calm basics for two weeks.',
          'Prevent repeating over-exfoliation cycles.',
        ],
        explanation: 'Over-exfoliating with acids, scrubbing daily, layering strong retinoids too early, or exposing damp skin to freezing wind weakens barrier cohesion. The fastest supportive step is subtraction rather than adding a soothing miracle serum on top of irritating actives. Pausing exfoliants and fragrance while sticking to gentle cleanser, bland moisturizer, and SPF lets native renewal catch up.',
        examples: [
          'Pausing AHA toner and retinol for 14 days when lukewarm water begins feeling stingy on the cheeks.',
          'Returning later at half the previous frequency—one gentle active evening at a time.',
        ],
        steps: [
          'Pause leave-on acids, scrubs, benzoyl peroxide, and retinoids temporarily.',
          'Simplify down to mild lukewarm wash, fragrance-free moisturizer, and sunscreen.',
          'Journal recovery milestones before cautiously reintroducing only needed products.',
        ],
        mistakes: [
          'Adding three new "calming" scented botanical oils onto an already reactive face.',
          'Scrubbing peeling skin with a mechanical brush to smooth texture.',
        ],
        precautions: 'Severe swelling, oozing, fever, or worsening rashes are medical issues—discontinue products and consult a physician.',
        takeaways: [
          'Restoring a tired barrier primarily means removing friction and harsh actives.',
          'Slow pacing prevents repeating discomfort.',
        ],
        related: ['When to Discontinue Products', 'Introducing One Step at a Time'],
        sourceIds: ['aad-healthier-skin', 'aad-dry-skin'],
      }),
    ],
    quiz: {
      title: 'Skin Structure & Barrier Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which components form the protective lipid "mortar" between surface skin cells?',
          options: [
            'Ceramides, cholesterol, and free fatty acids',
            'Exclusively collagen and hyaluronic spray',
            'Alkaline sodium salts and fragrance oils',
          ],
          correctOptionIndex: 0,
          explanation: 'Ceramides, cholesterol, and free fatty acids assemble the intercellular lipid matrix around corneocytes.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'What does TEWL stand for in cosmetic skin science?',
          options: [
            'Topical Emollient Water Loading',
            'Transepidermal Water Loss',
            'Total Epidermal Wash Limit',
          ],
          correctOptionIndex: 1,
          explanation: 'Transepidermal Water Loss describes moisture evaporating gradually from the skin surface into surrounding air.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why do alkaline true soap bars often leave facial skin feeling tight after rinsing?',
          options: [
            'High pH can swell surface proteins and disrupt natural lipid stability',
            'They permanently bleach melanin out of the dermis',
            'They deposit excess ceramides that harden on contact with water',
          ],
          correctOptionIndex: 0,
          explanation: 'High alkalinity stresses the mildly acidic mantle and dissolves surface lipids more aggressively than mild pH-balanced cleansers.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'What is the most reliable immediate step when bland moisturizer unexpectedly begins stinging every evening?',
          options: [
            'Add a glycolic scrub to clear away surface sensitivity',
            'Temporarily pause irritating actives/fragrance and keep only gentle cleanse + moisturize + SPF',
            'Stop washing or wearing sunscreen indefinitely',
          ],
          correctOptionIndex: 1,
          explanation: 'Simplifying away exfoliants and actives gives the outer barrier calm space to recover naturally.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'How do humectants and occlusives cooperate to manage winter TEWL?',
          options: [
            'Humectants bind water while occlusives slow its evaporation into dry room air',
            'Occlusives strip humectants away unless applied before cleansing',
            'They chemically neutralize each other on damp skin',
          ],
          correctOptionIndex: 0,
          explanation: 'Water-binding humectants attract surface hydration and occlusive/emollient layers seal it from evaporating rapidly.',
        },
      ],
    },
  },
  {
    courseCode: 'skin-types-classification',
    academy: 'skincare',
    category: 'Skin Typing',
    difficulty: 'beginner',
    title: 'Understanding Oily, Dry, Normal & Combination Skin',
    summary: 'Compare the four baseline skin patterns honestly, understand how genetics and climate shift feel, and adjust products by zone.',
    objectives: [
      'Differentiate oily, dry, normal/balanced, and combination skin cleanly.',
      'Spot why combination patterns often confuse beginners into choosing overly harsh formulas.',
      'Adjust routine textures dynamically across facial zones and seasons.',
    ],
    prerequisites: ['skincare-fundamentals'],
    relatedCourses: ['manual-skin-assessment-guide', 'sensitivity-vs-skin-type'],
    tags: ['skin types', 'oily', 'dry', 'combination', 'normal'],
    sourceIds: ['aad-oily-skin', 'aad-dry-skin'],
    lessons: [
      L('types-101-oily', 'Oily Skin: Balanced Shine Management', {
        intro: 'Oily skin produces abundant natural sebum across the forehead, nose, chin, and cheeks, giving a glossy sheen shortly after washing.',
        objectives: [
          'Recognize visual and tactile traits of oily skin.',
          'Avoid harsh alcohol-heavy astringents that provoke surface dryness.',
          'Choose lightweight non-comedogenic hydration and gel textures.',
        ],
        explanation: 'Sebaceous glands lubricate skin naturally, helping retain moisture and flexibility, yet high activity can leave pores looking enlarged and makeup slipping by midday. Aggressive matte soaps strip upper layers, triggering tightness and flaking atop persistent shine. Mild foaming or gel cleansers paired with oil-free moisturizers and lightweight sunscreens balance comfort far better.',
        examples: [
          'Using gentle salicylic-acid or niacinamide serums conservatively alongside light water-gel lotion.',
          'Blotting excess shine gently midday with clean blotting paper rather than re-washing four times.',
        ],
        steps: [
          'Choose cleansers labeled gentle and non-comedogenic.',
          'Apply oil-free fluid moisturizers lightly rather than skipping hydration.',
          'Pick sheer fluid or matte-finish broad-spectrum sunscreens.',
        ],
        mistakes: [
          'Relying on harsh clay masks daily hoping oil glands stop producing sebum.',
          'Skipping sunscreen out of fear every SPF feels greasy.',
        ],
        precautions: 'Sudden severe acne or painful nodules require medical care rather than self-treating solely with cosmetics.',
        takeaways: [
          'Control shine gently without declaring war on your moisture barrier.',
          'Non-comedogenic textures keep oily skin comfortable.',
        ],
        related: ['Cleanser Formulations', 'Oily Skin Hydration'],
        sourceIds: ['aad-oily-skin', 'aad-basic-care'],
      }),
      L('types-101-dry', 'Dry Skin: Lipid Replenishment & Gentle Habits', {
        intro: 'Dry skin naturally produces less surface oil, leaving cheeks and jawline prone to tightness, dullness, fine surface lines, and occasional flaking.',
        objectives: [
          'Identify core traits distinguishing dry skin from normal skin.',
          'Select creamy fragrance-free washes and lipid-rich moisturizers.',
          'Use humidifiers and short lukewarm showers to assist winter comfort.',
        ],
        explanation: 'Because lower sebum production offers less natural surface lubrication, dry skin loses moisture quickly after washing or during breezy afternoons. Dermatology guidance emphasizes replacing foaming washes with creamy non-foaming cleansers, avoiding denatured-alcohol fragrances, and sealing damp skin promptly with cream-weight or ointment-style moisturizers containing glycerin, shea butter, petrolatum, or ceramides.',
        examples: [
          'Applying a hydrating lotion immediately after patting the face softly post-wash.',
          'Keeping bedside room humidity comfortable during winter heating months.',
        ],
        steps: [
          'Cleanse only once in the evening if mornings feel tight with simple lukewarm water rinsing.',
          'Choose cream or balm-textured moisturizers over thin sprays.',
          'Apply a hydrating sunscreen base without irritating fragrance.',
        ],
        mistakes: [
          'Exfoliating flaking dry cheeks with rough grain scrubs.',
          'Waiting 20 minutes after showering before reaching for moisturizer.',
        ],
        precautions: 'Intensely itchy, inflamed, or cracking dry patches should be evaluated by a physician.',
        takeaways: [
          'Preserve scarce surface oils with non-foaming washing and rapid cream sealing.',
          'Comfort outweighs strict twice-daily cleanser frequency on dry mornings.',
        ],
        related: ['Emollients & Occlusives', 'Skin Structure & Barrier'],
        sourceIds: ['aad-dry-skin', 'pmc-emollient'],
      }),
      L('types-101-normal-balanced', 'Normal / Balanced Skin: Maintenance Without Overkill', {
        intro: 'Skin categorized as normal or balanced feels neither noticeably greasy nor tight through typical days—making preservation the easiest and smartest goal.',
        objectives: [
          'Understand balanced skin characteristics accurately.',
          'Resist adding unnecessary harsh actives out of boredom.',
          'Keep maintenance agile across seasonal shifts.',
        ],
        explanation: 'Balanced skin displays an intact barrier, moderate sebum flow, small-to-moderate pore visibility, and quick comfort recovery after washing. Even balanced skin experiences temporary dryness during harsh winters or extra oiliness on muggy summer afternoons. Protecting this equilibrium with mild washing, steady moisturizing, and faithful sunscreen prevents creating artificial sensitivity.',
        examples: [
          'Sticking happily with a simple lotion in summer and switching gently to a richer cream only when winter wind hits.',
          'Using a gentle weekly AHA or niacinamide only if targeting mild brightness without disturbing comfort.',
        ],
        steps: [
          'Audit your shelf quarterly and remove unused bottles.',
          'Maintain daily SPF 30+ consistency year-round.',
          'Adapt moisturizer density only when climate actually shifts.',
        ],
        mistakes: [
          'Adopting aggressive high-strength exfoliant peels just because trends call them "preventative."',
          'Forgetting daily SPF because skin rarely feels irritated.',
        ],
        precautions: 'Normal skin can still develop contact irritation from fragranced or expired products.',
        takeaways: [
          'When skin feels comfortable, keep routines simple and protective.',
          'Adjust subtly for weather rather than reinventing core habits.',
        ],
        related: ['Seasonal Routine Adaptation', 'Three-Step Routine'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('types-101-combination', 'Combination Skin: Navigating Two Zones at Once', {
        intro: 'Combination skin pairs an oilier central T-zone (forehead, nose, chin) with normal or dry cheeks—making one-size-fits-all instructions feel frustrating.',
        objectives: [
          'Map T-zone vs cheek needs cleanly.',
          'Practice targeted application instead of over-treating dry cheeks.',
          'Choose adaptable middle-ground cleansers.',
        ],
        explanation: 'Rather than treating your entire face as uniformly oily—which leaves cheeks tight and flaky—or slathering heavy oils onto the nose—which causes shiny congestion—combination routines use strategic placement. A balanced gentle gel-cream cleanser works across all areas, followed by light lotion everywhere plus an extra dab of richer cream solely on drier cheek areas.',
        examples: [
          'Applying oil-control clay or mild BHA solely across nose and chin once weekly while shielding cheeks with plain moisturizer.',
          'Layering light serum broadly and richer moisturizer strictly along cheekbones.',
        ],
        steps: [
          'Observe both your nose/forehead and outer cheeks independently.',
          'Select a neutral, non-stripping cleanser as your anchor.',
          'Customize heavier creams or targeted serums purely by zone.',
        ],
        mistakes: [
          'Washing the entire face with extra-strength oil-stripping cleansers meant only for greasy areas.',
          'Buying two separate cleansers when moisturizer zoning solves comfort faster.',
        ],
        precautions: 'Avoid aggressive astringent toners across delicate cheek and under-eye skin.',
        takeaways: [
          'Zone-specific moisturizing resolves T-zone vs cheek tension calmly.',
          'Mild universal cleansers outperform extreme formulas for combination skin.',
        ],
        related: ['Manual Skin Assessment', 'Am/Pm Layering'],
        sourceIds: ['aad-oily-skin', 'aad-basic-care'],
      }),
      L('types-101-shifts', 'How Age, Climate & Routines Shift Baseline Feel', {
        intro: 'Skin type is not frozen forever in amber. Moving cities, starting heated winters, changing hormones, or altering cleansers can shift daily surface feel markedly.',
        objectives: [
          'Separate lifelong tendencies from temporary environmental shifts.',
          'Schedule periodic honest skin re-checks twice a year.',
          'Keep profile updates descriptive rather than rigid.',
        ],
        explanation: 'Oily teens frequently notice drier cheeks in adulthood, while summer humidity increases oil flow compared to brisk autumn air. Moreover, strong topical treatments (such as retinoids or acne washes) can temporarily make oily skin peel like dry skin. Re-observing skin comfort every season ensures routines reflect current reality rather than stale assumptions.',
        examples: [
          'Re-running a manual wash-and-wait check after relocating from humid coastal air to dry mountain winters.',
          'Noticing combination cheeks shifting drier in midlife and switching from gel to cream moisturizer.',
        ],
        steps: [
          'Revisit your Skin Profile cleanly whenever seasons shift significantly.',
          'Check whether dryness stems from harsh cleansers or true oil scarcity.',
          'Adjust moisturizer texture before rewriting entire ingredient lists.',
        ],
        mistakes: [
          'Clinging rigidly to an assessment you took five years ago in a different climate.',
          'Mistaking temporary peeling from an active serum for permanent dry skin type.',
        ],
        precautions: 'Unexplained rapid skin texture changes accompanied by discomfort warrant clinician guidance.',
        takeaways: [
          'Periodic re-evaluation keeps routines tailored to real-time needs.',
          'Always consider current climate and existing products when interpreting shine or dryness.',
        ],
        related: ['Seasonal Climate Care', 'Manual Assessment'],
        sourceIds: ['aad-healthier-skin', 'medlineplus-aging'],
      }),
    ],
    quiz: {
      title: 'Skin Types Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which pattern characterizes classic combination skin?',
          options: [
            'Uniform severe peeling everywhere',
            'Noticeably oilier T-zone (forehead, nose, chin) paired with normal or drier cheeks',
            'Allergies to sunscreen only',
          ],
          correctOptionIndex: 1,
          explanation: 'Combination skin blends higher oil flow along the center T-zone with balanced or drier outer cheeks.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'What moisturizer strategy suits combination skin best?',
          options: [
            'Scrub cheeks vigorously and skip lotion everywhere',
            'Apply lightweight hydration universally and add extra richness strictly onto drier cheek zones',
            'Use heavy petrolatum over the nose every morning',
          ],
          correctOptionIndex: 1,
          explanation: 'Zoned layering addresses cheek dryness without weighing down an oily T-zone.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why should dry skin types favor creamy, fragrance-free cleansers?',
          options: [
            'They wash away debris while preserving scarce surface oils and reducing stinging risk',
            'They force glands to start producing heavy oil overnight',
            'They contain permanent prescription steroids',
          ],
          correctOptionIndex: 0,
          explanation: 'Gentle creamy cleansers respect dry skin lipids and avoid stripping comfort.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Why can skin appear different in January versus July?',
          options: [
            'Humidity, temperature, indoor heating, and active products continually influence surface behavior',
            'Skin cells stop renewing every winter',
            'Water changes its chemical formula by season',
          ],
          correctOptionIndex: 0,
          explanation: 'Environmental moisture and active use alter surface shine and dryness over time.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'What happens if oily skin repeatedly uses harsh alcohol astringents and ultra-stripping washes?',
          options: [
            'Surface barrier irritation and flaking often develop alongside lingering oil production',
            'Sebum glands permanently dissolve within days',
            'Broad-spectrum sunscreen is no longer needed',
          ],
          correctOptionIndex: 0,
          explanation: 'Over-stripping dehydrates and irritates the outer barrier without solving excess sebum cleanly.',
        },
      ],
    },
  },
  {
    courseCode: 'sensitivity-vs-skin-type',
    academy: 'skincare',
    category: 'Sensitivity Care',
    difficulty: 'intermediate',
    title: 'Understanding Sensitivity Separately from Skin Type',
    summary: 'Learn why skin sensitivity is an independent tendency that can coexist with oily, dry, balanced, or combination skin.',
    objectives: [
      'Separate reactive sensitivity tendencies from baseline oil/dry classification.',
      'Spot common cosmetic reactivity triggers like strong fragrance and heavy active stacking.',
      'Build gentle fragrance-free comfort routines across any skin type.',
    ],
    prerequisites: ['skin-types-classification'],
    relatedCourses: ['cautious-patch-testing', 'preservatives-fragrance-layering'],
    tags: ['sensitivity', 'fragrance-free', 'redness', 'stinging'],
    sourceIds: ['fda-hypoallergenic', 'fda-fragrances'],
    lessons: [
      L('sens-101-independent', 'Why Sensitivity Is Not a Fifth Oil-Level Skin Type', {
        intro: 'Many questionnaires force you to choose between Oily, Dry, Normal, Combination, OR Sensitive. Yet oily or combination skin can sting just as easily as dry skin.',
        objectives: [
          'Explain why sensitivity sits on a separate axis from sebum type.',
          'Track sensitivity honestly in your profile alongside oily/dry/combination status.',
          'Avoid mischoosing heavy dry-skin creams solely because skin stings.',
        ],
        explanation: 'Skin type primarily tracks sebum output and lipid distribution across facial zones, whereas sensitivity reflects barrier reactivity, neurosensory stinging, or intolerance to specific ingredients. Calling oily skin simply "sensitive" often tricks consumers into heavy creams that clog feel, while omitting soothing habits. Tracking both attributes independently produces far smarter product matching.',
        examples: [
          'Oily + sensitive skin thrives on lightweight, fragrance-free gel moisturizers rather than rich oily balms.',
          'Balanced + sensitive skin handles daily routines well as long as essential oils and scrubs stay off the shelf.',
        ],
        steps: [
          'Assess your post-cleanse oiliness/dryness first using calm observation.',
          'Evaluate tingling, flushing, or stinging separately as a sensitivity check.',
          'Filter RadiantSkincare Product Explorer with fragrance-free preferences matched to your true skin type.',
        ],
        mistakes: [
          'Buying greasy dry-skin creams when you actually have oily, reactive skin.',
          'Assuming "oily skin is tough" and tolerates high-percentage daily exfoliants.',
        ],
        precautions: 'Frequent hives, swelling, or unexplained rashes need clinical assessment for allergic or medical skin conditions.',
        takeaways: [
          'Skin type and sensitivity tendency are two independent variables.',
          'Pairing light textures with gentle formulas solves oily-sensitive comfort.',
        ],
        related: ['Manual Sensitivity Check', 'Product Preferences'],
        sourceIds: ['aad-oily-skin', 'fda-hypoallergenic'],
      }),
      L('sens-101-triggers', 'Common Cosmetic Triggers: Fragrance, Solvents & Over-Exfoliation', {
        intro: 'When calm formulas unexpectedly sting, a small cluster of repeat suspects in everyday personal-care aisles frequently drives the reaction.',
        objectives: [
          'Identify fragrance mixes and citrus/peppermint essential oils as frequent sensitizers.',
          'Notice drying alcohols and physical scrubs in reactive skin.',
          'Understand "natural" essential oils are not automatically gentle.',
        ],
        explanation: 'FDA notes that both synthetic perfume blends and botanical essential oils rank among common cosmetic sensitizers and contact irritants, often listed simply under "Fragrance" or "Parfum." Similarly, high proportions of denatured drying alcohol, gritty physical scrubs, and layering multiple exfoliating acids strip surface comfort rapidly. Selecting simple, fragrance-free formulas significantly narrows reaction risk.',
        examples: [
          'Comparing an essential-oil scented "organic mist" against an unscented glycerin lotion.',
          'Spotting linalool, limonene, or citrus extracts near the bottom of an INCI list on a reactive scalp or face.',
        ],
        steps: [
          'Inspect repeating suspects inside your Journal whenever flushing flares.',
          'Favor fragrance-free over "unscented" when skin reacts strongly (as unscented can include masking scents).',
          'Keep soothing basics free of physical scrubs and menthol.',
        ],
        mistakes: [
          'Assuming botanical or organic-labeled oils cannot irritate sensitive skin.',
          'Trusting "hypoallergenic" marketing without checking ingredient reality.',
        ],
        precautions: 'Under FDA rules, "hypoallergenic" has no single strict legal testing standard—always inspect full ingredients and patch test.',
        takeaways: [
          'Fragrance—both synthetic and botanical—frequently triggers surface reactivity.',
          'Verify claims against actual ingredient lists rather than front-label slogans.',
        ],
        related: ['Fragrance & Preservatives', 'Hypoallergenic Label Reality'],
        sourceIds: ['fda-fragrances', 'fda-hypoallergenic'],
      }),
      L('sens-101-hypoallergenic', 'What "Hypoallergenic" & "Gentle" Really Mean on Labels', {
        intro: 'Front bottles shout "sensitive-safe", "clean", and "hypoallergenic"—but regulatory definitions reveal why critical label reading stays essential.',
        objectives: [
          'Recall FDA clarification regarding "hypoallergenic" cosmetic claims.',
          'Separate "fragrance-free" from masking "unscented" terms.',
          'Read complete ingredient lists instead of relying on front badges.',
        ],
        explanation: 'According to FDA guidance, manufacturers are not required to follow one government-mandated scientific test before printing "hypoallergenic" on cosmetics. Consumers can still react to formulas bearing gentle badges depending on individual allergens. Reading the INCI declaration directly and selecting fragrance-free, minimalist formulas provides far stronger practical protection.',
        examples: [
          'Finding masking botanical perfume inside a bottle marketed as "unscented."',
          'Choosing short-ingredient-list creams with transparent humectants and minimal dyes.',
        ],
        steps: [
          'Turn every bottle over to read the ingredient list before relying on front claims.',
          'Look specifically for zero added fragrance or known personal irritants.',
          'Verify product compatibility notes inside Product Explorer.',
        ],
        mistakes: [
          'Skipping a patch test simply because packaging prints "dermatologist-recommended" or "hypoallergenic."',
          'Buying brightly dyed or heavily scented washes for reactive skin.',
        ],
        precautions: 'Allergic contact dermatitis requires medical patch testing by a dermatologist to diagnose triggers definitively.',
        takeaways: [
          'Regulatory standards for "hypoallergenic" rely on manufacturer discretion.',
          'INCI reading plus personal patch testing outperform marketing slogans.',
        ],
        related: ['Reading Labels Correctly', 'Cautious Patch Testing'],
        sourceIds: ['fda-hypoallergenic', 'fda-claims'],
      }),
      L('sens-101-soothing-routine', 'Building a Calm Comfort Routine for Reactive Skin', {
        intro: 'Sensitive-leaning skin benefits enormously from predictability: fewer moving pieces, mild barrier support, and non-irritating daily sun shields.',
        objectives: [
          'Assemble a gentle cleanse, moisturize, and mineral-friendly SPF plan.',
          'Learn why mineral UV filters often appeal to sensitive skin.',
          'Establish a calm baseline before adding any targeted cosmetic ingredients.',
        ],
        explanation: 'Reactive skin calms down when barriers stay insulated with mild hydrating basics—glycerin, panthenol, colloidal oatmeal, squalane, or ceramides—free of strong fragrance. Many individuals sensitive to chemical UV filters find mineral sunscreens containing zinc oxide or titanium dioxide gentler around the eyes and cheeks, though complete finished formulas vary by person.',
        examples: [
          'A fragrance-free cream cleanser paired with ceramide moisturizer and gentle zinc-oxide daytime sunscreen.',
          'Using a plain occlusive balm over dry windburned nostrils before sleeping.',
        ],
        steps: [
          'Lock in a neutral, well-tolerated 3-step baseline for at least three weeks.',
          'Test only one mild soothing serum at a time if desired.',
          'Avoid hot yoga towel-rubbing or icy outdoor blasts without protective balm.',
        ],
        mistakes: [
          'Chasing viral multi-acid exfoliation routines while fighting daily redness.',
          'Switching moisturizers weekly because redness fades gradually rather than instantly.',
        ],
        precautions: 'Persistent facial flushing, pustules, or burning eye sensations may reflect medical conditions like rosacea—consult a doctor.',
        takeaways: [
          'Predictable minimalist habits soothe reactive skin more effectively than frequent product swaps.',
          'Mineral UV filters and fragrance-free barrier staples reduce friction.',
        ],
        related: ['When to Seek Professional Care', 'Mineral Sunscreens'],
        sourceIds: ['aad-dry-skin', 'fda-sunscreen'],
      }),
      L('sens-101-journal-patterns', 'Tracking Sensitivity Triggers vs. Random Bad Days', {
        intro: 'Not every brief blush signals an ingredient allergy; sometimes a scratchy wool scarf, spicy meal, or dry wind explains an evening flush.',
        objectives: [
          'Distinguish true product reactivity from environmental spikes.',
          'Log daily comfort, weather, and routine changes together.',
          'Make objective keep-or-stop decisions cleanly.',
        ],
        explanation: 'Keeping brief check-ins across one to two weeks clarifies hidden patterns. When stinging strikes strictly within five minutes of applying one specific serum—consistently across calm days—that product becomes a clear candidate to pause. Conversely, sporadic tightness only after freezing windy walks calls for stronger moisturizer protection rather than discarding benign products.',
        examples: [
          'Realizing flushing happened strictly on two mornings after applying a fragranced facial mist.',
          'Connecting tight nose creases strictly to days spent indoors near dry heaters.',
        ],
        steps: [
          'Log daily sensitivity comfort inside Journal Hub check-ins.',
          'Compare new product start dates against unexpected stinging.',
          'Pause suspected triggers cleanly for two weeks to confirm calmer skin.',
        ],
        mistakes: [
          'Throwing out gentle staples while keeping a hidden fragranced toner.',
          'Continuing suspected irritants assuming skin will "toughen up."',
        ],
        precautions: 'Do not self-diagnose medical allergies; bring calm symptom timelines to a healthcare appointment if severe.',
        takeaways: [
          'Consistent short logs separate true product triggers from weather or friction.',
          'Pausing and observing resolves uncertainty safely.',
        ],
        related: ['Personal Journaling', 'Recognizing Irritation'],
        sourceIds: ['aad-healthier-skin', 'medlineplus-cosmetics'],
      }),
    ],
    quiz: {
      title: 'Sensitivity vs. Skin Type Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Can someone with naturally oily skin also experience skin sensitivity?',
          options: [
            'No, oily skin is immune to irritation',
            'Yes, sensitivity is independent of skin type and can occur with any oil level',
            'Only if they live in snowy climates',
          ],
          correctOptionIndex: 1,
          explanation: 'Oiliness and reactive sensitivity are distinct attributes and routinely coexist.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'What does FDA clarify about "hypoallergenic" labels on cosmetic products?',
          options: [
            'Every ingredient underwent federal government allergy testing',
            'There is no single mandatory legal definition or federal standard governing the claim',
            'It certifies zero reactions are biologically possible',
          ],
          correctOptionIndex: 1,
          explanation: 'Manufacturers are not bound to one strict regulatory definition for "hypoallergenic," so ingredient inspection remains important.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why might a fragrance-free gel moisturizer suit an oily-sensitive individual better than a rich perfumed cream?',
          options: [
            'Lightweight texture avoids heaviness while removing a frequent source of contact irritation',
            'Gel formulas contain stronger stripping alcohols',
            'Fragrance permanently locks water inside oily pores',
          ],
          correctOptionIndex: 0,
          explanation: 'Fragrance-free light gels hydrate calmly without heavy occlusives or irritating scents.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Why should "natural essential oils" still be treated cautiously on sensitive skin?',
          options: [
            'Concentrated aromatic compounds in natural oils can trigger irritation just like synthetic perfumes',
            'Plant extracts evaporate instantly before contacting skin',
            'Essential oils are legally classified as prescription sunscreens',
          ],
          correctOptionIndex: 0,
          explanation: 'Natural origin does not guarantee gentleness; aromatic essential oils contain common sensitizers.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'When does facial redness and stinging require consulting a dermatologist instead of tweaking cosmetics?',
          options: [
            'When flushing, burning, bumps, or inflammation persist despite stopping irritants',
            'Only after trying five different peeling masks',
            'Whenever mineral sunscreen looks slightly pale on application',
          ],
          correctOptionIndex: 0,
          explanation: 'Persistent inflammatory signs may reflect medical conditions such as rosacea or dermatitis requiring clinical evaluation.',
        },
      ],
    },
  },
  {
    courseCode: 'manual-skin-assessment-guide',
    academy: 'skincare',
    category: 'Self-Assessment',
    difficulty: 'beginner',
    title: 'Manual Skin-Type Assessment: Wash-and-Wait & Blotting Guide',
    summary: 'Master RadiantSkincare\'s guided preparation, 30–60 minute wash-and-wait method, zone observation, blotting paper test, and profile confirmation.',
    objectives: [
      'Execute clean wash-and-wait preparation without confounding products.',
      'Observe forehead, nose, chin, and cheeks objectively after waiting.',
      'Use optional blotting paper tests accurately without mistaking dehydration.',
    ],
    prerequisites: ['skin-types-classification'],
    relatedCourses: ['sensitivity-vs-skin-type', 'ai-analysis-limitations-privacy'],
    tags: ['manual test', 'wash and wait', 'blotting paper', 'skin profile'],
    sourceIds: ['aad-face-washing', 'aad-oily-skin'],
    lessons: [
      L('manual-101-prep', 'Preparing Skin Fairly Before Observing', {
        intro: 'Judging your skin type while wearing rich night cream or thick matte primer hides real baseline tendencies underneath cosmetic finishes.',
        objectives: [
          'Choose a gentle, residue-free cleanser for self-assessment.',
          'Use clean lukewarm water and gentle blotting towels.',
          'Stop immediately if prolonged bare-skin waiting becomes painful.',
        ],
        explanation: 'A valid wash-and-wait check starts with neutral prep: cleanse gently using a mild non-medicated wash (avoid scrubs, salicylic acne washes, or exfoliating toners that artificially dry skin), rinse completely with lukewarm water, and pat gently with a clean towel. Leave skin completely bare—zero serums, lotions, or SPF—in comfortable indoor shade away from blasting heaters or blazing sun.',
        examples: [
          'Running the test on a relaxed weekend morning indoors rather than right after windy outdoor workouts.',
          'Using a simple gentle hydrating cleanser rather than a tea-tree scrub before timing the wait.',
        ],
        steps: [
          'Cleanse softly for 20 seconds with a mild neutral cleanser.',
          'Pat dry carefully without brisk rubbing.',
          'Note the start time cleanly and avoid applying creams for 30–60 minutes.',
        ],
        mistakes: [
          'Assessing skin right after applying vitamin C serum and lightweight moisturizer.',
          'Forcing a painful tight wait past 15 minutes when severe dryness already hurts.',
        ],
        precautions: 'Stop the wait early and moisturize immediately if uncomfortable stinging or extreme tightness develops.',
        takeaways: [
          'Neutral cleansing reveals baseline skin tendencies without product residue.',
          'Never endure painful tightness just to hit an arbitrary timer.',
        ],
        related: ['Face Washing Technique', 'Dry Skin Comfort'],
        sourceIds: ['aad-face-washing', 'aad-dry-skin'],
      }),
      L('manual-101-wait', 'The 30–60 Minute Wash-and-Wait Period', {
        intro: 'Immediately after washing, almost everyone\'s face feels slightly neutral or briefly tight. Waiting allows natural sebaceous flow to resume cleanly.',
        objectives: [
          'Understand why 30 to 60 minutes gives skin time to normalize.',
          'Track both visible sheen and internal tightness feelings.',
          'Conduct observations under even, neutral indoor lighting.',
        ],
        explanation: 'Washing momentarily strips surface films, so waiting half an hour to an hour lets skin reset toward its natural resting equilibrium. Stand near soft natural window light after 45 minutes and notice two separate cues: look closely for surface shine, and pay attention to how skin feels when smiling or raising eyebrows (supple vs pulled tight vs papery).',
        examples: [
          'Cheeks feeling comfortable while nose tip begins visibly reflecting light at minute 45 points toward combination feel.',
          'Whole face still looking dull and feeling taut when smiling suggests drier baseline feel.',
        ],
        steps: [
          'Stay indoors at normal room temperature during the observation window.',
          'Avoid touching your forehead or nose with oily fingers during the wait.',
          'Examine facial expressions in a mirror under neutral natural lighting at 30–60 minutes.',
        ],
        mistakes: [
          'Checking skin immediately two minutes after rinsing and calling everyone "dry."',
          'Standing under harsh overhead yellow bath bulbs that exaggerate glare.',
        ],
        precautions: 'If bare waiting triggers stinging or painful flaking, end the wait and apply soothing moisturizer promptly.',
        takeaways: [
          'Natural sebum equilibration takes roughly 30–60 minutes post-cleanse.',
          'Pair mirror look checks with physical movement-comfort checks.',
        ],
        related: ['Manual Skin Assessment UI', 'Zone Mapping'],
        sourceIds: ['aad-oily-skin', 'aad-dry-skin'],
      }),
      L('manual-101-zones', 'Observing Forehead, Nose, Chin & Cheeks Separately', {
        intro: 'Treating the face as five distinct regions prevents a shiny nose from tricking dry cheeks into harsh oil-stripping cleansers.',
        objectives: [
          'Record observations across forehead, nose, chin, left cheek, and right cheek.',
          'Spot asymmetry caused by pillow friction or sun window exposure.',
          'Classify each area clearly as shiny, balanced, tight, or flaky.',
        ],
        explanation: 'Sebaceous glands sit more densely along the central T-zone (forehead, nose, and chin) than across outer cheek planes. Examining each zone individually clarifies whether shine covers all five regions (oily), concentrates purely down the middle while cheeks feel comfortable or tight (combination), stays evenly supple everywhere (normal), or feels tight/rough across all areas (dry).',
        examples: [
          'Forehead and nose shiny + cheeks comfortable/balanced -> Combination pattern.',
          'All five zones noticeably tight or flaking -> Dry pattern.',
        ],
        steps: [
          'Examine forehead hairline and brow center first.',
          'Check nose sides, bridge, and chin crease.',
          'Compare left and right cheeks carefully before entering RadiantSkincare\'s guided tool.',
        ],
        mistakes: [
          'Looking exclusively at the tip of your nose and ignoring tight cheekbones.',
          'Misreading tiny fine dehydration lines around dry cheeks as oil congestion.',
        ],
        precautions: 'Localized persistent bumps or unilateral scaly spots differ from skin typing and should be shown to a dermatologist.',
        takeaways: [
          'Mapping T-zone vs cheeks independently prevents biased routine mistakes.',
          'Combination skin is defined by genuine regional differences.',
        ],
        related: ['Combination Skin Care', 'Skin Profile Updates'],
        sourceIds: ['aad-oily-skin', 'aad-basic-care'],
      }),
      L('manual-101-blotting', 'Using Blotting Paper as a Helpful Extra Check', {
        intro: 'Clean oil-blotting sheets provide a quick visual clue separating real surface oil from simple mirror lighting reflection.',
        objectives: [
          'Perform a clean gentle press across facial zones.',
          'Interpret heavy translucent oil marks vs minimal oil transfer.',
          'Understand blotting sheets are optional clues, not diagnostic measurements.',
        ],
        explanation: 'After waiting 45 minutes, press fresh sections of clean blotting paper (or thin single-ply fragrance-free tissue) gently against your forehead, nose, chin, and each cheek without sliding or rubbing. Hold the sheets up toward light: widespread translucent oil spots across all zones point toward oiliness; oil mainly on center sheets suggests combination tendencies; light faint dots reflect normal balance; barely any oil transfer paired with tight skin points toward dryness.',
        examples: [
          'Visible translucent marks on T-zone paper while cheek papers remain dry -> Combination pattern.',
          'Barely any oil anywhere despite tight discomfort -> Dry skin pattern.',
        ],
        steps: [
          'Use separate clean sheet sections for center T-zone and outer cheeks.',
          'Press softly for two seconds and lift straight off.',
          'Inspect translucent spots against indoor daylight before disposing.',
        ],
        mistakes: [
          'Rubbing paper briskly across skin and creating redness.',
          'Expecting blotting tissue to measure hydration (water) or sensitivity.',
        ],
        precautions: 'Do not confuse blotting paper checks with clinical sebumeter instrumentation.',
        takeaways: [
          'Blotting sheets visually clarify oil presence across T-zone vs cheeks.',
          'Always interpret blotting alongside physical skin comfort and sensitivity.',
        ],
        related: ['Guided Manual Test', 'Hydration vs Oiliness'],
        sourceIds: ['aad-oily-skin', 'aad-healthier-skin'],
      }),
      L('manual-101-confirming', 'Interpreting Mixed Signals & Saving Honestly', {
        intro: 'Real bodies do not always snap neatly into one textbook checkbox. Good self-assessment respects uncertainty rather than forcing a guess.',
        objectives: [
          'Know when "Uncertain" is the smartest temporary classification.',
          'Track sensitivity separately while saving your profile.',
          'Re-test naturally if climate or routine habits shift.',
        ],
        explanation: 'If recent active acids, humid rainstorms, or cold flights muddied your wait observations, RadiantSkincare\'s guided tool explicitly supports marking Uncertain or adjusting your confirmed selection rather than forcing an inaccurate label. Keeping sensitivity tendencies separate also ensures balanced profiles without hiding redness.',
        examples: [
          'Choosing Uncertain when half your nose felt tight after swimming, then re-testing two calm mornings later.',
          'Updating your saved profile manually after switching climates rather than running invasive tests.',
        ],
        steps: [
          'Review both suggested skin type and sensitivity summary calmly.',
          'Confirm or adjust your selection based on everyday comfort across weeks.',
          'Save to your Skin Profile to tailor product Explorer and routine plan filters.',
        ],
        mistakes: [
          'Retaking the questionnaire five times in 10 minutes chasing a "Normal" label.',
          'Ignoring saved sensitivity notes when picking strong chemical exfoliants later.',
        ],
        precautions: 'Profile records store personal self-observations and cosmetic screening notes—not medical charts.',
        takeaways: [
          'Uncertainty is valid; re-testing under calm baseline conditions builds clarity.',
          'Combining visual, tactile, and blotting clues yields dependable profiles.',
        ],
        related: ['AI Limitations & Consent', 'Skin Care Dashboard'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      title: 'Manual Assessment Guide Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which cleanser choice should be used right before starting a wash-and-wait skin test?',
          options: [
            'A heavy apricot walnut scrub',
            'A gentle neutral cleanser free of scrubs or drying acne washes',
            'Leave-on salicylic acid toner without rinsing',
          ],
          correctOptionIndex: 1,
          explanation: 'Neutral mild cleansing clears surface layers without artificially stripping or irritating bare skin before observation.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Approximately how long do you wait after gentle washing and patting dry before examining baseline oiliness?',
          options: ['10 seconds', '30 to 60 minutes comfortably indoors', '48 hours without moisturizer'],
          correctOptionIndex: 1,
          explanation: 'Thirty to sixty minutes lets natural sebum normalize unless discomfort dictates moisturizing sooner.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'If blotting paper picks up oil solely along the forehead and nose while cheeks feel comfortable or dry, what does that suggest?',
          options: ['Dry skin overall', 'Combination skin tendencies', 'Severe allergy'],
          correctOptionIndex: 1,
          explanation: 'Oily central T-zone combined with comfortable or drier cheeks characterizes combination patterns.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Should sensitivity (stinging, redness, itching) be recorded inside or separately from skin type?',
          options: [
            'Tracked separately, because any skin type can feel sensitive',
            'Ignored once skin type is picked',
            'Only recorded for dry skin types',
          ],
          correctOptionIndex: 0,
          explanation: 'Sensitivity is tracked independently from sebum type across oily, dry, balanced, and combination patterns.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'What should you do if skin begins hurting or stinging uncomfortably at minute 20 of bare-skin waiting?',
          options: [
            'Force yourself to endure a full 90 minutes anyway',
            'Stop waiting early, apply soothing moisturizer, and adjust/mark observation safely',
            'Wash again with hot water to restart cleanly',
          ],
          correctOptionIndex: 1,
          explanation: 'Comfort and barrier safety always override rigid test timers.',
        },
      ],
    },
  },
  {
    courseCode: 'hydration-vs-oiliness',
    academy: 'skincare',
    category: 'Moisture Science',
    difficulty: 'intermediate',
    title: 'Understanding Skin Hydration vs. Oiliness',
    summary: 'Separate water dehydration from sebum lack, rescue tight oily-feeling skin, and balance humectant vs lipid-rich textures.',
    objectives: [
      'Differentiate skin type (sebum) from hydration state (water content).',
      'Spot classic oily-yet-dehydrated cues cleanly.',
      'Rebalance dehydrated skin using humectants sealed in gently.',
    ],
    prerequisites: ['skin-structure-barrier', 'skin-types-classification'],
    relatedCourses: ['humectants-hydration-science', 'emollients-and-occlusives'],
    tags: ['hydration', 'dehydration', 'sebum', 'humectants'],
    sourceIds: ['pmc-emollient', 'aad-oily-skin'],
    lessons: [
      L('hydro-101-difference', 'Oil (Sebum) vs. Water (Hydration): Two Separate Needs', {
        intro: 'One of skincare\'s biggest sources of confusion comes from treating dry and dehydrated as identical synonyms. Actually, oil and water operate independently.',
        objectives: [
          'Define dry skin (low natural oil) vs dehydrated skin (low water retention).',
          'Recognize why hydrated skin bounces comfortably even with matte oil control.',
          'Avoid compounding dehydration with harsh anti-oil products.',
        ],
        explanation: 'Dryness is generally a long-term skin type pattern characterized by low lipid/sebum output, whereas dehydration is a temporary condition where the upper skin layers lack adequate water. Because sebum alone cannot hydrate corneocytes without water underneath, even visibly shiny, acne-prone, or oily individuals frequently develop tight, flaky dehydration—especially after harsh spot washes or long flights.',
        examples: [
          'Oily T-zone showing fine crepe tightness around smile lines after aggressive alcohol-toner use.',
          'Naturally dry winter skin feeling plump again once water-binding glycerin serums sit underneath rich cream.',
        ],
        steps: [
          'Evaluate sheen (oil) and tightness/crepiness (water deficit) as two distinct checks.',
          'Introduce gentle water-binding steps rather than stronger matte scrubs.',
          'Seal hydrated dampness smoothly with lightweight lotion or cream.',
        ],
        mistakes: [
          'Applying thick plain oils alone onto parched skin without moisture underneath.',
          'Stripping dehydrated-oily skin harder thinking tightness means extra clean.',
        ],
        precautions: 'Sudden whole-body severe dryness or systemic thirst signals general hydration/medical issues beyond topical creams.',
        takeaways: [
          'Dry = low lipids; Dehydrated = low water; any skin type can experience dehydration.',
          'Water attraction plus lipid sealing keeps skin buoyant.',
        ],
        related: ['Humectants Science', 'Emollients & Occlusives'],
        sourceIds: ['pmc-emollient', 'aad-dry-skin'],
      }),
      L('hydro-101-oily-dehydrated', 'Rescuing Tight, Shiny, Dehydrated-Oily Skin', {
        intro: 'When oily skin feels uncomfortably taut across the cheekbones while glistening on the forehead by lunch, barrier dehydration is usually present.',
        objectives: [
          'Spot paradoxical oily-plus-flaky skin clues.',
          'Break the cycle of harsh washes triggering surface flaking.',
          'Layer thin watery hydrators without suffocating oily pores.',
        ],
        explanation: 'Fighting midday oil with high-foaming sulfate washes, astringent toners, and skipped moisturizers rapidly dehydrates the outer corneocytes. Skin feels tight and rough simultaneously while sebaceous output keeps shining through. Replacing harsh astringents with mild gel cleansing, adding glycerin or hyaluronic serum onto damp skin, and topping with a fluid gel lotion restores springy comfort fast.',
        examples: [
          'Swapping astringent witch-hazel alcohol pads for a soothing hydrating toner and oil-free gel cream.',
          'Cutting salicylic exfoliant down from twice daily to twice weekly while hydration catches up.',
        ],
        steps: [
          'Audit every harsh foaming or alcohol-rich step in your AM/PM lineup.',
          'Apply a fragrance-free humectant serum directly onto damp post-wash skin.',
          'Follow cleanly with a light lotion or gel-cream to lock water in.',
        ],
        mistakes: [
          'Switching straight to ultra-heavy oily balms that leave congested-feeling pores.',
          'Keeping daily scrub routines going while trying to hydrate.',
        ],
        precautions: 'Discontinue products promptly if redness or stinging worsens upon applying hydrating layers.',
        takeaways: [
          'Hydrating oily skin gently improves comfort without greasy buildup.',
          'Dropping harsh stripping steps works faster than adding complex serums.',
        ],
        related: ['Oily Skin Basics', 'Gradual Routine Simplification'],
        sourceIds: ['aad-oily-skin', 'pmc-ha'],
      }),
      L('hydro-101-water-layers', 'Applying Water-Binding Formulas onto Damp Skin', {
        intro: 'Timing makes a noticeable difference with humectant toners and serums: water-attracting ingredients need available water to bind.',
        objectives: [
          'Apply lightweight humectants directly after gentle cleansing.',
          'Explain why sealing with moisturizer matters especially in dry bedrooms.',
          'Avoid over-complicating multi-essence layering.',
        ],
        explanation: 'Humectants such as glycerin, sodium PCA, panthenol, and hyaluronic acid hold water in the stratum corneum like microscopic sponges. Patting them onto slightly damp (not dripping) skin right after rinsing gives them accessible surface moisture to bind—which you then cover with an emollient lotion or cream so indoor heaters do not draw that moisture away.',
        examples: [
          'Leaving face gently damp after patting with towel, applying two drops of hyaluronic serum, then immediately sealing with lotion.',
          'Avoiding bare water-mist sprays in low-humidity offices unless followed by cream.',
        ],
        steps: [
          'Blot excess dripping water lightly instead of rubbing skin bone-dry.',
          'Smooth one light humectant layer across damp skin.',
          'Follow within 60 seconds with your daily moisturizer.',
        ],
        mistakes: [
          'Waiting 15 minutes until skin feels tight before applying serum or cream.',
          'Relying on plain hyaluronic serum alone during freezing dry winters.',
        ],
        precautions: 'When pairing prescription retinoids or strong low-pH acids, check directions first—some treatments advise applying strictly onto dry skin to limit sudden absorption stinging.',
        takeaways: [
          'Damp skin plus humectants plus moisturizer seal keeps surface water stable.',
          'Watch active labels for dry-skin-only timing notes.',
        ],
        related: ['Product Layering Order', 'Humectant Ingredients'],
        sourceIds: ['aad-dry-skin', 'pmc-ha'],
      }),
      L('hydro-101-humidifiers-lifestyle', 'Environmental Humidity, Showers & Hydration Support', {
        intro: 'Cosmetic creams operate inside real rooms and real air—so heating vents, long steaming baths, and wind shift moisture balance quickly.',
        objectives: [
          'Notice how indoor dry air affects overnight skin feel.',
          'Limit bath duration and high water heat.',
          'Align lifestyle habits calmly with topical moisturizers.',
        ],
        explanation: 'AAD tips highlight that short 5-to-10-minute warm showers rather than long hot steam sessions preserve essential skin comfort, especially in dry winter months. Keeping bathroom doors closed briefly or running a cool-mist bedroom humidifier during heated nights noticeably slows overnight water loss alongside an evening cream.',
        examples: [
          'Turning bathroom fans on after rather than during warm washing when comfortable, then sealing damp skin promptly.',
          'Wearing scarf protection over lower cheeks during bitter winter winds.',
        ],
        steps: [
          'Lower shower temperature down from scalding hot to comfortable warm.',
          'Keep moisturizer within arm\'s reach right outside the shower.',
          'Log humid vs dry room shifts inside Planner climate settings.',
        ],
        mistakes: [
          'Assuming drinking extra liters of water alone cures dry topical flakiness without surface sealing.',
          'Staying in hot baths until skin wrinkles and expecting light lotion to catch up.',
        ],
        precautions: 'Clean humidifiers per manufacturer maintenance rules so airborne microbes never grow inside reservoirs.',
        takeaways: [
          'Short lukewarm washing and prompt sealing complement moisturizers seamlessly.',
          'Room humidity dramatically impacts overnight tightness.',
        ],
        related: ['Seasonal Climate Care', 'Moisturizer Textures'],
        sourceIds: ['aad-dry-skin', 'medlineplus-aging'],
      }),
      L('hydro-101-balancing-routine', 'Checking Progress Across Your Comfort Routine', {
        intro: 'Calm hydration changes show up quietly: softer cheek texture under fingertips, less midday shine rebound, and zero flaking around eyebrows.',
        objectives: [
          'Recognize reliable indicators of balanced moisture vs oil.',
          'Avoid sliding back into harsh daily actives right away.',
          'Maintain balanced care year-round.',
        ],
        explanation: 'Within one to two weeks of dropping harsh surfactants and layering light moisture-sealing steps, taut fine dehydration lines typically soften and skin recovers calm elasticity. Maintaining balance means treating strong acids or retinoids as targeted accents—never replacing daily cleansing, hydration, and sunscreen stability.',
        examples: [
          'Checking morning jawline comfort: zero flakiness beneath light tinted SPF or bare skin.',
          'Logging "Balanced comfort" scores inside Beauty Journal check-ins across 14 days.',
        ],
        steps: [
          'Assess skin comfort at waking, midday, and post-wash.',
          'Keep a consistent gentle moisturizer anchor year-round.',
          'Introduce optional targeted treatments slowly only once baseline feels plump and sting-free.',
        ],
        mistakes: [
          'Re-introducing three exfoliants the moment flaking subsides.',
          'Constantly chasing thicker oils instead of balancing water + lipids.',
        ],
        precautions: 'Seek clinical input if flaky patches feel sore, crusty, or persist symmetrically around scalp and eyebrows.',
        takeaways: [
          'Balanced hydration feels flexible and calm from morning through evening.',
          'Protect hard-won comfort before adding extras.',
        ],
        related: ['Journal & Check-Ins', 'AM & PM Routines'],
        sourceIds: ['aad-healthier-skin', 'pmc-emollient'],
      }),
    ],
    quiz: {
      title: 'Hydration vs. Oiliness Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'How does "dehydrated skin" differ from a "dry skin type"?',
          options: [
            'Dehydrated skin lacks water and can happen even on oily skin; dry skin lacks natural oils/lipids',
            'They are legally identical conditions',
            'Dehydrated skin only affects hair strands',
          ],
          correctOptionIndex: 0,
          explanation: 'Dehydration refers to inadequate water retention, whereas dry skin refers primarily to reduced natural oil/lipid levels.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Why should humectant serums usually be followed quickly by a moisturizer in low-humidity indoor air?',
          options: [
            'To lock bound water against evaporation into dry air',
            'To wash the humectant back off cleanly',
            'Because moisturizers chemically deactivate water',
          ],
          correctOptionIndex: 0,
          explanation: 'Emollients and occlusives slow transepidermal water loss once humectants bring moisture near the surface.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Which shower habit helps protect skin against dehydration in dry winter months?',
          options: [
            '30-minute scalding hot showers twice daily',
            'Short 5–10 minute lukewarm showers followed immediately by moisturizer on damp skin',
            'Never applying lotion until hours after drying',
          ],
          correctOptionIndex: 1,
          explanation: 'Brief warm washing preserves barrier lipids and immediate application seals damp moisture effectively.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'What pattern suggests dehydrated-oily skin?',
          options: [
            'Noticeable midday oil shine paired with tight, crepey cheeks after harsh washes',
            'Comfortable balanced glow all day',
            'Dry hairline only',
          ],
          correctOptionIndex: 0,
          explanation: 'Over-stripping oily skin leaves water-depleted tightness sitting right alongside ongoing oil flow.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'When applying potent retinoid or acid treatments, why might directions specify dry skin rather than damp skin?',
          options: [
            'Damp skin increases rapid surface penetration, which can elevate stinging risk with potent actives',
            'Water permanently destroys retinoids inside bottles',
            'Dry skin blocks sunscreen later',
          ],
          correctOptionIndex: 0,
          explanation: 'Unlike gentle humectants, potent retinoids/acids can irritate more quickly if applied directly onto wet skin.',
        },
      ],
    },
  },
  {
    courseCode: 'am-pm-skincare-routines',
    academy: 'skincare',
    category: 'Daily Habits',
    difficulty: 'beginner',
    title: 'Building Balanced AM & PM Skincare Routines',
    summary: 'Divide daytime protection and nighttime restoration clearly, adapt cleanly to personal preferences, and avoid shelf overwhelm.',
    objectives: [
      'Separate daytime UV-shielding goals from nighttime repair-focused steps.',
      'Build effortless 3-step AM and PM defaults first.',
      'Customize routines cleanly around fragrance, budget, and complexity preferences.',
    ],
    prerequisites: ['skincare-fundamentals'],
    relatedCourses: ['am-pm-schedule-design', 'three-step-routine-mastery'],
    tags: ['am routine', 'pm routine', 'daily care', 'preferences'],
    sourceIds: ['aad-basic-care', 'aad-sunscreen-faqs'],
    lessons: [
      L('ampm-101-purpose', 'Daytime Protection vs. Nighttime Restoration', {
        intro: 'Morning and evening routines serve fundamentally different missions: shielding from daylight stresses by day, then gently resetting by night.',
        objectives: [
          'Define the primary goal of AM care vs PM care.',
          'Understand why SPF belongs solely in daytime steps.',
          'Reserve sun-sensitizing actives calmly for evening.',
        ],
        explanation: 'During daylight hours, skin meets ultraviolet radiation, outdoor grit, and fluctuating humidity. Therefore AM skincare stays lightweight, protective, and sunscreen-anchored—optionally pairing an antioxidant serum beneath SPF 30+. At night, sunscreen is washed away completely so hydrating barrier creams and any optional targeted treatments like retinoids or gentle exfoliants work undisturbed.',
        examples: [
          'AM: Splash/mild wash -> light vitamin C or hydrator -> moisturizer -> SPF 30+.',
          'PM: Thorough gentle cleanse -> optional serum -> nourishing barrier moisturizer.',
        ],
        steps: [
          'Keep your morning shelf minimal so rushing out the door stays easy.',
          'Never wear sticky daytime SPF to bed—wash cleanly each evening.',
          'Place exfoliating acids and retinoids strictly inside calm evening slots.',
        ],
        mistakes: [
          'Wearing heavy night-cream balms under morning sunscreen, making SPF slide unevenly.',
          'Applying photosensitizing scrubs first thing before bright outdoor commutes.',
        ],
        precautions: 'Consult label precautions carefully whenever combining daytime outdoor exposure with AHA/retinoid evening care.',
        takeaways: [
          'AM protects and shields; PM cleanses cleanly and supports comfort.',
          'Keeping morning steps light increases daily sunscreen adherence.',
        ],
        related: ['Sunscreen Fundamentals', 'Layering Basics'],
        sourceIds: ['aad-basic-care', 'fda-sunscreen'],
      }),
      L('ampm-101-morning', 'Crafting a Friction-Free Morning Routine', {
        intro: 'A 10-minute morning checklist rarely survives busy weekdays. Two or three smooth steps practiced daily beat elaborate bottles abandoned on Tuesday.',
        objectives: [
          'Decide whether water rinsing or gentle washing suits morning skin best.',
          'Pair moisturizer and SPF comfortably without pilling.',
          'Leave clean settling time before makeup if worn.',
        ],
        explanation: 'If cheeks feel tight waking up, simply rinsing with lukewarm water may suffice before moisturizing and applying SPF; oily or humid mornings benefit from a soft mild cleanser first. When choosing daytime moisturizers, many sunscreen lotions feel hydrating enough on balanced or oily skin to replace separate cream entirely—keeping textures thin and even.',
        examples: [
          'Dry winter morning: lukewarm water rinse -> hyaluronic/glycerin cream -> hydrating broad-spectrum SPF.',
          'Oily humid morning: gentle gel cleanse -> antioxidant fluid or bare skin -> lightweight SPF 30+ lotion.',
        ],
        steps: [
          'Wash or rinse softly in 20–30 seconds.',
          'Wait 1–2 minutes after moisturizer before spreading generous sunscreen evenly.',
          'Give sunscreen a few minutes to set before applying cosmetic makeup.',
        ],
        mistakes: [
          'Rubbing tinted makeup forcefully into fresh sunscreen before it settles.',
          'Relying on tiny drops of SPF-infused foundation instead of proper sunscreen amounts.',
        ],
        precautions: 'Always apply full recommended sunscreen quantities regardless of cosmetic makeup SPF claims.',
        takeaways: [
          'Morning routines win when fast, breathable, and sunscreen-first.',
          'Rinsing with plain lukewarm water works nicely for dry mornings.',
        ],
        related: ['SPF Labels Guide', 'Pilling & Layering'],
        sourceIds: ['aad-sunscreen-faqs', 'aad-face-washing'],
      }),
      L('ampm-101-evening', 'Designing an Unwinding Evening Routine', {
        intro: 'Nighttime care removes water-resistant sunscreen, urban dust, and accumulated sebum while supporting overnight hydration comfort.',
        objectives: [
          'Ensure daytime sunscreen cleanses away cleanly without harsh rubbing.',
          'Place occasional active evenings calmly inside weekly rhythm.',
          'Lock evening moisture in comfortably before sleeping.',
        ],
        explanation: 'Evening is your primary cleansing moment. One patient wash with a gentle cleanser removes everyday sunscreen comfortably; if wearing heavy water-resistant mineral SPF or long-wear makeup, pre-cleansing softly with micellar water or a mild cleansing oil before your gentle cleanser avoids scrubbing. Follow cleanly with either plain moisturizing comfort or a spaced-out targeted evening active.',
        examples: [
          'Two recovery nights (cleanser + plain ceramide cream) alternating with one mild active evening.',
          'Double cleansing strictly on sweaty sports or long-wear makeup days—never mandating two washes unnecessarily.',
        ],
        steps: [
          'Cleanse face and neck thoroughly—especially along nose creases and jawline.',
          'Apply targeted active only onto clean skin when planned (not layered haphazardly).',
          'Seal comfortably with moisturizer matched to bedroom dryness.',
        ],
        mistakes: [
          'Sleeping in sunscreen and makeup after tired nights repeatedly.',
          'Double-cleansing harshly when skin already feels tight and bare.',
        ],
        precautions: 'Never layer strong unbuffered acids with retinoids simultaneously unless explicitly advised and well tolerated.',
        takeaways: [
          'Patient evening cleansing plus cozy moisturizing protects barrier recovery overnight.',
          'Optional actives perform best when alternated calmly across weeks.',
        ],
        related: ['Product Layering', 'Weekly Skincare Planning'],
        sourceIds: ['aad-face-washing', 'aad-healthier-skin'],
      }),
      L('ampm-101-preferences', 'Adapting Routines to Budget, Complexity & Texture Preferences', {
        intro: 'The ideal routine on paper fails completely if you dislike greasy creams, hate 6-step checklists, or stretch your monthly budget awkwardly.',
        objectives: [
          'Respect complexity tolerances (minimal vs balanced vs detailed).',
          'Focus spending prudently without sacrificing quality.',
          'Honor fragrance-free or vegan/texture priorities smoothly.',
        ],
        explanation: 'Cleansers stay on skin for under a minute before rinsing down the drain, making straightforward drugstore-style basic cleansers and simple glycerin moisturizers strong foundational buys. Save discretionary care budgets—if desired at all—for concentrated leave-on serums or enjoyable daytime sunscreen textures you happily reapply daily.',
        examples: [
          'Setting Routine Complexity to "Minimal (2–3 steps)" inside RadiantSkincare Profile so generated plans stay uncluttered.',
          'Picking affordable gentle cleanser + lotion while prioritizing comfortable fluid sunscreen.',
        ],
        steps: [
          'Configure fragrance, budget, and complexity preferences in your RadiantSkincare Profile.',
          'Review Skincare Plan recommendations filtered automatically around your rules.',
          'Drop steps you dread using consistently in favor of sustainable swaps.',
        ],
        mistakes: [
          'Buying ultra-luxury rinse-off cleansers hoping extra cost delivers magical anti-aging results.',
          'Forcing a 7-step evening checklist onto a schedule that leaves only two calm minutes.',
        ],
        precautions: 'Higher price tags never guarantee non-irritating formulas; always read full ingredient declarations.',
        takeaways: [
          'A simple routine you enjoy outperforms a complex luxury routine gathering dust.',
          'Invest consistency first in comfortable sunscreen and gentle moisturizer.',
        ],
        related: ['Budget-Conscious Selection', 'Skincare Plan Builder'],
        sourceIds: ['aad-healthier-skin', 'fda-cosmeceutical'],
      }),
      L('ampm-101-adapting', 'Troubleshooting Routine Hiccups Without Panic', {
        intro: 'New flaking, sticky afternoon shine, or white-cast residue does not mean giving up on skincare—small adjustments fix most practical hiccups quickly.',
        objectives: [
          'Identify texture pilling vs dryness vs heaviness.',
          'Perform one targeted tweak at a time cleanly.',
          'Sync updates neatly inside Routine Studio.',
        ],
        explanation: 'If morning moisturizer balls up ("pills") under sunscreen, cutting back one thick cream or letting layers settle for two minutes usually fixes the friction. If cheeks feel pulled dry only in winter, swap lotion upward to cream rather than abandoning cleansing or SPF. Calmly diagnosing physical texture friction saves money and confusion.',
        examples: [
          'Dropping a silicone-rich daytime serum that pilled under sunscreen down to evening use instead.',
          'Reducing frequency of foaming cleanser to evening-only when dry cheek tightness begins.',
        ],
        steps: [
          'Pinpoint whether friction feels sticky, tight, shiny, or pilling.',
          'Adjust either quantity, drying pause, or step frequency first.',
          'Test adjusted routine calmly for 7–10 days.',
        ],
        mistakes: [
          'Scrapping all five bottles in frustration after one pilling morning.',
          'Adding extra mists hoping sticky sunscreen disappears.',
        ],
        precautions: 'Distinguish cosmetic pilling from skin flaking/peeling; if skin itself is actively peeling, halt actives.',
        takeaways: [
          'Application order, quantities, and pause timing solve many cosmetic fit issues free of charge.',
          'Iterate calmly one variable at a time.',
        ],
        related: ['Routine Studio', 'Layering & Pilling'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      title: 'AM & PM Routines Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which routine priority defines morning (AM) skincare?',
          options: [
            'Lightweight hydration and broad-spectrum UV protection',
            'Heavy sticky occlusives followed by strong peeling acids',
            'Skipping sunscreen altogether indoors',
          ],
          correctOptionIndex: 0,
          explanation: 'Daytime skincare centers on breathable comfort and protecting skin from UV exposure.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Should you wash away sunscreen every night before sleeping?',
          options: [
            'No, leaving SPF on overnight protects pillowcases',
            'Yes, gentle evening cleansing removes sunscreen filters, sweat, and surface debris cleanly',
            'Only once per week',
          ],
          correctOptionIndex: 1,
          explanation: 'Gentle evening cleansing clears UV filters and daily buildup comfortably before moisturizing.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'What is a practical morning cleanse option for noticeably dry skin in cold weather?',
          options: [
            'Vigorous scrub washing twice with hot water',
            'Gentle lukewarm water rinse before moisturizing and applying sunscreen',
            'No moisturizing at all',
          ],
          correctOptionIndex: 1,
          explanation: 'Dry morning skin often benefits from mild water rinsing while keeping full gentle cleansing for evening.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Where should a moisturizer sit relative to broad-spectrum daytime sunscreen?',
          options: [
            'Applied smoothly before sunscreen (sunscreen finishes as final skincare layer)',
            'Mixed together into one palm dollop before spreading',
            'Rubbed vigorously on top of already-set sunscreen',
          ],
          correctOptionIndex: 0,
          explanation: 'Never dilute sunscreen in your palm; allow moisturizer to settle briefly, then layer an even film of SPF on top.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Why might spending less on simple gentle cleansers while focusing budget on pleasant sunscreen be smart for cost-conscious shoppers?',
          options: [
            'Cleansers rinse off quickly, whereas enjoyable sunscreen textures boost consistent daily UV protection',
            'Expensive cleansers legally qualify as antibiotics',
            'Budget cleansers never contain surfactants',
          ],
          correctOptionIndex: 0,
          explanation: 'Short-contact wash formulas perform simply, whereas wearable daytime SPF encourages consistent daily habits.',
        },
      ],
    },
  },
  {
    courseCode: 'sunscreen-and-concern-basics',
    academy: 'skincare',
    category: 'Sun Protection & Concerns',
    difficulty: 'intermediate',
    title: 'Sunscreen Fundamentals & Common Cosmetic Concerns',
    summary: 'Apply broad-spectrum SPF effectively every day and understand common non-medical skin concerns like uneven tone, dullness, and surface texture.',
    objectives: [
      'Explain UVA vs UVB rays, SPF protection levels, and proper application amounts.',
      'Reapply sunscreen practically outdoors and indoors near sunlit windows.',
      'Approach common cosmetic skin concerns calmly without unrealistic medical promises.',
    ],
    prerequisites: ['skincare-fundamentals'],
    relatedCourses: ['sunscreen-labels-spf-guide', 'vitamin-c-and-antioxidants'],
    tags: ['sunscreen', 'spf', 'concerns', 'uneven tone', 'texture'],
    sourceIds: ['aad-sunscreen-faqs', 'fda-sunscreen', 'medlineplus-sun'],
    lessons: [
      L('spf-101-uva-uvb', 'UVA vs. UVB & Why Broad-Spectrum Matters', {
        intro: 'Sunlight carries invisible ultraviolet rays year-round—even through light clouds and bright office windows—calling for broad-spectrum coverage.',
        objectives: [
          'Distinguish UVB (burning rays) from UVA (photoaging rays).',
          'Know what "Broad Spectrum" certifies on labels.',
          'Recognize year-round UV exposure beyond beach days.',
        ],
        explanation: 'UVB rays drive immediate sunburn primarily during midday sunshine, whereas longer-wavelength UVA rays penetrate glass windows and clouds more readily, contributing over years to visible premature skin aging, fine wrinkles, and darkened uneven patches. A product marked Broad Spectrum SPF 30 or higher passes standardized testing demonstrating protection across both UVA and UVB ranges.',
        examples: [
          'Wearing broad-spectrum SPF 30 on overcast commuting mornings or while sitting beside sunny home office windows.',
          'Noticing uneven hyperpigmentation lingers longer when UVA protection is skipped in winter.',
        ],
        steps: [
          'Check every daytime sunscreen label explicitly for the words "Broad Spectrum."',
          'Select SPF 30 or higher per dermatological baseline guidelines.',
          'Store sunscreen away from glove-box car heat so active UV filters stay stable.',
        ],
        mistakes: [
          'Applying sunscreen strictly on blazing August pool afternoons.',
          'Assuming SPF 15 inside a lightly dotted cream covers prolonged outdoor glare.',
        ],
        precautions: 'Sunscreen complements—never replaces—shade, broad-brimmed hats, UV sunglasses, and protective clothing.',
        takeaways: [
          'Broad Spectrum shields both burning UVB and deeper-reaching UVA wavelengths.',
          'Year-round consistency protects cosmetic clarity and long-term skin health.',
        ],
        related: ['Sunscreen Labels & SPF Math', 'Drug vs Cosmetic Regulations'],
        sourceIds: ['aad-sunscreen-faqs', 'medlineplus-sun'],
      }),
      L('spf-101-application', 'How Much to Apply & Reapplication Timing', {
        intro: 'Even an SPF 50 bottle delivers a fraction of its labeled protection when spread in a razor-thin whisper across the cheeks.',
        objectives: [
          'Use practical generous amounts for face, ears, and neck.',
          'Time application 15 minutes before stepping outdoors.',
          'Reapply every two hours outdoors or right after sweating/swimming.',
        ],
        explanation: 'FDA and AAD guidance note that SPF laboratory testing coats skin evenly at generous thickness—about two milligrams per square centimeter, roughly two finger-lengths across the face and neck, or one ounce (shot glass) for exposed body skin. Apply 15 minutes prior to sun exposure so filters form a continuous uniform layer, and reapply every two hours outdoors or after swimming and towel drying.',
        examples: [
          'Using the "two-finger length" guide across face, hairline, ears, and front/back neck.',
          'Reapplying a light fluid SPF before a sunny afternoon walk after wearing morning sunscreen since 8 AM.',
        ],
        steps: [
          'Dispense adequate product so skin receives an even continuous coat without patchy gaps.',
          'Coat overlooked zones: eyelids carefully (avoiding sting), ears, hairline, and neck.',
          'Reapply every two hours during extended outdoor exposure or post-towel drying.',
        ],
        mistakes: [
          'Dot-tapping two tiny lentil drops of sunscreen and calling SPF 50 covered.',
          'Forgetting ears, lips (SPF lip balm), and the back of the neck outdoors.',
        ],
        precautions: 'Follow product age warnings carefully; consult pediatricians before using sunscreen on infants under 6 months.',
        takeaways: [
          'Coverage quantity and uniform spreading matter enormously to real SPF performance.',
          'Reapplication maintains reliable shields outdoors.',
        ],
        related: ['Sunscreen Filters', 'Daily Schedule Habits'],
        sourceIds: ['fda-sunscreen', 'aad-sunscreen-faqs'],
      }),
      L('spf-101-concerns-tone', 'Uneven Skin Tone, Dullness & Hyperpigmentation Look', {
        intro: 'Lingering dark marks after past blemishes or patchy sun-darkened spots rank among the most common everyday cosmetic goals—yet patience and UV protection do the quiet heavy lifting.',
        objectives: [
          'Understand why UV light darkens lingering uneven pigment spots.',
          'Connect surface dullness to dry corneocytes vs uneven pigment.',
          'Explore gentle cosmetic support alongside SPF.',
        ],
        explanation: 'Surface dullness frequently improves quickly once mild moisturizing smooths dry light-scattering scales. Deeper dark marks left after mild blemishes or sunny days respond slowly because pigment clears only as skin gradually turns over—and any unshielded sunlight immediately re-stimulates pigment appearance. Pairing diligent broad-spectrum sunscreen with soothing brightening agents like niacinamide, licorice, or stable vitamin C supports gradual cosmetic clarity.',
        examples: [
          'Noticing old post-blemish spots fading twice as smoothly once daily SPF 50 + tinted mineral shield blocks window UVA.',
          'Choosing mild lactic acid once weekly + niacinamide rather than burning strong bleaching shortcuts.',
        ],
        steps: [
          'Lock down daily generous broad-spectrum sunscreen before spending on brightening serums.',
          'Hydrate dry flaky areas to boost immediate light reflection calmly.',
          'Introduce one gentle antioxidant or brightening cosmetic slowly.',
        ],
        mistakes: [
          'Using harsh lemon juice or extreme irritating peels that actually darken post-inflammatory marks further.',
          'Checking dark spots daily expecting overnight erasure.',
        ],
        precautions: 'Any rapidly changing, asymmetrically colored, bleeding, or newly suspicious spot must be inspected promptly by a dermatologist—never faded cosmetically.',
        takeaways: [
          'Sunscreen prevents darkening setbacks while gentle brightening cosmetics work gradually.',
          'Never apply unsafe unapproved lightening creams or raw acids.',
        ],
        related: ['When to Seek Professional Care', 'Vitamin C & Antioxidants'],
        sourceIds: ['medlineplus-aging', 'aad-sunscreen-faqs'],
      }),
      L('spf-101-concerns-pores', 'Pore Appearance, Texture & Blackhead-Prone Zones', {
        intro: 'No cosmetic bottle can physically erase or permanently shrink pores—understanding what pores are sets calmer expectations immediately.',
        objectives: [
          'Explain why pore size reflects genetics while appearance shifts with oil and congestion.',
          'Understand sebaceous filaments vs blackheads non-clinically.',
          'Approach visible nose pores gently without abrasive pore strips.',
        ],
        explanation: 'Hair follicle openings ("pores") release sebum and sweat naturally. While genetics sets actual pore structure, accumulated oxidized oil and surface cells stretch pores visually, making them appear larger or darker along the nose and chin. Regular gentle cleansing, oil-balanced hydration, and occasional mild salicylic-acid (BHA) care clear congestion cleanly without ripping delicate skin barriers with harsh pore glue strips.',
        examples: [
          'Using a gentle 1–2% leave-on salicylic cosmetic twice weekly on nose congestion alongside lightweight hydration.',
          'Accepting small nose sebaceous filaments as normal skin anatomy rather than picking skin raw.',
        ],
        steps: [
          'Stop picking or squeezing central facial pores with fingernails.',
          'Check cleansers and heavy facial oils to ensure non-comedogenic fit.',
          'Consider mild infrequent BHA or niacinamide balancing calmly.',
        ],
        mistakes: [
          'Blasting skin with cold ice cubes thinking pores physically snap shut.',
          'Yanking delicate nasal skin repeatedly with sticky glue strips.',
        ],
        precautions: 'Cystic breakouts or scarring acne require evidence-based clinical management rather than cosmetic scrubs.',
        takeaways: [
          'Pores keep skin lubricated—target clean decongested feel, never invisible skinlessness.',
          'Gentle oil balance reduces apparent pore stretch calmly.',
        ],
        related: ['Salicylic Acid Explained', 'Product Matching'],
        sourceIds: ['aad-oily-skin', 'medlineplus-salicylic'],
      }),
      L('spf-101-concern-matching', 'Matching Common Concerns to Safe Non-Branded Categories', {
        intro: 'Turning knowledge into calm action means connecting concerns cleanly to appropriate product categories without chasing miracle claims.',
        objectives: [
          'Map cosmetic concerns like dryness, shine, redness tendency, and dullness to functional categories.',
          'Combine profile preferences honestly inside RadiantSkincare.',
          'Avoid addressing five conflicting concerns simultaneously.',
        ],
        explanation: 'When several concerns show up at once—such as T-zone shine, mild redness, and dry spots—stacking five strong treatment serums overwhelms the barrier instantly. Prioritize foundational calm first (dryness/barrier comfort and SPF), then pick one primary cosmetic focus (for instance mild niacinamide for shine + uneven tone support) before adjusting anything else.',
        examples: [
          'Pairing Hydrating Essence + Ceramide Moisturizer first when feeling dull + sensitive simultaneously.',
          'Selecting non-branded category matches in Product Explorer rather than buying branded dupes impulsively.',
        ],
        steps: [
          'Rank your top one or two comfort priorities right now.',
          'Filter RadiantSkincare Product Explorer by skin type, concern, and fragrance preference.',
          'Track skin comfort for 3 weeks before adding a secondary concern product.',
        ],
        mistakes: [
          'Targeting pores, dullness, fine lines, dryness, and oiliness on day one with five concentrated serums.',
          'Confusing medical treatments with cosmetic self-care products.',
        ],
        precautions: 'Persistent acne, eczema, melasma, or psoriasis require clinical guidance alongside gentle skincare.',
        takeaways: [
          'Solve barrier comfort and UV defense first, then address one primary cosmetic priority at a time.',
          'Focused routines deliver clearer insights and calmer skin.',
        ],
        related: ['Product Categories', 'Priority Setting'],
        sourceIds: ['aad-basic-care', 'fda-cosmetic-vs-drug'],
      }),
    ],
    quiz: {
      title: 'Sunscreen & Cosmetic Concerns Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which UV label ensures protection against both sunburning UVB and photoaging UVA wavelengths?',
          options: ['Oil-Free only', 'Broad Spectrum (paired with SPF 30+)', 'Waterproof SPF 8'],
          correctOptionIndex: 1,
          explanation: 'Broad Spectrum indicates tested coverage against both UVA and UVB wavelengths.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'When applying broad-spectrum sunscreen before heading outdoors, what habit aligns with FDA/AAD recommendations?',
          options: [
            'Apply generously about 15 minutes beforehand and reapply roughly every two hours outdoors',
            'Use a tiny dot once per morning regardless of swimming',
            'Apply only at sunset',
          ],
          correctOptionIndex: 0,
          explanation: 'Applying generously 15 minutes before sun exposure and reapplying every 2 hours (or post-swim/sweat) sustains protection.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why does skipping daily broad-spectrum sunscreen undermine serums targeting uneven dark spots?',
          options: [
            'Daylight UVA and UVB continue triggering pigment production right through the serum',
            'Sunscreen contains bleaching medicine',
            'Serums evaporate exclusively in darkness',
          ],
          correctOptionIndex: 0,
          explanation: 'Unprotected UV exposure continually stimulates pigment appearance, offsetting gradual brightening support.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Which statement accurately describes facial pores?',
          options: [
            'Pores open and shut like hinges with cold vs hot water',
            'Pore structural size is primarily genetic, though gentle oil/debris management reduces their enlarged appearance',
            'Adhesive nose strips shrink pores permanently',
          ],
          correctOptionIndex: 1,
          explanation: 'Pores lack muscles to open/close; clearing surface congestion helps them look refined without damaging skin.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'If someone has a newly darkened, asymmetrical, or bleeding skin spot, what is the appropriate response?',
          options: [
            'Test brightening vitamin C serums for two months first',
            'Promptly have the lesion examined by a qualified dermatologist or physician',
            'Scrub it weekly with glycolic peel pads',
          ],
          correctOptionIndex: 1,
          explanation: 'Changing or bleeding skin spots require prompt medical evaluation rather than cosmetic products.',
        },
      ],
    },
  },
];

module.exports = RAW_SKINCARE_COURSES.map((c, idx) => buildCourse(c, idx + 1));
