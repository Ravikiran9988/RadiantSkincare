const { buildCourse } = require('./curriculumBuilder');

function L(lessonCode, title, cfg) {
  return { lessonCode, title, estimatedMinutes: 5, ...cfg };
}

const RAW_PRODUCT_COURSES = [
  {
    courseCode: 'product-education',
    academy: 'products',
    category: 'Foundations',
    difficulty: 'beginner',
    featured: true,
    title: 'Evaluating Personal Care Products Honestly',
    summary: 'Decode non-branded formulation references, compare categories without marketing hype, spot missing INCI disclosures, and choose practical staples.',
    overview: 'Product marketing often celebrates hero claims while obscuring basic formulation facts. This foundational course teaches how to evaluate reference formulas by category, texture, missing label details, and personal fit.',
    objectives: [
      'Use non-branded product references to learn formulation categories before shopping.',
      'Spot incomplete or missing INCI disclosure details that limit meaningful comparison.',
      'Focus selection decisions on routine role, comfort, and budget rather than packaging slogans.',
    ],
    prerequisites: [],
    relatedCourses: ['cleanser-formulations-guide', 'moisturizer-textures-guide', 'label-literacy-claims-budget'],
    tags: ['products', 'non-branded', 'labels', 'comparison', 'beginner'],
    sourceIds: ['fda-labeling', 'fda-claims', 'medlineplus-cosmetics'],
    glossary: ['Non-branded Reference', 'Product Category', 'Missing Disclosure'],
    chapters: [
      { title: 'Reading Formulation References Objectively', summary: 'Understanding category roles without brand bias.' },
      { title: 'Evaluating Completeness & Value', summary: 'Checking missing label facts, realistic claims, and budget equivalents.' },
    ],
    lessons: [
      L('prod-101-references', 'How to Use Non-Branded Product References', {
        intro: 'Product reference profiles allow learners to compare formulation categories—such as gentle non-foaming cleansers or ceramide barrier creams—without paying attention to celebrity endorsements or luxury price tags.',
        objectives: [
          'Read formulation summaries by texture, routine step, and supporting ingredient group.',
          'Compare two products sharing the same routine role on equal footing.',
          'Recognize why non-branded references educate better than ad copy.',
        ],
        explanation: 'A non-branded product reference distills a formula into functional traits: routine slot, cleanser or moisturizer base, key humectants or emollients, pH context where stated, fragrance status, and safety notes. By stripping away brand prestige, learners notice that drugstore and high-end lotions often rely on remarkably similar glycerin, dimethicone, and fatty alcohol backbones. Evaluating products structurally helps prevent buying three duplicate serums that serve identical hydration roles in your morning or evening routine.',
        examples: [
          'Comparing an entry-level ceramide lotion and a boutique cream both anchored by glycerin, caprylic triglyceride, and cetearyl alcohol.',
          'Matching a mild glucoside gel cleanser reference to everyday combination skin without chasing trend botanicals.',
        ],
        steps: [
          'Identify which single routine slot (cleanse, treat, moisturize, protect) needs attention.',
          'Read the complete ingredient profile before scanning front-of-box taglines.',
          'Note whether fragrance, volatile alcohol, or strong exfoliants appear near the top or middle.',
          'Compare cost per milliliter alongside container hygiene and closure style.',
        ],
        mistakes: [
          'Collecting multiple products in the same category simply because packaging aesthetics differ.',
          'Assuming a higher price automatically means gentler surfactants or better stability.',
        ],
        precautions: 'Always cross-check a reference formula against your full ingredient sensitivities before trying a physical product on skin or hair.',
        takeaways: [
          'Routine function matters more than brand storytelling.',
          'Non-branded references train objective side-by-side comparison.',
          'Similar base emulsions often perform comparably across price tiers.',
        ],
        related: ['Label Literacy', 'Formulation Textures', 'Budget Swaps'],
        sourceIds: ['fda-labeling', 'medlineplus-cosmetics'],
      }),
      L('prod-101-missing-info', 'Handling Missing Information on Labels', {
        intro: 'Even reputable personal-care products rarely disclose active percentages, exact finished pH, or full fragrance sub-components. Learning what labels omit protects you from misplaced confidence.',
        objectives: [
          'Identify common label omissions such as active percentages and trade-secret fragrance mixes.',
          'Adjust your introduction caution when formulation specifics are undisclosed.',
          'Interpret "not disclosed" honestly rather than inventing best-case assumptions.',
        ],
        explanation: 'Cosmetic regulations in major markets require listing ingredients in descending predominance down to one percent, while grouping aroma components under generic Fragrance or Parfum. Manufacturers rarely publish exact acid percentages, free-acid pH values, or preservative ratios unless choosing voluntary transparency. Treat absent data as a neutral caution signal rather than assuming gentle strength. When percentages or pH remain undisclosed, begin with patch testing and infrequent evening spacing just as you would for a moderately active formula.',
        examples: [
          'An exfoliating toner listing glycolic acid without percentage requires slower trialing than a disclosed two-percent formula.',
          'An opaque reference card marking pH as undisclosed still guides hydration role without guessing acidity.',
        ],
        steps: [
          'Verify whether an item provides full INCI ordering, key percentages, or PAO expiry symbols.',
          'Flag items missing full INCI disclosure before ordering or gifting.',
          'Use conservative trial spacing whenever strength or pH stays unpublished.',
          'Check brand consumer support pages only for direct label specifications.',
        ],
        mistakes: [
          'Assuming "mild" front branding equals low percentage acid or alcohol content.',
          'Trusting social media rumors for exact concentration numbers absent from official packaging.',
        ],
        precautions: 'Skip patch-testing shortcuts when concentration, pH, or full ingredient lists are missing or illegible on consumer labels.',
        takeaways: [
          'Silence on percentage or pH means test cautiously.',
          'Fragrance terms legally condense dozens of volatile aromatic compounds.',
          'Verified product comparisons always note missing fields transparently.',
        ],
        related: ['INCI List Order', 'Patch Testing', 'Product Explorer'],
        sourceIds: ['fda-labeling-guide', 'fda-inci-names'],
      }),
      L('prod-101-role-fit', 'Matching Product Roles to Real Needs', {
        intro: 'Before opening an explorer catalog, ask whether a product solves an actual gap in daily washing, moisture retention, conditioning, or UV protection.',
        objectives: [
          'Map each product to cleanse, condition, hydrate, seal, or protect.',
          'Spot redundant layering such as triple hyaluronic serums under a humectant moisturizer.',
          'Prioritize staples that fit comfort and adherence.',
        ],
        explanation: 'Personal-care routines break down when users stack overlapping bottles instead of completing foundational steps. Two watery humectant essences rarely outperform one comfortable humectant lotion applied to damp skin. Likewise, a gentle shampoo, rinse-out conditioner, and simple sunscreen provide far greater everyday value than specialized impulse mists. Organizing purchases strictly by unmet functional need stretches budgets and reduces irritation risk dramatically.',
        examples: [
          'Replacing two redundant brightening mists with one consistent morning broad-spectrum sunscreen.',
          'Adding a richer evening balm only on dry cheeks while keeping a light lotion elsewhere.',
        ],
        steps: [
          'List products currently sitting on your bathroom shelf by routine role.',
          'Highlight duplicated categories before adding any wish-list purchase.',
          'Finish or retire an open staple before replacing its exact category.',
        ],
        mistakes: [
          'Buying a new category whenever routine boredom hits.',
          'Layering four watery serums while skipping sunscreen or basic moisturizer.',
        ],
        precautions: 'Introducing several newly bought categories together obscures which bottle causes stinging or heaviness.',
        takeaways: [
          'Clear category mapping eliminates expensive shelf clutter.',
          'Every product should hold one clear job.',
        ],
        related: ['My Shelf Tracking', 'Routine Studio', 'Cleansers & Moisturizers'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('prod-101-texture-vehicle', 'Understanding Emulsions, Gels, Serums & Balms', {
        intro: 'The delivery vehicle—gel, fluid serum, oil-in-water lotion, rich cream, or waterless balm—often dictates skin comfort even more than headline ingredients.',
        objectives: [
          'Compare water-rich gels, milky lotions, thick creams, and anhydrous ointments.',
          'Predict spreadability and finish from the first five ingredients.',
          'Select vehicles matched to humidity, hair density, and personal preference.',
        ],
        explanation: 'Formulators build textures by balancing water, humectants, emollient oils or silicones, emulsifiers, and thickeners. Light gels evaporate quickly and deliver a breathable finish prized by oily skin or humid climates. Emulsion lotions blend water droplets in soothing emollients for effortless spreadability. Richer creams raise lipid levels to buffer dry indoor heating, while anhydrous balms slow surface moisture escape without stinging raw skin.',
        examples: [
          'Choosing an oil-free gel moisturizer in monsoon humidity and switching to a lipid cream in dry winter.',
          'Picking a lightweight serum-spray leave-in for fine hair instead of a heavy butter.',
        ],
        steps: [
          'Read the opening three ingredients to judge whether water, silicones, or butters dominate.',
          'Assess climate humidity and indoor heating before choosing cream weight.',
          'Test pea-sized amounts on damp versus dry skin to judge finish.',
        ],
        mistakes: [
          'Judging heaviness solely by jar size rather than lipid concentration.',
          'Using heavy waxes over already congestion-prone oily areas needlessly.',
        ],
        precautions: 'Watch slippery oil-rich balms near bathroom floors or hairlines prone to pillow transfer.',
        takeaways: [
          'Vehicle determines wearability and adherence.',
          'Water-plus-emollient ratio drives cream richness.',
        ],
        related: ['Moisturizer Textures', 'Seasonal Adaptation', 'Hair Weights'],
        sourceIds: ['pmc-emollient', 'aad-dry-skin'],
      }),
      L('prod-101-smart-comparison', 'Comparing Two Formulations Side by Side', {
        intro: 'Side-by-side comparison replaces intuition with structured inspection across INCI composition, irritant triggers, dispensing hygiene, and realistic price per ounce.',
        objectives: [
          'Audit two candidate formulas using identical neutral criteria.',
          'Factor packaging hygiene and stability alongside active highlights.',
          'Make calm, reversible swaps rather than impulsive full-routine overhauls.',
        ],
        explanation: 'A disciplined comparison contrasts five concrete dimensions: routine step match, core solvent and emollient system, notable active or potential sensitizers, packaging protection from air and light, and true unit cost. Airless pumps or squeeze tubes guard unstable antioxidants better than wide-mouth jars exposed daily to damp fingers and oxygen. Calculating cost per 30 milliliters often reveals that modest pharmacy bottles cost a fraction of luxury packaging while sharing virtually identical barrier lipids.',
        examples: [
          'Comparing two vitamin-derived serums where one uses an opaque pump and the other sits in a clear dropper exposed to sunlight.',
          'Swapping an expensive scented cleansing balm for a fragrance-free pharmacy equivalent.',
        ],
        steps: [
          'Line up full ingredient lists from both items.',
          'Check placement of fragrance, essential oils, drying alcohols, and key humectants.',
          'Divide bottle price by milliliters to compare cost fairly.',
          'Pick the simpler, better-packaged option for sensitive routines.',
        ],
        mistakes: [
          'Paying double solely for metallic caps or scented extract blends.',
          'Comparing active serums against basic cleansers across unrelated budgets.',
        ],
        precautions: 'Avoid transferring unstable creams or sunscreens into unlabeled home travel jars, which alters stability and hygiene.',
        takeaways: [
          'Unit pricing, packaging, and simple formulas anchor smart swaps.',
          'Side-by-side tools highlight silent irritants rapidly.',
        ],
        related: ['Product Comparison Tool', 'Label Claims', 'Shelf Expiry'],
        sourceIds: ['fda-labeling', 'fda-shelf-life'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Why is a non-branded product reference valuable when learning personal care?',
          options: [
            'It compares routine role, base texture, and ingredient profile without marketing bias.',
            'It guarantees rapid clinical results for every user.',
            'It replaces reading the full consumer INCI label.',
            'It proves expensive bottles always perform better.',
          ],
          correctOptionIndex: 0,
          explanation: 'Non-branded references strip away brand hype so you can inspect formulation base, texture, and suitability objectively.',
        },
        {
          difficulty: 'beginner',
          prompt: 'If a cosmetic product omits active acid percentage and finished pH on its label, how should you respond?',
          options: [
            'Assume the concentration is gentle and apply twice daily immediately.',
            'Treat the omission cautiously with a patch test and slow initial spacing.',
            'Mix it with another exfoliant to strengthen the formula.',
            'Look only at the front marketing adjective.',
          ],
          correctOptionIndex: 1,
          explanation: 'Unpublished concentration and pH do not indicate low strength; cautious patch testing and slow introduction protect skin comfort.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why can two moisturizers with wildly different retail prices feel surprisingly similar on skin?',
          options: [
            'Both may rely on similar core humectant and emollient backbones like glycerin and fatty alcohols.',
            'Expensive creams legally cannot use water as a base.',
            'Packaging scent controls skin barrier hydration.',
            'Cosmetic labels reverse order in luxury tiers.',
          ],
          correctOptionIndex: 0,
          explanation: 'Entry-level and prestige emulsions frequently share foundational water, glycerin, dimethicone, and fatty alcohol architectures.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which packaging trait best helps protect light- and oxygen-sensitive formulas?',
          options: [
            'Clear wide-mouth glass jars stored on sunny windowsills.',
            'Opaque tubes or airless pumps kept away from steam.',
            'Decanting sunscreen into open metal bowls.',
            'Leaving dropper caps loose to let formulas breathe.',
          ],
          correctOptionIndex: 1,
          explanation: 'Opaque tubes and airless dispensers limit air exposure, UV light degradation, and repeated finger contamination.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What is the smartest first check before buying a fifth serum in Product Explorer?',
          options: [
            'Check whether its routine slot is already duplicated by products sitting on your shelf.',
            'Buy two bottles immediately so you never run out.',
            'Ignore moisturizer and wash with serum instead.',
            'Pick whichever formula lists the longest extract paragraph.',
          ],
          correctOptionIndex: 0,
          explanation: 'Auditing current shelf roles prevents redundant hydration steps and reduces potential additive irritation.',
        },
      ],
    },
  },
  {
    courseCode: 'cleanser-formulations-guide',
    academy: 'products',
    category: 'Facial Cleansers',
    difficulty: 'beginner',
    featured: false,
    title: 'Cleanser Formulations: Gels, Creams & Balms',
    summary: 'Compare foaming gels, non-foaming cream washes, micellar waters, and oil cleansers to remove daytime buildup without tightness.',
    overview: 'Cleansers only stay on skin briefly, yet overly harsh washing causes lasting dryness and barrier discomfort. Explore cleanser architectures and match rinse strength to your routine.',
    objectives: [
      'Contrast anionic foaming gels, amphoteric mild cleansers, and milky cream washes.',
      'Know when two-step oil/balm cleansing helps versus when a single wash suffices.',
      'Test post-wash comfort two minutes after drying.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['surfactants-and-cleansers', 'moisturizer-textures-guide'],
    tags: ['cleanser', 'surfactants', 'face wash', 'micellar', 'oil cleanser'],
    sourceIds: ['aad-face-washing', 'fda-cosmetic-vs-drug', 'medlineplus-cosmetics'],
    glossary: ['Cream Cleanser', 'Gel Wash', 'Micellar Solution', 'Oil Balm'],
    chapters: [
      { title: 'Water-Based Cleanser Textures', summary: 'Foaming gels versus soothing creamy washes.' },
      { title: 'Oil Cleansers, Micellar Waters & Technique', summary: 'Dissolving sunscreen and waterproof layers without scrubbing.' },
    ],
    lessons: [
      L('cleanser-gel-foaming', 'Foaming & Gel Cleansers for Balanced Oil Control', {
        intro: 'Gel cleansers range from airy low-foam glucosides to dense foaming sulfate blends. Understanding their surfactant blend stops oily skin from over-stripping.',
        objectives: [
          'Distinguish harsh sulfate foam from milder amino-acid and glucoside gels.',
          'Recognize rebound surface shine caused by squeaky-clean over-washing.',
          'Pair foaming gels with appropriate lukewarm rinsing.',
        ],
        explanation: 'Many people with shiny T-zones instinctively chase dense bubbles, believing heavy foam guarantees deeper pore cleanliness. Strong anionic detergents like sodium lauryl sulfate strip both unwanted surface sebum and essential barrier lipids, leaving skin tight followed by aggravated sensitivity. Modern mild gel cleansers blend cocamidopropyl betaine, decyl glucoside, or sodium cocoyl glycinate with glycerin so foam lifts excess oil gently while leaving skin supple after rinsing.',
        examples: [
          'Switching from a squeaky bar soap to a glycerin-rich amino-acid gel wash to soothe midday tightness.',
          'Using foaming gel solely at night and a plain water rinse on dry cheeks in the morning.',
        ],
        steps: [
          'Emulsify a dime-sized dot of gel with lukewarm water between clean palms.',
          'Massage lightly for 20 to 30 seconds without stretching skin.',
          'Rinse thoroughly along the hairline and jawline before patting damp.',
        ],
        mistakes: [
          'Treating tight squeaky skin as proof of effective cleansing.',
          'Washing more than twice daily after routine sweat without replenishing moisturizer.',
        ],
        precautions: 'Stop any cleanser that makes facial skin sting, flush, or feel papery five minutes after drying.',
        takeaways: [
          'Gentle bubble formation depends on mild amphoteric or non-ionic surfactants.',
          'Clean skin feels comfortable, never tight or dry.',
        ],
        related: ['Surfactants Explained', 'Oily vs Dehydrated Skin'],
        sourceIds: ['aad-face-washing', 'aad-oily-skin'],
      }),
      L('cleanser-cream-milky', 'Non-Foaming Cream & Lotion Cleansers', {
        intro: 'Cream cleansers replace big lather with conditioning emollients and light emulsifiers tailored to dry, mature, or cold-weather skin.',
        objectives: [
          'Understand how low-foam lotions lift grime through oil-in-water emulsification.',
          'Identify fatty alcohols like cetearyl alcohol working harmoniously in gentle washes.',
          'Rinse cream cleansers cleanly so residue never feels film-heavy.',
        ],
        explanation: 'Non-foaming lotion and cream cleansers look almost like lightweight moisturizers because they rely on fatty alcohols, glyceryl stearates, glycerin, and subtle non-ionic surfactants rather than aggressive lathering detergents. As you massage them onto damp skin, lipid components bind lightly to daytime debris and wipe or rinse clean with lukewarm water. Because they disturb surface ceramides minimally, dry and sensitive routines benefit noticeably when cold wind or actives increase flaking risk.',
        examples: [
          'A cetyl-alcohol milk wash calming stinging cheeks when starting winter moisturizer habits.',
          'Skipping foamy morning soap in favor of a 15-second cream cleanse.',
        ],
        steps: [
          'Apply cream cleanser onto damp skin in gentle circular strokes.',
          'Take an extra ten seconds with clean lukewarm water to remove all emulsified cream.',
          'Check hairline and nose creases so no filmy cleanser remains.',
        ],
        mistakes: [
          'Assuming no foam equals no cleaning.',
          'Under-rinsing dense lotion cleansers and confusing leftover residue with clogged skin.',
        ],
        precautions: 'Cream cleansers alone may need a prior oil step if wearing heavy water-resistant mineral sunscreen or stage makeup.',
        takeaways: [
          'Absence of foam reflects milder lipid preservation, not weak hygiene.',
          'Thorough rinsing keeps non-foaming washes fresh.',
        ],
        related: ['Dry Skin Tips', 'Barrier Lipids', 'Evening Cleanup'],
        sourceIds: ['aad-face-washing', 'aad-dry-skin'],
      }),
      L('cleanser-oil-balm', 'Oil Cleansers & Emulsifying Balms Explained', {
        intro: 'Water-resistant sunscreens and long-wear cosmetics resist pure water washing. Emulsifying oils dissolve lipid layers effortlessly and turn milky when rinsed.',
        objectives: [
          'Explain why "like dissolves like" lifts waterproof filters gently.',
          'Recognize true emulsifying oils versus straight kitchen oils.',
          'Decide when double cleansing helps versus when it adds needless friction.',
        ],
        explanation: 'Formulated cleansing oils and solid balms combine lightweight esters or plant oils with food- and cosmetic-grade emulsifiers like polysorbates or PEG-20 glyceryl triisostearate. Applied onto dry skin first, they melt water-resistant zinc oxide films, foundation waxes, and hardened sebum without scrubbing cotton pads across delicate skin. Adding lukewarm water turns the oil white so everything slips away cleanly, optionally followed by a mild gel cleanser only when needed.',
        examples: [
          'Melting thick water-resistant beach sunscreen in 30 seconds before a mild rinse.',
          'Skipping evening oil cleansing on minimal sunscreen-free indoor days to keep steps quick.',
        ],
        steps: [
          'Warm a nickel-sized amount of emulsifying balm between completely dry hands.',
          'Smooth lightly across dry skin for 20 seconds without aggressive rubbing.',
          'Splash lukewarm water so the mixture turns milky, then rinse cleanly.',
        ],
        mistakes: [
          'Using straight coconut or olive oil without emulsifiers and leaving waxy coats behind.',
          'Massaging oil cleansers aggressively for five minutes hoping to extract pores mechanically.',
        ],
        precautions: 'Keep heavy oil washes away from eyes if vision films annoyingly, and inspect for fragrant essential oils around eyelids.',
        takeaways: [
          'True cleansing oils contain emulsifiers that rinse clean with water.',
          'Double cleansing is an option for heavy buildup, not a mandatory rule.',
        ],
        related: ['Sunscreen Removal', 'Evening Routines'],
        sourceIds: ['aad-face-washing', 'medlineplus-cosmetics'],
      }),
      L('cleanser-micellar-wipes', 'Micellar Waters & Disposable Wipes Compared', {
        intro: 'Micellar water offers handy travel convenience, whereas rough pre-moistened wipes often drag and leave detergent films behind.',
        objectives: [
          'Understand microscopic micelles lifting makeup softly with minimal tugging.',
          'Explain why rinsing after micellar water improves comfort for sensitive users.',
          'Minimize physical friction compared to stiff disposable wipes.',
        ],
        explanation: 'Micellar solutions suspend tiny clusters of mild surfactant molecules inside purified water with humectants. Pressed gently onto skin via a soft reusable pad, micelles attract surface oil and pigment. However, unlike rinse-off cleansers, micellar detergents remain on skin if not followed by water, which occasionally irritates sensitive eyelids or rosacea-prone cheeks. Stiff textured wipes amplify both chemical residue and physical scraping across delicate facial skin.',
        examples: [
          'Using micellar water to pre-loosen eye makeup before rinsing with lukewarm water.',
          'Packing travel-sized cream cleanser instead of abrasive wipes on flights.',
        ],
        steps: [
          'Soak a soft cotton or reusable microfiber round with micellar water.',
          'Hold gently over lids for five seconds before wiping softly outward.',
          'Finish with a splash of lukewarm water or a regular night cleanser.',
        ],
        mistakes: [
          'Scrubbing stiff makeup wipes vigorously around thin under-eye skin.',
          'Leaving foaming micellar surfactants un-rinsed overnight on reactive skin.',
        ],
        precautions: 'Avoid fragrance-heavy wipes when eyes water easily or cheeks flush after friction.',
        takeaways: [
          'Micellar solutions work best as an initial step or occasional rinse-after helper.',
          'Gentle touch beats mechanical wiping.',
        ],
        related: ['Eye Makeup Safety', 'Travel Skincare'],
        sourceIds: ['aad-face-washing', 'aad-healthier-skin'],
      }),
      L('cleanser-ph-testing', 'Checking Cleansers Without Fancy Strips or Guesswork', {
        intro: 'Forget hunting expensive lab pH meters at home—your skin gives a clear comfort check just ten minutes after cleansing and drying.',
        objectives: [
          'Distinguish true skin cleansing comfort from tight post-wash dehydration.',
          'Understand why true soap bars differ chemically from modern synthetic bars.',
          'Pick gentle rinses across changing seasons.',
        ],
        explanation: 'Traditional alkaline soap bars sit around pH 9 to 10, swelling outer skin proteins and dissolving protective lipids quickly. Most modern liquid cleansers and synthetic syndet bars formulate near neutral or mildly acidic skin levels so proteins remain calm. After gentle pat-drying, pause two minutes before putting on cream: well-matched cleansers leave skin calm, soft, and balanced rather than chalky, stretched, or itching around smile lines.',
        examples: [
          'Traditional lye body soap stinging dry winter shins compared against a mild syndet wash.',
          'Checking comfort on cheeks after switching cleansers for one calm week.',
        ],
        steps: [
          'Cleanse as usual with lukewarm water for 30 seconds.',
          'Pat dry with a soft towel and wait two to five minutes before applying moisturizer.',
          'Note whether skin feels neutral, subtly soft, tight, or flaky.',
        ],
        mistakes: [
          'Using hot shower water while judging whether a facial cleanser itself is drying.',
          'Waiting for visible peeling instead of noticing subtle post-wash tightness.',
        ],
        precautions: 'Note water temperature and indoor winter air before blaming a gentle wash unnecessarily.',
        takeaways: [
          'Post-wash feel provides real, zero-cost feedback.',
          'Synthetic cleansers respect skin comfort far better than traditional harsh soaps.',
        ],
        related: ['Skin Barrier Support', 'Washing Habits'],
        sourceIds: ['aad-face-washing', 'fda-cosmetic-vs-drug'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which skin signal immediately after drying usually means a cleanser is overly stripping?',
          options: [
            'Skin feels tight, stiff, or squeaky around cheeks and smile lines.',
            'Skin feels comfortable, neutral, and calm.',
            'Water beads softly off forehead skin.',
            'No dense soap bubbles formed during washing.',
          ],
          correctOptionIndex: 0,
          explanation: 'Tightness and squeaky friction indicate removed surface lipids rather than better cleanliness.',
        },
        {
          difficulty: 'beginner',
          prompt: 'How do true oil cleansers wash clean with lukewarm water instead of coating the sink?',
          options: [
            'They combine cleansing oils with added cosmetic emulsifiers that turn milky with water.',
            'They use boiling water to melt grease.',
            'They contain zero oil ingredients at all.',
            'They evaporate completely within three seconds.',
          ],
          correctOptionIndex: 0,
          explanation: 'Emulsifiers allow cleansing oils to dissolve lipophilic sunscreen first, then disperse effortlessly when water is splashed.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why is rinsing with plain water recommended after using micellar water on sensitive eyes or cheeks?',
          options: [
            'Remaining surfactant film left un-rinsed can irritate sensitive skin overnight.',
            'Water activates color dyes inside micelles.',
            'Micellar water evaporates only in sunlight.',
            'Rinsing changes water into a thick moisturizer.',
          ],
          correctOptionIndex: 0,
          explanation: 'Removing residual cleansing surfactants reduces low-grade irritation for sensitive routines.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What separates a gentle syndet cleanser bar from traditional alkaline soap?',
          options: [
            'Syndet bars use milder synthetic surfactants buffered closer to neutral skin pH.',
            'Traditional soaps never touch surface sebum.',
            'Syndet bars contain only coarse sand.',
            'Traditional soaps always remain liquid.',
          ],
          correctOptionIndex: 0,
          explanation: 'Synthetic detergent (syndet) bars preserve outer barrier proteins and lipids much more gently than alkaline soap bars.',
        },
        {
          difficulty: 'advanced',
          prompt: 'When is skipping double cleansing completely sensible at night?',
          options: [
            'When you wore minimal indoor layers that rinse effortlessly with one mild water-based wash.',
            'When wearing thick water-resistant mineral sunscreen and waterproof mascara.',
            'After painting theatrical grease makeup.',
            'When rinsing solely with ice-cold water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Routine double cleansing isn’t compulsory on light bare-skin days; reducing unnecessary washing prevents dryness.',
        },
      ],
    },
  },
  {
    courseCode: 'moisturizer-textures-guide',
    academy: 'products',
    category: 'Moisturizers',
    difficulty: 'beginner',
    featured: false,
    title: 'Moisturizer Textures: Lotions, Gels & Creams',
    summary: 'Select oil-free gels, balanced fluid lotions, barrier-rich creams, or sealing balms for facial zones, humidity levels, and seasonal comfort.',
    overview: 'Not every skin area needs the same weight. Learn how humectant gels, light lotions, ceramide creams, and occlusive balms behave so you hydrate without greasiness or parched zones.',
    objectives: [
      'Match water-gel, fluid lotion, cream, and balm viscosities to climate and comfort.',
      'Combine two light layers on combination cheeks and T-zones cleanly.',
      'Apply moisturizers onto slightly damp skin for noticeable softening.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['humectants-hydration-science', 'emollients-and-occlusives', 'seasonal-climate-care-adaptation'],
    tags: ['moisturizer', 'gel', 'cream', 'balm', 'hydration'],
    sourceIds: ['aad-dry-skin', 'pmc-emollient', 'pmc-ceramides'],
    glossary: ['Gel-Cream', 'Fluid Lotion', 'Barrier Cream', 'Occlusive Balm'],
    chapters: [
      { title: 'Weight Spectrum & Feel', summary: 'From watery gels to cushioned winter barrier creams.' },
      { title: 'Application Timing & Zone Layering', summary: 'Damp application and multi-zone balancing.' },
    ],
    lessons: [
      L('moist-gel-oilfree', 'Water-Gels & Oil-Free Emulsions for Humid Comfort', {
        intro: 'Gel moisturizers deliver cool hydration using glycerin, hyaluronic acid, and lightweight polymers without heavy wax or butter buildup.',
        objectives: [
          'Understand why watery gels suit oily T-zones or muggy summer climates.',
          'Spot lightweight silicones that glide cleanly without chalkiness.',
          'Recognize when pure gel needs a subtle emollient seal in dry rooms.',
        ],
        explanation: 'Water-gel formulas feel airy because water and humectants sit near the top of the ingredient deck alongside soothing glycols and light silicones like dimethicone. When humidity is high, humectants draw comfortable softness effortlessly with zero greasy shine. In bone-dry air-conditioned offices, however, very thin water gels with zero emollient lipids may evaporate quickly, making a light fluid lotion feel noticeably longer-lasting.',
        examples: [
          'Using a cooling panthenol-glycerin gel every humid summer morning before sunscreen.',
          'Adding two drops of a simple lipid lotion over dry cheeks in winter while keeping gel on the nose.',
        ],
        steps: [
          'Smooth a pea-sized drop of gel across clean damp skin.',
          'Allow thirty seconds for polymers to settle smoothly before sunscreen.',
          'Assess skin comfort two hours later; upgrade weight if tightness returns.',
        ],
        mistakes: [
          'Expecting weightless water gels alone to repair severe chapped winter cracking.',
          'Piling thick coats of polymer gel until sunscreen pills into flakes.',
        ],
        precautions: 'Check fragrance and denatured alcohol levels in overly cooling gel-creams if cheeks redden easily.',
        takeaways: [
          'Gels shine in heat, oiliness, and daytime layering.',
          'Ultra-dry air often prefers added emollient lipids.',
        ],
        related: ['Humectants Science', 'Combination Care'],
        sourceIds: ['aad-oily-skin', 'aad-dry-skin'],
      }),
      L('moist-lotion-fluid', 'Everyday Fluid Lotions: The Balanced Middle Ground', {
        intro: 'Balanced lotions combine comfortable hydration and light spreading oils, making them effortless year-round staples for normal and combination skin.',
        objectives: [
          'Contrast fluid pump lotions against thick tub creams.',
          'Spot glycerin, squalane, and dimethicone working smoothly in daytime bases.',
          'Layer evenly under makeup or broad-spectrum sunscreen without rolling.',
        ],
        explanation: 'A classic fluid lotion pours easily and blends a generous water phase with moderate skin-softening emollients like squalane, caprylic triglycerides, or dimethicone. It buffers barrier water loss comfortably for most normal, mildly oily, or young combination complexions without occlusive weight. Moreover, sleek pump bottles dispense exact measured amounts cleanly without repeated hand contact.',
        examples: [
          'Using a ceramide-and-glycerin pump lotion for both face and dry hands on minimalist trips.',
          'Adjusting quantity slightly thicker around dry winter smile lines.',
        ],
        steps: [
          'Dispense half a pump of fluid lotion onto fingertips after washing.',
          'Press evenly across cheeks, chin, and neck before drying finishes.',
          'Wait one minute before applying mineral or organic daytime sunscreen.',
        ],
        mistakes: [
          'Assuming pump lotions are exclusively for body care even when fragrance-free.',
          'Slathering three heavy pumps onto an already oily forehead.',
        ],
        precautions: 'Verify facial-weight labels when borrowing fragrance-heavy body lotions containing dense waxes.',
        takeaways: [
          'Fluid lotions serve as adaptable daily anchors across most routines.',
          'Dose adjustment fine-tunes comfort faster than constantly buying jars.',
        ],
        related: ['Three-Step Routines', 'Daytime Layering'],
        sourceIds: ['pmc-emollient', 'aad-basic-care'],
      }),
      L('moist-rich-barrier-creams', 'Barrier Creams, Ceramides & Lipid Cushions', {
        intro: 'Rich barrier creams pair soothing water binders with cholesterol, ceramides, shea butter, or fatty acids to restore calm softness after wind or strong actives.',
        objectives: [
          'Understand how skin-identical lipid blends mimic outer stratum corneum mortar.',
          'Choose night creams cleanly without overloading daytime wear.',
          'Support reactive flaking calmly when weather dries out.',
        ],
        explanation: 'Clinical research evaluating emollient-rich and ceramide-containing moisturizers confirms measurable improvement in surface hydration and decreased transepidermal water loss across dry barrier zones. Rather than sitting strictly oily, balanced lipid creams pair ceramides, fatty alcohols, and cholesterol alongside squalane or plant oils to mend microscopic roughness around flaky cheekbones. Saving rich barrier creams primarily for night allows comfortable sleep repair while lighter fluids handle sunlit hours.',
        examples: [
          'Cushioning flaky cheeks in January with a fragrance-free ceramide cream every evening.',
          'Applying moisturizer ten minutes after dry-weather active spacing.',
        ],
        steps: [
          'Apply onto clean damp evening skin before sleeping in cool dry air.',
          'Concentrate firmer press motions on flaky cheekbone or jawline zones.',
          'Use lighter layers across oilier T-zone panels as needed.',
        ],
        mistakes: [
          'Layering heavy balm creams underneath thick zinc sunscreen and getting daytime pilling.',
          'Assuming oily surface shine automatically means inner skin isn’t tight or dehydrated.',
        ],
        precautions: 'Introduce rich butters gradually across acne-prone chin areas while watching comfort over two weeks.',
        takeaways: [
          'Ceramides, cholesterol, and fatty acids reinforce dry barrier softness.',
          'Evening use avoids heavy daytime shine.',
        ],
        related: ['Ceramides & Barrier Lipids', 'Dry Skin Recovery'],
        sourceIds: ['pmc-ceramides', 'pmc-emollient', 'aad-dry-skin'],
      }),
      L('moist-ointments-slugging', 'Occlusive Balms & Targeted Night Sealing', {
        intro: 'Waterless petrolatum, mineral-oil, or shea balms act like breathable shields over cracked lips, knuckles, or dry windburned patches.',
        objectives: [
          'Differentiate adding water hydration from locking existing moisture underneath.',
          'Apply micro-thin "slugging" coats only over dry areas rather than suffocating full oily zones.',
          'Avoid trapping unwashed irritants or strong exfoliating acids under thick ointments.',
        ],
        explanation: 'Plain petrolatum reduces water evaporation through compromised outer skin dramatically without feeding microbial growth or stinging chapped tissues. Because ointments contain little to no free water, sealing dry skin first with a damp humectant cream dramatically boosts comfort. However, slathering dense occlusives straight over strong retinoids or exfoliating acids amplifies penetration and irritation unpredictably—save targeted sealing solely for calm moisturizing nights.',
        examples: [
          'Sealing dry windburned lips and nasal creases with plain ointment after gentle lotion.',
          'Keeping heavy ointments off congested oil-rich foreheads while nursing dry winter hands.',
        ],
        steps: [
          'Wash skin cleanly and apply a hydrating water-rich cream first.',
          'Warm a grain-of-rice speck of ointment between fingertips.',
          'Tap thinly onto dry patches without smearing thick grease into hairlines.',
        ],
        mistakes: [
          'Slugging thick petrolatum directly over exfoliating acids or retinoid evenings.',
          'Applying dry balm straight over arid un-moisturized parchment expecting extra water.',
        ],
        precautions: 'Never seal potent exfoliants or prescription creams under airtight ointments without explicit clinician guidance.',
        takeaways: [
          'Occlusives lock in moisture applied underneath.',
          'Target only dry skin or lips rather than overloading active routines.',
        ],
        related: ['Cosmetic Safety', 'Lip & Hand Care'],
        sourceIds: ['aad-dry-skin', 'medlineplus-cosmetics'],
      }),
      L('moist-damp-application', 'Timing Application on Damp Skin & Preventing Pilling', {
        intro: 'When a product rolls into tiny gray crumbs on your cheek, blame incompatible silicones, fast over-rubbing, or skipped absorption pauses—rarely defective ingredients.',
        objectives: [
          'Use the golden 60-second damp-skin window after gently blotting.',
          'Prevent pilling when layering watery serums, thick creams, and sunscreen.',
          'Adjust quantity rather than blaming harmless polymers.',
        ],
        explanation: 'Applying lotion within one minute after bathing traps gentle residual water inside surface corneocytes. Yet layering heavy carbomer gels too thickly underneath silicone-rich creams or sunscreens causes surface films to roll into pills under quick circular rubbing. Pressing lightly with open palms and waiting 60 seconds between thick gel and sunscreen solves almost every daytime rolling frustration.',
        examples: [
          'Pausing two minutes after gel serum while brushing teeth so sunscreen glides smoothly.',
          'Switching from heavy layered silicone primers to one simple pump lotion.',
        ],
        steps: [
          'Gently blot dripping water after cleansing so skin feels cool and softly damp.',
          'Press one neat moisturizer layer with light sweeping strokes.',
          'Give emulsions sixty seconds to settle cleanly before pressing sunscreen over top.',
        ],
        mistakes: [
          'Rubbing vigorously back and forth across three thick polymer gels without pausing.',
          'Waiting thirty dry minutes in arid air before reaching for cream.',
        ],
        precautions: 'Reserve strict dry-face pauses solely for targeted irritation-prone active steps if following mild retinoid guidance.',
        takeaways: [
          'Damp application locks hydration effectively.',
          'Gentle pressing and sixty-second pauses eliminate annoying product pilling.',
        ],
        related: ['Product Layering', 'Sunscreen Technique'],
        sourceIds: ['aad-dry-skin', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'When does applying everyday facial or body moisturizer usually lock in surface hydration best?',
          options: [
            'Within a minute after patting dry while skin still feels slightly damp.',
            'Two hours after hot air-drying.',
            'Strictly over unwashed oily sunscreen.',
            'Directly over thick waterproof balm.',
          ],
          correctOptionIndex: 0,
          explanation: 'Applying moisturizer on slightly damp skin helps humectants and emollients slow evaporation of clean residual water.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Which moisturizer category typically offers the lightest breathable finish in warm, humid weather?',
          options: [
            'Water-rich gel or oil-free fluid emulsion.',
            'Anhydrous petrolatum ointment.',
            'Pure cocoa butter stick.',
            'Heavy mineral wax balm.',
          ],
          correctOptionIndex: 0,
          explanation: 'Water-gels keep lipid heaviness minimal and suit warm humidity and shiny T-zones comfortably.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why is sealing strong exfoliating acids or retinoids under thick petrolatum ("slugging") discouraged on sensitive skin?',
          options: [
            'Airtight occlusion increases penetration speed and risk of unpredictable irritation.',
            'Petrolatum evaporates water instantly.',
            'Acids neutralize petrolatum into lye soap.',
            'Ointments make creams invisible in dark rooms.',
          ],
          correctOptionIndex: 0,
          explanation: 'Heavy occlusion intensifies surface delivery of potent actives; reserve sealing balms for calm hydrating nights.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What most frequently fixes daytime moisturizer "pilling" under sunscreen?',
          options: [
            'Thinner layers, sixty-second absorption pauses, and gentle pressing motions.',
            'Scrubbing more forcefully back and forth.',
            'Adding three extra carbomer gels underneath.',
            'Switching to boiling rinse water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Allowing water-based polymers to set cleanly before sunscreen stops layers from balling up under friction.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why might a pure humectant water-gel feel surprisingly tight inside dry air-conditioned offices?',
          options: [
            'Minimal emollient or occlusive sealing lets moisture evaporate faster into low-humidity air.',
            'Water-gels always contain alkaline soap.',
            'Humectants block oxygen completely.',
            'Gels instantly strip skin ceramides.',
          ],
          correctOptionIndex: 0,
          explanation: 'Without gentle emollient lipids to cushion water loss, lightweight gels evaporate rapidly in arid indoor air.',
        },
      ],
    },
  },
  {
    courseCode: 'sunscreen-labels-spf-guide',
    academy: 'products',
    category: 'Sun Protection',
    difficulty: 'beginner',
    featured: true,
    title: 'Sunscreen Labels, SPF, Broad Spectrum & Usage',
    summary: 'Interpret SPF numbers, broad-spectrum UVA/UVB protection, mineral vs organic filters, water-resistance clocks, and honest dosage.',
    overview: 'Sunscreen works only when chosen thoughtfully, dosed generously, and worn reliably outdoors. Learn how official FDA and dermatology standards translate label claims into daily habits.',
    objectives: [
      'Explain what SPF 30 versus SPF 50 means alongside Broad Spectrum UVA/UVB coverage.',
      'Compare mineral filters (zinc oxide, titanium dioxide) against organic carbon-based filters.',
      'Measure adequate application coverage and honor 40- or 80-minute water-resistance limits.',
    ],
    prerequisites: [],
    relatedCourses: ['sunscreen-and-concern-basics', 'cosmetic-vs-medical-claims', 'seasonal-climate-care-adaptation'],
    tags: ['sunscreen', 'spf', 'broad-spectrum', 'uva', 'uvb', 'mineral'],
    sourceIds: ['fda-sunscreen', 'aad-sunscreen-faqs', 'medlineplus-sun'],
    glossary: ['SPF Rating', 'Broad Spectrum', 'Mineral Filter', 'Water Resistance'],
    chapters: [
      { title: 'Understanding SPF, UVA & Filter Types', summary: 'Reading official broad-spectrum claims accurately.' },
      { title: 'Proper Dosage, Reapplication & Storage', summary: 'Turning label numbers into consistent daytime sun protection.' },
    ],
    lessons: [
      L('spf-numbers-broad-spectrum', 'SPF Numbers & Why "Broad Spectrum" Matters', {
        intro: 'SPF measures how well a sunscreen filters UVB rays linked to burning, whereas "Broad Spectrum" confirms proportional UVA shielding against invisible deeper rays.',
        objectives: [
          'Distinguish UVB burning rays from UVA rays present through clouds and glass.',
          'Read SPF 30 as the everyday benchmark without chasing illusions of SPF 100 invincibility.',
          'Spot genuine Broad Spectrum wording on product packaging.',
        ],
        explanation: 'Sun Protection Factor primarily quantifies protection against UVB radiation tested under thick standardized lab film conditions. An SPF 30 product applied generously filters roughly 97% of incident UVB rays, while SPF 50 filters about 98%—no formula blocks 100%, and high numbers never authorize staying outdoors recklessly without shade or reapplication. Checking the phrase "Broad Spectrum" alongside SPF 30 or higher confirms tested defense against longer UVA wavelengths that drive premature photoaging and uneven pigment appearance even on overcast days.',
        examples: [
          'Choosing an SPF 30+ Broad Spectrum lotion over an old SPF 15 tanning oil lacking UVA testing.',
          'Wearing Broad Spectrum protection when commuting beside sunny car windows.',
        ],
        steps: [
          'Check packaging explicitly for "Broad Spectrum" paired with "SPF 30" or higher.',
          'Look at active filter tables before trusting cosmetic foundations carrying incidental SPF.',
          'Combine sunscreen with brimmed hats, sunglasses, and midday shade outdoors.',
        ],
        mistakes: [
          'Assuming SPF 60 lasts twice as long before fading outdoors.',
          'Relying on tiny drops of SPF 15 foundation for genuine beach protection.',
        ],
        precautions: 'Sunscreen serves as one shield inside comprehensive sun-safe behavior alongside protective clothing and avoiding peak midday exposure.',
        takeaways: [
          'Broad Spectrum + SPF 30+ covers daily UVA and UVB exposure practically.',
          'High SPF never substitutes for shade or timely reapplication.',
        ],
        related: ['UV Safety Literacy', 'Pigment Care'],
        sourceIds: ['fda-sunscreen', 'aad-sunscreen-faqs'],
      }),
      L('spf-mineral-vs-chemical', 'Mineral vs. Organic (Chemical) UV Filters', {
        intro: 'Both zinc oxide/titanium dioxide mineral formulas and approved organic UV filters shield skin by absorbing and converting UV energy safely; texture and cast separate them.',
        objectives: [
          'Understand both mineral and organic sunscreens shield effectively when used properly.',
          'Choose mineral or tinted zinc blends when stinging eyes or reactive comfort matters.',
          'Pick lightweight organic fluids when avoiding white cast on medium to deep skin tones.',
        ],
        explanation: 'Mineral (inorganic) sunscreens rely on zinc oxide and titanium dioxide, often tinted with iron oxides to minimize chalky cast on rich skin tones and reduce visible-light tint sensitivity. Organic ("chemical") sunscreens blend regulated UV-absorbing molecules like avobenzone, octocrylene, or global modern filters that leave clear, light finishes without white residue. Both types work primarily by absorbing UV photons and releasing harmless trace heat—the best daily sunscreen is the Broad Spectrum formula you genuinely enjoy spreading evenly every morning.',
        examples: [
          'Choosing tinted zinc lotion to shield reactive cheeks cleanly around eyelids.',
          'Selecting a sheer fluid sunscreen free of white streaks on deep brown skin tones.',
        ],
        steps: [
          'Inspect the Active Ingredients box for zinc oxide, titanium dioxide, or organic filters.',
          'Test finish around beard stubble, brows, and deeper skin tones under daylight.',
          'Match eye comfort—keep mineral formulas handy if organic filters sting tearing eyes.',
        ],
        mistakes: [
          'Avoiding effective broad-spectrum organic sunscreens out of unfounded online myths.',
          'Using transparent wipes instead of visible even mineral coats.',
        ],
        precautions: 'Avoid aerosol sunscreen sprays near windy faces; spray into clean hands first before applying away from inhalation.',
        takeaways: [
          'Mineral and organic filters protect cleanly through tested photoprotection.',
          'Choose finishes matched to your skin tone, eye sensitivity, and texture comfort.',
        ],
        related: ['Everyday Sun Habits', 'Label Regulations'],
        sourceIds: ['aad-sunscreen-faqs', 'fda-sunscreen'],
      }),
      L('spf-dosage-application', 'Getting Enough Coverage: The Real Quantity Rule', {
        intro: 'Applying half as much sunscreen as lab tests expect leaves far less than half the printed SPF protection. Simple measurement cues fix under-application effortlessly.',
        objectives: [
          'Estimate realistic facial and neck dosage using the two-finger strip cue.',
          'Remember neglected zones like ears, hairline, lip edges, and backs of hands.',
          'Layer evenly fifteen minutes before direct outdoor sun.',
        ],
        explanation: 'Standardized SPF testing spreads two milligrams per square centimeter—roughly a nickel-to-quarter-sized dollop (or two steady lengths down index and middle fingers) across face and neck, plus about one full ounce (a shot glass) for exposed body surfaces outdoors. Spreading a tiny pea-sized dot across the whole face slashes real-world coverage to single-digit equivalents. Applying cleanly in two calm thin passes ensures full comfort without chalky streaks.',
        examples: [
          'Using two light layers spaced thirty seconds apart so mineral sunscreen blends seamlessly.',
          'Adding Broad Spectrum SPF lip balm onto exposed lower lips before long walks.',
        ],
        steps: [
          'Measure two finger lengths for face, ears, and front neck.',
          'Dot evenly over forehead, cheeks, nose, and chin before gentle smoothing.',
          'Wash hands cleanly if transferring formulas near food, and apply 15 minutes before sun.',
        ],
        mistakes: [
          'Dabbing a single pea-sized drop across face and neck.',
          'Mixing sunscreen straight into liquid foundation inside your palm, diluting film uniformity.',
        ],
        precautions: 'Never mix sunscreen with oils, serums, or liquid makeup in your hand before application; layer sunscreen as a dedicated final step.',
        takeaways: [
          'Real-world SPF depends directly on full even application.',
          'Never dilute sunscreen inside moisturizers or foundations.',
        ],
        related: ['Morning Sequence', 'Outdoor Days'],
        sourceIds: ['aad-sunscreen-faqs', 'medlineplus-sun'],
      }),
      L('spf-reapplication-water', 'Reapplication Clocks & Water-Resistance Reality', {
        intro: 'No cosmetic sunscreen label can legally claim "waterproof" or "sweatproof" anymore. Water resistance strictly buys either 40 or 80 wet minutes.',
        objectives: [
          'Distinguish indoor commuting routines from sweaty outdoor reapplication demands.',
          'Read 40-minute versus 80-minute water-resistance markings honestly.',
          'Practice practical midday reapplication without wrecking comfort.',
        ],
        explanation: 'FDA labeling rules prohibit misleading "waterproof" and "all-day" claims because water, friction, towel drying, and sebum lift protective films continuously. Outdoors, dermatology guidelines recommend reapplying Broad Spectrum sunscreen every two hours, or promptly after towel drying and every 40 or 80 minutes of swimming or heavy sweating per bottle ratings. On calm indoor workdays far from sunbeams, focus primarily on generous morning application and touch-ups before long outdoor errands.',
        examples: [
          'Setting a simple timer every 80 minutes during lakeside swimming and after each towel dry.',
          'Keeping travel sunscreen beside outdoor walking shoes for afternoon park walks.',
        ],
        steps: [
          'Check bottle water-resistance limits before swimming or sport days.',
          'Pat wet skin softly and reapply cleanly after towel contact.',
          'Store open travel tubes inside shaded bags rather than baking hot car gloveboxes.',
        ],
        mistakes: [
          'Assuming one coat at 8 AM holds at the beach until 4 PM.',
          'Storing sunscreen on sunny car dashboards where intense heat separates emulsions.',
        ],
        precautions: 'Discard clumped, foul-smelling, watery, or expired sunscreen immediately; heat degrades active filters prematurely.',
        takeaways: [
          'Zero sunscreens are waterproof; respect 40/80-minute limits and two-hour outdoor reapplication.',
          'Cool shade storage preserves protective uniformity.',
        ],
        related: ['Expiry & PAO', 'Outdoor Protection'],
        sourceIds: ['fda-sunscreen', 'fda-shelf-life'],
      }),
      L('spf-formats-sprays-sticks', 'Lotions vs. Sticks, Sprays & Tinted Sunscreens', {
        intro: 'Stick balms, aerosol sprays, setting powders, and lotions solve very different logistics—yet spray shortcuts often leave invisible sunburned patches.',
        objectives: [
          'Spot why liquid lotions remain the safest everyday primary coat.',
          'Pass sunscreen sticks evenly multiple times per area to hit full coverage.',
          'Keep sprays strictly outdoors away from mouths, pets, and eyes.',
        ],
        explanation: 'Cream and fluid lotions let you see and feel exactly where coverage lands. Wax sunscreen sticks travel neatly in carry-ons and resist dripping into stinging sports eyes, yet require about four gentle passes back and forth per strip of skin to approximate lab thickness. Aerosol mists disperse half their product into wind—always spray close until skin glistens and rub in thoroughly indoors/sheltered, never misting near active faces. Tinted iron-oxide sunscreens combine UV filters with natural color pigments that hide chalky residue and shield against visible light.',
        examples: [
          'Swiping an SPF stick cleanly across ears and eye contours while coating cheeks in lotion.',
          'Skipping loose powder-only SPF as a primary beach layer.',
        ],
        steps: [
          'Build primary morning armor with reliable cream, gel, or fluid lotion.',
          'Use sticks cleanly with four overlapping glides for quick spot top-ups.',
          'Rub aerosol mists thoroughly onto arms rather than relying on dry mist-and-go.',
        ],
        mistakes: [
          'Misting aerosol sunscreen quickly in windy yards without rubbing in.',
          'Using loose mineral powder brushes as sole midday beach defense.',
        ],
        precautions: 'Avoid aerosol inhalation around children and never spray near open flames or lit candles.',
        takeaways: [
          'Lotions anchor reliable base protection; sticks assist neat spot touch-ups.',
          'Sprays must glisten and be rubbed in outdoors away from faces.',
        ],
        related: ['Sunscreen Guide', 'Makeup & SPF'],
        sourceIds: ['aad-sunscreen-faqs', 'fda-sunscreen'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'What does "Broad Spectrum" mean on a regulated sunscreen label?',
          options: [
            'The product protects proportionally against both burning UVB rays and deeper UVA rays.',
            'The product lasts 12 hours indoors without rubbing off.',
            'The formula works strictly on dark hair.',
            'It certifies zero water content.',
          ],
          correctOptionIndex: 0,
          explanation: 'Broad Spectrum testing verifies combined protection across both UVB and UVA wavelengths.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why are terms like "waterproof" and "sweatproof" disallowed on modern compliant sunscreens?',
          options: [
            'All sunscreens gradually wash or rub away; bottles may claim only 40- or 80-minute water resistance.',
            'Cosmetics cannot touch water.',
            'Only mineral sunscreens dissolve in water.',
            'Water permanently locks sunscreen in pores.',
          ],
          correctOptionIndex: 0,
          explanation: 'No sunscreen stays impervious to swimming or toweling forever; regulated clocks indicate 40 or 80 minutes before reapplying.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What happens if you mix sunscreen drops into liquid foundation inside your palm before applying?',
          options: [
            'Diluting uneven filters breaks uniform UV coverage and lowers effective protection.',
            'SPF doubles instantaneously.',
            'Mineral zinc changes into vitamin C.',
            'Reapplication becomes unnecessary.',
          ],
          correctOptionIndex: 0,
          explanation: 'Diluting sunscreen prevents even protective film formation; always apply sunscreen cleanly as its own dedicated step.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why can tinted mineral sunscreens with iron oxides appeal across wider skin tones and sensitive cheeks?',
          options: [
            'Tints counter white zinc cast while adding visible-light shielding.',
            'Iron oxides strip away dead skin like strong acids.',
            'They smell naturally like peppermint.',
            'They work instantly without spreading.',
          ],
          correctOptionIndex: 0,
          explanation: 'Iron oxide tints soften white chalkiness on deeper complexions and assist uneven-tone care against visible light.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Using an SPF stick for touch-ups works best when you:',
          options: [
            'Apply roughly four slow overlapping passes across each area so film thickness suffices.',
            'Tap one faint swipe quickly down the nose bridge.',
            'Warm it over open steam first.',
            'Use it solely underneath thick cream cleanser.',
          ],
          correctOptionIndex: 0,
          explanation: 'Waxy sticks deposit thin layers per pass; overlapping four slow passes gives closer to intended protection.',
        },
      ],
    },
  },
  {
    courseCode: 'serums-essences-toners',
    academy: 'products',
    category: 'Treatments & Liquids',
    difficulty: 'intermediate',
    featured: false,
    title: 'Serums, Essences, Toners & Spot Liquids',
    summary: 'Differentiate watery toners, ferment essences, concentrated dropper serums, and soothing mists—knowing when each adds value or just clutter.',
    overview: 'Liquid skincare steps account for most marketing buzzwords and impulse shelf clutter. Inspect real formulation differences between toners, essences, ampoules, and targeted serums.',
    objectives: [
      'Separate old-school astringent alcohol toners from hydrating modern skin conditioners.',
      'Understand why ampoules and serums differ primarily by marketing rather than chemistry.',
      'Focus liquid budgets on one clearly targeted step at a time.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['niacinamide-explained', 'humectants-hydration-science', 'product-layering-absorption'],
    tags: ['serum', 'toner', 'essence', 'ampoule', 'hydration'],
    sourceIds: ['fda-claims', 'aad-basic-care', 'pmc-niacinamide'],
    glossary: ['Hydrating Toner', 'Essence', 'Serum', 'Ampoule'],
    chapters: [
      { title: 'Liquid Format Families', summary: 'Why toners, essences, and serums overlap heavily.' },
      { title: 'Choosing Concentrated Layers Wisely', summary: 'Matching concentration to calm tolerance.' },
    ],
    lessons: [
      L('liq-toners-astringent', 'Hydrating Toners vs. Old-School Astringents', {
        intro: 'Historically, toners existed to strip leftover alkaline soap scum with drying alcohol. Today, gentle hydrating toners act more like splashed watery lotion.',
        objectives: [
          'Spot stingy astringent alcohol or witch hazel bases quickly.',
          'Read modern humectant toners anchored by glycerin, beta-glucan, or panthenol.',
          'Know whether healthy skin needs a separate toner at all.',
        ],
        explanation: 'Old astringent toners packed denatured alcohol and menthol to give cold tingling tightness—destroying gentle lipids quickly. Modern moisturizing toners omit volatile drying spirits, instead dissolving glycerin, amino acids, or soothing oat extracts inside clean water. While hydrating toners refresh thirsty skin in winter, a good low-pH cleanser followed by cream already leaves balanced skin calm without requiring extra watery bottles.',
        examples: [
          'Skipping alcohol-rich astringent swipes across sensitive cheeks entirely.',
          'Pressing a few drops of soothing glycerin toner gently with fingertips rather than rough cotton pads.',
        ],
        steps: [
          'Check top five toner ingredients for denatured alcohol, menthol, or peppermint.',
          'Dispense watery toners gently into palms instead of soaking wasteful pads unless exfoliating.',
          'Follow swiftly with moisturizer before water flashes away.',
        ],
        mistakes: [
          'Expecting astringent liquids to shrink pore anatomy permanently.',
          'Letting plain water or mist evaporate completely from dry cheeks unsealed.',
        ],
        precautions: 'Exfoliating acid toners belong strictly in sparse evening active slots, never splashed carelessly twice daily.',
        takeaways: [
          'Hydrating toners are completely optional comfort boosters, not compulsory cleaning steps.',
          'Avoid harsh denatured-alcohol tingling astringents.',
        ],
        related: ['Alcohol-Free Labeling', 'Humectants'],
        sourceIds: ['fda-alcohol-free', 'aad-basic-care'],
      }),
      L('liq-essences-ampoules', 'Essences, Ampoules & Boosters: Marketing vs. Reality', {
        intro: 'A skincare shelf can easily carry a toner, essence, booster, serum, and ampoule simultaneously—even when all five share virtually identical soothing water-and-glycol formulas.',
        objectives: [
          'Recognize cosmetic industry nomenclature overlaps across liquid tiers.',
          'Inspect real ingredient differences rather than bottle shapes.',
          'Streamline routines to one effective water layer and one cream.',
        ],
        explanation: 'Unlike pharmaceutical grading, "essence," "ampoule," and "serum" carry zero legal potency threshold under cosmetic regulations. Essences traditionally lean slightly more watery for fast dampening, while serums and ampoules feature thicker hydroxyethylcellulose or silicone drop viscosity to deliver active niacinamide, peptides, or vitamin C cleanly. Always judge concentration by published percentages and INCI position rather than pipette names.',
        examples: [
          'Replacing overlapping glycerin essence and peptide ampoule with one focused niacinamide moisturizer.',
          'Comparing INCI lists of two differently priced dropper serums.',
        ],
        steps: [
          'Line up existing liquid bottles side by side and read ingredients two through six.',
          'Eliminate duplicates sharing mostly water, butylene glycol, and aloe.',
          'Keep just one focused serum addressing one primary cosmetic goal.',
        ],
        mistakes: [
          'Stacking five watery bottles morning and night thinking ten layers act tenfold faster.',
          'Assuming "ampoule" guarantees double clinical active strength.',
        ],
        precautions: 'Stacking multiple fragrance-bearing essences raises cumulative sensitizer load silently.',
        takeaways: [
          'Cosmetic category words carry no fixed concentration guarantees.',
          'Fewer well-chosen bottles keep skin far calmer.',
        ],
        related: ['Label Claims', 'Routine Simplicity'],
        sourceIds: ['fda-claims', 'fda-cosmeceutical'],
      }),
      L('liq-dropper-hygiene', 'Dropper Serums, Stability & Clean Dispensing', {
        intro: 'Glass droppers look laboratory-chic, yet brushing glass pipettes across eyelashes, damp cheeks, and open palms drips contamination straight back into whole bottles.',
        objectives: [
          'Use clean hover-dispensing techniques without touching skin with pipettes.',
          'Protect oxidation-prone L-ascorbic acid serums from air and bright counters.',
          'Spot color darkening or off-smells signaling oxidation.',
        ],
        explanation: 'Every time an open dropper draws air and bacteria back into a water-heavy jar, preservatives must work overtime—and reactive antioxidants like pure vitamin C oxidize rapidly into brown solutions. Hover the glass pipette half an inch above clean open fingertips, squeeze three neat drops without contact, and twist caps shut instantly. Store clear glass bottles inside cool closed cabinets rather than steamy bathroom windows.',
        examples: [
          'Hovering serum drops above palm creases and sealing bottles tightly within ten seconds.',
          'Recycling browned, metallic-smelling vitamin C fluid instead of painting oxidized fluid onto cheeks.',
        ],
        steps: [
          'Wash hands thoroughly before handling open droppers.',
          'Hold pipette clear above skin or palm—never press tip straight onto cheeks.',
          'Store light-sensitive serums upright in cool, dark vanity drawers.',
        ],
        mistakes: [
          'Dragging rubber-tipped glass directly across active blemishes.',
          'Leaving droppers resting loose on countertops while drying hair.',
        ],
        precautions: 'Keep open clear glass antioxidant serums away from warm sunlight and bathroom radiators.',
        takeaways: [
          'Touch-free dropper habits protect preservative balance.',
          'Pump dispensers protect unstable actives better than pipettes.',
        ],
        related: ['Shelf Hygiene', 'Vitamin C Storage'],
        sourceIds: ['fda-testing', 'fda-shelf-life'],
      }),
      L('liq-mists-sprays', 'Facial Mists & Thermal Water: Refresh or Dry Trap?', {
        intro: 'Spritzing fine facial water at a desk feels briefly cooling—yet leaving pure mist drying repeatedly onto bare cheeks can quietly leave skin even thirstier.',
        objectives: [
          'Understand evaporative cooling versus true water-binding moisturization.',
          'Follow misting swiftly with a dab of humectant lotion when air feels parched.',
          'Keep soothing sprays away from eye irritation.',
        ],
        explanation: 'Plain sprayed water lacks emollient barriers to hold droplets inside dry stratum corneum layers. As pure thermal spring water evaporates rapidly inside arid offices or airplane cabins, mild evaporation tension leaves un-sealed skin dry once cool sensation vanishes. Misting works constructively right before smoothing moisturizer onto clean damp skin, or with gentle humectant/lipid mists designed specifically not to evaporate bare.',
        examples: [
          'Spritzing lightly before night cream rather than repeatedly spraying bare cheeks at an air-conditioned desk.',
          'Choosing an unscented spray over rosewater mists packed with fragrance allergens.',
        ],
        steps: [
          'Use plain facial sprays mostly just before smoothing moisturizer on.',
          'Press hands gently over misted lotion to trap moisture cleanly.',
          'Read mist bottles for surprise citrus oils or fragrance oils.',
        ],
        mistakes: [
          'Spraying pure mineral water ten times daily indoors without moisturizer underneath or over.',
          'Spraying stinging fragrance oils close to open eyes.',
        ],
        precautions: 'Keep pressurized mist cans cool and never breathe propellant sprays intentionally.',
        takeaways: [
          'Bare water evaporation cools briefly but adds no lasting lipid cushion.',
          'Follow damp mists promptly with cream or light oil blends.',
        ],
        related: ['Humectants', 'Office Dryness'],
        sourceIds: ['aad-dry-skin', 'fda-fragrances'],
      }),
      L('liq-targeted-spots', 'Targeted Leave-On Gels vs. All-Over Serums', {
        intro: 'Learning where to apply liquid formulas narrowly versus smoothly across your whole face slashes dryness and budget waste.',
        objectives: [
          'Apply strong exfoliants or clay dots solely over oily T-zones or spots.',
          'Apply soothing hydrating serums evenly everywhere moisture helps.',
          'Prevent dry-neck and irritated eyelid drift.',
        ],
        explanation: 'All-over serums exist for gentle hydration, calm comfort, and broad evenness across cheeks and forehead. Stronger spot liquids or concentrated pore-clearing acids belong strictly where congestion sits, leaving thin skin around mouth corners, nostril creases, and eyelids untouched. Spreading soothing plain balm cleanly across delicate lip corners before strong active evenings acts like a simple guard rail.',
        examples: [
          'Keeping targeted 2% salicylic liquids solely on nose and chin while using gentle lotion over dry cheeks.',
          'Protecting eyelid folds and lip edges before evening retinoid use.',
        ],
        steps: [
          'Check instructions to see whether a liquid targets the whole face or small areas.',
          'Protect sensitive eye corners and lips gently beforehand on strong active nights.',
          'Wash excess strong liquid off fingertips before rubbing sleepy eyes.',
        ],
        mistakes: [
          'Slathering harsh drying spot pastes everywhere hoping to prevent future oils.',
          'Forgetting active liquid residue transferred onto fingers and rubbing eyes.',
        ],
        precautions: 'Never layer multiple drying spot liquids concurrently over the same blemish.',
        takeaways: [
          'Targeted application spares delicate dry cheek and eye zones.',
          'Wash fingers cleanly after concentrated active liquids.',
        ],
        related: ['Layering Safety', 'Zone Care'],
        sourceIds: ['medlineplus-salicylic', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'How do modern hydrating toners differ from traditional astringent toners?',
          options: [
            'Hydrating toners skip drying denatured alcohols and add comforting humectants like glycerin.',
            'Hydrating toners boil water on skin surface.',
            'Astringents hydrate barrier lipids gently.',
            'All toners remain mandatory before every cleanser.',
          ],
          correctOptionIndex: 0,
          explanation: 'Modern hydrating toners ditch stripping spirits in favor of soothing water-binding humectants.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Under cosmetic regulations, calling a product an "ampoule" instead of a "serum" guarantees:',
          options: [
            'No standardized legal active concentration difference—always verify full INCI and disclosed %.',
            'Triple FDA prescription testing.',
            'Zero preservatives.',
            'Mandatory 100% pure vitamin levels.',
          ],
          correctOptionIndex: 0,
          explanation: 'Terms like essence, booster, serum, and ampoule are marketing conventions rather than regulated potency classes.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How should you dispense from an open glass dropper bottle to preserve freshness?',
          options: [
            'Hover the glass tip cleanly above open fingertips without touching facial skin.',
            'Touch the pipette straight across damp blemishes.',
            'Leave caps loose on sunny shelves.',
            'Rinse the glass tip inside tap water before putting it back.',
          ],
          correctOptionIndex: 0,
          explanation: 'Avoiding skin contact and water introduction prevents contaminating water-based serums.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why can spritzing plain mineral water mists all afternoon in dry air backfire?',
          options: [
            'Repeated bare water evaporation without sealing cream can leave skin drier once moisture flashes off.',
            'Plain water dissolves collagen.',
            'Mists turn into heavy occlusive waxes.',
            'Mineral sprays darken sunscreen overnight.',
          ],
          correctOptionIndex: 0,
          explanation: 'Without humectants and emollient sealing afterward, plain sprayed water quickly evaporates.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What helps isolate an unstable serum cleanly around sensitive eyes or mouth corners on active evenings?',
          options: [
            'Smooth a thin touch of plain balm around eyelids and mouth corners before applying actives elsewhere.',
            'Press active drops right up to lash lines first.',
            'Mix strong acids directly into eye gel.',
            'Apply damp mist on eyelids afterwards.',
          ],
          correctOptionIndex: 0,
          explanation: 'A subtle plain balm buffer keeps strong leave-on actives from creeping into delicate corner creases.',
        },
      ],
    },
  },
  {
    courseCode: 'shampoos-conditioners-treatments',
    academy: 'products',
    category: 'Haircare Formulations',
    difficulty: 'beginner',
    featured: false,
    title: 'Shampoos, Conditioners, Masks & Hair Oils',
    summary: 'Compare clarifying vs everyday gentle shampoos, rinse-out conditioners, deep masks, leave-ins, and hair oils without buildup.',
    overview: 'Choosing hair products smoothly depends on matching cleansing weight to scalp oiliness and conditioning richness to strand thickness and porosity.',
    objectives: [
      'Separate clarifying reset shampoos from gentle regular scalp washes.',
      'Explain cationic conditioning agents attaching cleanly along worn mid-lengths.',
      'Match leave-in sprays, creams, and finishing oils to fine vs coarse textures.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['shampoo-conditioner-science', 'masks-leaveins-frizz-care', 'thickness-density-porosity'],
    tags: ['shampoo', 'conditioner', 'hair mask', 'hair oil', 'haircare'],
    sourceIds: ['aad-hair-care', 'aad-healthy-hair', 'pmc-hair'],
    glossary: ['Clarifying Wash', 'Cationic Detangler', 'Hair Mask', 'Finishing Oil'],
    chapters: [
      { title: 'Cleaning & Conditioning Categories', summary: 'Choosing shampoo cleansing weight and daily detanglers.' },
      { title: 'Masks, Leave-Ins & Oils in Practice', summary: 'Nourishing mid-lengths without weighing fine roots down.' },
    ],
    lessons: [
      L('hairprod-shampoo-types', 'Everyday Mild Shampoos vs. Clarifying Reset Washes', {
        intro: 'Every shampoo cleans the scalp—yet an oily gym scalp and color-treated coarse curls flourish on completely different surfactant strengths.',
        objectives: [
          'Distinguish everyday mild washes from higher-cleansing clarifying resets.',
          'Spot heavy conditioning silicones in "2-in-1" washes that flatten fine roots.',
          'Keep washing action focused steadily at scalp skin rather than scraping tips.',
        ],
        explanation: 'A clarifying shampoo packs crisp cleansing surfactants and chelating helpers to lift swimmer chlorine, hard-water minerals, and stubborn styling waxes every few weeks. Meanwhile, gentler cocamidopropyl or sodium cocoyl isethionate washes manage regular daily sweat without leaving coarse hair crisp and tangled. Always concentrate shampoo foam cleanly at the scalp with gentle fingertip pads, allowing mild suds to simply pass over hair ends during rinsing.',
        examples: [
          'Using a gentle daily shampoo twice weekly and keeping a clarifying wash for once monthly.',
          'Diluting concentrated shampoo slightly inside wet palms before parting thick curls.',
        ],
        steps: [
          'Saturate hair completely with comfortably warm water first.',
          'Spread mild shampoo over scalp skin softly with fingertips—avoid scratching nails.',
          'Keep strong clarifying bottles for periodic buildup resets only.',
        ],
        mistakes: [
          'Piling delicate lengths onto top of the head and scrubbing violently.',
          'Washing dry brittle strands daily with harsh pool-clarifying shampoos.',
        ],
        precautions: 'Rinse thoroughly along nape and behind ears so un-rinsed shampoo surfactants never itch overnight.',
        takeaways: [
          'Wash scalp skin; let runoff cleanse fragile lengths lightly.',
          'Save clarifying washes for genuine buildup resets.',
        ],
        related: ['Scalp Care', 'Wash-Day Cadence'],
        sourceIds: ['aad-hair-care', 'aad-healthy-hair'],
      }),
      L('hairprod-conditioners', 'How Rinse-Out Conditioners Smooth & Protect Lengths', {
        intro: 'Clean wet hair strands carry slight negative surface charge that attracts positively charged conditioning slips effortlessly.',
        objectives: [
          'Recognize cationic surfactants like behentrimonium methosulfate working softly.',
          'Smooth conditioner primarily down ears-to-ends where cuticle wear occurs.',
          'Detangle gently while conditioner lubricates strands.',
        ],
        explanation: 'Cosmetic hair chemistry demonstrates how cationic polymers, fatty alcohols, and lightweight silicones deposit a whisper-thin friction-reducing coat onto raised weathered cuticle edges. Reducing wet combing drag stops mechanical snapping dramatically. Because scalp skin already receives natural sebum near follicles, applying rich conditioner mostly from mid-lengths down keeps volume lively at roots while protecting oldest hair tips.',
        examples: [
          'Finger-detangling curly knots inside the shower while slick conditioner sits coated on lengths.',
          'Switching heavy cream conditioners for fluid water-light milk versions on ultra-fine flat hair.',
        ],
        steps: [
          'Gently squeeze excess dripping water from lengths after rinsing shampoo.',
          'Rake conditioner cleanly from mid-ear length through tips.',
          'Detangle slowly from tips upward with wide fingers or wide-tooth comb before cool/warm rinse.',
        ],
        mistakes: [
          'Pulling thin fine brushes vigorously through unconditioned tangled wet ends.',
          'Plastering heavy waxy conditioner straight across oily roots.',
        ],
        precautions: 'Rinse shower floors well after oily hair conditioners to prevent slipping hazards.',
        takeaways: [
          'Conditioner lubricates weathered ends and prevents wet breakage.',
          'Apply primarily below scalp level unless curls run tightly parched.',
        ],
        related: ['Hair Porosity', 'Detangling Safely'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('hairprod-masks-deep', 'Hair Masks: When Deep Conditioning Helps (And When It Doesn’t)', {
        intro: 'Hair masks pack richer concentrated emollients and mild proteins than quick rinse-out bottles, offering extra slip after sun, bleach, or friction damage.',
        objectives: [
          'See realistic limits—masks temporarily condition non-living hair shafts rather than healing split tips permanently.',
          'Time masks cleanly for 5–15 minutes without sleeping in wet hair unnecessarily.',
          'Spot lightweight masks versus dense heavy butters.',
        ],
        explanation: 'Once a hair split develops mechanically, only scissors remove it; masks cannot glue broken dead cortex proteins permanently back together. Yet five to fifteen minutes with a rich mask lets conditioning molecules smooth frayed cuticle edges deeply, easing comb friction and brightening dull shine temporarily. Extended soaking overnight in heavy water traps swollen cuticles moist for hours—causing hygral stress rather than extra nourishment.',
        examples: [
          'Swapping rinse-out conditioner for a 10-minute soothing mask once every two weeks on color-processed lengths.',
          'Checking fine waves so dense mango-butter jars don’t turn waves limp.',
        ],
        steps: [
          'Use a hair mask occasionally instead of rinse-out conditioner when ends feel rough.',
          'Leave cleanly for label minutes (usually 5–15) inside shower warmth.',
          'Rinse thoroughly and trim split tips regularly rather than trying to glue splits shut.',
        ],
        mistakes: [
          'Sleeping all night with soaked dripping deep conditioners wrapped under plastic.',
          'Applying oily masks straight onto dandruff-prone oily scalp skin.',
        ],
        precautions: 'Avoid letting thick hair mask residue migrate onto acne-prone shoulders and upper back; wash skin cleanly after rinsing hair.',
        takeaways: [
          'Hair masks improve surface slip temporarily; only trims solve split ends.',
          'Respect short label waiting times.',
        ],
        related: ['Heat Protection', 'Fine vs Coarse Hair'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
      L('hairprod-leavein-creams', 'Leave-In Conditioners, Heat Protectants & Creams', {
        intro: 'Leave-in liquids stay coated until your next wash, shielding hair ends against comb snap, wind friction, and mild blow-dryer heat.',
        objectives: [
          'Compare watery mist leave-ins, silky curl milks, and heavier styling creams.',
          'Always apply heat-protectant barriers before curling irons or blow-dryers.',
          'Dose smaller amounts than intuition suggests to prevent tacky stringiness.',
        ],
        explanation: 'Watery spray leave-ins mist featherlight detangling ease onto dense or fine straight strands without flattening swing. Curly and coily textures benefit from lotion-textured leave-in milks combining humectants and sealing lipids so curls group smoothly while drying. Before any thermal dryer or flat-iron touches damp or dry hair, silicones and specialized heat-shield polymers scatter sudden heat spike trauma cleanly along shafts.',
        examples: [
          'Misting lightweight protectant before drying bangs on lowest heat setting.',
          'Spreading one dime-sized leave-in cream across damp ends while skipping roots.',
        ],
        steps: [
          'Towel-blot dripping hair softly in an old t-shirt or microfiber cloth.',
          'Emulsify a small dot of leave-in across palms and smooth ends first.',
          'Always use medium or low heat tools alongside heat protectants—never iron sizzling wet hair.',
        ],
        mistakes: [
          'Clamping glowing flat irons onto damp unprotected strands.',
          'Scooping handfuls of cream onto fine oily locks.',
        ],
        precautions: 'Never use hot straightening irons until hair feels completely dry and coated with heat protectant.',
        takeaways: [
          'Match leave-in thickness strictly to hair diameter.',
          'Heat protectants curb sudden styling scorch.',
        ],
        related: ['Heat Tool Safety', 'Curl & Wave Care'],
        sourceIds: ['aad-hair-habits', 'pmc-hair'],
      }),
      L('hairprod-oils-serums', 'Hair Oils vs. Silicone Serums: Choosing Shine Without Grease', {
        intro: 'Pure plant oils and lightweight cosmetic silicone serums offer remarkably different textures—one sinks slowly while the other floats silk-smooth with minimal greasiness.',
        objectives: [
          'Contrast volatile silky silicones (dimethicone, cyclopentasiloxane blends) against denser plant oils.',
          'Use one to three micro-drops solely for dry ends or pre-shampoo softness.',
          'Skip pouring heavy oils straight onto scalp flaking unless advised.',
        ],
        explanation: 'Hair serums blend wispy dimethicone variants that glide effortlessly over unruly flyaways, seal humidity outside the shaft, and add clean slip on fine or coarse ends. Straight plant oils like coconut, argan, or sunflower penetrate slightly better as brief pre-shampoo protective coats before gentle washing—reducing water swelling—while acting heavier if over-poured onto finished dry fine strands. Furthermore, greasing an oily flaky scalp with coconut or olive oil frequently feeds scalp yeast aggravation rather than fixing flakes.',
        examples: [
          'Pre-oiling brittle ends lightly twenty minutes before washing.',
          'Tapping literally one drop of serum across palms to quiet dry static flyaways.',
        ],
        steps: [
          'Start with just one or two tiny drops rubbed thin across both palms.',
          'Feather softly down outer surface tips while staying inches clear of the scalp.',
          'Keep oily scalps cleanly free of DIY kitchen oil masks if dandruff flakes appear.',
        ],
        mistakes: [
          'Pouring quarters of heavy castor oil across dry fine bangs expecting bounce.',
          'Rubbing kitchen olive oil into flaking oily scalps.',
        ],
        precautions: 'Always rinse excess slippery hair oils from soles, shower tiles, and pillowcases hygienically.',
        takeaways: [
          'Micro-doses add polish; heavy pours flatten volume.',
          'Keep flaky oily scalps clear of heavy kitchen oil packs.',
        ],
        related: ['Dandruff Care', 'Frizz Control'],
        sourceIds: ['pmc-hair', 'aad-dandruff'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Where should shampoo massage focus primarily during normal hair washing?',
          options: [
            'At the scalp skin using gentle fingertip pads, allowing mild runoff to clean hair ends.',
            'Scrubbing delicate ends intensely in circles on top of your head.',
            'Strictly on dry split tips.',
            'At the back of dry neck skin only.',
          ],
          correctOptionIndex: 0,
          explanation: 'Oil and shed debris gather at scalp skin; mild runoff cleanses fragile mid-lengths gently without friction.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What realistic job do deep conditioning hair masks perform on existing split ends?',
          options: [
            'Temporarily smooth raised cuticles and boost comb slip; only trimming removes real splits.',
            'Re-grow living cortex cells overnight.',
            'Glue frayed shaft tips permanently.',
            'Replace the need for gentle combing.',
          ],
          correctOptionIndex: 0,
          explanation: 'Hair shafts outside skin are non-living; masks soften temporarily while regular trims stop splits climbing upward.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why is applying a hair oil mask directly onto a flaky, oily dandruff-prone scalp often unhelpful?',
          options: [
            'Oils trap buildup and can worsen flaking linked to excess scalp sebum and yeast.',
            'Coconut oil immediately bleaches roots white.',
            'Oil cools follicles below body temperature.',
            'Scalps cannot rinse mild shampoos.',
          ],
          correctOptionIndex: 0,
          explanation: 'Dandruff flakes frequently accompany oily sebum imbalances; gentle medicated shampoos target scalp flakes cleanly without extra oils.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why do leave-in conditioners benefit curly or textured ends more safely than flat fine roots?',
          options: [
            'Weathered ends lack natural root sebum and need slip to resist breakage without flattening scalp volume.',
            'Fine roots evaporate leave-in moisture instantly.',
            'Conditioner turns coarse curls completely straight forever.',
            'Roots cannot absorb tap water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Ends undergo months of sun, friction, and combing wear; focused conditioning boosts slip while preserving natural crown lift.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What dangerous heat-styling error damages hair cortex bubbles irreversibly even with heat protectant?',
          options: [
            'Clamping hot flat irons onto sizzling damp or wet hair strands.',
            'Air-drying gently after towel blotting.',
            'Using cool air briefly on clean dry curls.',
            'Brushing softly from ends upward.',
          ],
          correctOptionIndex: 0,
          explanation: 'Boiling water trapped inside wet shafts turns into steam bubbles ("bubble hair"), cracking strand structure rapidly.',
        },
      ],
    },
  },
  {
    courseCode: 'label-literacy-claims-budget',
    academy: 'products',
    category: 'Consumer Literacy',
    difficulty: 'intermediate',
    featured: false,
    title: 'Label Literacy, Buzzwords & Honest Budgeting',
    summary: 'Look past "clean," "hypoallergenic," "dermatologist tested," and "alcohol-free" buzzwords to spend money where formulation actually shows.',
    overview: 'Cosmetic labels use familiar comforting phrases that carry remarkably slim legal definitions. Learn how regulators actually view claims so budget stays focused on real ingredients.',
    objectives: [
      'Explain regulated meanings—or lack thereof—for "hypoallergenic," "alcohol-free," and "clean."',
      'Spot "dermatologist tested" ambiguity without cynicism or blind faith.',
      'Build reliable everyday skincare and haircare routines on modest budgets.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['cosmetic-vs-medical-claims', 'product-education'],
    tags: ['claims', 'hypoallergenic', 'clean beauty', 'budget', 'fda'],
    sourceIds: ['fda-claims', 'fda-hypoallergenic', 'fda-alcohol-free', 'fda-cosmeceutical'],
    glossary: ['Hypoallergenic', 'Cosmeceutical', 'Alcohol-Free', 'Unit Price'],
    chapters: [
      { title: 'Decoding Front-Label Marketing Words', summary: 'Why comforting buzzwords need INCI verification.' },
      { title: 'Practical Cost-Per-Milliliter Decisions', summary: 'Putting budget into staple sunscreens and gentle cleansers.' },
    ],
    lessons: [
      L('claim-hypoallergenic-clean', 'What "Hypoallergenic" & "Clean" Actually Mean Legally', {
        intro: 'Many shoppers grab "hypoallergenic" or "clean" jars thinking regulators pre-tested every bottle for zero skin reactions. Official FDA guidance tells a much sharper story.',
        objectives: [
          'Explain why federal standards define zero formal threshold for "hypoallergenic."',
          'Recognize "clean" and "natural" as unregulated retail marketing categories.',
          'Use actual INCI scanning rather than green-leaf badge logos.',
        ],
        explanation: 'As the FDA notes plainly on cosmetic labeling pages, no federal standards or legal definitions exist governing the word "hypoallergenic"—manufacturers do not have to prove zero allergic reactions before printing it. Similarly, terms like "clean," "nontoxic," and "pure" lack uniform statutory criteria, occasionally tempting brands to drop well-tested gentle preservatives in favor of irritating natural essential oils! Reading the real INCI list protects reactive skin infinitely better than soothing badges.',
        examples: [
          'Finding peppermint and lavender oils inside a "hypoallergenic clean" botanical balm.',
          'Choosing an unglamorous fragrance-free pharmacy cream with stable gentle preservatives.',
        ],
        steps: [
          'Ignore reassuring front adjectives until turning the container around to read the INCI block.',
          'Check specifically for fragrance, limonene, linalool, or irritating essential oils.',
          'Prefer reliable broad-spectrum preservation over unpreserved "zero-chemical" gimmicks.',
        ],
        mistakes: [
          'Assuming "100% natural essential oil" cannot cause allergic contact reactions.',
          'Trusting boutique store green seals more than clear allergen labeling.',
        ],
        precautions: 'Always patch-test new formulas regardless of reassuring "all-natural," "sensitive," or "clean" front claims.',
        takeaways: [
          '"Hypoallergenic" and "clean" are marketing descriptors lacking fixed regulatory definitions.',
          'Safe preservation keeps water-based products hygienically sound.',
        ],
        related: ['Preservatives & Fragrance', 'Safety Checks'],
        sourceIds: ['fda-hypoallergenic', 'fda-claims'],
      }),
      L('claim-alcohol-free-types', 'Reading "Alcohol-Free" vs. Beneficial Fatty Alcohols', {
        intro: 'Seeing "cetyl alcohol" on an "alcohol-free" soothing lotion alarms thousands of beginners until they learn chemistry draws a strict line between drying ethyl spirits and creamy fatty alcohols.',
        objectives: [
          'Separate drying volatile alcohols (SD alcohol, alcohol denat.) from creamy cetyl/stearyl alcohols.',
          'Read FDA alcohol-free labeling rules accurately.',
          'Prevent discarding soothing barrier lotions due to scary-sounding names.',
        ],
        explanation: 'Under FDA cosmetic labeling interpretation, "alcohol-free" specifically signifies the absence of ethyl alcohol (ethanol). Formulators routinely blend solid long-chain fatty alcohols like cetyl alcohol, stearyl alcohol, and cetearyl alcohol inside silky "alcohol-free" barrier lotions because these waxy conditioning lipids actually soften skin and stabilize gentle emulsions! Conversely, denatured ethyl alcohol listed high in drying toners evaporates fast and cools skin while lifting moisture away.',
        examples: [
          'Keeping a creamy ceramide lotion rich in cetearyl alcohol after learning its barrier-friendly structure.',
          'Spotting "Alcohol Denat." second in an astringent toner and reserving caution on dry cheeks.',
        ],
        steps: [
          'Distinguish volatile drying alcohols (Alcohol Denat., SD Alcohol 40, Ethanol, Isopropyl) from fatty lipids.',
          'Check whether volatile drying alcohol sits near spot-gel solvents intentionally versus dry-skin moisturizers.',
          'Test light sunscreens containing minor volatile alcohol smoothly—many feel completely non-drying inside balanced bases.',
        ],
        mistakes: [
          'Throwing away safe cream cleansers because cetearyl or behenyl alcohol appears mid-list.',
          'Over-focusing on trace solvent droplets way down near the end of an INCI block.',
        ],
        precautions: 'Sensitive skin prone to flushing reacts mostly to heavy denatured alcohol top-three formulas alongside harsh menthol.',
        takeaways: [
          'Cetyl, stearyl, and cetearyl alcohols soothe and thicken emulsions peacefully.',
          '"Alcohol-free" on labels specifically refers to ethyl alcohol.',
        ],
        related: ['INCI School', 'Dry Skin Comfort'],
        sourceIds: ['fda-alcohol-free', 'fda-inci-names'],
      }),
      L('claim-derm-tested-stats', 'Unboxing "Dermatologist Tested" & "94% Agreed" Panels', {
        intro: 'Small consumer preference panels create giant bold front-of-box statistics that look almost like clinical trials—yet reading the tiny footnote changes everything.',
        objectives: [
          'Contrast small unblinded consumer surveys against true controlled clinical evaluations.',
          'Spot common survey framing tricks such as tiny sample sizes or subjective questionnaires.',
          'Read "dermatologist tested" carefully without assuming formal endorsement.',
        ],
        explanation: 'A proud front banner reading "92% saw healthier glow!" often carries an asterisk pointing to tiny back-flap text: "self-assessment by 25 volunteers after applying cream once daily for two weeks." Self-reported questionnaires lack control groups and reflect temporary smooth makeup-primer textures just as readily as lasting softness. Likewise, "dermatologist tested" may simply mean one physician supervised a basic patch tolerance check on a handful of people—helpful for basic irritation screening, not proof of magic performance.',
        examples: [
          'Checking back footnotes to spot "based on a 12-person subjective panel after 3 days."',
          'Appreciating basic patch testing while ignoring inflated subjective percentages.',
        ],
        steps: [
          'Follow every shiny percentage claim down to its footnote text.',
          'Ask whether tests measured objective hydration/water loss or plain user opinions.',
          'Compare full INCI lists rather than marketing survey banners.',
        ],
        mistakes: [
          'Treating 15-person marketing polls as equivalent to peer-reviewed controlled studies.',
          'Paying high markups for trademarked fairy-dust molecule banners.',
        ],
        precautions: 'Do not mistake subjective cosmetic consumer polls for clinical effectiveness on medical conditions.',
        takeaways: [
          'Read tiny claim footnotes to gauge panel size, length, and method.',
          'Marketing surveys reflect short subjective impressions, not medical trials.',
        ],
        related: ['Reading Research', 'Cosmetic Claims'],
        sourceIds: ['fda-claims', 'fda-cosmeceutical'],
      }),
      L('claim-cosmeceuticals', 'Why "Cosmeceutical" Has No Legal Standing', {
        intro: 'Beauty magazines love calling pricey jars "cosmeceuticals" or "medical-grade skincare"—terms carefully engineered to imply drug potency without regulatory backing.',
        objectives: [
          'Recognize "cosmeceutical" and "medical-grade" as unregulated marketing phrases.',
          'Compare true pharmacy over-the-counter drugs against everyday aesthetic cosmetics.',
          'Shop intelligently across pharmacy aisles without clinic-label FOMO.',
        ],
        explanation: 'FDA cosmetics law explicitly notes that the Federal Food, Drug, and Cosmetic Act recognizes no category called "cosmeceutical." Products are legally cosmetics (cleansing, beautifying, promoting attractiveness), regulated drugs (preventing, treating, curing disease or altering body structure/function), or both (such as anti-cavity fluoride toothpaste or UV-protecting sunscreen). Calling an expensive facial lotion "medical-grade" conveys clinic exclusivity while offering no statutory testing guarantee above ordinary pharmacy counterparts.',
        examples: [
          'Recognizing an expensive spa cleanser uses exact mild surfactants found in budget drugstore pumps.',
          'Seeking genuine pharmacist or doctor guidance whenever persistent skin disorders need regulated drug care.',
        ],
        steps: [
          'Focus purely on clear INCI formulas, published active rates, and user tolerance.',
          'Save specialty spending strictly for genuine sun protection comfort or prescribed care.',
          'Compare non-branded product equivalents before paying exclusive clinic-counter markups.',
        ],
        mistakes: [
          'Assuming pricey spa exclusives are legally safer or drug-proven simply via "medical-grade" fonts.',
          'Treating non-drug cosmetics as cures for infected rashes or painful cystic lesions.',
        ],
        precautions: 'Whenever symptoms involve bleeding, oozing, pain, or suspect moles, leave cosmetic counters completely and seek licensed medical care.',
        takeaways: [
          '"Cosmeceutical" carries zero legal regulatory definition.',
          'Drugstore basics routinely match luxury textures cleanly.',
        ],
        related: ['Cosmetic vs Drug Law', 'Professional Boundaries'],
        sourceIds: ['fda-cosmeceutical', 'fda-cosmetic-vs-drug'],
      }),
      L('claim-smart-budget', 'Building Effective Routines on a Modest Budget', {
        intro: 'A smart routine puts real money toward items that stay on skin—sunscreen you enjoy reapplying and gentle moisturizing comfort—while keeping rinse-off washes affordable.',
        objectives: [
          'Allocate spending cleanly toward leave-on protection and comfort over brief 30-second washes.',
          'Compare cost per milliliter instead of sticker illusions.',
          'Identify budget alternatives sharing equivalent functional categories.',
        ],
        explanation: 'Cleansers touch skin for thirty seconds before washing down the drain—spending sixty dollars on gold-flecked facial soap returns almost zero functional bonus compared to an eight-dollar mild gel pump. Where personal taste truly earns budget comfort is daily Broad Spectrum sunscreen you will apply generously every morning without white streaks, alongside one dependable hydrating cream suited to your climate. Evaluating price per 100 milliliters protects personal finances while keeping healthy consistency sustainable long term.',
        examples: [
          'Pairing a large pharmacy cleanser with a thoughtfully textured daily facial sunscreen.',
          'Spotting tiny 15 ml luxury jars whose price per ounce rivals ten tubes of gentle lotion.',
        ],
        steps: [
          'Calculate real price per 30 ml (1 oz) across two items before choosing.',
          'Keep rinse-off shampoos and cleansers simple and value-focused.',
          'Prioritize comfortable leave-on daily sun protection and calm moisture.',
        ],
        mistakes: [
          'Buying tiny ultra-expensive serums while rationing cheap sunscreen too thinly.',
          'Falling for holiday gift coffrets stuffed with unused tiny minis.',
        ],
        precautions: 'Always buy closed cosmetics from authorized retailers rather than dubious steep-discount clearance sites risking counterfeit or expired stocks.',
        takeaways: [
          'Spend patiently on comfortable leave-on sunscreens and barrier moisturizers; economize smartly on brief rinses.',
          'Consistent affordable habits outperform sporadic luxury purchases.',
        ],
        related: ['Budget Alternatives', 'Sunscreen Habit'],
        sourceIds: ['fda-claims', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which ingredient in an "alcohol-free" hydrating cream acts gently as a creamy barrier-supporting fatty alcohol rather than a drying spirit?',
          options: [
            'Cetearyl alcohol.',
            'Denatured ethyl alcohol (Alcohol Denat.).',
            'Isopropyl alcohol.',
            'Rubbing methanol.',
          ],
          correctOptionIndex: 0,
          explanation: 'Long-chain fatty alcohols like cetyl and cetearyl alcohol condition skin softly and stabilize emulsions.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What federal regulatory standing does the phrase "hypoallergenic" hold on cosmetics?',
          options: [
            'None—no formal FDA standards define or verify the claim before marketing.',
            'Government labs clinically test every batch.',
            'It legally proves zero plant extracts are inside.',
            'It guarantees lifetime tolerance for sensitive eczema.',
          ],
          correctOptionIndex: 0,
          explanation: 'There are no federal definitions or standards certifying the marketing term "hypoallergenic."',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which part of a personal-care routine generally deserves the lowest luxury spending because contact lasts only seconds?',
          options: [
            'Basic rinse-off facial cleansers and everyday shampoos.',
            'Daily comfortable Broad Spectrum sunscreen.',
            'Calm daily barrier moisturizer.',
            'Prescribed dermatologist medications.',
          ],
          correctOptionIndex: 0,
          explanation: 'Simple mild cleansers rinse off quickly; dependable hydration and comfortable sunscreen deliver far more daily benefit.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why does the FDA emphasize checking whether "cosmeceutical" claims cross into drug territory?',
          options: [
            'Federal law recognizes cosmetics and drugs (or both), never an intermediate legal class called cosmeceutical.',
            'All expensive lotions are automatically prescription drugs.',
            'Cosmeceuticals must list fragrance first.',
            'Only hair conditioners qualify as cosmeceuticals.',
          ],
          correctOptionIndex: 0,
          explanation: 'Products claiming to treat or alter biological disease structure/function are regulated as drugs, not cosmetics.',
        },
        {
          difficulty: 'advanced',
          prompt: 'How do you sanity-check a giant "95% reported younger skin" burst printed on a face cream box?',
          options: [
            'Locate the footnote for volunteer count, test duration, and whether it measured subjective opinions vs controlled metrics.',
            'Multiply 95% by SPF 30.',
            'Assume all 95% used zero other moisturizers cleanly.',
            'Trust bold font colors strictly.',
          ],
          correctOptionIndex: 0,
          explanation: 'Inspecting footnotes often exposes tiny, unblinded short-term subjective opinion polls rather than controlled studies.',
        },
      ],
    },
  },
  {
    courseCode: 'cosmetic-vs-medical-claims',
    academy: 'products',
    category: 'Consumer Safety & Law',
    difficulty: 'intermediate',
    featured: false,
    title: 'Cosmetic vs. Medical Claims: Reading Intended Use',
    summary: 'Distinguish appearance-focused cosmetic claims from regulated drug claims, spot red-flag "miracle cure" language, and recognize true care limits.',
    overview: 'Understanding the bright boundary between cosmetic beauty support and medical treatment protects both your health and your wallet whenever browsing products.',
    objectives: [
      'Contrast FDA intended-use definitions separating cosmetics from OTC/prescription drugs.',
      'Spot dual cosmetic-drug products like acne salicylic washes and sunscreens.',
      'Reject dishonest non-drug disease cure promises immediately.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['label-literacy-claims-budget', 'when-to-seek-professional-care'],
    tags: ['cosmetic law', 'fda', 'claims', 'safety', 'non-medical'],
    sourceIds: ['fda-cosmetic-vs-drug', 'fda-claims', 'medlineplus-cosmetics'],
    glossary: ['Cosmetic Intended Use', 'OTC Drug', 'Structure-Function Claim'],
    chapters: [
      { title: 'Intended Use & Legal Distinctions', summary: 'Why sunscreen and salicylic acne washes hold Drug Facts boxes.' },
      { title: 'Spotting Unsafe Marketing Crossing Into Medicine', summary: 'Recognizing miracle cure red flags.' },
    ],
    lessons: [
      L('law-cosmetic-intended-use', 'Cosmetics Cleanse & Beautify; Drugs Treat & Prevent', {
        intro: 'What makes a gentle moisturizer a cosmetic while an SPF 30 cream carrying identical lotion base becomes an over-the-counter drug? Regulators judge primarily by intended use.',
        objectives: [
          'Read the FDA definition of cosmetic intended use cleanly.',
          'Spot the Drug Facts box that separates regulated OTC products from standard cosmetics.',
          'Respect why RadiantSkincare sticks firmly to cosmetic education.',
        ],
        explanation: 'Federal regulations define cosmetics as articles rubbed, poured, sprinkled, or sprayed on the body for cleansing, beautifying, promoting attractiveness, or altering appearance without affecting body structure or treating disease. By contrast, anything intended to diagnose, cure, mitigate, treat, or prevent disease—or alter bodily structure/function—is legally a drug! Thus a basic dandruff shampoo, SPF sunscreen, or acne salicylic gel carries a formal Drug Facts panel above cosmetic inactive ingredients.',
        examples: [
          'Seeing zinc pyrithione or salicylic acid listed inside "Active Ingredients" inside a Drug Facts panel.',
          'Recognizing an ordinary glycerin lotion remains strictly a cosmetic appearance moisturizer.',
        ],
        steps: [
          'Turn a bottle over to see whether it lists Drug Facts above Inactive Ingredients or a plain Cosmetic Ingredients block.',
          'Use regulated OTC drug products strictly following back-label warnings and dosing.',
          'Keep personal-care companion tools squarely inside wellness education rather than symptom diagnosis.',
        ],
        mistakes: [
          'Assuming OTC Drug Facts sunscreens or anti-dandruff shampoos hold zero side-effect instructions.',
          'Expecting ordinary unmedicated plant creams to cure chronic dermatological diseases.',
        ],
        precautions: 'Read Drug Facts warnings on OTC acids, benzoyl peroxide, hydrocortisone, and sunscreens every time before combining layers.',
        takeaways: [
          'Intended use draws the boundary between cosmetics and drugs.',
          'Presence of a Drug Facts box signals regulated OTC drug instructions.',
        ],
        related: ['Drug Facts Labels', 'Professional Care'],
        sourceIds: ['fda-cosmetic-vs-drug', 'medlineplus-cosmetics'],
      }),
      L('law-dual-purpose-items', 'Dual-Purpose Products: Sunscreens, Antiperspirants & Anti-Dandruff', {
        intro: 'Many bathroom staples sit legally inside both worlds at once: cleansing and scenting cosmetically while shielding UV radiation or controlling flakes medically.',
        objectives: [
          'Identify common dual cosmetic-drug staples cleanly.',
          'Understand why plain deodorant differs legally from sweat-reducing antiperspirants.',
          'Follow separate rules governing moisturizing makeup with SPF.',
        ],
        explanation: 'Everyday staples like anti-dandruff shampoos, zinc sunscreens, fluoride toothpastes, and aluminum antiperspirants must satisfy both cosmetic safety standards AND strict OTC drug labeling rules! For example, plain deodorant only masks odor as a cosmetic, whereas aluminum-based antiperspirant alters sweat secretion as a drug. Similarly, moisturizing liquid tint claiming SPF 30 triggers strict active testing requirements.',
        examples: [
          'Anti-dandruff shampoo cleaning oily locks cosmetically while addressing scalp flaking via zinc or ketoconazole.',
          'Checking aluminum active panels on antiperspirants vs clear cosmetic odor sticks.',
        ],
        steps: [
          'Recognize dual-role staples cleanly across hair, face, and body shelves.',
          'Follow Drug Facts waiting directions (such as leaving anti-dandruff lather on scalp 3–5 minutes).',
          'Never cover inflamed skin continuously with strong active formulas without reading warnings.',
        ],
        mistakes: [
          'Rinsing medicated dandruff shampoos off within ten seconds expecting full benefit.',
          'Treating plain fragrance body sprays as sweat-blocking antiperspirants.',
        ],
        precautions: 'Stop dual OTC washes immediately and consult healthcare care if burning, blistering, or severe peeling erupts.',
        takeaways: [
          'Dual cosmetic-drug items pair appearance care with regulated therapeutic action.',
          'Back-panel application timing matters.',
        ],
        related: ['Dandruff Control', 'Sunscreen Rules'],
        sourceIds: ['fda-cosmetic-vs-drug', 'aad-dandruff'],
      }),
      L('law-soap-exemption', 'True Soap vs. Cosmetic Body Washes', {
        intro: 'Surprising fact: genuine old-fashioned lye soap meant strictly for washing falls under consumer safety rules rather than FDA cosmetic rules—until it adds fragrance moisturizers.',
        objectives: [
          'Understand why authentic saponified soap bars carry unique labeling exceptions.',
          'Recognize syndet moisturizing bars as true regulated cosmetics.',
          'Choose gentle syndet facial washes instead of harsh traditional lye bars.',
        ],
        explanation: 'Under specific FDA definitions, true soap composed chiefly of alkali salts of fatty acids making solely cleaning claims falls outside cosmetic labeling rules. The moment a cleanser substitutes gentle synthetic detergents or claims to moisturize, soften, or deodorize skin, cosmetic or drug labeling applies fully. Learning this helps explain why artisanal bars sometimes list mysterious minimalist phrases while soothing gentle syndet bars must declare every ingredient cleanly.',
        examples: [
          'Checking handmade market bars when allergy-prone skin needs complete clear INCI lists.',
          'Choosing synthetic syndet cleansers for sensitive dry cheeks.',
        ],
        steps: [
          'Prefer products listing full standardized INCI decks whenever facial allergies exist.',
          'Reserve true alkaline saponified soaps primarily for resilient hand-washing.',
        ],
        mistakes: [
          'Assuming unlabeled rustic market soap bars contain zero common contact allergens.',
          'Scrubbing sensitive winter face skin with alkaline washing bars.',
        ],
        precautions: 'Skip unlabelled craft soaps near faces if fragrance allergies or dryness regularly flare.',
        takeaways: [
          'Clear INCI labeling lets sensitive skin verify triggers confidently.',
          'Gentle synthetic cleansers treat delicate facial barriers far kindly.',
        ],
        related: ['Cleanser pH', 'INCI Reading'],
        sourceIds: ['fda-cosmetic-vs-drug', 'aad-face-washing'],
      }),
      L('law-red-flag-cures', 'Spotting Dangerous Miracle Claims & Unapproved Cures', {
        intro: 'Any online serum promising to erase psoriasis overnight, shrink skin cancer spots, or regrow dead scarred hair follicles is raising urgent safety red flags.',
        objectives: [
          'Spot disease-cure words that illegal unapproved cosmetics should never print.',
          'Distrust aggressive before-and-after edits and secret unlisted hydroquinone/steroid creams.',
          'Protect health from adulterated quick-bleach pastes.',
        ],
        explanation: 'Cosmetics smooth surface hydration, brighten cosmetic dullness gently, and protect skin appearance cleanly—they never cure viral infections, heal autoimmune skin diseases, or prevent malignant tumors. Beware sketchy internet creams promising instant lightening or overnight inflammation erasure without transparent English INCI decks; regulatory safety alerts repeatedly find undeclared potent topical steroids, mercury, or hydroquinone hidden inside unverified quick-fix jars.',
        examples: [
          'Walking away immediately from mystery unlabeled creams boasting 48-hour rash cures.',
          'Checking sealed tamper packaging and full transparent brand disclosures.',
        ],
        steps: [
          'Question any cosmetic bottle promising disease eradication or biological regeneration overnight.',
          'Require complete readable INCI ingredients before testing any cream.',
          'Report adverse reactions from questionable jars directly to health regulators.',
        ],
        mistakes: [
          'Trusting dramatic blurred social-media "before and after" slides over transparent chemistry.',
          'Using mystery imported steroid-spiked whitening jars on cheeks.',
        ],
        precautions: 'Stop applying any suspicious product that creates weird sudden rebound redness, thinning, or burning whenever skipped for two days.',
        takeaways: [
          'Miracle disease claims indicate unsafe illegal marketing, never genuine magic.',
          'Transparent ingredient lists remain a consumer’s non-negotiable baseline.',
        ],
        related: ['Cosmetic Safety', 'When to See a Doctor'],
        sourceIds: ['fda-claims', 'medlineplus-cosmetics'],
      }),
      L('law-companion-scope', 'How RadiantSkincare Draws the Line Honestly', {
        intro: 'Educational companions empower daily observation, product sorting, and routine consistency—without pretending to replace trained clinicians.',
        objectives: [
          'Use AI assessment previews and learning tools solely as cosmetic awareness aids.',
          'Keep skin cancer screening, infections, and prescription therapies strictly with physicians.',
          'Ask smarter informed questions during real clinic appointments.',
        ],
        explanation: 'RadiantSkincare avoids medical diagnoses, cancer detection promises, prescription recommendations, or automated guarantees deliberately. Knowing your baseline skin feel, curl porosity, past irritation reactions, and daily product ingredients gives you an organized personal log—making conversations with licensed dermatologists faster and clearer whenever true medical problems emerge.',
        examples: [
          'Bringing an organized My Shelf & Beauty Journal history summary into an annual check-up.',
          'Refusing to treat AI skin texture hints as medical clearance for changing skin spots.',
        ],
        steps: [
          'Use Learning Hub guides solely for cosmetic literacy and healthy routine design.',
          'Record clear ingredient triggers inside personal notes calmly.',
          'Book qualified clinic evaluation immediately for suspicious moles, severe pain, or spreading rashes.',
        ],
        mistakes: [
          'Treating cosmetic self-assessment quizzes as clinical diagnostic proof.',
          'Delaying care for changing skin growths hoping gentle skincare alone resolves them.',
        ],
        precautions: 'Any rapidly changing, bleeding, aching, or asymmetric skin lesion requires timely in-person clinical exam.',
        takeaways: [
          'Education complements medical care cleanly without crossing clinical boundaries.',
          'Prepared personal observations improve real healthcare visits.',
        ],
        related: ['AI Limitations', 'Seeking Care'],
        sourceIds: ['fda-cosmetic-vs-drug', 'medlineplus-cosmetics'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Under FDA law, what separates a cosmetic moisturizer from an OTC sunscreen or medicated dandruff shampoo?',
          options: [
            'Intended use—drugs prevent, treat, or alter disease/body function and carry Drug Facts panels.',
            'Cosmetics always weigh less than two ounces.',
            'Only drugs use water as their primary solvent.',
            'Cosmetics cannot enter retail pharmacies.',
          ],
          correctOptionIndex: 0,
          explanation: 'Intended biological/disease-prevention use triggers regulated Drug Facts labeling alongside or above cosmetic ingredients.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Which claim printed on an unverified internet face jar is an unmistakable consumer red flag?',
          options: [
            '"Guaranteed to erase eczema, fungus, and dark growths permanently in 48 hours without ingredients listed."',
            '"Gently hydrates dry skin surface with glycerin and shea butter."',
            '"Fragrance-free lightweight moisturizing lotion."',
            '"Helps leave curly hair soft and manageable."',
          ],
          correctOptionIndex: 0,
          explanation: 'Disease-cure claims on unverified, ingredient-opaque jars breach cosmetic rules and risk hidden harmful adulterants.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why should you leave medicated anti-dandruff shampoo lather sitting briefly per label directions rather than rinsing instantly?',
          options: [
            'Dual OTC active ingredients need short scalp contact minutes to work properly.',
            'Warm bubbles boil hair proteins shut.',
            'Conditioners mix faster into hot suds.',
            'Wait time eliminates fragrance completely.',
          ],
          correctOptionIndex: 0,
          explanation: 'OTC active dandruff agents require a few minutes on scalp skin to act before clean rinsing.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why do plain deodorants and antiperspirants appear in different legal brackets?',
          options: [
            'Deodorant masks odor cosmetically; antiperspirant alters sweat secretion functionally as an OTC drug.',
            'Deodorants never contain fragrances.',
            'Antiperspirants are legally foods.',
            'Only antiperspirants wash cleanly with water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Changing perspiration production classifies antiperspirants as drugs carrying Drug Facts panels.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What constructive way can Beauty Journal and My Shelf logs help before a real dermatologist appointment?',
          options: [
            'Giving an exact timeline of tested products, ingredient patterns, and flare context—without self-diagnosing.',
            'Replacing physical doctor skin examinations completely.',
            'Prescribing yourself antibiotics online.',
            'Deleting every record showing a new suspicious mole.',
          ],
          correctOptionIndex: 0,
          explanation: 'Accurate personal records help clinicians trace irritant triggers and history much faster during clinic visits.',
        },
      ],
    },
  },
];

const PRODUCTS_ACADEMY_COURSES = RAW_PRODUCT_COURSES.map((course, idx) =>
  buildCourse(course, idx + 27)
);

module.exports = { PRODUCTS_ACADEMY_COURSES };
