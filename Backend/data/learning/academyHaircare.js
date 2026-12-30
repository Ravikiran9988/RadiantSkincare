const { buildCourse } = require('./curriculumBuilder');

function L(lessonCode, title, cfg) {
  return { lessonCode, title, estimatedMinutes: 5, ...cfg };
}

const RAW_HAIRCARE_COURSES = [
  {
    courseCode: 'haircare-fundamentals',
    academy: 'haircare',
    category: 'Hair Foundations',
    difficulty: 'beginner',
    featured: true,
    title: 'Hair & Scalp Care Fundamentals',
    summary: 'Separate scalp cleansing from strand conditioning, handle wet hair delicately, and prevent avoidable thermal and mechanical wear.',
    overview: 'Effective haircare begins with recognizing two distinct zones—a living scalp skin barrier and dead keratin hair fibers—and treating each cleanly.',
    objectives: [
      'Differentiate scalp cleansing needs from mid-length and ends conditioning.',
      'Handle fragile wet fibers gently without harsh towel abrasion.',
      'Reduce thermal and tight-tension habits that stress shafts.',
    ],
    prerequisites: [],
    relatedCourses: ['hair-structure-scalp-basics', 'weekly-wash-day-planning'],
    tags: ['beginner', 'scalp', 'detangling', 'wash day'],
    sourceIds: ['aad-hair-care', 'aad-healthy-hair', 'pmc-hair'],
    lessons: [
      L('hair-101-scalp-lengths', 'Scalp vs. Lengths: Two Different Needs', {
        intro: 'Washing every inch of long hair vigorously with heavy shampoo while slathering conditioner onto oily roots quickly leaves hair simultaneously greasy and dry.',
        objectives: [
          'Focus shampoo cleanly onto scalp skin and root oil.',
          'Reserve rinse-out conditioner primarily for mid-lengths and older ends.',
          'Avoid judging wash frequency strictly by friend or social trends.',
        ],
        explanation: 'Scalp skin produces natural sebum continuously and sheds dead skin cells just like facial skin. Meanwhile, hair shafts beyond the first few inches lack living oil glands and grow drier toward the ends after months of friction and sunlight. Concentrating mild shampoo gently along the scalp massages buildup loose cleanly, letting brief suds rinse downward without scrubbing ends dry, while conditioner replenishes slip from ears downward.',
        examples: [
          'Oily scalp + long dry ends: shampoo roots gently with fingertips, rinse, and smooth conditioner strictly from jawline to tips.',
          'Very short cropped hair: use small dollops of light conditioner gently across hair lengths without rubbing thick residue into scalp pores.',
        ],
        steps: [
          'Wet scalp and lengths thoroughly with warm (not scalding) water before pouring cleanser.',
          'Emulsify shampoo between palms and massage scalp gently with fingertip pads.',
          'Apply conditioner softly onto mid-lengths and ends after squeezing out excess dripping water.',
        ],
        mistakes: [
          'Piling long hair on top of the head and scrubbing knots aggressively with fingernails.',
          'Skipping scalp cleansing completely for weeks on oily, sweaty exercise schedules.',
        ],
        precautions: 'Sudden patchy shedding, bleeding scalp sores, or burning pain are clinical issues—consult a dermatologist.',
        takeaways: [
          'Shampoo serves your scalp; conditioner protects your lengths.',
          'Adjust wash cadence around scalp comfort, oiliness, and hair texture.',
        ],
        related: ['Scalp Tendencies', 'Shampoo & Conditioner Science'],
        sourceIds: ['aad-healthy-hair', 'aad-hair-care'],
      }),
      L('hair-101-detangling', 'Gentle Detangling & Handling Fragile Wet Strands', {
        intro: 'Hair strands swell slightly with water and lose tensile resilience when soaked—making careless brushing right out of the shower a prime breakage habit.',
        objectives: [
          'Explain why swollen wet keratin stretches and snaps easily.',
          'Choose wide-tooth combs or fingers paired with conditioner slip.',
          'Adopt bottom-up detangling to loosen knots cleanly.',
        ],
        explanation: 'Water temporarily disrupts hydrogen bonds inside keratin fibers, increasing elasticity yet dropping breaking strength under abrupt pulling forces. Rather than yanking an ordinary narrow brush from root to tip over dry tangles or bare wet strands, coating damp hair in slippery conditioner and working slowly upward from the ends with a wide-tooth comb or fingertips preserves cuticle smoothness dramatically.',
        examples: [
          'Straight/fine hair: waiting until hair air-dries halfway or gently using a wide-tooth comb with leave-in detangler.',
          'Curly/coily hair: detangling gently in small coated sections right inside the shower with plenty of slippery conditioner.',
        ],
        steps: [
          'Coat knots smoothly in conditioner or light detangling mist before touching tools.',
          'Hold the strand section softly near the lower third to cushion root tension.',
          'Detangle the bottom two inches first, then glide steadily higher in patient strokes.',
        ],
        mistakes: [
          'Ripping brushes briskly downward from the crown whenever hitting a snag.',
          'Twisting soaked hair tightly inside rough heavy bath terrycloth turbans.',
        ],
        precautions: 'Aggressive tension over months can strain hair follicles along temples and crowns; always keep detangling calm.',
        takeaways: [
          'Lubrication (slip) plus bottom-up wide combing minimizes mechanical snapping.',
          'Pat or wrap damp hair gently with soft cotton shirts or microfiber towels.',
        ],
        related: ['Preventing Breakage Appearance', 'Hair Structure'],
        sourceIds: ['aad-hair-habits', 'pmc-hair'],
      }),
      L('hair-101-heat-protection', 'Thermal Styling Moderation & Heat Protectant Habits', {
        intro: 'Blistering flat irons and unbuffered blow dryers boil trapped water droplets inside hair shafts, causing rough white-dot splits along fragile ends.',
        objectives: [
          'Understand moisture-bubble and cuticle damage from high thermal tools.',
          'Use lower temperature settings and heat-protectant barriers sensibly.',
          'Limit daily hot styling passes.',
        ],
        explanation: 'High styling heat (often exceeding 180–210 °C on curling and flat irons) rapidly dries out surface lipids and cracks lifted cuticle scales over repeated use. Dermatology tips advise wrapping hair in cotton to shorten blow-dry time, sticking to medium/cool dryer settings held a comfortable distance away, coating dry-towel hair with thermal protectant polymers before heat tools, and keeping flat irons strictly off damp strands.',
        examples: [
          'Allowing hair to air-dry 70% beforehand, coating with lightweight silicone/polymer protectant, then diffusing on low warm heat.',
          'Keeping straightening irons strictly below maximum blistering salon temperatures and limiting to special events.',
        ],
        steps: [
          'Never clamp flat irons or curling wands onto sizzling wet or damp hair.',
          'Mist or smooth an even layer of thermal protectant before blow-drying or pressing.',
          'Keep direct hot-tool contact to one steady smooth pass per section rather than repeating four passes.',
        ],
        mistakes: [
          'Applying oily bare cooking oils before hot irons—effectively frying hair shafts.',
          'Dialing flat irons straight to 450 °F on fine strands.',
        ],
        precautions: 'Thermal tools can also burn delicate ears, neck skin, and fingertips; monitor settings cautiously.',
        takeaways: [
          'Lower heat settings, protectant polymers, and partial air drying sharply curtail thermal wear.',
          'Never flat-iron wet strands.',
        ],
        related: ['Hair Oils & Heat Protectants', 'Weathering & Cuticles'],
        sourceIds: ['aad-hair-habits', 'aad-healthy-hair'],
      }),
      L('hair-101-tension', 'Protective Styling vs. Chronic Root Tension', {
        intro: 'Sleek pulled-back styles look effortless, yet relentless root tugging day after day creates silent hairline discomfort and eventual breakage.',
        objectives: [
          'Recognize early soreness cues signaling excessive follicle pulling.',
          'Alternate parting and reduce tight elastics cleanly.',
          'Choose gentle scrunchies and relaxed protective braids.',
        ],
        explanation: 'AAD dermatology guidance cautions that hairstyles pulling firmly on roots—tight high ponytails, slicked buns, rigid extensions, or very tight cornrows—exert continuous mechanical traction along frontal temples and margins. Feeling persistent soreness, tenderness, or tiny tension bumps means the style is too snug. Loosening tension, switching to coated fabric scrunchies, and varying sleeping placements keeps follicles stress-free.',
        examples: [
          'Swapping rubber-band top knots for loose silk scrunchies or gentle claw clips positioned differently daily.',
          'Asking stylists to leave fine hairline "baby hairs" unbraided and relaxed rather than clamped tightly.',
        ],
        steps: [
          'Check hairline comfort five minutes after styling—zero tugging or headache should remain.',
          'Unwind tight bands before sleeping and rest on smooth pillowcases.',
          'Leave periodic loose break weeks between heavier woven extensions.',
        ],
        mistakes: [
          'Taking headache pain relievers so you can tolerate tight sleek ponytails all week.',
          'Wearing thin exposed rubber elastics that shear snapped strands directly off the middle.',
        ],
        precautions: 'Long-term painful tension can risk traction alopecia—loosen styles immediately upon noticing temple thinning or soreness.',
        takeaways: [
          'Hairstyles should never hurt; loosen tension immediately if skin feels pulled.',
          'Soft covered ties and alternating placements protect hairlines.',
        ],
        related: ['Scalp Comfort', 'When to Consult a Dermatologist'],
        sourceIds: ['aad-hair-habits', 'aad-healthy-hair'],
      }),
      L('hair-101-profile-independence', 'Why Your Hair Profile Is Tracked Separately from Skin Type', {
        intro: 'Someone with very dry cheeks can still have an oily scalp and coarse wavy strands. Guessing hair care directly from facial skin fails fast.',
        objectives: [
          'Map the six independent hair dimensions tracked in RadiantSkincare.',
          'Observe scalp vs strand behavior separately without forcing stereotypes.',
          'Record honest updates in your Hair Care Dashboard.',
        ],
        explanation: 'In RadiantSkincare, haircare intelligence never inherits assumptions from facial skin typing. Instead, six distinct dimensions shape personal suggestions: curl pattern (straight, wavy, curly, coily), strand thickness (fine, medium, coarse), hair density (low, medium, high), porosity (low, medium, high), scalp profile (oily, dry, balanced, sensitive, combination), and cosmetic observations like frizz or breakage look.',
        examples: [
          'Fine, low-density straight hair with an oily scalp chooses light rinse conditioners strictly on ends, regardless of dry winter facial cheeks.',
          'Coarse, high-porosity coily strands benefit from cream conditioners + lightweight oil seals alongside gentle monthly clarifying.',
        ],
        steps: [
          'Complete RadiantSkincare\'s guided 6-step Manual Hair Assessment calmly.',
          'Keep strand observations and scalp comfort separate in your Hair Journal.',
          'Filter Hair Products cleanly in Product Explorer using your saved Hair Profile.',
        ],
        mistakes: [
          'Buying heavy shea butter creams for fine straight hair simply because facial moisturizers feel good rich.',
          'Neglecting gentle scalp washing because ends feel dry.',
        ],
        precautions: 'Hair profiles capture self-observed characteristics and are educational guides, never clinical trichology diagnoses.',
        takeaways: [
          'Six independent attributes describe real-world hair better than one label.',
          'Match hair formulas separately from facial routines.',
        ],
        related: ['Thickness, Density & Porosity', 'Curl Pattern Guide'],
        sourceIds: ['pmc-hair', 'aad-hair-care'],
      }),
    ],
    quiz: {
      title: 'Haircare Fundamentals Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'During routine hair washing, where should shampoo primarily be massaged?',
          options: [
            'Strictly onto dry hair tips only',
            'Gently onto the scalp skin and roots where oil and buildup gather',
            'Only onto soaked towels afterwards',
          ],
          correctOptionIndex: 1,
          explanation: 'Scalp skin generates oil and collects buildup; suds gently cleanse lengths during rinsing.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'How should conditioner normally be applied for balanced comfort and shine?',
          options: [
            'Concentrated along mid-lengths and ends',
            'Scrubbed tightly into greasy scalp pores only',
            'Left completely unwashed after styling heat',
          ],
          correctOptionIndex: 0,
          explanation: 'Focusing conditioner on mid-lengths and ends helps smoothness and detangling without weighing down roots.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why should detangling start at the ends and work upward cleanly with wide-tooth tools?',
          options: [
            'It prevents driving upper knots tightly downward into dense, snapping tangles',
            'It alters curl genetics permanently',
            'It thickens follicle counts instantly',
          ],
          correctOptionIndex: 0,
          explanation: 'Working softly from tips upward loosens knots incrementally with lower mechanical breakage risk.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'What physical cue warns that a ponytail or braided style risks traction-related hairline stress?',
          options: [
            'Soft loose swing',
            'Persistent scalp soreness, tightness, tingling, or pulling along the hairline',
            'Light volume',
          ],
          correctOptionIndex: 1,
          explanation: 'Pain or soreness signals excessive mechanical root pulling and requires loosening the style cleanly.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Why does clamping a flat iron directly onto wet soaked hair damage shafts rapidly?',
          options: [
            'Superheated trapped moisture turns to expanding steam inside the fiber cortex and blisters cuticles',
            'Wet keratin melts below 40 °C',
            'Water destroys cosmetic preservatives inside shampoo',
          ],
          correctOptionIndex: 0,
          explanation: 'Rapid steam vaporization inside wet hair damages cortical proteins and lifts outer cuticle scales.',
        },
      ],
    },
  },
  {
    courseCode: 'hair-structure-scalp-basics',
    academy: 'haircare',
    category: 'Hair Anatomy',
    difficulty: 'beginner',
    title: 'Hair Structure & Scalp Foundations',
    summary: 'Examine cuticle scales, fibrous cortex strength, native protective lipids, and why conditioning softens without clinically "healing" dead keratin.',
    objectives: [
      'Describe cuticle, cortex, and hydrophobic outer lipid layer roles cleanly.',
      'Understand why emerged hair strands are non-living keratin fiber.',
      'Spot weathering triggers early—UV, chemical dyes, bleach, and brushing friction.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['haircare-fundamentals', 'masks-leaveins-frizz-care'],
    tags: ['hair shaft', 'cuticle', 'cortex', 'scalp biology'],
    sourceIds: ['pmc-hair', 'aad-scalp-care'],
    lessons: [
      L('hairanat-101-layers', 'Cuticle, Cortex & Medulla: Anatomy of a Single Strand', {
        intro: 'Although a strand of hair looks like one smooth thread, beneath a microscope it resembles shingled armor layered around elastic fibrous cables.',
        objectives: [
          'Distinguish outer shingled cuticles from inner strength-giving cortex.',
          'Connect intact flat cuticles with light reflection and low friction.',
          'Recognize medulla presence varies naturally across fine vs thick hair.',
        ],
        explanation: 'As peer-reviewed cosmetic literature notes, the outermost hair cuticle consists of overlapping flat cells wrapped tightly like roof tiles, safeguarding the dense, keratin-packed inner cortex where tensile strength, curl shape, and natural melanin reside. Fine hairs often contain minimal or no central medulla core. When flat shingle edges stay aligned, strands feel silky, resist tangling, and reflect crisp shine cleanly.',
        examples: [
          'Virgin unbleached strands near the scalp often glide smoothly compared to sun-bleached shoulder ends showing raised shingles.',
          'Acidic pH rinse-out conditioners help smooth lifted cuticle scale charge post-wash.',
        ],
        steps: [
          'Notice differences in texture comparing smooth root growth against weathered bottom tips.',
          'Treat longer older ends with gentle conditioning slip each wash day.',
          'Protect sun-exposed strands with wide hats or UV-protective habits outdoors.',
        ],
        mistakes: [
          'Expecting raw high-alkaline kitchen mixtures to smooth hair shingles cleanly.',
          'Teasing or backcombing ends tightly toward roots, tearing cuticle edges backward.',
        ],
        precautions: 'Cosmetic oils and masks smooth external cuticle alignment temporarily; they never regenerate new living cellular tissue.',
        takeaways: [
          'Smooth overlapping cuticles protect inner cortical strength and produce glossy shine.',
          'Older hair ends absorb cumulative weathering first.',
        ],
        related: ['Hair Porosity', 'Conditioner Chemistry'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('hairanat-101-nonliving', 'Why Prevention Matters: Hair Fibers Are Non-Living Keratin', {
        intro: 'Unlike facial skin that constantly replaces shed surface cells from beneath, emerged hair shafts cannot biologically repair split ends once fractured.',
        objectives: [
          'Understand the fundamental biological difference between living follicles and non-living hair shafts.',
          'Recognize "split-end repair" marketing claims as temporary cosmetic film glue.',
          'Use regular small trims cleanly alongside gentle daily habits.',
        ],
        explanation: 'Living dermal activity happens beneath scalp skin inside each follicle bulb. Once hair keratin exits the scalp pore, fibers possess zero blood supply or living cellular repair engines. Conditioners, bond-supporting cosmetic serums, and silicone coats brilliantly bridge lifted scales temporarily to improve softness and reduce breakage progression—yet trimming frayed split tips prevents splits from fraying further upward.',
        examples: [
          'Applying a serum lightly on older tips reduces friction snagging until your next periodic trim.',
          'Reducing rough metal-bristle brushing keeps intact ends smooth months longer.',
        ],
        steps: [
          'Trim visibly split ends periodically rather than gluing splits indefinitely.',
          'Focus protective care on preserving existing intact lengths cleanly.',
          'Be skeptical of ads promising permanent biological healing of dead split tips.',
        ],
        mistakes: [
          'Skipping trims for two years hoping oil masks re-fuse frayed branches permanently.',
          'Treating lengths harshly assuming hair regrows smooth overnight.',
        ],
        precautions: 'Evaluate unexpected sudden thinning at the scalp root separately with a dermatologist rather than masking it with fiber serums.',
        takeaways: [
          'Prevention beats temporary camouflage—protect cuticle integrity before splits begin.',
          'Conditioners smooth and coat; scissors remove true physical splits.',
        ],
        related: ['Cosmetic Claims Reality', 'Managing Breakage Appearance'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
      L('hairanat-101-flayer', 'The Hydrophobic Outer Lipid Layer (18-MEA)', {
        intro: 'Natural hair carries a delicate water-repelling lipid coat bonded directly onto healthy cuticles—explaining why intact hair detangles smoothly.',
        objectives: [
          'Understand how the outer fatty acid coating (18-MEA) repels excessive water swelling.',
          'See why bleaching and harsh perms dissolve this coat.',
          'Substitute protective conditioning lipids when chemical treatments remove native shine.',
        ],
        explanation: 'Healthy untouched hair owes its soft hydrophobic surface friction to a thin covalently bound lipid layer rich in 18-methyleicosanoic acid (18-MEA). Bleaching, high-lift coloring, perming, and repeated alkaline washing peel away portions of that fatty layer, exposing negative water-attracting amino acids that swell rapidly in showers and snag easily against neighboring strands.',
        examples: [
          'Chemically highlighted streaks wetting instantly in seconds while tangling noticeably compared to untouched dark roots.',
          'Using cationic conditioners and light surface oils specifically on bleached sections to mimic lost smoothness.',
        ],
        steps: [
          'Notice higher friction or flash-wetting along dyed or sun-lightened streaks.',
          'Layer conditioning slip generously over color-processed hair ends.',
          'Space high-alkaline chemical dye touch-ups carefully to roots rather than overlapping previous lengths.',
        ],
        mistakes: [
          'Pulling full-strength permanent hair dye repeatedly through already bleached ends.',
          'Expecting harsh clarifying shampoos alone to leave bleached strands silky.',
        ],
        precautions: 'Follow all allergy alert skin tests printed on hair dye kits cautiously every single application; dyes carry high sensitization risks.',
        takeaways: [
          'Intact natural lipids help hair resist rapid moisture swelling and tangling.',
          'Processed strands depend heavily on external cosmetic conditioning films.',
        ],
        related: ['Hair Porosity Explained', 'Conditioners & Serums'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
      L('hairanat-101-scalp-skin', 'Scalp Skin Environment & Sebaceous Flow', {
        intro: 'Your scalp is richly vascular skin dense with sebaceous glands, sweat ducts, and hair follicles—far closer to facial T-zone physiology than dead hair ends.',
        objectives: [
          'Understand why clean scalp comfort drives comfortable hair growth appearances.',
          'Spot follicle clogging risks vs dry scalp flaking calmly.',
          'Adapt scalp washing around workouts, helmets, and climate humidity.',
        ],
        explanation: 'Scalp skin turns over surface corneocytes continuously and releases protective sebum directly beside emerging strands. When styling waxes, dry shampoo powders, sweat, and sebum linger unwashed for weeks, sticky accumulation can trigger itching or oily odor; yet harsh daily degreasing or stinging fragrance mists can leave reactive scalps taut and flaky.',
        examples: [
          'Gentle lathering with lukewarm water after muddy outdoor sports or sweaty gym days.',
          'Distinguishing small dry flaky specks on parched scalps from yellowish oily flakes associated with dandruff.',
        ],
        steps: [
          'Massage shampoo softly with fingertip cushions—never scratch with sharp nails.',
          'Rinse thoroughly around nape, crown, and behind ears where heavy creams trap easily.',
          'Monitor itchiness vs oil return days in your Hair Care Journal.',
        ],
        mistakes: [
          'Applying thick heavy coconut oil or wax butter directly onto an already itchy, flaky scalp.',
          'Ignoring lingering dandruff flaking under thick layers of scented dry shampoo.',
        ],
        precautions: 'Persistent yellowish scaling, weeping redness, or crusting may require medicated anti-dandruff treatments or clinical care.',
        takeaways: [
          'Treat the scalp gently like sensitive skin rather than inanimate fiber.',
          'Clean rinsing around crown and ears prevents sneaky residue buildup.',
        ],
        related: ['Scalp Tendencies', 'Dandruff & Clinical Care'],
        sourceIds: ['aad-scalp-care', 'aad-dandruff'],
      }),
      L('hairanat-101-weathering', 'Cumulative Hair Weathering: Sun, Swimming & Friction', {
        intro: 'Shoulder-length hair tips are typically two to four years older than fresh root hairs—carrying years of sunshine, chlorine, pillows, and coat collars.',
        objectives: [
          'Connect strand age cleanly with visible tip dryness and dullness.',
          'Minimize pool chlorine and saltwater fiber drying cleanly.',
          'Protect ends gently against wool sweaters and cotton pillow abrasion.',
        ],
        explanation: 'Every year a hair grows adds ~12–15 cm of length exposed to UV free radicals, pool chlorine oxidants, wool friction, and brushing. Wetting hair cleanly with plain tap water and smoothing a touch of light conditioner before entering chlorinated pools reduces chemical uptake inside pores, while silk/satin sleep surfaces trim overnight collar friction gently.',
        examples: [
          'Pre-soaking strands cleanly in fresh shower water before lap swimming, then rinsing promptly afterward.',
          'Tucking delicate coily ends loosely up off scratchy winter wool coats.',
        ],
        steps: [
          'Pre-wet hair gently with clean water before pool or ocean swims and wear a cap when practical.',
          'Use UV hats or shaded styles during peak sunny outdoor days.',
          'Reduce mechanical rubbing against crisp cotton towels.',
        ],
        mistakes: [
          'Leaving crunchy chlorine salt residue drying in direct sun for three hours after swimming.',
          'Blaming genetics strictly when winter coat collar friction snaps back-of-neck hairs.',
        ],
        precautions: 'Cosmetic protective tips ease mechanical stress and never treat nutritional or hormonal hair changes.',
        takeaways: [
          'Longer lengths need gentler protective handling simply because they are years older.',
          'Simple pre-swim wetting and smooth towel habits curb weathering remarkably well.',
        ],
        related: ['Managing Frizz & Breakage', 'Sun & UV Awareness'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
    ],
    quiz: {
      title: 'Hair Structure & Scalp Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which outermost layer of the hair fiber consists of overlapping tile-like scales protecting the inner shaft?',
          options: ['Follicle dermis', 'Cuticle', 'Sebum duct'],
          correctOptionIndex: 1,
          explanation: 'The overlapping shingled cuticle shields the structural fibrous cortex inside.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Can cosmetic hair masks biologically heal a physically split hair end back together forever?',
          options: [
            'Yes, masks regenerate new living cells at tips',
            'No, emerged strands are non-living keratin; conditioners coat temporarily while trims remove split ends cleanly',
            'Only if mixed with raw lemon juice',
          ],
          correctOptionIndex: 1,
          explanation: 'Emerged keratin shafts cannot regenerate biologically; trims remove physical splits while conditioners reduce further friction.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'How do chemical bleaching and repeated alkaline processes alter the natural 18-MEA surface lipid coat?',
          options: [
            'They strip away hydrophobic surface lipids, leaving hair more hydrophilic, porous, and tangle-prone',
            'They double natural sebum lubrication inside the tips',
            'They convert keratin into collagen',
          ],
          correctOptionIndex: 0,
          explanation: 'Chemical processing degrades the protective 18-MEA lipid film, increasing water uptake and friction.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Why might coating clean hair with plain water before swimming in a chlorinated pool help reduce fiber stress?',
          options: [
            'Pre-saturated hair absorbs slightly less chlorinated pool water than parched dry hair',
            'Tap water turns chlorine into hyaluronic acid',
            'It prevents curls from bending',
          ],
          correctOptionIndex: 0,
          explanation: 'Pre-wetting with fresh water reduces initial pool chemical uptake inside dry porous hair shafts.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Why are ends of waist-length hair noticeably more delicate and matte than crown growth?',
          options: [
            'Tips are several years older and carry cumulative UV, thermal, and friction weathering',
            'Follicles inject dry wax exclusively into bottom tips',
            'Gravity pulls cuticle tiles off root-ward overnight',
          ],
          correctOptionIndex: 0,
          explanation: 'Longer strands accumulate years of sunlight, washing, heat, and mechanical contact damage toward their oldest tips.',
        },
      ],
    },
  },
  {
    courseCode: 'curl-patterns-texture-guide',
    academy: 'haircare',
    category: 'Curl Patterns',
    difficulty: 'beginner',
    title: 'Understanding Straight, Wavy, Curly & Coily Patterns',
    summary: 'Recognize Type 1–4 curl characteristics fairly, observe natural air-dried patterns cleanly, and match conditioning and styling weight.',
    objectives: [
      'Compare Straight, Wavy, Curly, and Coily follicle & bend traits.',
      'Observe mixed patterns on one head without forcing rigid labels.',
      'Tailor cleansing, slip, and styling hold accurately across patterns.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['thickness-density-porosity', 'masks-leaveins-frizz-care'],
    tags: ['curl pattern', 'straight', 'wavy', 'curly', 'coily'],
    sourceIds: ['pmc-hair', 'aad-healthy-hair'],
    lessons: [
      L('curls-101-spectrum', 'The Straight-to-Coily Spectrum (Types 1 to 4)', {
        intro: 'Curl patterns describe the physical shape your strand takes naturally as it emerges from an oval or round follicle—not a strict rank of hair health.',
        objectives: [
          'Distinguish Straight (Type 1), Wavy (Type 2), Curly (Type 3), and Coily (Type 4).',
          'Connect follicle oval cross-section shape to curve tightness.',
          'Recognize mixed textures across crown, sides, and nape are completely normal.',
        ],
        explanation: 'Round hair follicles typically yield straight strands along which natural scalp sebum slides effortlessly downward. Progressively flatter or elliptical follicle curves produce gentle S-waves, helical spiral curls, or tight zig-zag coils. Tightly coiled paths slow sebum travel down hair bends while creating natural lift, shrinkage, and stunning volume alongside higher fragility at each curve point.',
        examples: [
          'Type 2 wavy crown sitting over almost straight hair near the humid nape of the neck.',
          'Type 4 coily hair showing dense natural springiness and dramatic apparent length shrinkage when dry.',
        ],
        steps: [
          'Identify your most common air-dried pattern without labeling tighter curls "damaged."',
          'Pay extra conditioning attention along tighter bends and turns.',
          'Note regional variations across top crown vs underneath layers calmly.',
        ],
        mistakes: [
          'Thinking frizzy brushed wavy hair is simply "unruly straight hair."',
          'Expecting coily curls to slick cleanly with rules built for straight strands.',
        ],
        precautions: 'Curl patterns shift gently with moisture, hormones, and age—avoid aggressive chemical relaxers without full caution.',
        takeaways: [
          'Hair bends slow natural scalp oil migration toward ends.',
          'Multiple curl widths on a single head are common and completely normal.',
        ],
        related: ['Hair Thickness vs Density', 'Curl Care Products'],
        sourceIds: ['pmc-hair', 'aad-hair-care'],
      }),
      L('curls-101-observing', 'How to Observe True Pattern Without Styling Distortion', {
        intro: 'Judging curl pattern after tying damp braids, blasting round brushes, or coating hair in heavy wax masks what your strands actually do unassisted.',
        objectives: [
          'Run a clean air-dry pattern observation after basic washing.',
          'Avoid pulling curls straight with heavy towels or tight combs post-rinse.',
          'Handle "Uncertain / Mixed" patterns thoughtfully inside RadiantSkincare.',
        ],
        explanation: 'To observe baseline curl tendency cleanly, wash with a mild cleanser, smooth on light rinse-out conditioner, gently finger-comb in the shower, rinse, and blot excess dripping water without rough rubbing or styling gels. Let hair dry completely undisturbed in indoor air; then compare crown, side, and underneath bends cleanly.',
        examples: [
          'Discovering soft S-waves emerging unexpectedly once brushing stops post-shower.',
          'Noticing tightly coiled spring ringlets contracting upward once water evaporates completely.',
        ],
        steps: [
          'Skip heavy oils, mousses, and diffusers purely on observation day.',
          'Pat wet strands gently with smooth microfiber and resist touching while air drying.',
          'Record dominant pattern inside Hair Type Assessment.',
        ],
        mistakes: [
          'Judging curl pattern strictly right out of dripping shower water when weight drags waves straight.',
          'Brushing fluffy dry curls vigorously before checking curl shape.',
        ],
        precautions: 'Avoid forcing prolonged cold drafts over soaked scalps if uncomfortable.',
        takeaways: [
          'True natural curl pattern shows clearest after gentle, product-free air drying.',
          'Wet water weight often disguises light waves until fully dried.',
        ],
        related: ['Manual Hair Assessment', 'Wash-Day Setup'],
        sourceIds: ['aad-healthy-hair', 'pmc-hair'],
      }),
      L('curls-101-straight-wavy', 'Straight & Wavy Care: Balancing Lightness Without Grease', {
        intro: 'Straight and loose wavy textures easily lose bounce when loaded with rich thick butters meant for super dense coils.',
        objectives: [
          'Tailor conditioning lightness for Type 1 and Type 2 strands.',
          'Avoid flat, weighed-down roots from heavy styling creams.',
          'Enhance loose wave clumping cleanly with sheer gel or light mousse.',
        ],
        explanation: 'Because straight and loose wavy strands let scalp oils migrate fast along gentler curves, heavy unrefined waxes or rich coconut oils quickly create stringy, separated clumps and greasy bangs. Lightweight fluid conditioners rinsed cleanly plus watery leave-in mists or airy curl foams help waves clump smoothly without crushing root lift.',
        examples: [
          'Swapping thick jar masks for lightweight watery-gel conditioners applied strictly ear-down on fine waves.',
          'Scrunching light curl gel gently over dripping wet waves instead of rubbing heavy shea creams afterward.',
        ],
        steps: [
          'Pick lighter humectant-rich lotions and fluid leave-in mists over heavy oils.',
          'Apply conditioning products primarily along mid-lengths and dry bottom third.',
          'Scrunch gently with microfiber towels if nurturing wave definition.',
        ],
        mistakes: [
          'Brushing dry air-dried Type 2 waves repeatedly until soft wave clumps puff into chaotic frizz.',
          'Slathering heavy scalp oils nightly onto quick-greasiness straight strands.',
        ],
        precautions: 'If scalp tends oily simultaneously, wash steadily rather than forcing multi-week shampoo skips.',
        takeaways: [
          'Straight and wavy patterns shine brightest with lightweight moisture and minimal heavy grease.',
          'Detangle waves damp rather than brushing continuously once dry.',
        ],
        related: ['Conditioner Selection', 'Thickness & Density'],
        sourceIds: ['aad-healthy-hair', 'pmc-hair'],
      }),
      L('curls-101-curly-coily', 'Curly & Coily Care: Protecting Slip, Shrinkage & Moisture', {
        intro: 'Tightly spiraled curly and coily strands face sharp bend points where cuticles lift naturally—making hydration, slip, and minimal breakage paramount.',
        objectives: [
          'Explain why tight bends create fragile snap points and dry tips.',
          'Use rich slip conditioners, creams, and sealing emollients thoughtfully.',
          'Respect natural curl shrinkage rather than fighting it endlessly with heat.',
        ],
        explanation: 'Along every narrow loop of curly or zig-zag coil, cuticle scales lift minutely along outer curves while scalp oils rarely reach mid-shaft bends cleanly. Generous creamy conditioners containing conditioning emollients and fatty alcohols smooth inter-strand friction during wet detangling, while richer curl creams, leave-ins, or small amounts of light sealing oil slow evaporation across air-dry hours.',
        examples: [
          'Applying leave-in cream + curl defining gel onto soaking wet sectioned Type 3/4 curls to lock smooth grouped clumps.',
          'Embracing natural volume and gentle satin bonnets rather than yanking shrink-back curls straight every morning.',
        ],
        steps: [
          'Cleanse scalp gently—avoid daily harsh stripping detergents along dry coils.',
          'Condition in smaller sections with generous water and detangling slip.',
          'Seal hydrated curls calmly with cream/leave-in or light oil while still wet.',
        ],
        mistakes: [
          'Combing completely dry Type 4 coils with fine teeth—guaranteed snap and tenderness.',
          'Replacing water hydration entirely with bare greasing oils.',
        ],
        precautions: 'Watch heavy wax/butter buildup along scalp skin; clarify gently periodically if roots feel coated or itchy.',
        takeaways: [
          'Curly and coily hair thrives on water + creamy slip + calm low-friction styling.',
          'Never detangle dense tight curls bone-dry.',
        ],
        related: ['Hair Masks & Leave-Ins', 'Protective Scalp Care'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
      L('curls-101-styling-habits', 'Adapting Styling & Refresh Days Across Patterns', {
        intro: 'Good haircare avoids washing daily just to fix squished morning bends; smart between-wash refreshes save hours and preserve natural softness.',
        objectives: [
          'Practice friction-free morning resets between wash days.',
          'Know why moisture refreshes work differently for straight vs coily textures.',
          'Align refresh frequency smoothly inside Weekly Care Planner.',
        ],
        explanation: 'Straight hair often refreshes effortlessly with light root oil blotting or targeted bangs washes instead of wetting the whole length daily. Meanwhile, waves, curls, and coils perk back into neat shapes via lightly misting plain water plus a tiny dab of watered-down leave-in conditioner smoothed gently over frizzy outer halo strands—and sleeping softly wrapped on satin preserves shape days longer.',
        examples: [
          'Misting puffy day-3 spirals lightly with water and smoothing finger-coils gently.',
          'Pineapple-clipping long wavy hair loosely atop the head with a silk scrunchie before bed.',
        ],
        steps: [
          'Protect sleep friction gently using loose satin bonnets, scarves, or pillowcases.',
          'Use light localized water mists rather than drenching hair fully every morning.',
          'Spot-wash bangs or oily hairline gently if needed between full wash days.',
        ],
        mistakes: [
          'Heaping layer after layer of heavy dry shampoo or thick oil daily onto unwashed hair.',
          'Re-ironing bends straight every morning at maximum temperatures.',
        ],
        precautions: 'Watch out for itchy buildup when extending days between washes—adjust schedule cleanly to fit your scalp feel.',
        takeaways: [
          'Smart sleep protection and light water refreshes cut weekly breakage substantially.',
          'Keep refresh habits synced to scalp comfort, not rigid trends.',
        ],
        related: ['Weekly Wash-Day Plans', 'Frizz & Breakage Management'],
        sourceIds: ['aad-healthy-hair', 'aad-hair-habits'],
      }),
    ],
    quiz: {
      title: 'Curl Patterns & Texture Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'How should hair be prepared to observe your true unstyled curl pattern honestly?',
          options: [
            'Wash gently, apply minimal light conditioner, pat gently, and let air-dry undisturbed without styling gels or brushes',
            'Blow-dry straight on high heat and brush briskly',
            'Coat damp strands in thick styling wax and tightly braid overnight',
          ],
          correctOptionIndex: 0,
          explanation: 'Product-free, undisturbed air drying reveals your genuine natural wave/curl/coil configuration.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Why do straight and loose wavy patterns frequently feel weighed down by thick coil butters?',
          options: [
            'Natural scalp sebum travels down gentler curves readily, so heavy oils quickly feel greasy and flat',
            'Straight hair rejects water chemically',
            'Butters turn straight strands coily overnight',
          ],
          correctOptionIndex: 0,
          explanation: 'Straighter contours allow faster sebum spread and flatten easily under dense waxes/butters.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why should tightly coiled Type 4 strands avoid dry detangling with fine-tooth combs?',
          options: [
            'Sharp spiral bends have lifted surface edges that easily snag and snap without water and creamy slip',
            'Coiled strands contain no keratin',
            'Fine combs melt in cool room humidity',
          ],
          correctOptionIndex: 0,
          explanation: 'Wet hair coated generously in slippery conditioner glides knots apart with far fewer snapped fibers.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'True or false: Every section across your scalp must share the exact same single curl pattern.',
          options: [
            'True—mixed waves and tight curls on one head mean illness',
            'False—multiple subtle curl widths across crown, sides, and nape are very common',
          ],
          correctOptionIndex: 1,
          explanation: 'Natural variation in pattern tightness across different scalp zones is normal.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Which night habit safely preserves curly/wavy styling cleanly between wash days without heat?',
          options: [
            'Tight elastic buns and rough scratching',
            'Loose protective clipping with silk/satin scrunchies and smooth pillowcases or bonnets',
            'Spraying concentrated alcohol mist directly on scalp skin',
          ],
          correctOptionIndex: 1,
          explanation: 'Low-friction silk/satin surfaces and relaxed gathering maintain curl grouping without mechanical breakage.',
        },
      ],
    },
  },
  {
    courseCode: 'thickness-density-porosity',
    academy: 'haircare',
    category: 'Hair Characteristics',
    difficulty: 'intermediate',
    title: 'Strand Thickness, Hair Density & Practical Porosity (Beyond the Float Test)',
    summary: 'Measure strand width vs follicle count accurately, interpret porosity by real shower/drying cues, and see why the viral glass-float test misleads.',
    objectives: [
      'Separate individual strand thickness (fine/medium/coarse) from overall hair density (low/medium/high).',
      'Assess porosity practically via wetting speed, absorption, and drying time.',
      'Explain scientific flaws in the popular glass-of-water float test.',
    ],
    prerequisites: ['hair-structure-scalp-basics'],
    relatedCourses: ['curl-patterns-texture-guide', 'masks-leaveins-frizz-care'],
    tags: ['thickness', 'density', 'porosity', 'float test limitations'],
    sourceIds: ['pmc-hair', 'aad-hair-care'],
    lessons: [
      L('tdp-101-thickness-density', 'Strand Thickness vs. Overall Hair Density', {
        intro: 'People constantly call hair "thin" when they mean either tiny delicate threads OR fewer strands per square inch—yet those require opposite styling weights.',
        objectives: [
          'Distinguish single-strand diameter (fine, medium, coarse) from total strand count (density).',
          'Check strand feel safely using a clean naturally shed hair.',
          'Observe density calmly through simple partings under indoor light.',
        ],
        explanation: 'Strand thickness (diameter) describes how wide one single hair is: fine strands feel barely palpable between thumb and index finger; medium strands feel gently silky yet present; coarse strands feel firm and distinct. Hair density describes how closely packed those strands sit on your scalp: look cleanly at parted crown hair under even lighting—high density hides scalp skin thoroughly even when parted, while low density shows clear scalp lines easily.',
        examples: [
          'Fine + High Density hair: lots of thin individual strands that tangle quickly unless detangled with super-light fluid conditioner.',
          'Coarse + Low Density hair: thick sturdy wires spaced slightly apart—needs moderate lightweight cream rather than heavy flat glue.',
        ],
        steps: [
          'Roll one clean shed dry strand gently between clean thumb and finger to sense thickness.',
          'Examine natural crown and side parts under soft light to check density coverage.',
          'Choose product richness primarily from thickness + porosity, and product quantity from density.',
        ],
        mistakes: [
          'Confusing high hair volume/frizz directly with "coarse strands."',
          'Using heavy waxes on fine, high-density strands just because ponytails feel thick.',
        ],
        precautions: 'Sudden noticeable widening of scalp part lines or unusual shedding clumps merits medical evaluation cleanly.',
        takeaways: [
          'Thickness = single thread width; Density = how many threads share an inch.',
          'All four combinations (like fine-dense or coarse-sparse) occur naturally.',
        ],
        related: ['Choosing Hair Products', 'Manual Hair Profile'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('tdp-101-porosity', 'Practical Hair Porosity: Cuticle Openness in Real Water', {
        intro: 'Hair porosity describes how quickly hair absorbs and releases moisture based on whether outer cuticle shingles lie super tight or slightly lifted.',
        objectives: [
          'Compare low, medium, and high porosity wetting and drying traits.',
          'Link chemical, heat, or UV wear to increased porosity.',
          'Use practical shower cues instead of gimmicky props.',
        ],
        explanation: 'In low-porosity hair, tightly compacted cuticles resist rapid soaking: shower water beads visibly briefly before soaking in, conditioning creams can sit greasily on top unless emulsified well, and washed hair takes hours to air dry. Medium-porosity strands wet steadily, take conditioner gracefully, and dry evenly. High-porosity hair—often naturally very textured or color/heat processed—soaks soaking wet in seconds and loses hydration rapidly.',
        examples: [
          'Low porosity: running warm water gently over hair for 30+ seconds before strands even feel saturated, then watching cream sit white if applied cold.',
          'High porosity: highlighted ends drinking up conditioner immediately yet drying crispy within 30 minutes.',
        ],
        steps: [
          'Observe how fast bare washed hair wets right under gentle shower spray.',
          'Notice whether leave-in creams absorb smoothly or sit waxy on outer strands.',
          'Track total air-dry duration calmly across two normal wash days.',
        ],
        mistakes: [
          'Piling giant spoonfuls of raw shea oil onto low-porosity strands and blaming shampoo for heavy residue.',
          'Skipping sealing cream or light oil entirely on high-porosity bleached hair.',
        ],
        precautions: 'Very high porosity paired with sudden mid-shaft snapping indicates minimizing heat and harsh dye promptly.',
        takeaways: [
          'Porosity reveals how readily strands take in water and lose moisture back out.',
          'Shower wetting speed and dry-time observations offer practical guidance.',
        ],
        related: ['Hair Structure & 18-MEA', 'Leave-In Conditioners'],
        sourceIds: ['pmc-hair', 'aad-hair-habits'],
      }),
      L('tdp-101-float-test-myths', 'Limitations of the Viral Hair Float Test', {
        intro: 'Countless tutorials instruct dropping one shed strand into a cup of water: sink = high porosity, float = low porosity. Cosmetic scientists disagree.',
        objectives: [
          'Understand water surface tension and air-bubble adhesion flaws.',
          'Recognize how microscopic product residue or air pockets skew float results completely.',
          'Replace cup tricks with reliable wetting/drying observations.',
        ],
        explanation: 'A single human hair weighs fractions of a milligram, meaning clean water\'s strong surface tension easily buoys even damaged high-porosity hair unless forcefully submerged—while lingering conditioner residue, silicone buildup, or trapped micro-bubbles along curled twists alter buoyancy wildly. Furthermore, water temperature and mineral hardness shift results between sinks. Never let a cup test override how hair genuinely wets, feels, and dries in daily routines.',
        examples: [
          'Dropping two strands cut from the exact same head into tap water—watching one coated tip float cleanly while another drops after swirling.',
          'Evaluating true absorption by misting clean damp hair with water rather than trusting cup buoyancy.',
        ],
        steps: [
          'Skip water-glass buoyancy games altogether.',
          'Judge real porosity cleanly on freshly washed, residue-free hair during actual showers.',
          'Confirm via leave-in absorption and dry-time feel over two weeks.',
        ],
        mistakes: [
          'Rewriting an entire expensive routine strictly because a hair rested on top of tap water tension.',
          'Testing unwashed oiled strands inside a glass and calling hair low-porosity.',
        ],
        precautions: 'RadiantSkincare clearly flags the float test as unreliable so users avoid wasting money on mismatched formulas.',
        takeaways: [
          'Surface tension, curls, and stray product residue make cup float tests unreliable.',
          'Wetting speed, product uptake, and drying speed give much truer observations.',
        ],
        related: ['Evidence Literacy', 'Manual Hair Assessment'],
        sourceIds: ['pmc-hair', 'aad-hair-care'],
      }),
      L('tdp-101-matching-porosity', 'Caring for Low vs. High Porosity Without Overcomplicating', {
        intro: 'Adjusting water warmth, formulation thickness, and gentle emulsifying transforms both stubborn low-porosity buildup and thirsty high-porosity dryness.',
        objectives: [
          'Tailor leave-in density and warm water rinsing for low porosity.',
          'Layer humectant hydration plus protective lipids for high porosity.',
          'Keep formulas clear of unnecessary heavy waxes.',
        ],
        explanation: 'Low-porosity strands thrive on lightweight liquid or fluid conditioners applied with warm water and thoroughly emulsified between wet hands before smoothing through—paired periodically with gentle mild clarifying shampoos so surface buildup never accumulates. High-porosity hair prefers patient multi-step hydration: conditioning masks, leave-in lotions, and small seals of lightweight oils or silicones to slow rapid drying.',
        examples: [
          'Low porosity: lighter fluid leave-in spray + tiny dime drop lightweight argan/hemi-squalane serum only at tips.',
          'High porosity: hydrating conditioner + moisturizing leave-in cream + small sealing oil layer on weathered ends.',
        ],
        steps: [
          'Wash gently with warm (never cold icy) water on low-porosity hair so cuticles accept light moisture.',
          'Emulsify creamy conditioners with splashes of water between hands before applying to porous or low-porosity hair.',
          'Finish high-porosity damp lengths lightly with emollient sealant to slow crisp drying.',
        ],
        mistakes: [
          'Baking thick protein-heavy masks onto low-porosity virgin hair weekly expecting effortless bounce.',
          'Leaving porous hair totally bare with harsh sulfate shampoo alone.',
        ],
        precautions: 'Avoid extreme hot boiling water or prolonged hot steam caps on reactive scalps.',
        takeaways: [
          'Low porosity prefers light textures and periodic buildup clearing.',
          'High porosity prefers layered hydration plus gentle outer sealing.',
        ],
        related: ['Masks & Leave-Ins', 'Shampoo Selection'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('tdp-101-combining', 'Putting All Hair Characteristics Together Calmly', {
        intro: 'Your curl pattern, strand thickness, density, porosity, and scalp feel form one balanced map—helping narrow dozens of bottles down to two or three smart staples.',
        objectives: [
          'Use thickness + porosity to guide product texture weight.',
          'Use hair density + curl length to calibrate portion size.',
          'Adjust wash cadence around scalp profile independently.',
        ],
        explanation: 'Think of haircare matching cleanly as three simple dials: Scalp sets cleansing strength and wash frequency; Thickness + Porosity guide texture richness (light fluid vs creamy butter); Density + Length determine how much product you dispense into your palm. Testing small measured amounts prevents heavy coating while ensuring coarse dense heads get enough coverage.',
        examples: [
          'Oily scalp + Coarse high-porosity wavy dense lengths -> Mildly clarifying wash on scalp weekly twice, rich smoothing mask strictly ear-down.',
          'Balanced scalp + Fine low-porosity curly moderate-density hair -> Gentle mild shampoo, featherweight leave-in lotion, small dime of light curl gel.',
        ],
        steps: [
          'Review your saved six-attribute summary in RadiantSkincare Hair Care Dashboard.',
          'Adjust scoop quantities subtly by hair density rather than copying big social-media fistfuls.',
          'Record hair softness and tangling across two washes before switching formulas.',
        ],
        mistakes: [
          'Picking haircare solely from "curly" on a front bottle without checking fine vs coarse suitability.',
          'Using palm-sized mask mounds on short low-density fine hair.',
        ],
        precautions: 'If scalp flaking accompanies oily/dry mismatch, resolve scalp comfort first with dermatology-backed scalp options.',
        takeaways: [
          'Texture follows thickness + porosity; scoop amount follows density; wash rhythm follows scalp.',
          'Combining all six clues clarifies product selection immediately.',
        ],
        related: ['Haircare Plan Generator', 'Product Category Explorer'],
        sourceIds: ['aad-hair-care', 'pmc-hair'],
      }),
    ],
    quiz: {
      title: 'Thickness, Density & Porosity Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which attribute measures the physical width/diameter of one individual hair strand?',
          options: ['Hair density', 'Strand thickness (fine, medium, coarse)', 'Scalp sebum output'],
          correctOptionIndex: 1,
          explanation: 'Strand thickness describes individual fiber width, whereas density counts how closely strands grow on the scalp.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Why is the viral glass-of-water "hair float test" considered unreliable by cosmetic science?',
          options: [
            'Water surface tension, curly twists, mineral content, and stray product residue alter buoyancy randomly',
            'Human hair weighs more than cast iron',
            'Clean water dissolves hair keratin instantly',
          ],
          correctOptionIndex: 0,
          explanation: 'Tiny hair weight interacts unpredictably with surface tension, micro-bubbles, and conditioning coatings.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Which observation strongly characterizes low-porosity hair during normal washing?',
          options: [
            'Water beads momentarily before soaking thoroughly, creams easily sit heavy on the surface, and hair dries slowly',
            'Hair saturates instantly in 2 seconds and dries bone-dry in 10 minutes',
            'Hair stretches cleanly by 200%',
          ],
          correctOptionIndex: 0,
          explanation: 'Compacted cuticles repel water initially and hold absorbed moisture longer once saturated.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Which routine weight usually benefits high-density hair with fine individual strands best?',
          options: [
            'Generous coverage distribution of lightweight fluid conditioners rather than heavy stiff waxes',
            'Two palmfuls of thick petroleum ointment at the crown',
            'Zero detangling conditioner',
          ],
          correctOptionIndex: 0,
          explanation: 'Fine strands crush easily under dense wax, while high strand density still needs light slippery distribution to prevent knots.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'When designing a complete haircare routine, which attribute should primarily guide wash-day shampoo frequency?',
          options: ['Hair length', 'Scalp profile (oiliness, buildup, or dryness tendency)', 'Only eye color'],
          correctOptionIndex: 1,
          explanation: 'Shampoo cleans scalp skin and roots, so scalp comfort and buildup pace dictate cleansing cadence.',
        },
      ],
    },
  },
  {
    courseCode: 'scalp-tendencies-care',
    academy: 'haircare',
    category: 'Scalp Care',
    difficulty: 'intermediate',
    title: 'Oily, Dry, Balanced & Sensitive Scalp Care',
    summary: 'Distinguish oily scalp buildup, tight dry-feeling scalps, and dandruff triggers while protecting comfort cleanly.',
    objectives: [
      'Match scalp cleansing frequency calmly to oily, dry, balanced, or sensitive traits.',
      'Separate dry-air flaking from oily stubborn dandruff tendencies.',
      'Know when itching, sores, or scaling call for clinical or medicated options.',
    ],
    prerequisites: ['hair-structure-scalp-basics'],
    relatedCourses: ['shampoo-conditioner-science', 'when-to-seek-professional-care'],
    tags: ['scalp care', 'oily scalp', 'dry scalp', 'sensitive scalp', 'dandruff'],
    sourceIds: ['aad-scalp-care', 'aad-dandruff', 'medlineplus-cosmetics'],
    lessons: [
      L('scalp-101-oily', 'Caring for Oily & Buildup-Prone Scalps', {
        intro: 'Oily scalps look flat and feel slightly sticky within a day or two after washing—yet harsh daily alcohol sprays or nail-scratching worsen tenderness fast.',
        objectives: [
          'Adjust wash cadence cleanly rather than forcing uncomfortable "hair training" myths.',
          'Cleanse along parted crown, nape, and behind ears patiently.',
          'Keep rich conditioners away from root skin.',
        ],
        explanation: 'Sebaceous glands at hair roots operate largely under genetics and hormonal signals—waiting five miserable itchy days rarely "trains" glands to shut off oil. If scalp hair gets oily quickly or after daily workouts, washing consistently with a mild clarifying or everyday balancing shampoo preserves clean follicle comfort while protecting dry ends with targeted lower-shaft conditioner.',
        examples: [
          'Shampooing every 1–2 days along scalp roots while skipping conditioner cleanly above the ears.',
          'Avoiding dry-shampoo piling across four consecutive unwashed days without rinsing pores free.',
        ],
        steps: [
          'Divide thick hair cleanly with fingertips so water and shampoo actually reach crown skin.',
          'Massage softly for 45 seconds before rinsing completely warm.',
          'Limit dry shampoo strictly as an occasional morning bridge rather than permanent wash replacement.',
        ],
        mistakes: [
          'Piling layers of powdery dry shampoo over grease all week until follicles feel sore.',
          'Rubbing rich scalp oils nightly onto oily crown skin.',
        ],
        precautions: 'Sudden severe scalp greasiness paired with smelly yellow scales warrants checking medicated dandruff or dermatology guidance.',
        takeaways: [
          'Frequent gentle scalp washing is completely safe when lengths receive targeted protection.',
          'Proper water-and-lather scalp contact outperforms aggressive dry shampoo layering.',
        ],
        related: ['Shampoo Formulations', 'Weekly Schedules'],
        sourceIds: ['aad-scalp-care', 'aad-healthy-hair'],
      }),
      L('scalp-101-dry-vs-dandruff', 'Dry-Feeling Scalp vs. Oily Flaking (Dandruff Awareness)', {
        intro: 'Seeing white flakes on dark collar shoulders leads many people to grab heavy scalp oils immediately—which can actually backfire badly on dandruff.',
        objectives: [
          'Differentiate tiny tight dry-air skin dust from larger oily yellowish dandruff flakes.',
          'Understand AAD tips on cleansing vs moisturizing flaky scalps.',
          'Recognize targeted OTC anti-dandruff options versus everyday cosmetic shampoos.',
        ],
        explanation: 'True dry-feeling scalps often accompany dry facial skin, cool winter air, and hot showers—feeling tight with tiny wispy flakes and little oil. Conversely, common dandruff (often linked clinically with seborrheic skin reactivity to natural surface yeast thriving in sebum) frequently involves an oily scalp and larger, clumped waxy flakes. Smearing raw cooking oil across oily dandruff feeds yeast irritation further, whereas AAD advises targeted medicated washes alternating cleanly by hair texture.',
        examples: [
          'Tight dry scalp in winter improving smoothly when swapping scorching hot daily sulfates down to lukewarm gentle hydrating washes.',
          'Oily persistent flakes settling calmly when rotating an approved medicated anti-dandruff wash directly onto scalp skin.',
        ],
        steps: [
          'Inspect whether flakes look tiny/powdery on dry roots or clumped/waxy on oily roots.',
          'If trying OTC dandruff shampoo, massage gently onto scalp for the label contact minutes (often 3–5 min) before rinsing.',
          'Follow carefully with regular conditioner along ends so medicated scalp washes do not parch tips.',
        ],
        mistakes: [
          'Applying raw kitchen oil masks onto persistent waxy scalp flaking thinking oil cures everything.',
          'Using medicated dandruff shampoo blindly along hair ends while barely lathering the scalp.',
        ],
        precautions: 'Targeted medicated dandruff shampoos carry active OTC drug claims; see a dermatologist if redness, bleeding crusts, or painful plaques persist.',
        takeaways: [
          'Not all white flakes stem from dryness—many accompany oily dandruff.',
          'Match scalp care gently without feeding reactive oiliness.',
        ],
        related: ['Cosmetic vs Drug Labels', 'When to Seek Clinical Care'],
        sourceIds: ['aad-dandruff', 'fda-cosmetic-vs-drug'],
      }),
      L('scalp-101-sensitive', 'Calm Care for Reactive & Sensitive Scalps', {
        intro: 'Tight stinging, redness after hair styling, or itching right along the crown signals your scalp reacts strongly to surfactants, fragrances, or heat.',
        objectives: [
          'Spot common scalp triggers: fragrances, essential oils, harsh surfactants, and scalding blow dryers.',
          'Select calm fragrance-free or mild amino-acid/non-ionic washes.',
          'Protect sensitive scalps cleanly during hair coloring or outdoor sunshine.',
        ],
        explanation: 'Scalp skin absorbs topical fragrance and residue closely around dense hair follicles. Peppermint tingling shampoos ("cooling scalp scrubs"), heavy botanical extracts, gritty salt scrubs, and high heat nozzles easily trigger stinging or soreness on sensitive heads. Switching to gentle low-fragrance formulas, testing new dye batches carefully, and cool-setting dryers restores day-to-day comfort quickly.',
        examples: [
          'Dropping gritty peppermint sea-salt scalp scrubs in favor of gentle fingertip massage with mild fragrance-free wash.',
          'Applying light mineral sunscreen or wearing hats cleanly along exposed hair parts on sunny afternoons.',
        ],
        steps: [
          'Eliminate menthol, tea-tree blasts, and gritty salt scrubs temporarily when scalps sting.',
          'Keep shampoo ingredients simple and thoroughly rinsed behind ears.',
          'Wear hats rather than burning exposed scalp parts outdoors.',
        ],
        mistakes: [
          'Equating strong peppermint tingle with effective clean scalp health.',
          'Skipping post-wash rinsing completely along the thick lower back hairline.',
        ],
        precautions: 'Intense sudden hair-dye burning or swelling demands instant lukewarm rinsing and urgent medical attention.',
        takeaways: [
          'Tingling scents signal irritation, not deeper cleansing.',
          'Thorough rinsing and mild surfactants soothe reactive scalps calmly.',
        ],
        related: ['Ingredient Sensitivities', 'Sun Protection for Scalp Parts'],
        sourceIds: ['aad-scalp-care', 'fda-fragrances'],
      }),
      L('scalp-101-combination', 'Combination Scalps & Balanced Maintenance', {
        intro: 'Some scalps feel freshly greasy right around front temples and bangs while feeling parched dry around the lower nape or crown.',
        objectives: [
          'Address oily bangs or sweat bands without stripping every wash day.',
          'Keep balanced scalps stable across workouts and humid seasons.',
          'Adjust wash habits simply rather than hoarding five scalp serums.',
        ],
        explanation: 'Combination scalp tendencies often reflect uneven sebum distribution, frequent forehead hair touching, or sweat trapped under headphones and caps. Gentle full washes every few days paired cleanly with targeted front-fringe spot washes on gym days preserves volume without turning nape roots tight or irritated.',
        examples: [
          'Washing solely pinned-forward bangs cleanly over the sink midweek while leaving healthy back lengths undisturbed.',
          'Wiping gym headband sweat gently post-workout instead of trapping salty grime all evening.',
        ],
        steps: [
          'Avoid continuously twirling or touching crown hair and bangs with hand lotions.',
          'Wash exercise cap liners and pillowcases frequently.',
          'Rotate mild everyday cleanser with gentle periodic clarifying only when roots feel coated.',
        ],
        mistakes: [
          'Using ultra-strong clarifying shampoo every single morning on mild combination roots.',
          'Touching greasy hairline curls endlessly throughout work calls.',
        ],
        precautions: 'Keep hair sprays and stiff edge gels off irritated temple skin cleanly before bed.',
        takeaways: [
          'Spot-washing bangs and cleaning headwear solves localized grease effortlessly.',
          'Balance prevents creating dry rebound itch.',
        ],
        related: ['Workout Wash Timing', 'Weekly Care Plans'],
        sourceIds: ['aad-scalp-care', 'aad-healthy-hair'],
      }),
      L('scalp-101-clinical-boundaries', 'Scalp Red Flags That Belong to a Dermatologist', {
        intro: 'Cosmetic shampoos clean surface comfort cleanly—they never diagnose or cure active scalp pathology, alopecia disorders, or scalp infections.',
        objectives: [
          'Identify clinical signs beyond normal cosmetic dry/oily variability.',
          'Prepare concise personal observations before seeing a clinician.',
          'Avoid wasting months rotating harsh scrubs over sore scalp conditions.',
        ],
        explanation: 'AAD scalp care guidelines point out clear signs warranting medical care rather than self-care experimentation: rapidly spreading smooth bald patches, painful oozing sores, thick silvery scales bleeding when lifted, persistent intense burning itching unresponsive to gentle OTC washes, or sudden eyebrow/hairline loss accompanied by scarring shine.',
        examples: [
          'Taking clear personal timeline notes on start dates, recent new products, and itchy locations cleanly into a clinical dermatology consultation.',
          'Pausing cosmetic dyes and scented styling mists promptly until a dermatologist diagnoses sore scalp rash.',
        ],
        steps: [
          'Inspect unexplained tender or patchy scalp areas calmly in two-mirror light.',
          'Stop aggressive scrubbing, tight braiding, and DIY acidic scalp tonics immediately.',
          'Schedule an in-person clinical visit with a board-certified dermatologist or physician.',
        ],
        mistakes: [
          'Trying homemade raw garlic, vinegar, or essential oil burns on patchy hair loss.',
          'Masking worsening weeping scalp inflammation underneath hair extensions.',
        ],
        precautions: 'Never delay medical evaluation when painful lesions, patchy hair loss, or fever accompany scalp changes.',
        takeaways: [
          'Cosmetics clean and soothe cosmetic comfort; clinicians diagnose and treat scalp disorders.',
          'Calm product timelines help physicians pinpoint contact allergies faster.',
        ],
        related: ['When to Seek Care', 'Recognizing Product Reactions'],
        sourceIds: ['aad-dandruff', 'aad-scalp-care'],
      }),
    ],
    quiz: {
      title: 'Scalp Care Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which misconception can worsen common oily dandruff flaking?',
          options: [
            'Washing gently with an approved anti-dandruff shampoo',
            'Assuming all flakes equal dry skin and applying heavy untreated kitchen oils onto an oily scalp',
            'Conditioning hair ends cleanly',
          ],
          correctOptionIndex: 1,
          explanation: 'Oily dandruff often involves natural scalp yeasts thriving on excess oils; raw heavy oils can aggravate irritation.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'Does letting scalp oil accumulate unwashed for weeks train oil glands to stop producing sebum?',
          options: [
            'No—oil flow reflects genetics and normal physiology, so wash cadence should follow real scalp comfort',
            'Yes, after exactly 14 days oil stops forever',
            'Only if cold water replaces shampoo permanently',
          ],
          correctOptionIndex: 0,
          explanation: 'Skipping comfortable washing rarely alters gland biology permanently and can worsen smelly buildup or itching.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'How should sensitive scalps interpret heavy cooling menthol or gritty scrub tingling?',
          options: [
            'Guaranteed follicle growth boost',
            'Potential sensory irritation from fragrant volatiles or abrasive scrub particles',
            'Mandatory daily step',
          ],
          correctOptionIndex: 1,
          explanation: 'Minty tingling and harsh salt abrasion frequently irritate reactive scalp skin rather than enhancing cleanliness.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'When using an OTC medicated anti-dandruff shampoo on coiled or dry hair ends, how can you keep lengths soft?',
          options: [
            'Focus shampoo strictly on the scalp roots for the directed dwell time, then apply moisturizing conditioner smoothly along ends afterward',
            'Lather ends aggressively twice without conditioner',
            'Avoid rinsing shampoo off at all',
          ],
          correctOptionIndex: 0,
          explanation: 'Keeping medicated wash at the scalp and moisturizing lengths separately protects hair softness.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Which symptom clearly warrants clinical evaluation by a dermatologist rather than more cosmetic shampoos?',
          options: [
            'Flat bangs after two humid days',
            'Rapidly spreading smooth patchy shedding, painful oozing sores, or scarring scalp shine',
            'Slightly frizzy bottom tips in rain',
          ],
          correctOptionIndex: 1,
          explanation: 'Sudden hair loss, sores, or painful scarring patches require proper medical diagnosis.',
        },
      ],
    },
  },
  {
    courseCode: 'shampoo-conditioner-science',
    academy: 'haircare',
    category: 'Cleansing & Conditioning',
    difficulty: 'beginner',
    title: 'Shampoo & Conditioner Fundamentals',
    summary: 'Compare clarifying vs everyday shampoos, understand cationic conditioning agents and pH, and avoid buildup or excessive dryness.',
    objectives: [
      'Understand how shampoo surfactants vs conditioning agents work on opposite charges.',
      'Differentiate daily gentle shampoos, clarifying washes, and co-washes.',
      'Choose pH-supportive formulas without falling for sulfate/silicone scare myths.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['shampoos-conditioners-treatments', 'surfactants-and-cleansers'],
    tags: ['shampoo', 'conditioner', 'surfactants', 'co-wash', 'clarifying'],
    sourceIds: ['pmc-hair', 'aad-healthy-hair'],
    lessons: [
      L('shamp-101-chemistry', 'How Shampoo Cleanses vs. How Conditioner Coats', {
        intro: 'Ever wonder why conditioner instantly untangles hair the second it hits wet strands right after shampoo leaves strands grippy? Opposite electrical charges explain it.',
        objectives: [
          'Connect negatively charged clean keratin surfaces with positively charged conditioners.',
          'Explain micellar oil lift during rinsing cleanly.',
          'Appreciate why clean rinsing prevents dull film buildup.',
        ],
        explanation: 'Shampoo surfactants (most commonly anionic or gentle amphoteric molecules) form tiny water-miscible micelles that latch onto oily sebum, urban dust, and styling waxes so shower water rinses everything away. Because damaged or washed hair holds tiny negative electrostatic charges along lifted cuticles, conditioning formulas pair cationic (positively charged) conditioning agents and fatty alcohols that attract gently onto stressed areas, reducing friction and static flyaways instantly.',
        examples: [
          'After rinsing clarifying shampoo, wet curls feel stiff and squeaky until cationic conditioning slip turns them supple cleanly.',
          'Fine hair rinsing conditioner thoroughly for 30 seconds avoids leftover heavy films at the crown.',
        ],
        steps: [
          'Use shampoo cleanly along scalp skin first rather than scrubbing delicate lengths repeatedly.',
          'Follow promptly with rinse-out conditioner over mid-lengths and dry ends.',
          'Emulsify conditioner gently with tiny splashes of shower water to stretch sleek slip evenly.',
        ],
        mistakes: [
          'Mixing two-in-one shampoo+conditioner daily when thick heavy ends still knot easily.',
          'Leaving heavy rinse-out conditioner only half-washed out around oily necks.',
        ],
        precautions: 'Very high cationic conditioning agents near sensitive face hairlines may trigger minor pore congestion in some individuals—rinse back after conditioning hair!',
        takeaways: [
          'Shampoo cleans via micelles; conditioner settles static and friction electrostatically.',
          'Wash face and upper back after rinsing hair conditioner cleanly.',
        ],
        related: ['Surfactants Explained', 'Shower Routine Order'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('shamp-101-categories', 'Gentle Daily, Clarifying & Co-Wash Categories Compared', {
        intro: 'Not every wash day calls for heavy stripping cleanser—nor can gentle co-washes clear away months of swimming pool minerals and silicone gels.',
        objectives: [
          'Contrast everyday mild shampoos, strong clarifying washes, and cleansing conditioners (co-washes).',
          'Rotate gentle vs clarifying washes calmly rather than using extremes nightly.',
          'Match wash category to workout, hard-water, and styling buildup.',
        ],
        explanation: 'Everyday mild shampoos blend gentle secondary surfactants to remove routine sweat and oils peacefully. Clarifying washes increase stronger cleansing surfactants or chelating agents briefly to dissolve stubborn styling waxes, swim chlorine, or hard-water minerals once every 1–4 weeks. Co-washes rely on minimal mild cleansers inside rich conditioner creams—suiting very dry coarse curls occasionally while insufficient alone for oily or buildup-heavy scalps.',
        examples: [
          'Swimmer using chelating/clarifying shampoo biweekly followed by deeply moisturizing mask.',
          'Coily athlete alternating gentle moisturizing shampoo weekly with a co-wash midweek refresh post-run.',
        ],
        steps: [
          'Pick a mild everyday shampoo suited to your primary scalp type as your anchor.',
          'Keep a clarifying wash strictly for periodic buildup resets (monthly or biweekly).',
          'Follow any clarifying day cleanly with thorough moisturizing conditioner.',
        ],
        mistakes: [
          'Clarifying parched curly lengths every single shower until strands feel straw-dry.',
          'Using zero real surfactants solely on co-wash forever despite sticky oily crown irritation.',
        ],
        precautions: 'Watch color fade on vibrant dyed shades—frequent strong clarifying cleansers lift temporary cosmetic hair dye faster.',
        takeaways: [
          'Think of clarifying shampoo as an occasional reset, not a daily staple.',
          'Co-washes add moisture gently yet cannot replace true scalp cleansing forever.',
        ],
        related: ['Shampoo Categories Product Guide', 'Hard Water Care'],
        sourceIds: ['pmc-hair', 'aad-hair-care'],
      }),
      L('shamp-101-ph', 'Why Shampoo pH Matters for Cuticle Smoothness', {
        intro: 'Acidic vs alkaline chemistry directly steers whether hair feels smooth and shiny after rinsing or swollen, rough, and ready to tangle.',
        objectives: [
          'Explain why hair shampoos target neutral-to-mildly acidic pH (~4.5–5.5).',
          'Contrast true alkaline soaps against modern balanced liquid washes.',
          'Notice subtle texture clues after rinsing.',
        ],
        explanation: 'Natural scalp surfaces and hair keratin stay most resilient near mildly acidic pH ~4.5–5.5. Hair literature confirms that overly alkaline shampoos (pH > 7.5–8) carry higher electrostatic friction and encourage cuticle swelling, dullness, and snagging. Modern cosmetic shampoos are buffered gently with mild citric or lactic acid so cuticles stay tidy cleanly during washing.',
        examples: [
          'Comparing traditional baking-soda DIY washes (highly alkaline ~pH 9, leaving hair straw-like) vs balanced mild bottle shampoo.',
          'Using pH-balanced conditioner immediately after washing to seal cuticle softness.',
        ],
        steps: [
          'Avoid unbuffered baking soda scrubs or harsh homemade lye soaps on hair.',
          'Choose mainstream formulated cosmetic cleansers balanced nicely around hair/scalp comfort.',
          'Skip pure lemon juice hair bleaches—high acidity plus sun dries fibers harshly.',
        ],
        mistakes: [
          'Trying DIY vinegar + baking soda kitchen washes expecting sleek mirror shine.',
          'Washing color-treated curls with alkaline bar soaps.',
        ],
        precautions: 'Never mix undiluted household acids or alkaline powders directly onto scalp skin.',
        takeaways: [
          'Mildly acidic cosmetic shampoos respect keratin fiber smoothness cleanly.',
          'Kitchen baking-soda/bar-soap trends often raise hair pH too high.',
        ],
        related: ['Skin Mantle pH', 'DIY Safety Limits'],
        sourceIds: ['pmc-hair', 'fda-cosmetic-vs-drug'],
      }),
      L('shamp-101-sulfates-silicones', 'Evaluating "Sulfate-Free" & "Silicone-Free" Claims Calmly', {
        intro: 'Walk down any aisle and half the labels scream "Free From Sulfates & Silicones!" Knowing whole-formula science prevents buying weak washes or frizzy sprays by mistake.',
        objectives: [
          'Separate individual ingredient fear-mongering from overall formula mildness.',
          'Understand when silicones protect color/heat smoothly vs feel heavy.',
          'Match sulfate or gentle surfactant cleansers honestly to scalp comfort.',
        ],
        explanation: 'While Sodium Lauryl Sulfate (SLS) alone can feel strong, skilled formulators buffer cleansers with gentle co-surfactants or use milder variants (or completely sulfate-free blends) so a bottle feels mild despite ingredient rumors—and conversely, some poorly balanced "sulfate-free" shampoos still strip harshly! Similarly, cosmetic silicones (like dimethicone or amodimethicone) protect thermal styling and tame frizz lightly without poisoning follicles; if scalp buildup bothers you, gentle cleansing removes them easily.',
        examples: [
          'Choosing well-buffered gentle cleansers if scalp feels dry, or crisp clarifying cleanser smoothly if loving silicone styling sprays.',
          'Checking overall rinse smoothness rather than panic-banning entire ingredient letters blindly.',
        ],
        steps: [
          'Assess how scalp and lengths feel over 3 washes rather than shopping strictly by front "Free-From" marketing banners.',
          'Pair silicone-rich smoothing serums with occasional real surfactant washing so residue never layers endlessly.',
          'Use Ingredient Intelligence cleanly to compare surfactant mildness context.',
        ],
        mistakes: [
          'Assuming every "Sulfate-Free" cleanser guarantees gentle soothing comfort automatically.',
          'Blaming silicones alone for dry ends while never cleansing coated strands properly.',
        ],
        precautions: 'Cosmetic Ingredient Review (CIR) evaluates cosmetic ingredient safety across finished concentrations rigorously.',
        takeaways: [
          'Whole-formula buffering matters more than blanket fear of individual chemical names.',
          'Silicones lubricate and shield gently when cleaned periodically.',
        ],
        related: ['Reading Marketing Claims', 'Ingredient Intelligence'],
        sourceIds: ['pmc-hair', 'cir-about'],
      }),
      L('shamp-101-rinsing-technique', 'Proper Dilution, Lather & Complete Rinsing Habits', {
        intro: 'Even top formulas fail if squeezed unthinned onto one dry crown spot or left partially rinsed around thick underneath hair.',
        objectives: [
          'Emulsify shampoo smoothly with water before placing on hair.',
          'Section dense hair cleanly for full back-of-head rinse.',
          'Protect face/shoulders from lingering conditioner oils.',
        ],
        explanation: 'Squeezing thick shampoo straight onto the center crown leaves one area heavily concentrated while back nape hair gets missed entirely. Rubbing a quarter-sized dose gently with water between wet palms creates even spread effortlessly. Likewise, tipping head subtly forward or parting heavy lengths lets final rinse water sweep shampoo and conditioner clean from skin.',
        examples: [
          'Doing two quick light lathers when hair is loaded with multi-day styling wax—first loosens oil, second washes fresh.',
          'Tipping hair sideways while rinsing conditioner so heavy oils do not coat sensitive back/shoulder pores.',
        ],
        steps: [
          'Soak hair fully with warm water for 30 seconds prior to lathering.',
          'Lather cleanser softly between palms with water, then touch fingertips systematically around temples, crown, and nape.',
          'Rinse thoroughly until zero slick soapiness remains at the scalp.',
        ],
        mistakes: [
          'Pouring massive shampoo puddles directly onto un-soaked dry crown patches.',
          'Leaving slippery conditioner partially rinsed right onto back and jawline acne-prone skin.',
        ],
        precautions: 'Keep soapy lathers away from eyes neatly and test new fragrant formulas gently if ears or neck flush.',
        takeaways: [
          'Palm emulsifying stretches less cleanser farther with gentler scalp dispersion.',
          'Thorough rinsing prevents itchy leftover residue and shoulder congestion.',
        ],
        related: ['Wash-Day Execution', 'Routine Studio Schedules'],
        sourceIds: ['aad-healthy-hair', 'aad-scalp-care'],
      }),
    ],
    quiz: {
      title: 'Shampoo & Conditioner Science Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Why does rinse-out conditioner untangle hair strands so quickly after shampooing?',
          options: [
            'Positively charged conditioning agents smooth along negatively charged cleaned cuticles to reduce friction',
            'Conditioner freezes hair roots shut',
            'Conditioner dissolves natural keratin overnight',
          ],
          correctOptionIndex: 0,
          explanation: 'Cationic conditioners neutralize negative wash static and deposit thin smoothing slips cleanly.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'How often do most hair types typically need a deep clarifying shampoo?',
          options: [
            'Twice every single day',
            'Periodically (e.g., every 1–4 weeks) to clear mineral, chlorine, or styling buildup',
            'Never—shampoos never wash waxes off hair',
          ],
          correctOptionIndex: 1,
          explanation: 'Periodic clarifying resets buildup cleanly without stripping moisture every wash day.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why should DIY baking-soda washes (~pH 9) be avoided on hair keratin?',
          options: [
            'Strongly alkaline pH swells strands, lifts cuticles roughly, and elevates breakage friction',
            'Baking soda is a prescription steroid',
            'High pH softens silkiness cleanly',
          ],
          correctOptionIndex: 0,
          explanation: 'Excessive alkalinity disrupts mildly acidic hair surface harmony and roughens cuticle alignment.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Is every "sulfate-free" shampoo automatically gentler on sensitive scalps than every buffered formula containing sulfates?',
          options: [
            'Yes, without exception',
            'No—whole-formula surfactant blends, pH, and fragrance balance decide mildness, not one banner claim alone',
          ],
          correctOptionIndex: 1,
          explanation: 'Surfactant mildness relies on overall co-surfactant buffering and concentration, not a single exclusion badge.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'If thick high-density hair feels limp yet itchy around the back of the neck, what simple rinse tweak often helps first?',
          options: [
            'Part thick back sections under water to ensure cleanser and heavy conditioner rinse clean off nape skin and roots',
            'Add extra raw butter masks directly on top',
            'Never use water hotter than freezing ice',
          ],
          correctOptionIndex: 0,
          explanation: 'Unrinsed shampoo or conditioner residue trapped beneath dense back hair commonly sparks irritation.',
        },
      ],
    },
  },
  {
    courseCode: 'weekly-wash-day-planning',
    academy: 'haircare',
    category: 'Wash-Day Planning',
    difficulty: 'beginner',
    title: 'Creating Practical Weekly Wash-Day Plans',
    summary: 'Design realistic weekly wash-day, pre-wash, microfiber drying, and rotation plans tailored around your scalp feel and exercise schedule.',
    objectives: [
      'Pace wash-day steps calmly from pre-detangling through drying.',
      'Align weekly shampoo vs co-wash/refresh intervals to real workouts and climate.',
      'Connect plans neatly into RadiantSkincare Haircare Plan & Routine Studio.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['wash-day-and-weekly-cadence', 'masks-leaveins-frizz-care'],
    tags: ['wash day', 'weekly plan', 'microfiber', 'hair schedule'],
    sourceIds: ['aad-healthy-hair', 'aad-hair-habits'],
    lessons: [
      L('wash-101-frequency', 'Choosing the Right Weekly Wash Frequency', {
        intro: 'Rigidly copying a friend\'s once-a-week or every-morning hair wash fails because scalp oil, curl shape, and sweat vary wildly between people.',
        objectives: [
          'Pick realistic starting wash cadences cleanly by scalp + pattern.',
          'Adapt wash rhythm smoothly around humid workouts cleanly.',
          'Drop guilt over washing more or less frequently than social trends.',
        ],
        explanation: 'Dermatology guidance clarifies ideal washing frequency depends chiefly on how rapidly scalp oil gathers and how easily curls shed friction. Very oily fine straight hair often prefers gentle washing daily or every two days; balanced waves comfortably hit 2–3 washes weekly; coarse curly/coily scalps frequently thrive washing calmly every 5–10 days unless heavy workouts or dandruff justify gently rinsing sooner.',
        examples: [
          'Daily runner with Type 2 waves alternating mild regular wash with plain damp-water rinse + light ends conditioner on sweaty Tuesdays.',
          'Desk-worker with Type 4 coils keeping serene Sunday wash days paired with satin nightly sleep wraps.',
        ],
        steps: [
          'Pick a realistic starting rhythm matched honestly to your Scalp Profile.',
          'Test that rhythm cleanly across two full weeks inside Routine Studio.',
          'Shift spacing earlier if roots feel itchy or oily, or space wider if roots look dry.',
        ],
        mistakes: [
          'Forcing dry coily curls into harsh daily shampooing.',
          'Enduring greasy, itchy headaches just to hit an arbitrary 7-day trend.',
        ],
        precautions: 'Consult label directions if using medicated dandruff or scalp prescriptions with fixed weekly timings.',
        takeaways: [
          'Comfort, itch freedom, and workout hygiene set healthy wash frequency.',
          'Weekly rhythms adapt organically between summer heat and winter calm.',
        ],
        related: ['Weekly Haircare Routine', 'Workout Rinsing'],
        sourceIds: ['aad-hair-care', 'aad-healthy-hair'],
      }),
      L('wash-101-prep', 'Pre-Wash Prep: Loose Detangling & Pre-Poo Context', {
        intro: 'Stepping into the shower with matted back knots sets wash day off to an uncomfortable tug-of-war.',
        objectives: [
          'Perform light finger or wide-tooth prep cleanly before soaking.',
          'Understand when optional pre-wash oil/conditioner helps high porosity.',
          'Skip heavy cold butter coatings when using very gentle low-lather washes.',
        ],
        explanation: 'Briefly finger-separating loose shedding strands before turning on shower water minimizes sudden wet sewer clogs and tangling. For very dry, coarse, or high-porosity curls, smoothing a modest coat of lightweight conditioner or penetrative oil briefly before shampooing cushions strands against sudden water swelling ("pre-poo"), though fine low-porosity strands generally prefer skipping pre-oils to avoid sticky flatness.',
        examples: [
          'High-porosity Type 3B curls lightly coated in light conditioner 15 minutes pre-wash to boost smooth finger-combing.',
          'Fine Type 1B strands simply brushing softly dry before stepping under shower spray.',
        ],
        steps: [
          'Gently finger-clear shedding hair knots before entering water.',
          'Choose pre-wash conditioning ONLY if ends tend noticeably parched or porous.',
          'Keep pre-wash products off oily, buildup-prone scalps unless strictly cleansing cleanly right after.',
        ],
        mistakes: [
          'Pouring cold dense coconut butter all over low-porosity roots and failing to rinse clean with mild cleanser.',
          'Stepping wet into tangled matted nests straight from dusty workouts.',
        ],
        precautions: 'Keep shower drain mats clean so slick conditioners and oily pre-wash coats never cause dangerous slips.',
        takeaways: [
          'Two quiet minutes of pre-detangling cuts shower snapping noticeably.',
          'Match pre-wash oiling selectively to porous dry lengths rather than oily/fine strands.',
        ],
        related: ['Porosity Care', 'Safety in Showers'],
        sourceIds: ['aad-healthy-hair', 'pmc-hair'],
      }),
      L('wash-101-step-sequence', 'Wash-Day Step Sequence: Cleanse, Condition, Mask & Style', {
        intro: 'A clean step order avoids canceling conditioners with shampoos or accidentally trapping soap under leave-in sprays.',
        objectives: [
          'Order wash, condition/mask, leave-in, and sealant cleanly.',
          'Time deep-conditioning masks cleanly without wasting 30 freezing shower minutes.',
          'Apply leave-ins cleanly to damp hair right after blotting.',
        ],
        explanation: 'Run clean steps cleanly from top to finish: 1) Soak thoroughly; 2) Cleanse scalp once (or twice lightly if heavy buildup); 3) Rinse cleanly; 4) Smooth rinse-out conditioner or periodic deep mask from ear downward, detangle gently with wide teeth, wait 3–5 minutes cleanly while completing body care, then rinse thoroughly; 5) Blot gently with microfiber/T-shirt; 6) Smooth leave-in & curl/heat styling products gently.',
        examples: [
          'Alternating regular 2-minute conditioner on weekday washes with a richer hair mask strictly on calm Sunday washes.',
          'Applying leave-in detangler right after microfiber wrap rather than onto crusty dry hair hours later.',
        ],
        steps: [
          'Set out two towels, wide-tooth comb, and leave-in bottle cleanly outside shower before starting.',
          'Use either regular conditioner OR periodic deep mask (usually unnecessary to stack both redundantly unless directions note).',
          'Apply leave-in sprays/creams onto damp towel-blotted strands cleanly.',
        ],
        mistakes: [
          'Conditioning first, then scrubbing harsh clarifying shampoo over ends afterward cleanly wiping benefit away.',
          'Leaving deep masks overnight unwashed on scalp skin, sparking irritation.',
        ],
        precautions: 'Follow product mask rinse timings strictly; leaving wet hair wrapped warmly for hours overnight can irritate scalps cleanly ("hygral"/microbial discomfort).',
        takeaways: [
          'Wash -> Condition/Mask -> Blot -> Leave-In/Protectant creates crisp smooth flow.',
          'Avoid sleeping soaking wet under airtight wraps.',
        ],
        related: ['Haircare Plan Templates', 'Leave-In Conditioners'],
        sourceIds: ['aad-healthy-hair', 'aad-hair-habits'],
      }),
      L('wash-101-drying', 'Smart Drying: Air-Drying, Diffusing & Microfiber Techniques', {
        intro: 'Scrubbing dripping wet hair briskly between thick looped cotton bath towels lifts fragile cuticle tiles violently—setting instant halo frizz before leaving the bathroom.',
        objectives: [
          'Replace coarse bath towel scrubbing cleanly with gentle pressing/plopping.',
          'Contrast safe gentle blow-drying distance vs high-heat blasting.',
          'Shorten air-drying gently for low-porosity thick heads cleanly.',
        ],
        explanation: 'Loop-pile bath towels snag microscopically on wet keratin shingles. Wrapping or blotting gently inside smooth microfiber towels or old clean cotton T-shirts absorbs excess water cleanly without rubbing. Dermatology guidance also points out air-drying is safest when convenient, while gentle blow drying held roughly 6 inches away on lower/warm heat (moving continually over heat-protected damp sections) dries thicker scalps cleanly without lingering damp chill.',
        examples: [
          'Pressing microfiber softly up into curly lengths ("micro-plopping") rather than wringing twisted spirals.',
          'Diffusing roots calmly for 5 minutes on low-warm speed before bed so scalp dries before hitting pillow.',
        ],
        steps: [
          'Squeeze extra water gently downward with hands before wrapping lightly.',
          'Use cotton T-shirt or smooth microfiber for 10–15 minutes to lift excess drip.',
          'Let hair finish air-drying cleanly or diffuse comfortably with heat protectant kept at arm distance.',
        ],
        mistakes: [
          'Sawing damp ends vigorously back and forth inside heavy bath terrycloth.',
          'Going straight to sleep with soaking-wet thick hair pressed damp against cotton pillows.',
        ],
        precautions: 'Hold hair dryers away from scalp skin to avoid accidental thermal scalp burns.',
        takeaways: [
          'Press and blot wet hair—never saw or scrub.',
          'Low heat from 6 inches away finishes thick roots gently before sleep.',
        ],
        related: ['Hair Frizz Reduction', 'Heat Protectants'],
        sourceIds: ['aad-hair-habits', 'aad-healthy-hair'],
      }),
      L('wash-101-rotating', 'Scheduling Wash, Refresh & Rest Days Across the Week', {
        intro: 'Rotating dedicated wash days alongside light maintenance habits keeps weekly haircare effortless instead of an exhausting Sunday marathon.',
        objectives: [
          'Balance 1–3 wash slots, 1 treatment mask slot, and calm sleep nights cleanly.',
          'Sync your Haircare Plan into RadiantSkincare Weekly Calendar.',
          'Adapt plans seamlessly for humid rainweeks or hectic travel.',
        ],
        explanation: 'A practical weekly map splits tasks crisply: light everyday scalp washes or midweek quick rinses sit neatly on busy gym nights; heavier conditioning masks or occasional clarifying sessions live once weekly/biweekly when time allows; rest days focus strictly on protective satin sleep and gentle dry styling without touching hot irons daily.',
        examples: [
          'Sun: Cleanse + Deep Mask + Leave-In | Wed: Quick Light Wash + Rinse Conditioner | Mon/Tue/Thu/Fri/Sat: Refresh & Protect.',
          'Converting your RadiantSkincare Haircare Plan smoothly into tracked Routine Hub steps cleanly.',
        ],
        steps: [
          'Open RadiantSkincare Haircare Plan and tailor wash cadence around your schedule.',
          'Assign periodic clarifying and mask cycles to separate calm weeks.',
          'Check adherence gently inside Planner without forcing rigid perfection.',
        ],
        mistakes: [
          'Scheduling complex 2-hour mask treatments every Tuesday when early work prevents completing them.',
          'Stacking clarifying + protein mask + dye touch-up all in one rushed evening.',
        ],
        precautions: 'Space chemical coloring treatments and strong clarifying resets neatly rather than hitting stressed fibers at once.',
        takeaways: [
          'Realistic small wash plans sustained weekly keep hair calmest year-round.',
          'Reserve deep masks cleanly for unrushed dedicated slots.',
        ],
        related: ['Haircare Plan Studio', 'Hair Oils & Masks'],
        sourceIds: ['aad-hair-care', 'aad-healthy-hair'],
      }),
    ],
    quiz: {
      title: 'Weekly Wash-Day Planning Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'Which drying method best protects wet hair cuticles right out of the shower?',
          options: [
            'Vigorously rubbing strands dry between rough looped bath towels',
            'Gently squeezing excess water and blotting/wrapping inside a smooth microfiber towel or cotton T-shirt',
            'Clamping a flat iron straight over dripping strands',
          ],
          correctOptionIndex: 1,
          explanation: 'Blotting cleanly with smooth microfiber or soft cotton absorbs moisture without mechanical rubbing frizz.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'What is the clean basic order of core wash-day liquid products?',
          options: [
            'Leave-in conditioner -> shampoo scalp -> rinse',
            'Cleanse scalp -> condition/mask lengths -> blot damp -> apply leave-in/styling product',
            'Styling serum -> rinse shampoo -> sleep wet',
          ],
          correctOptionIndex: 1,
          explanation: 'Cleansing clears roots first, conditioning slips lengths gently next, and leave-ins remain afterward on damp hair.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'Why might going straight to bed with thick hair soaked dripping wet under a sealed plastic shower cap be unwise?',
          options: [
            'Prolonged damp warmth weakens wet fiber resilience and promotes stale scalp discomfort',
            'Water turns into solid gel overnight',
            'It improves curls automatically with zero downsides',
          ],
          correctOptionIndex: 0,
          explanation: 'Prolonged damp scalp trapping leaves roots cold, macerated, or irritated and stretches wet shafts while tossing.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'How do fine low-porosity strands generally respond to heavy pre-wash coconut oil coatings compared to coarse high-porosity curls?',
          options: [
            'Fine low-porosity hair often ends up flat and difficult to cleanse cleanly without harsh washes',
            'Pre-wash oils thicken fine fibers permanently in one wash',
            'Coarse hair turns fine instantly',
          ],
          correctOptionIndex: 0,
          explanation: 'Light low-porosity strands easily retain heavy leftover oil films unless washed heavily afterward.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'If dermatology research notes blow-drying roughly 6 inches away on gentle heat vs raw air-drying all evening, what helps thickest heads cleanly?',
          options: [
            'Partial calm air drying followed by low-heat moving dryer airflow held ~6 inches away with heat protectant',
            'Holding maximum hot air nozzles pinned directly against wet scalp parts',
            'Skipping heat protectants completely',
          ],
          correctOptionIndex: 0,
          explanation: 'Keep dryers moving gently at distance after partial air drying with thermal protection.',
        },
      ],
    },
  },
  {
    courseCode: 'masks-leaveins-frizz-care',
    academy: 'haircare',
    category: 'Treatments & Smoothing',
    difficulty: 'intermediate',
    title: 'Hair Masks, Leave-Ins, Hair Serums & Managing Frizz & Breakage',
    summary: 'Distinguish rinse masks from leave-ins and oils, minimize atmospheric frizz and mid-shaft breakage appearance, and tune routines by hair type.',
    objectives: [
      'Contrast deep-conditioning masks, leave-in lotions, hair oils, and smoothing serums.',
      'Manage humidity frizz calmly without coating lengths in sticky grease.',
      'Prevent breakage appearance across everyday styling and detangling.',
    ],
    prerequisites: ['hair-structure-scalp-basics', 'curl-patterns-texture-guide'],
    relatedCourses: ['shampoos-conditioners-treatments', 'weekly-wash-day-planning'],
    tags: ['hair mask', 'leave-in', 'hair serum', 'frizz', 'breakage'],
    sourceIds: ['pmc-hair', 'aad-healthy-hair', 'aad-hair-habits'],
    lessons: [
      L('treat-101-masks', 'Deep Conditioning Hair Masks vs. Everyday Rinse Conditioners', {
        intro: 'Are hair masks strictly expensive thick conditioners, or do they earn a periodic spot on dry porous lengths?',
        objectives: [
          'Compare concentration, viscosity, and dwell times between masks and daily conditioners.',
          'Match mask cadence cleanly to dry, colored, or coily lengths.',
          'Avoid over-masking fine limp hair into root flatness.',
        ],
        explanation: 'Hair masks typically pack higher levels of conditioning cationic agents, rich emollient lipids, humectants, or small hydrolyzed protein fragments inside denser creamy bases formulated to hug strands for 5–15 minutes before thorough rinsing. Everyday rinse-out conditioners deliver lighter fast slip in 1–2 minutes. Weathered, sun-exposed, bleached, or coarse dry hair benefits cleanly every 1–2 weeks from masks, whereas fine oily straight roots may need only light ends conditioning.',
        examples: [
          'Bleached coarse curls swapping weekday conditioner once weekly for an intensive moisturizing mask rinsed clean.',
          'Fine virgin straight bangs skipping thick butter masks completely so natural bounce stays airy.',
        ],
        steps: [
          'Apply deep mask strictly from ears downward on squeezed-damp (not soaking dripping) hair.',
          'Comb softly through lengths once with wide teeth so strands coat cleanly without giant globs.',
          'Rinse completely clean after directed label minutes.',
        ],
        mistakes: [
          'Slathering extra-heavy masks directly onto dripping soaked hair so everything slides straight down the drain.',
          'Using strong protein-rich reconstructor masks daily until brittle dry strands feel stiff.',
        ],
        precautions: 'Rinse masks off neck and shoulder skin thoroughly afterward; some dense emollients can clog upper back pores cleanly.',
        takeaways: [
          'Masks concentrate conditioning slip for periodic restoration on drier/processed lengths.',
          'Use squeezed-damp hair so mask adheres effectively instead of diluting away.',
        ],
        related: ['Hair Oils & Masks Products', 'Weekly Wash Planning'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('treat-101-leaveins', 'Leave-In Conditioners: Lightweight Hydration & Slip All Day', {
        intro: 'When rinse-out conditioners go down the drain completely, thick, frizzy, or tangle-prone strands often lose softness within hours of drying.',
        objectives: [
          'Explain why leave-in sprays/creams stay gently on hair post-wash.',
          'Pick mist vs milky lotion vs rich leave-in cream by thickness & curl.',
          'Use tiny gradual layers cleanly rather than heavy scoop globs.',
        ],
        explanation: 'Leave-in conditioners deposit lightweight non-greasy films engineered specifically to remain smoothly on damp strands while drying—preventing static friction, adding slip for quick dry detangling, and priming waves or curls before styling gels. Because leave-ins stay put all week until your next wash, texture balance is crucial: fine/straight hair favors thin watery sprays while thick coiled curls handle milky lotions or richer leave-in creams cleanly.',
        examples: [
          'Three light mist sprays of detangling leave-in over fine Type 2A waves before gentle wide-tooth combing.',
          'Sectioning pea-to-quarter amounts of creamy leave-in smoothly down soaking damp Type 3/4 curls.',
        ],
        steps: [
          'Apply leave-in onto clean towel-blotted damp hair while cuticles absorb smoothly.',
          'Keep leave-in bottles away from oily scalp crowns cleanly.',
          'Wait gently or pair with styling hold if humidity stays high.',
        ],
        mistakes: [
          'Applying un-diluted rinse-out wash-off conditioner directly onto dry hair as a fake leave-in (can irritate or feel tacky).',
          'Overdosing heavy creamy leave-in onto fine dry hair looking limp immediately.',
        ],
        precautions: 'Never use rinse-off masks meant strictly to be washed cleanly out as un-rinsed leave-ins—surfactants/concentrates differ safely.',
        takeaways: [
          'Formulated leave-ins protect slip and humidity softness safely between washes.',
          'Match spray vs lotion vs cream weight carefully to strand thickness.',
        ],
        related: ['Hair Products Guide', 'Curl Clumping'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('treat-101-oils-serums', 'Hair Oils vs. Hair Serums: Shining & Smoothing Ends Calmly', {
        intro: 'Bottles labeled "Hair Oil" and "Hair Serum" often sit side-by-side—yet plant triglycerides and smooth silicone serums behave subtly differently.',
        objectives: [
          'Distinguish silicone-based smoothing serums from natural plant oils.',
          'Know which small drops tame ends flyaways vs cushion dry curls.',
          'Apply strictly 1–3 warmed drops rather than saturating full heads.',
        ],
        explanation: 'Plant hair oils (like light argan, jojoba, grapeseed, or rich coconut oil) lubricate hair cuticles naturally; coconut oil in particular partially penetrates dry porous hair cortex slowly prior to washing, reducing shower protein loss. Hair serums typically pair lightweight volatile or silky cosmetic silicones (such as dimethicone/cyclopentasiloxane) with subtle emollients—gliding ultra-thinly across outer surfaces to boost crisp mirror shine, protect against comb friction and light heat, and seal humidity cleanly.',
        examples: [
          'Warming two drops of light smoothing serum between fingertips and glazing softly down dry frizz-prone ends.',
          'Using modest light plant oil drop over already-hydrated curly clumps once dry ("scrunching out gel crunch cleanly").',
        ],
        steps: [
          'Start with literally 1 drop on fine hair or 2–3 drops on coarse dense ends.',
          'Rub evenly across clean palms before lightly skimming strictly the bottom half of hair.',
          'Wash hair cleanly periodically so layered oils and serums stay fresh.',
        ],
        mistakes: [
          'Pouring heavy olive or coconut oil generously onto scalp hair before flat-ironing—frying strands!',
          'Blaming oils for failing to hydrate completely dry hair when no water/leave-in sat underneath.',
        ],
        precautions: 'Keep scented oils off acne-prone foreheads and cheeks cleanly before pillow sleep.',
        takeaways: [
          'One or two tiny drops go enormously far along dry ends and frizz flyaways.',
          'Oils seal and lubricate; water plus leave-in lotions actually hydrate.',
        ],
        related: ['Emollients & Occlusives', 'Managing Frizz'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('treat-101-frizz', 'Understanding & Taming Humidity Frizz Without Weight', {
        intro: 'Frizz is not strictly "bad hair"—it usually happens when unevenly dry porous cuticles drink ambient humid water vapor wildly into swollen curls.',
        objectives: [
          'Connect humidity swelling and cuticle dryness directly to frizz.',
          'Choose light hold styling gels and humectant balance smartly in humid weather.',
          'Smooth outer surface friction calmly without constant touching.',
        ],
        explanation: 'When hair strands lack even hydration and protective smoothing, moisture in humid air sneaks unpredictably inside open cuticle gaps, causing fibers to swell asynchronously out of unified curl clumps or straight sheets—creating puffy flyaway halos. Keeping hair evenly hydrated on wash day, coating damp lengths thinly with hold gel or smoothing serum, blotting cleanly with microfiber, and leaving hair completely hands-off while drying solves most atmospheric frizz.',
        examples: [
          'Smoothing thin lightweight cast-forming curl gel over wet Type 2/3 curls in humid August instead of relying on heavy oil alone.',
          'Noticeably cutting puffy flyaways by leaving wet curls untouched until 100% air-dried before scrunching soft.',
        ],
        steps: [
          'Condition thoroughly with water and slip on wash day first.',
          'Apply light styling gel or anti-humidity serum uniformly while strands stay smoothly damp.',
          'Avoid touching, ruffling, or brushing drying curls until completely dry.',
        ],
        mistakes: [
          'Combing half-dry damp wavy strands continuously in front of a humid bathroom mirror.',
          'Using pure glycerin sprays in 90% summer dew point expecting slick flatness.',
        ],
        precautions: 'Watch heavy anti-humidity aerosol sprays cleanly away from eyes and unventilated spaces.',
        takeaways: [
          'Moisture seal + touch-free drying + gentle light hold stop atmospheric frizz reliably.',
          'Touching half-dried waves pulls clumps apart immediately.',
        ],
        related: ['Seasonal Hair Care', 'Humectants in Humid Weather'],
        sourceIds: ['pmc-hair', 'aad-healthy-hair'],
      }),
      L('treat-101-breakage', 'Reducing Mid-Shaft Breakage Appearance Across Profiles', {
        intro: 'Seeing dozens of short broken pieces snapping around shoulders or sink counters points toward preventable mechanical, chemical, and thermal friction.',
        objectives: [
          'Spot snapping mid-shaft ends vs natural full-length root shedding.',
          'Build a calm checklist reducing daily snapping stress across every hair type.',
          'Know when fragile hair calls for professional medical attention.',
        ],
        explanation: 'Normal shedding drops full-length strands featuring tiny pale follicle bulbs cleanly from the scalp (~50–100 hairs daily). Breakage instead drops short jagged ends without bulbs because cuticles weakened from dry brushing, rough towels, tight elastics, bleach overlap, or hot irons snapped mid-length. Pairing gentle detangling, leave-in slip, cool sleep caps, low heat, and balanced trims drastically reduces visible breakage within weeks.',
        examples: [
          'Seeing snapped 2-inch tips drop onto white collars directly after flat-iron passes -> switch to damp air drying and heat reduction.',
          'Finding fewer snapped hairs around neck after tucking long coils up comfortably off wool coat zippers.',
        ],
        steps: [
          'Check shed hairs: tiny white root bulb = normal shedding; ragged short half-strand = breakage.',
          'Swap narrow tight bands and rough brushes cleanly for gentle wide combs and soft silk scrunchies.',
          'Reduce hot flat-iron frequency and nourish dry tips consistently.',
        ],
        mistakes: [
          'Buying "hair-growth pills" blindly while still flat-ironing fragile hair daily at 450 °F.',
          'Ignoring sharp broken necklace clasps or rough chair backs snagging shoulder lengths.',
        ],
        precautions: 'Rapid sudden widening parts or diffuse bulb shedding across the whole head warrants checking systemic factors with a physician.',
        takeaways: [
          'Full strands with bulbs shed naturally; snapped broken ends stem from mechanical/chemical/thermal wear.',
          'Soft handling, slip, and heat moderation protect length retention fast.',
        ],
        related: ['Hair Anatomy', 'When to Consult a Clinician'],
        sourceIds: ['aad-hair-habits', 'pmc-hair'],
      }),
    ],
    quiz: {
      title: 'Masks, Leave-Ins, Frizz & Breakage Check',
      questions: [
        {
          id: 'q1',
          difficulty: 'beginner',
          prompt: 'How do leave-in conditioners differ practically from deep-conditioning rinse-out masks?',
          options: [
            'Leave-ins are lighter films engineered to remain safely on damp strands all day, while concentrated masks rinse thoroughly off',
            'Deep masks are strictly designed to replace scalp shampoo',
            'Leave-ins should always be washed off inside 30 seconds',
          ],
          correctOptionIndex: 0,
          explanation: 'Leave-ins offer light continuous slip without buildup, whereas rich masks rinse cleanly off after targeted soak minutes.',
        },
        {
          id: 'q2',
          difficulty: 'beginner',
          prompt: 'What is a key clue separating mid-shaft hair breakage from natural root shedding?',
          options: [
            'Natural shedding includes full-length strands with a tiny bulb at the root end; breakage snaps ragged short pieces without root bulbs',
            'Broken hairs turn bright blue',
            'Shedding only happens on Tuesdays',
          ],
          correctOptionIndex: 0,
          explanation: 'Checking for full-length strands with small bulbs vs short jagged broken ends clarifies whether physical breakage is occurring.',
        },
        {
          id: 'q3',
          difficulty: 'intermediate',
          prompt: 'What drying habit reliably worsens frizz while wavy or curly hair air-dries?',
          options: [
            'Leaving damp curls untouched while drying smoothly',
            'Continuously running fingers or combs through half-dried curls until grouped clumps puff apart',
            'Applying light curl gel onto dripping damp strands',
          ],
          correctOptionIndex: 1,
          explanation: 'Disturbing half-dry waves pulls organized clumps apart into separated frizz halos.',
        },
        {
          id: 'q4',
          difficulty: 'intermediate',
          prompt: 'Why should hair oil drops generally follow damp water/leave-in hydration rather than dry brittle strands alone?',
          options: [
            'Oils lubricate and seal existing hydration cleanly on the outside rather than adding direct water moisture themselves',
            'Water permanently evaporates all oils off Earth in seconds',
            'Oils work strictly before getting wet in showers forever',
          ],
          correctOptionIndex: 0,
          explanation: 'Water and water-based leave-ins hydrate while small oil/serum layers lubricate and lock softness in.',
        },
        {
          id: 'q5',
          difficulty: 'advanced',
          prompt: 'Why might porous, bleached, high-frizz strands benefit specifically from lightweight cosmetic silicones (e.g., dimethicone/amodimethicone) in smoothing serums?',
          options: [
            'They form smooth hydrophobic films across rough damaged cuticles to curb humidity swelling and comb snagging cleanly',
            'They permanently fuse broken hair bulbs back together under scalp skin',
            'They act as medical anti-fungal treatments',
          ],
          correctOptionIndex: 0,
          explanation: 'Cosmetic silicones evenly bridge rough cuticle spots to protect shine, friction slip, and humidity resistance calmly.',
        },
      ],
    },
  },
];

module.exports = RAW_HAIRCARE_COURSES.map((c, idx) => buildCourse(c, idx + 9));
