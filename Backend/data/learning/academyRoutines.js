const { buildCourse } = require('./curriculumBuilder');

function L(lessonCode, title, cfg) {
  return { lessonCode, title, estimatedMinutes: 5, ...cfg };
}

const RAW_ROUTINES_COURSES = [
  {
    courseCode: 'three-step-routine-mastery',
    academy: 'routines',
    category: 'Routine Design',
    difficulty: 'beginner',
    featured: true,
    title: 'Mastering the Sustainable Three-Step Routine',
    summary: 'Design a minimal high-compliance skincare baseline—cleanse, moisturize, protect—that sticks through busy mornings and tired evenings.',
    overview: 'Complex routines fail mostly through decision fatigue and missed nights. Learn how to master a calm three-step routine cleanly before considering optional extras.',
    objectives: [
      'Anchor sustainable morning and night routines with minimal friction.',
      'Adapt the baseline effortlessly for dry, oily, or combination skin feel.',
      'Keep consistency steady for four weeks before introducing extras.',
    ],
    prerequisites: ['skincare-fundamentals'],
    relatedCourses: ['am-pm-schedule-design', 'gradual-product-introduction'],
    tags: ['3-step', 'minimalist', 'routine', 'habits', 'beginner'],
    sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
    glossary: ['Baseline Routine', 'Routine Friction', 'Compliance'],
    chapters: [
      { title: 'Why Simplicity Drives Results', summary: 'Consistency outperforms crowded ten-step counters.' },
      { title: 'Customizing Three Steps Calmly', summary: 'Tailoring cleanser, cream, and sunscreen comfort.' },
    ],
    lessons: [
      L('three-why-minimalism', 'Why Three Consistent Steps Outperform Ten Sporadic Bottles', {
        intro: 'Skincare consistency beats clever ingredient hoarding every month. Even ideal serums achieve zero benefit collecting dust during exhausted weeknights.',
        objectives: [
          'See how adherence drives everyday skin comfort far more than rare luxury steps.',
          'Spot signs of "routine fatigue" before abandoning simple care completely.',
          'Measure baseline balance across four calm weeks.',
        ],
        explanation: 'A skin barrier repairs and stabilizes on steady daily hydration and gentle UV shielding rather than erratic shock treatments. When bathroom counters hold twelve steps, skipped busy nights spike along with conflicting chemical interactions. Establishing three easy staples—mild wash, soothing moisturizer, morning Broad Spectrum SPF 30+—takes two minutes total while isolating skin feedback clearly so you actually know how your skin feels baseline.',
        examples: [
          'Dropping from a 9-bottle evening routine to a mild cleanser and barrier cream for 30 days to calm mystery redness.',
          'Leaving two-minute staples beside bathroom sinks rather than buried in travel bags.',
        ],
        steps: [
          'Select one gentle cleanser, one dependable moisturizer, and one comfortable morning sunscreen.',
          'Time morning and evening routines—aim comfortably under three minutes each.',
          'Hold the baseline steady for three to four weeks before judging balance.',
        ],
        mistakes: [
          'Skipping basic moisturizer completely while hunting expensive specialty serums.',
          'Quitting after three days because simple hydration feels "boring."',
        ],
        precautions: 'Remember a baseline takes weeks of calm repetition rather than instant dramatic shifts.',
        takeaways: [
          'Three repeatable daily steps anchor virtually every healthy routine.',
          'Steady simplicity isolates true skin feedback.',
        ],
        related: ['Skincare Fundamentals', 'Habit Building'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('three-morning-variant', 'Morning Variants: Rinse vs. Wash, Lotion & SPF', {
        intro: 'Morning care protects fresh skin from daytime UV, pollution, and dry air in under two calm minutes.',
        objectives: [
          'Decide between plain water rinsing and gentle washing upon waking.',
          'Balance moisture lightweight under sunscreen smoothly.',
          'Keep oily T-zones fresh without dry cheek tightness.',
        ],
        explanation: 'Skin rarely collects deep heavy grime asleep on clean pillowcases. Dry or sensitive complexions often thrive simply rinsing with cool-to-lukewarm water in the morning, applying light lotion over slightly damp skin, and smoothing SPF cleanly afterwards. Oily skin producing richer overnight sebum may enjoy a brisk mild gel wash before skipping straight to a lightweight fluid sunscreen that doubles as morning hydration.',
        examples: [
          'Using water rinse + barrier lotion + sunscreen on flaky cheeks.',
          'Using gentle foam wash + moisturizing SPF 50 directly on humid summer mornings.',
        ],
        steps: [
          'Evaluate morning oiliness calmly before grabbing harsh soap.',
          'Combine moisturizer and sunscreen cleanly—if sunscreen already feels richly moisturizing, skip redundant heavy cream underneath.',
          'Allow sunscreen one clean minute before dressing or makeup.',
        ],
        mistakes: [
          'Double-cleansing clean sleepy morning skin unnecessarily.',
          'Rushing sunscreen onto wet dripping cheeks so uneven pools form.',
        ],
        precautions: 'Ensure morning skincare never strips barrier comfort right before stepping into windy sunlight.',
        takeaways: [
          'Mornings focus on gentle reset, balanced hydration, and Broad Spectrum SPF.',
          'Skip heavy daytime layering whenever moisturizing SPF feels ample.',
        ],
        related: ['Sunscreen Guide', 'AM/PM Routines'],
        sourceIds: ['aad-basic-care', 'aad-face-washing'],
      }),
      L('three-evening-variant', 'Evening Variants: Removing Daytime Filters & Resetting', {
        intro: 'Evening routines prioritize clean removal of sunscreen, sweat, and urban dust before wrapping skin calmly for overnight rest.',
        objectives: [
          'Remove Broad Spectrum sunscreen gently without dragging abrasive scrubs.',
          'Seal overnight hydration against bedroom air dryness.',
          'Keep tired nights realistic on "minimum effort" evenings.',
        ],
        explanation: 'Nighttime skin naturally experiences higher surface water loss while warm blankets and climate control circulate dry room air. Thorough yet soothing evening cleansing lifts accumulated grime cleanly without triggering reactive redness. Following immediately with comfortable lotion or ceramide cream locks soft water in overnight while giving stressed barriers peace to recover cleanly.',
        examples: [
          'Gentle single wash after indoor days; brief balm-then-gel wash after waterproof outdoor sports.',
          'Applying extra balm gently on dry lips and hand cuticles right beside bedtime lotion.',
        ],
        steps: [
          'Wash thoroughly along eyebrows, nose edges, and neck where sunscreen sits.',
          'Pat dry with a fresh clean face towel dedicated gently to face only.',
          'Apply night moisturizer smoothly across damp face and neck.',
        ],
        mistakes: [
          'Falling asleep in water-resistant sunscreen and heavy makeup repeatedly.',
          'Rubbing hot shower streams straight over fragile facial capillaries.',
        ],
        precautions: 'Change pillowcases weekly so trapped hair conditioners and dust never transfer nightly onto cheeks.',
        takeaways: [
          'Evenings clear daily residue calmly and cushion overnight water loss.',
          'A clean face towel and fresh pillowcase boost routine comfort effortlessly.',
        ],
        related: ['Cleanser Formats', 'Evening Habits'],
        sourceIds: ['aad-face-washing', 'aad-dry-skin'],
      }),
      L('three-habit-stacking', 'Habit Anchoring: Making Routines Automatic Without Friction', {
        intro: 'Willpower fades late at night; environmental design makes washing and applying moisturizer practically automatic.',
        objectives: [
          'Link skincare effortlessly to brushing teeth or exiting the shower.',
          'Keep minimal bedtime steps right beside toothbrush holders.',
          'Prepare a realistic "tired-night backup" rather than skipping hygiene.',
        ],
        explanation: 'Behavioral habit design ties tiny two-minute routines to existing unbreakable anchors like evening toothbrushing. Keeping active bottles neatly tucked inside dark cabinets while positioning only your mild wash and basic cream cleanly near the basin cuts decision load completely. On nights of late exhaustion, completing just gentle micellar-plus-water rinse and lotion beats sleeping completely unwashed.',
        examples: [
          'Applying morning facial sunscreen right after checking weather forecasts before grabbing house keys.',
          'Using Routine Studio reminders strictly for weekly special days while simple daily tasks link to teeth brushing.',
        ],
        steps: [
          'Store only three core daily items in front reach.',
          'Pair morning SPF visibly beside sunglasses, keys, or dental floss.',
          'Define a two-step ultra-tired backup plan rather than abandoning whole weeks.',
        ],
        mistakes: [
          'Keeping ten unorganized half-empty jars crowded across sink rims.',
          'Punishing missed nights by scrubbing harder the next morning.',
        ],
        precautions: 'Keep open bottles cleanly capped tightly to block shower splash contamination.',
        takeaways: [
          'Visual cues and clean counter space keep habits effortless.',
          'One skipped night never ruins steady progress.',
        ],
        related: ['Routine Studio', 'Consistency'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('three-when-to-expand', 'When to Stay at Three Steps vs. Adding Step Four', {
        intro: 'Many calm skin types thrive forever on three steps. Learn honest criteria for when—and why—to add one single treatment.',
        objectives: [
          'Confirm baseline comfort across four calm weeks before shopping extras.',
          'Choose exactly one realistic secondary goal (hydration boost, oil clarity, uneven look).',
          'Keep new steps accountable to real comfort checks.',
        ],
        explanation: 'Step four isn’t a promotion badge; it’s an optional tool strictly for leftover needs after gentle cleansing, solid hydration, and sunscreen run smoothly for a full month. Perhaps winter tightness still flares under fluid lotion, prompting one simple hyaluronic cream add-on; or congested forehead blackheads suggest introducing one calm mild exfoliating evening twice weekly. Never add Step Four simply because empty counter space feels lonely.',
        examples: [
          'Waiting four weeks on baseline steps and seeing midday shine calm naturally without needing extra drying acids.',
          'Adding one mild niacinamide serum solely on uneven pigment concerns while keeping everything else untouched.',
        ],
        steps: [
          'Verify zero stinging, chronic tightness, or fresh mystery bumps on your three-step base.',
          'Write down the exact unmet cosmetic concern inside Personal Goals.',
          'Test one single candidate for 2–4 weeks cleanly before deciding to keep or skip it.',
        ],
        mistakes: [
          'Buying Step Four, Five, and Six while baseline cleanser still stings.',
          'Mistaking initial dryness irritation for permanent need of ten more bottles.',
        ],
        precautions: 'Pause any newly added fourth step promptly if stinging, sudden flaking, or blotchy flushing builds over baseline comfort.',
        takeaways: [
          'Earn Step Four through stable baseline comfort, never marketing pressure.',
          'Staying happily at three steps is wise, valid self-care.',
        ],
        related: ['Gradual Introduction', 'Routine Studio'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which three categories anchor a complete sustainable skincare baseline?',
          options: [
            'Gentle cleanser, appropriate moisturizer, and Broad Spectrum SPF 30+ sunscreen.',
            'Clay scrub, astringent alcohol toner, and sleeping mask.',
            'Three hyaluronic mists and rosewater.',
            'Essential oil roller, charcoal peel, and lemon juice.',
          ],
          correctOptionIndex: 0,
          explanation: 'Cleansing, moisturizing, and daily sun protection perform virtually all essential baseline care cleanly.',
        },
        {
          difficulty: 'beginner',
          prompt: 'How long should you run a steady calm three-step routine before evaluating baseline comfort and shopping extras?',
          options: [
            'Roughly three to four steady weeks.',
            'About two hours.',
            'Wait at least five years.',
            'Change bottles daily every Monday.',
          ],
          correctOptionIndex: 0,
          explanation: 'Running gentle basics consistently for several weeks clarifies true baseline skin needs without mystery overlap.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'When can dry or sensitive complexions sensibly skip foamy cleanser in the morning?',
          options: [
            'When skin simply rests cleanly overnight—a quick lukewarm water rinse before lotion and SPF preserves lipids.',
            'After sleeping in waterproof beach sunscreen.',
            'Whenever hair oil coated cheeks overnight.',
            'Never—harsh soap is required twice daily for everyone.',
          ],
          correctOptionIndex: 0,
          explanation: 'Morning plain water rinses respect drier barriers when evening cleansing already left skin clean.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why should extra treatment serums wait until basic sunscreen and cleansing work comfortably?',
          options: [
            'Active serums stacked onto an irritated un-sunscreened baseline cause stinging and obscure cause-and-effect.',
            'Sunscreen cancels moisturizer unless serums sit below.',
            'Treatments double in cost after one month.',
            'Cleansers neutralize antioxidants permanently.',
          ],
          correctOptionIndex: 0,
          explanation: 'Stable gentle foundations prevent mystery irritation and protect skin calmly while testing single extras.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What environment trick reduces missed evening cleanses during exhausting workweeks?',
          options: [
            'Anchoring a minimal two-step setup right beside evening toothbrushing.',
            'Keeping ten unsorted jars inside an inconvenient high hallway shelf.',
            'Setting loud alarms at 2 AM.',
            'Scrubbing twice harder every Sunday morning.',
          ],
          correctOptionIndex: 0,
          explanation: 'Pairing effortless access beside established daily anchors minimizes routine friction sharply.',
        },
      ],
    },
  },
  {
    courseCode: 'am-pm-schedule-design',
    academy: 'routines',
    category: 'Scheduling',
    difficulty: 'beginner',
    featured: false,
    title: 'Designing Practical AM/PM & Weekly Schedules',
    summary: 'Assign antioxidants and UV shields to mornings, reserve gentle acids and retinoids for staggered evenings, and pace weekly resets cleanly.',
    overview: 'Even good products clash when used at the wrong hour or crammed every single evening. Organize realistic AM, PM, and weekly slots using calm skin-cycling schedules.',
    objectives: [
      'Separate daytime UV/environmental defense from calm nighttime barrier support.',
      'Build gentle alternate-evening schedules rather than stacking strong actives nightly.',
      'Avoid counterproductive Sunday peel-everything panic resets.',
    ],
    prerequisites: ['three-step-routine-mastery'],
    relatedCourses: ['product-layering-absorption', 'wash-day-and-weekly-cadence'],
    tags: ['am/pm', 'schedule', 'skin cycling', 'weekly routine'],
    sourceIds: ['aad-healthier-skin', 'medlineplus-tretinoin', 'fda-ahas'],
    glossary: ['AM Defense', 'PM Repair', 'Alternate Night Cadence'],
    chapters: [
      { title: 'Morning vs Evening Roles', summary: 'Timing formulas where daylight and sleep help most.' },
      { title: 'Weekly Pacing & Skin Cycling', summary: 'Staggering active nights around recovery evenings.' },
    ],
    lessons: [
      L('sched-am-pm-roles', 'AM Defense vs. PM Recovery: Why Timing Differs', {
        intro: 'Skin encounters harsh ultraviolet rays, wind, and blue/visible daylight at 10 AM—while midnight bedrooms bring dryness alongside cellular turnover.',
        objectives: [
          'Place SPF and gentle antioxidants cleanly into morning slots.',
          'Place light-sensitive retinoids and exfoliants safely inside calm evening routines.',
          'Keep soothing moisturizers working effortlessly across both hours.',
        ],
        explanation: 'Putting pure retinoids on at sunrise degrades active molecules rapidly under UV exposure while boosting sun sensitivity needlessly. Instead, morning routines favor protective Broad Spectrum SPF 30+, soothing humectants, and optional daytime antioxidant serums. Evening routines bring thorough cleansing, gentle evening hydration, and light-sensitive renewal steps spaced cleanly over restful dark hours without daytime makeup interference.',
        examples: [
          'Morning: lukewarm rinse, niacinamide lotion, Broad Spectrum SPF 50.',
          'Evening: gentle gel wash, plain ceramide cream (plus spaced mild active twice weekly).',
        ],
        steps: [
          'Reserve all exfoliating acids, retinoids, and thick night creams strictly for PM.',
          'Ensure Broad Spectrum sunscreen stays anchored every morning, especially when PM routines feature acids or retinoids.',
          'Use neutral gentle moisturizers in both slots when dryness flares.',
        ],
        mistakes: [
          'Applying glycolic peel serums before hiking under peak noon sun.',
          'Putting heavy zinc sunscreens on right before bedtime.',
        ],
        precautions: 'AHA exfoliants and topical retinoids heighten sun sensitivity for days—missing morning SPF erases calm progress swiftly.',
        takeaways: [
          'AM shields from environmental daylight; PM resets and restores gently.',
          'Active exfoliants and retinoids belong exclusively to night.',
        ],
        related: ['AHAs & Retinoids', 'Sunscreen Rules'],
        sourceIds: ['fda-ahas', 'medlineplus-tretinoin'],
      }),
      L('sched-staggering-actives', 'Gentle Pacing: Why Alternate Nights Beat Everyday Overload', {
        intro: 'Using mild exfoliants twice weekly and calming hydration on every other night prevents the cycle of burn, peel, buy-more-soothers, repeat.',
        objectives: [
          'Plan simple 4-night cycles balancing active work and recovery rest.',
          'Adjust active spacing instantly when cold weather or irritation strikes.',
          'See why daily active acid use rarely brings twice the glow.',
        ],
        explanation: 'Skin barriers take days to rebuild normal structural cohesion after chemical exfoliation or retinoid turnover acceleration. A calm four-night cycle—Night 1 gentle exfoliant, Night 2 low-dose retinoid (only if desired), Nights 3 & 4 pure soothing hydration—delivers smooth consistency while sparing cheeks constant irritation. Beginners frequently feel best holding just one single active once or twice weekly surrounded by calm moisturizing nights.',
        examples: [
          'Monday & Thursday: gentle BHA on nose/T-zone + calm lotion; Tuesday, Wednesday, Friday–Sunday: pure hydration.',
          'Skipping Thursday active instantly whenever skin stings lightly after wind.',
        ],
        steps: [
          'Never schedule both strong AHAs and retinoids on the same single evening.',
          'Keep at least two calm recovery hydration nights per active night.',
          'Scale schedules cleanly inside Routine Studio weekly views.',
        ],
        mistakes: [
          'Feeling guilty on moisturizing "recovery" nights thinking nothing happens unless skin tingles.',
          'Stacking AHA toner, salicylic serum, and retinol every single evening.',
        ],
        precautions: 'Always cancel scheduled active nights whenever windburn, sunburn, or raw stinging sensitivity exists.',
        takeaways: [
          'Recovery nights protect active consistency sustainably.',
          'Never stack irritating exfoliants and retinoids on identical nights.',
        ],
        related: ['Routine Studio Schedule', 'Barrier Recovery'],
        sourceIds: ['fda-ahas', 'aad-healthier-skin'],
      }),
      L('sched-weekly-treats', 'Weekly Masks, Clay & Gentle Resets Without Strip Cycles', {
        intro: 'Sunday evening masks feel relaxing—yet loading harsh clay, scrubbing beads, and acidic peels back-to-back destroys a calm week in twenty minutes.',
        objectives: [
          'Choose single gentle weekly extras matched to genuine comfort.',
          'Use kaolin clay sparingly strictly across congested T-zones rather than peeling dry cheeks.',
          'Rinse clay while still mildly tacky rather than waiting until it cracks like desert dirt.',
        ],
        explanation: 'Traditional drying bentonite masks absorb surface oil briefly, yet leaving clay cracking dry tightens and pulls water directly from cheeks. Removing gentle kaolin masks after seven minutes while still damp leaves oily pores looking fresh without dehydrated soreness. Similarly, soothing hydrating sheet or cream masks work best strictly after calm gentle washes on hydration-only evenings rather than right on top of exfoliating acids.',
        examples: [
          'Painting mild clay solely across nose and chin for six minutes before washing warm.',
          'Using a plain soothing oatmeal or hyaluronic gel mask after windy outdoor Saturdays.',
        ],
        steps: [
          'Limit clay or exfoliating masks to max once weekly.',
          'Wash clay cleanly while moist edges still look flexible.',
          'Follow immediately with gentle damp-skin lotion.',
        ],
        mistakes: [
          'Leaving volcanic clay drying rigid for thirty minutes until smiling hurts.',
          'Peeling sticky glue-like nose pore strips weekly until capillaries bruise.',
        ],
        precautions: 'Skip mechanical scrubs and peel-off pore strips around thin delicate skin and flushed cheeks.',
        takeaways: [
          'Gentle timed clay refreshes oily zones calmly.',
          'Never stack multiple weekly exfoliation rituals on one Sunday.',
        ],
        related: ['Oily Care', 'Moisturizer Seal'],
        sourceIds: ['aad-oily-skin', 'aad-dry-skin'],
      }),
      L('sched-travel-routine', 'Compact Travel & Busy-Week Fallback Plans', {
        intro: 'Cabin air, hotel water, and shifting schedules test routines sharply. Pack compact reliable basics rather than hauling unstable active droppers.',
        objectives: [
          'Trim travel bags strictly to mild wash, cushioning cream, SPF, and plain lip balm.',
          'Keep active acids home on sun-soaked vacations to skip sensitization.',
          'Respect airline liquid seals and cool shade storage.',
        ],
        explanation: 'Airplanes circulate remarkably parched low-humidity air while beach holidays ramp outdoor UV exposure steeply. Hauling intense AHA peels onto sunny island trips heightens sunburn susceptibility unnecessarily. Packing your gentle three-step comfort core—plus an un-perfumed ointment stick for chapped flight lips and hands—prevents breakouts from sudden mystery mini travel sizes found in hotel lobbies.',
        examples: [
          'Pausing evening retinoid three days before sunny hiking vacations and enjoying cozy moisturizer every night.',
          'Packing travel cleanser decanted neatly for 4-day conferences rather than testing strange scented soaps.',
        ],
        steps: [
          'Choose trusted unopened travel sizes or manufacturer-sealed minis rather than decanting sunscreens cleanly.',
          'Keep sunscreen in carry-on bags rather than hot cargo holds when possible.',
          'Resume gentle staggered actives smoothly three days after returning home.',
        ],
        mistakes: [
          'Trying random fragrant hotel spa sample packets before important photos.',
          'Starting brand-new peeling acids two days before weddings or trips.',
        ],
        precautions: 'Remember active sunscreens expire rapidly when left roasting inside sunny backpacks or trunks.',
        takeaways: [
          'Travel bags thrive on familiar simple comfort staples.',
          'Avoid sunny trips paired with intense newly started exfoliants.',
        ],
        related: ['Sunscreen Storage', 'Travel Safety'],
        sourceIds: ['aad-sunscreen-faqs', 'aad-healthier-skin'],
      }),
      L('sched-tracking-adherence', 'Adjusting Schedules Calmly Across Months', {
        intro: 'A good schedule evolves cleanly across busy semesters, rainy commutes, and humid summers—never treating missed ticks like personal failure.',
        objectives: [
          'Inspect real completion rates calmly inside Routine Studio insights.',
          'Shrink routines gracefully whenever persistent missed steps flag overload.',
          'Celebrate calm four-week steadiness.',
        ],
        explanation: 'If Routine Studio logs reveal consistent morning skips on Wednesday through Friday, don’t force guilt—shorten the morning slot by removing an optional serum until steady comfort returns! Personal-care schedules serve your energy, finances, and comfort. Periodically dropping unneeded extras restores enjoyment immediately.',
        examples: [
          'Inspecting monthly logs and retiring a dusty midday mist no one actually reaches for.',
          'Switching wash-day reminders cleanly to Sunday evenings instead of rushed Wednesday mornings.',
        ],
        steps: [
          'Review past two weeks of checked routine habits honestly every month.',
          'Eliminate steps missed more than half the time.',
          'Refine weekday vs weekend slots so realistic care fits your real life.',
        ],
        mistakes: [
          'Building aspirational twelve-step charts only used twice a year.',
          'Checking off skipped days inaccurately just to protect fake streaks.',
        ],
        precautions: 'Honest logging builds helpful insight when diagnosing surprise skin flares.',
        takeaways: [
          'If a schedule proves too tedious weekly, simplify the schedule—don’t blame yourself.',
          'Honest habit patterns reveal ideal simple slots.',
        ],
        related: ['Routine Studio', 'Beauty Journal'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which routine items fit strictly into Evening (PM) rather than bright daytime schedules?',
          options: [
            'Light-sensitive retinoids and exfoliating acids paired with restorative creams.',
            'Broad Spectrum SPF 50 sunscreen.',
            'Sunglasses and brimmed hats.',
            'Dry powder touch-ups before lunch.',
          ],
          correctOptionIndex: 0,
          explanation: 'Sunlight breaks down sensitive retinoids while exfoliation heightens daytime UV vulnerability; reserve both for calm nights.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What happens if you keep a clay mask drying tightly until it cracks and hurts to smile?',
          options: [
            'Over-dried clay pulls surface moisture excessively, risking barrier tightness and redness.',
            'Pores shrink cleanly by half permanently.',
            'Oil production ceases for three months.',
            'Clay converts into hyaluronic acid.',
          ],
          correctOptionIndex: 0,
          explanation: 'Rinse gentle kaolin masks while still lightly cool and pliable rather than bone dry.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why is staggering active nights with plain moisturizing recovery nights helpful for beginners?',
          options: [
            'Recovery nights allow outer skin lipids to calm between turnovers, minimizing stinging or flaking.',
            'Moisturizer erases exfoliant molecules completely.',
            'Active bottles expire faster if used nightly.',
            'Two rest nights activate extra UV filtering.',
          ],
          correctOptionIndex: 0,
          explanation: 'Spacing actives lowers cumulative irritation while keeping routine benefits steady.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Before sunny hiking trips or air travel, what adjustments protect skin most smoothly?',
          options: [
            'Pause potent exfoliating peels, stick to trusted moisturizers, and keep Broad Spectrum sunscreen close.',
            'Pack three brand-new unlabeled travel acid samples.',
            'Exfoliate double intensity the night before sunny flights.',
            'Decant sunscreen into clear open jars inside sunny trunks.',
          ],
          correctOptionIndex: 0,
          explanation: 'Familiar soothing moisturizers and generous sun protection outperform new unpredictable actives during travel.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What does consistently missing Step 5 on your weekday schedule tell you as a routine designer?',
          options: [
            'That step likely adds friction without clear daily payoff—simplify or drop it calmly.',
            'Double the dose next Saturday morning.',
            'Add Step 6 to restore excitement.',
            'Stop washing altogether.',
          ],
          correctOptionIndex: 0,
          explanation: 'Sustainable adherence comes from fitting steps smoothly into real habits rather than forcing bulky checklists.',
        },
      ],
    },
  },
  {
    courseCode: 'product-layering-absorption',
    academy: 'routines',
    category: 'Application Technique',
    difficulty: 'intermediate',
    featured: false,
    title: 'Product Layering, Thinnest-to-Thickest & Absorption',
    summary: 'Master layering order without guesswork, separate water-soluble vs oil-heavy steps, pause smartly to eliminate pilling, and check incompatibility.',
    overview: 'Even harmonious ingredients refuse to play neatly when rich waxes precede watery gels. Master straightforward layering rules for calm, smooth absorption.',
    objectives: [
      'Apply thinnest-to-thickest texture order naturally across water and lipid steps.',
      'Spot incompatibility rules before layering vitamin C, acids, or retinoids closely.',
      'Distinguish real biological wait times from unnecessary five-minute timer myths.',
    ],
    prerequisites: ['three-step-routine-mastery'],
    relatedCourses: ['preservatives-fragrance-layering', 'moisturizer-textures-guide'],
    tags: ['layering', 'absorption', 'order', 'thinnest-to-thickest'],
    sourceIds: ['aad-basic-care', 'aad-healthier-skin', 'fda-ahas'],
    glossary: ['Thinnest to Thickest', 'Layer Pilling', 'Dry-Skin Buffering'],
    chapters: [
      { title: 'Texture Ordering Logic', summary: 'Water-first emulsions beneath richer protective barriers.' },
      { title: 'Spacing, Buffering & Compatibility', summary: 'Keeping actives calm and layers smooth.' },
    ],
    lessons: [
      L('layer-thin-to-thick', 'The Thinnest-to-Thickest Rule (And Its Only Exceptions)', {
        intro: 'Layering water-rich drops over rich balms makes as much sense as misting light fog onto waxed raincoats. Texture ordering lets watery layers contact skin first.',
        objectives: [
          'Order watery cleansers, serums, lotions, creams, and sealing ointments cleanly.',
          'Keep Broad Spectrum sunscreen reliably last during skincare mornings.',
          'Recognize rare buffering exceptions for irritation-prone actives.',
        ],
        explanation: 'A practical rule goes: water-based mists and thin serums first, emulsion lotions second, rich lipid creams third, and anhydrous balms or morning sunscreen strictly last. Why? Water-soluble glycerin and niacinamide spread effortlessly over bare damp skin, whereas oily waxes repel watery droplets sitting afterward. The notable exception is buffering mild retinoids straight over dried lightweight lotion specifically to soften sting on ultra-sensitive cheeks.',
        examples: [
          'Morning order: gentle wash -> hydrating serum -> light moisturizer (if needed) -> SPF 30+.',
          'Sensitive night buffering: cleanser -> plain lotion -> pause -> pea-sized gentle retinoid.',
        ],
        steps: [
          'Line bottles left-to-right from runny liquid up to dense cream before applying.',
          'Never apply oily balms before watery humectant essences.',
          'Always leave Broad Spectrum sunscreen as your final daytime skincare coat prior to makeup.',
        ],
        mistakes: [
          'Mixing facial oils underneath mineral sunscreen and disrupting continuous UV shielding.',
          'Adding plain watery mists after heavy petrolatum.',
        ],
        precautions: 'Ensure morning sunscreen sets un-disturbed cleanly on top rather than smothered underneath facial oils.',
        takeaways: [
          'Water-first, lipid-last guides almost all routines.',
          'Always place morning sunscreen at the final skincare position.',
        ],
        related: ['Sunscreen Dosage', 'Moisturizer Textures'],
        sourceIds: ['aad-basic-care', 'aad-sunscreen-faqs'],
      }),
      L('layer-wait-times', 'Wait Times: Separating Useful Pauses from Urban Myths', {
        intro: 'Few things kill nightly sleep faster than setting twenty-minute phone timers between moisturizer steps. Learn where ten seconds suffices versus sixty.',
        objectives: [
          'Separate unnecessary long pauses from brisk thirty-second absorbing windows.',
          'Use the critical dry-skin pause strictly before delicate strong active nights if needed.',
          'Give daytime sunscreen one quiet set minute before liquid concealer.',
        ],
        explanation: 'Simple hydrating serums and lotions actually penetrate nicely together while skin stays softly damp—waiting ten dreary minutes between toner and lotion accomplishes nothing except surface drying! Only two moments warrant tiny pauses: letting gentle lotion set cleanly for 60 seconds so sunscreen glides evenly without smudging, and optionally waiting 5–10 minutes after evening drying if using strong irritation-prone retinoids (because soaked damp skin accelerates retinoid absorption too quickly).',
        examples: [
          'Brushing hair gently for one minute after lotion while waiting to apply morning sunscreen.',
          'Putting hydrating gel and moisturizer right back-to-back without stalling.',
        ],
        steps: [
          'Stack watery humectants and hydrating creams promptly while skin feels supple.',
          'Wait roughly sixty seconds before sunscreen or liquid foundation.',
          'Pause only 5–10 dry minutes before retinoids if sensitive stinging normally erupts.',
        ],
        mistakes: [
          'Sitting cold and shirtless for thirty minutes between serum steps.',
          'Applying runny watery layers onto slick sunscreen.',
        ],
        precautions: 'Avoid turning gentle skincare into frustrating rigid clockwatching.',
        takeaways: [
          'Thirty-to-sixty second pauses beat pointless twenty-minute rituals.',
          'Damp application suits hydration; calm dry timing buffers stingy actives.',
        ],
        related: ['Retinoids Guide', 'Moisturizer Timing'],
        sourceIds: ['medlineplus-tretinoin', 'aad-dry-skin'],
      }),
      L('layer-compatibility-conflicts', 'Ingredients Better Separated Across Different Nights', {
        intro: 'Stacking strong alpha hydroxy acids, salicylic liquids, and high-dose retinoids together on one face invites fiery barrier distress fast.',
        objectives: [
          'Avoid pairing exfoliating AHAs/BHAs directly against retinoids on the same night.',
          'Separate potent low-pH L-ascorbic acid morning serums from evening exfoliants cleanly.',
          'Identify safe versatile peacekeepers like glycerin, ceramides, and panthenol.',
        ],
        explanation: 'Most barrier ingredients—ceramides, squalane, hyaluronic acid, glycerin, panthenol, and mild niacinamide—combine peacefully alongside virtually anything. Compatibility hazards surge primarily when overlapping multiple stripping or low-pH actives simultaneously (such as glycolic acid + salicylic lotion + retinoid) or pairing fragile benzoyl peroxide washes straight before conventional tretinoin/retinol on identical nights. Staggering actives across AM/PM or alternate evenings preserves smooth tolerance safely.',
        examples: [
          'Using soothing niacinamide moisturizer alongside evening retinoid instead of extra lactic peel drops.',
          'Keeping vitamin C safely in morning routines and mild BHA strictly on alternate Tuesday/Friday nights.',
        ],
        steps: [
          'Inspect open active bottles inside Product Explorer Compatibility Checker.',
          'Limit each evening to at most ONE exfoliating acid OR ONE retinoid—never both stacked.',
          'Pair soothing barrier hydrators freely around single actives.',
        ],
        mistakes: [
          'Layering three active peels together hoping blemishes fade overnight.',
          'Forgetting cleanser salicylic acid still counts as an active ingredient.',
        ],
        precautions: 'Whenever unexpected warmth or flaking starts across layered actives, revert straight to plain moisturizer and cleanser immediately.',
        takeaways: [
          'One active step per evening keeps barriers peaceful.',
          'Neutral barrier hydrators stack harmoniously almost everywhere.',
        ],
        related: ['Ingredient Compatibility', 'AHA/BHA Safety'],
        sourceIds: ['fda-ahas', 'medlineplus-tretinoin', 'pmc-ceramides'],
      }),
      L('layer-buffering-technique', 'The Moisturizer Sandwich & Buffering Method', {
        intro: 'Sensitive cheeks eager to explore gentle retinoids or mild acids smoothly use a plain moisturizer shield underneath without sacrificing gradual cosmetic benefits.',
        objectives: [
          'Practice buffering over moisturizer or open-sandwich layering.',
          'Modulate delivery pace simply by changing application order.',
          'Protect nostril folds and eye corners proactively.',
        ],
        explanation: 'Buffering places a thin soothing layer of plain moisturizer cleanly onto clean skin first, letting it absorb for five calm minutes before pressing a tiny pea-sized dot of gentle retinoid on top (optionally sealing dry areas gently once more afterward). Slowing swift penetration softens initial tingling and visible peeling considerably while allowing steady adaptation across months. Reserve straight bare-skin application strictly for seasoned resilient routines.',
        examples: [
          'Smoothing gentle ceramide lotion first, then pressing a pea-sized mild bakuchiol or retinol serum across cheekbones.',
          'Skipping sandwich layering on ultra-greasy T-zones when tolerance feels entirely smooth.',
        ],
        steps: [
          'Cleanse gently and pat skin dry.',
          'Apply an even coat of fragrance-free moisturizer and let absorb 5 minutes.',
          'Spread a tiny pea-sized active layer cleanly, avoiding eye edges and lip folds.',
        ],
        mistakes: [
          'Buffering underneath thick petrolatum ointment on retinoid nights (which seals unpredictably).',
          'Forgetting tiny corners beside nostrils where extra cream settles.',
        ],
        precautions: 'Always test even buffered actives cautiously one or two nights weekly initially.',
        takeaways: [
          'Moisturizer buffering eases sensitivity softly without forcing expensive extra purchases.',
          'Keep occlusive ointments out of active layering sandwiches.',
        ],
        related: ['Retinoid Safety', 'Gentle Care'],
        sourceIds: ['medlineplus-tretinoin', 'aad-dry-skin'],
      }),
      L('layer-makeup-sunscreen', 'Preparing Skincare Calmly Under Daily Makeup', {
        intro: 'Rolling foundation streaks and patchy concealer usually trace straight back to slippery incompatible skincare layers sitting undisturbed on skin moments before.',
        objectives: [
          'Give sunscreen solid settling time prior to cosmetic foundation.',
          'Tap cosmetics gently rather than wiping vigorously back and forth across protective SPF.',
          'Skip heavy occlusive daytime balms under liquid tint.',
        ],
        explanation: 'Foundation brushes swept vigorously over damp wet sunscreen lift protective UV films unevenly while pulling silicone thickeners into messy crumbs. Keeping morning skincare streamlined—water rinse or mild wash, thin lotion if dry, complete Broad Spectrum SPF coat settled undisturbed for three minutes—provides an even, reliable base. Press tinted concealer lightly with soft fingers or damp sponge rather than dragging.',
        examples: [
          'Eating breakfast or preparing tea between sunscreen completion and concealer tapping.',
          'Dropping extra sticky hyaluronic serum in mornings whenever sunscreen feels hydrating enough.',
        ],
        steps: [
          'Trim morning products to minimal layers before makeup.',
          'Let Broad Spectrum sunscreen set quietly for 3–5 minutes.',
          'Tap tinted concealer softly rather than brushing back and forth.',
        ],
        mistakes: [
          'Sweeping stiff dry foundation brushes over wet tacky sunscreen immediately.',
          'Mixing sunscreen inside liquid foundation on palettes.',
        ],
        precautions: 'Do not disturb morning SPF coverage through harsh rubbing; preserve full even protection.',
        takeaways: [
          'Fewer morning layers create cleaner makeup wear AND steadier UV defense.',
          'Gentle patting keeps protective sunscreen sheets intact.',
        ],
        related: ['Sunscreen Application', 'Morning Routine'],
        sourceIds: ['aad-sunscreen-faqs', 'aad-healthier-skin'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which morning layering sequence leaves Broad Spectrum sunscreen intact and effective?',
          options: [
            'Cleanse -> hydrating serum/lotion (if needed) -> Broad Spectrum SPF 30+ last.',
            'Broad Spectrum SPF -> thick oil balm -> watery toner -> cleanse.',
            'Mix sunscreen evenly inside liquid concealer.',
            'Ointment -> sunscreen -> watery serum.',
          ],
          correctOptionIndex: 0,
          explanation: 'Watery fluids absorb cleanly first, while sunscreen forms the final intact shielding layer before optional gentle makeup.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why should strong exfoliating AHAs/BHAs and retinoids usually NOT be stacked on the same evening?',
          options: [
            'Combining stripping and turnover actives together risks steep burning, peeling, and barrier distress.',
            'They change color under electric bedroom bulbs.',
            'They turn into sticky mineral sunscreen.',
            'They lower room air humidity.',
          ],
          correctOptionIndex: 0,
          explanation: 'Staggering potent actives onto different evenings prevents stacked irritation cleanly.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How does the plain-moisturizer "buffering" method help sensitive users explore gentle retinoids?',
          options: [
            'A thin moisturizer base softens penetration velocity and lessens surface stinging without heavy cost.',
            'Lotion removes retinoid molecules from bottles permanently.',
            'Buffering acts as 100% UV shielding.',
            'It doubles exfoliation speed overnight.',
          ],
          correctOptionIndex: 0,
          explanation: 'Applying a gentle moisturizer before a mild active slows rapid uptake cleanly.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What simple habit keeps liquid makeup from breaking up an even morning sunscreen shield?',
          options: [
            'Wait 3–5 quiet minutes after SPF application, then dab makeup gently instead of sweeping stiffly.',
            'Scrub makeup foundation quickly into wet sunscreen.',
            'Put plain petrolatum over sunscreen first.',
            'Apply extra glycolic serum over makeup.',
          ],
          correctOptionIndex: 0,
          explanation: 'Giving SPF brief setting time and patting gently protects continuous UV film formation.',
        },
        {
          difficulty: 'advanced',
          prompt: 'When is a longer 5–10 minute drying pause after washing genuinely useful rather than wasted waiting?',
          options: [
            'Right before applying irritation-prone retinoids, since wet damp skin absorbs strong actives much more intensely.',
            'Between water-based toner and plain hyaluronic lotion.',
            'Before rinsing off foaming soap.',
            'Before wiping waterproof sunscreen away.',
          ],
          correctOptionIndex: 0,
          explanation: 'Hydrators love damp skin; sensitive retinoid evenings benefit from calm dry skin to moderate absorption sting.',
        },
      ],
    },
  },
  {
    courseCode: 'gradual-product-introduction',
    academy: 'routines',
    category: 'Onboarding Habits',
    difficulty: 'beginner',
    featured: false,
    title: 'Introducing New Products Safely One at a Time',
    summary: 'Break the impulse of starting four new products at once. Use two-week isolation windows, patch tests, and honest My Shelf onboarding.',
    overview: 'Starting a whole box of shiny new bottles on Monday makes pinpointing breakouts or rashes impossible by Thursday. Master disciplined single-product onboarding.',
    objectives: [
      'Practice strict one-product-at-a-time onboarding with spaced check-ins.',
      'Track start dates, reactions, and patch-test outcomes neatly inside My Shelf.',
      'Distinguish gradual expected adjustment from warning irritation signals.',
    ],
    prerequisites: ['product-education'],
    relatedCourses: ['cautious-patch-testing', 'recognizing-irritation-discontinuation', 'routine-tracking-personal-journaling'],
    tags: ['onboarding', 'patch test', 'single product', 'my shelf'],
    sourceIds: ['aad-basic-care', 'aad-healthier-skin', 'medlineplus-cosmetics'],
    glossary: ['Isolation Window', 'Patch Check', 'Bottle Turnover'],
    chapters: [
      { title: 'Why Single-Bottle Spacing Matters', summary: 'Turning confusion into confident knowledge.' },
      { title: 'Logging Shelf Tests & Pausing Wisely', summary: 'Using timelines and journal checks.' },
    ],
    lessons: [
      L('intro-one-at-time', 'The One-at-a-Time Rule: Protecting Clarity & Skin', {
        intro: 'Opening five exciting haul bottles together feels tempting—until sudden itchy redness erupts two days later and every single jar falls under suspicion.',
        objectives: [
          'Introduce only one newly purchased product every two to three weeks.',
          'Hold all existing staple bottles steady during evaluation windows.',
          'Save remaining unopened bottles cleanly in dark unopened packaging.',
        ],
        explanation: 'Wait-to-open discipline keeps unopened formulas freshest longer while isolating clear cause-and-effect cleanly. Basic moisturizers and gentle cleansers typically show immediate stinging or allergic reactions within days and full comfort fit inside two calm weeks. Active exfoliants or retinoids deserve three to four measured weeks spaced infrequently before bringing another unknown ingredient into play.',
        examples: [
          'Starting only the new sunscreen this Monday, checking two weeks calmly, then onboarding the moisturizer.',
          'Keeping unopened shelf items cool inside shaded vanity boxes until previous bottles finish.',
        ],
        steps: [
          'Unbox and label just ONE new product at a time.',
          'Run patch testing beforehand on hidden arm skin.',
          'Hold remaining routine identical for 14 days while observing comfort.',
        ],
        mistakes: [
          'Switching cleanser, toner, serum, AND cream together after holiday shopping.',
          'Opening spare bottles just to sniff fragrance and breaking airtight storage.',
        ],
        precautions: 'Breaking sterile seals starts countdown timers on preservation freshness immediately.',
        takeaways: [
          'One bottle per two-week window protects both comfort and clarity.',
          'Keep spare hauls sealed cool until ready.',
        ],
        related: ['Patch Testing', 'My Shelf Expiry'],
        sourceIds: ['aad-basic-care', 'fda-shelf-life'],
      }),
      L('intro-shelf-patch-logs', 'Tracking Trial Windows & Patch Outcomes in My Shelf', {
        intro: 'Human memory exaggerates good days and mixes up exact start dates swiftly. Recording simple start notes ends guesswork forever.',
        objectives: [
          'Record exact open dates, patch dates, and early skin feel inside shelf logs.',
          'Calculate realistic open-life timelines right from the first pump.',
          'Spot sneaky repeating allergens across discontinued jars.',
        ],
        explanation: 'When redness flares six weeks later, glancing back across My Shelf notes reveals instantly whether trouble began around switching laundry detergents, entering cold wind, or opening a fragrant cream. Logging discarded failing formulas along with their top offending fragrance or solvent triggers builds a priceless personal "avoid list" that prevents paying twice for virtually identical irritating mixtures under fresh packaging.',
        examples: [
          'Saving a concise note: "Started Sept 12 — gentle cream stings cheeks slightly around Day 4."',
          'Checking discarded notes to discover two irritating creams shared peppermint oil.',
        ],
        steps: [
          'Add newly opened products onto your shelf tracking log immediately upon first use.',
          'Complete a clean patch check entry prior to full-face testing.',
          'Note exact dislikes neutrally before passing unsuitable items safely onward or discarding.',
        ],
        mistakes: [
          'Relying on vague memory three months later.',
          'Re-buying an identical irritating formula because front bottle art changed.',
        ],
        precautions: 'Discard uncomfortably irritating creams—never share opened eye mascaras or broken-seal jars that touch eyes.',
        takeaways: [
          'Written start dates resolve skin mysteries quickly.',
          'Logging failed triggers saves money long term.',
        ],
        related: ['My Shelf', 'Cosmetic Storage'],
        sourceIds: ['fda-shelf-life', 'medlineplus-cosmetics'],
      }),
      L('intro-low-and-slow', 'Starting "Low and Slow" With Potent Leave-On Actives', {
        intro: 'Every potent acid or retinoid tolerates far better when started at lower percentages twice weekly than blasted full-strength seven nights straight.',
        objectives: [
          'Apply the "twice weekly first" pacing schedule smoothly.',
          'Increase cadence only when skin shows zero dryness or lingering sting after three weeks.',
          'Respect personal upper limits—four active nights often match seven with half the dryness.',
        ],
        explanation: 'Biology moves cleanly in monthly skin renewal cycles, not frantic overnight sprints. Pushing strong salicylic, glycolic, or retinoid frequencies fast seldom speeds lasting glow—instead it cracks surface cohesion, forcing weeks spent completely sidelined in bland recovery cream. Starting twice weekly (such as Monday and Thursday nights) for three calm weeks, then gently evaluating three nights weekly, lets tolerance grow peacefully.',
        examples: [
          'Running 0.3% gentle retinol every Monday and Thursday for a calm month before trying three evenings.',
          'Keeping mild exfoliating lotion solely once weekly during frigid winter.',
        ],
        steps: [
          'Start with entry-level cosmetic concentrations rather than chasing maximum percentages.',
          'Use twice weekly initially on non-consecutive calm evenings.',
          'Pause scaling upward instantly if cheeks feel dry, tight, or unusually pink.',
        ],
        mistakes: [
          'Doubling drop counts when skipping a night accidentally.',
          'Buying highest-strength internet acids as a true beginner.',
        ],
        precautions: 'If pain, burning, or swelling occurs after an active, rinse gently with cool water and stop immediately.',
        takeaways: [
          'Low strength + slow spacing produces durable comfort.',
          'Maximum frequency isn’t mandatory for calm benefits.',
        ],
        related: ['Skin Cycling', 'Irritation Signals'],
        sourceIds: ['medlineplus-tretinoin', 'fda-ahas'],
      }),
      L('intro-stopping-wisely', 'Reading Early Signals: Pause, Downgrade or Stop?', {
        intro: 'Listening early to subtle warmth, mild cheek sandiness, or sudden tight flushing catches barrier fatigue long before full angry redness arrives.',
        objectives: [
          'Spot gentle warning nudges: tight cheekbones, mild warmth upon applying plain moisturizer.',
          'Step down immediately to baseline gentle staples until calm returns.',
          'Differentiate acute allergic rash from mild over-exfoliation dryness.',
        ],
        explanation: 'When your gentle everyday moisturizer—which felt invisible last week—suddenly stings slightly after cleansing, your barrier is whispering "pause actives immediately!" Continuing active exfoliants past that whisper triggers painful flaking. Pausing all new bottles immediately to run bland mild wash, neutral cream, and sunscreen for ten days heals uncomplicated dryness quietly. Conversely, itchy hives, raised red bumps, or swollen eyes warrant complete discontinuation of the suspect item right away.',
        examples: [
          'Stepping back to plain cleanser and lotion for one week whenever cheekbones feel tender after wind.',
          'Retiring an eye cream cleanly after itchy puffy eyelid skin develops.',
        ],
        steps: [
          'Check comfort honestly right as gentle moisturizers go on.',
          'Hit pause early on any exfoliating acid or new addition if mild stinging appears.',
          'Never push through swollen hives, rash blisters, or throbbing sting.',
        ],
        mistakes: [
          'Following "it means it’s working" myths while skin burns angrily.',
          'Layering soothing acids over raw irritated skin.',
        ],
        precautions: 'Seek healthcare evaluation immediately if swelling, breathing difficulty, oozing blisters, or spreading severe rash happens.',
        takeaways: [
          'Gentle moisturizer shouldn’t sting—if it does, pause actives cleanly.',
          'Itchy bumps and swelling demand immediate stopping.',
        ],
        related: ['Recognizing Irritation', 'First Aid'],
        sourceIds: ['medlineplus-cosmetics', 'aad-basic-care'],
      }),
      L('intro-finishing-rotating', 'Using Up Safe Staples & Knowing When to Retire', {
        intro: 'Replacing functional bottles sustainably finishes open creams neatly without abandoning working comfort out of boredom.',
        objectives: [
          'Evaluate finished jars clearly before deciding whether to repurchase or swap.',
          'Repurpose unloved mild facial cleansers or lotions calmly onto resilient hands/bodies.',
          'Avoid hoarding stale opened products past safe PAO symbols.',
        ],
        explanation: 'Once a calm gentle lotion fails to wow facial skin (say it feels slightly too shiny for daytime T-zones) yet causes zero irritation, clean repurposing onto dry neck, arms, or knees avoids unnecessary landfill waste cleanly. However, old oxidized vitamin C, expired broad-spectrum sunscreens, and contaminated eye tubes belong strictly in disposal rather than salvaged onward. Completing open tubes intentionally saves cash and keeps Bathroom Shelves crisp.',
        examples: [
          'Using slightly heavy safe face cream cleanly onto dry winter elbows and heels.',
          'Repurchasing boring reliable staples instead of endless constant novelty.',
        ],
        steps: [
          'Score finished favorites inside personal notes: finish, cost, comfort, repeat?',
          'Rehome tolerable heavy facial creams onto dry hands/bodies cleanly.',
          'Never repurpose oxidized, foul-smelling, or eye-irritating bottles anywhere.',
        ],
        mistakes: [
          'Keeping 10%-left bottles sitting open for years.',
          'Smearing outdated sunscreens onto summer knees thinking body skin doesn’t care.',
        ],
        precautions: 'Always respect eye makeup shelf windows (often 3 months on mascaras) strictly without exception.',
        takeaways: [
          'Thoughtful rotation stops shelf expiration waste.',
          'Safe tolerable facial creams double easily for hands—never expired actives or sunscreens.',
        ],
        related: ['PAO & Storage', 'Budgeting'],
        sourceIds: ['fda-shelf-life', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'How many newly purchased skincare products should you introduce during a single two-week trial window?',
          options: [
            'Exactly one new product while holding every existing staple identical.',
            'All five bottles immediately so results mix fastest.',
            'Three cleansers and two serums concurrently.',
            'Change two items every morning.',
          ],
          correctOptionIndex: 0,
          explanation: 'One-product isolation ensures you know cleanly which item brings benefit or triggers irritation.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What does sudden stinging from your normally comfortable plain moisturizer usually signal?',
          options: [
            'Your outer barrier is stressed; pause exfoliants and actives promptly until calm comfort returns.',
            'The cream suddenly expired overnight permanently.',
            'Add a stronger peel acid immediately.',
            'Stop drinking plain water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Stinging from gentle neutral moisturizers is an early warning sign to step back from actives and hydrate calmly.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which safe sustainable habit handles a benign, mildly too-heavy facial cream that caused zero irritation?',
          options: [
            'Repurpose it neatly onto dry hands, neck, or winter knees rather than trashing a fresh bottle.',
            'Apply extra coats onto inflamed eyes.',
            'Keep it opened silently for four years.',
            'Mix inside sunscreen bottles.',
          ],
          correctOptionIndex: 0,
          explanation: 'Resilient skin on hands and legs often loves rich benign creams that felt slightly too rich on oily T-zones.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How should beginners start testing a low-strength exfoliating acid or cosmetic retinoid?',
          options: [
            'Start roughly twice weekly on non-consecutive calm evenings, evaluating tolerance steadily over weeks.',
            'Apply twice daily straight over damp cheeks.',
            'Begin straight at highest store strength.',
            'Double doses after skipped nights.',
          ],
          correctOptionIndex: 0,
          explanation: 'Starting low and infrequent builds calm tolerance safely without barrier meltdown.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why should breaking a product’s protective seal stay postponed until you actually plan to test it?',
          options: [
            'Opening introduces air and ambient humidity, starting preservative and PAO expiration clocks immediately.',
            'Unopened jars spoil faster inside dark boxes.',
            'Seals tighten bottle colors excessively.',
            'Oxygen triples sunscreen strength.',
          ],
          correctOptionIndex: 0,
          explanation: 'Leave unopened spares sealed inside cool dark boxes so Period-After-Opening clocks stay preserved.',
        },
      ],
    },
  },
  {
    courseCode: 'seasonal-climate-care-adaptation',
    academy: 'routines',
    category: 'Climate & Seasons',
    difficulty: 'intermediate',
    featured: false,
    title: 'Adapting Skin & Hair Care to Seasons & Climate',
    summary: 'Shift textures calmly between humid monsoons, sunny UV summers, dry winter heaters, and windy commutes—keeping baseline habits steady.',
    overview: 'Even flawless routines suddenly disappoint when dry January air replaces muggy August heat. Learn simple seasonal texture swaps instead of chasing year-round resets.',
    objectives: [
      'Adjust moisturizer richness and hair anti-humidity weight across seasons smoothly.',
      'Boost gentle indoor winter air comfort alongside lip and hand care.',
      'Maintain steady sun defense year-round regardless of winter chill.',
    ],
    prerequisites: ['moisturizer-textures-guide'],
    relatedCourses: ['moisturizer-textures-guide', 'sunscreen-labels-spf-guide'],
    tags: ['seasonal', 'humidity', 'winter', 'monsoon', 'climate'],
    sourceIds: ['aad-dry-skin', 'aad-oily-skin', 'aad-sunscreen-faqs'],
    glossary: ['Humidity Shift', 'Indoor Heating', 'Seasonal Swap'],
    chapters: [
      { title: 'Hot Humid vs Cold Arid Conditions', summary: 'How air moisture shifts what skin and hair crave.' },
      { title: 'Smart Seasonal Swaps Without Overbuying', summary: 'Tweaking steps cleanly across the calendar.' },
    ],
    lessons: [
      L('clim-humid-monsoon', 'Hot, Humid & Monsoon Care: Lighten Without Stripping', {
        intro: 'Muggy summer sweat and monsoon rain leave rich winter creams feeling sticky and suffocating—often tempting people to scrub way too hard.',
        objectives: [
          'Swap rich winter lipid creams effortlessly for fluid gels or lightweight lotions.',
          'Hold mild cleansing steady instead of switching to harsh astringents.',
          'Manage hair frizz gently during damp tropical humidity.',
        ],
        explanation: 'High outdoor humidity keeps water evaporation slower, so light glycerin or hyaluronic lotions feel ample while thick petrolatum masks trap uncomfortable sweat. Resist sudden urges to blast shiny humidity skin with harsh alcohol scrubs twice a day; blot clean midday sweat softly with fresh tissue or gentle oil-blotting papers instead, while sticking strictly to lightweight Broad Spectrum sun protection. In hair care, lightweight anti-humidity sealing serums shield porous curls from absorbing chaotic air moisture.',
        examples: [
          'Swapping winter ceramide ointment cream for an oil-free soothing lotion from May through September.',
          'Rinsing drenched outdoor workout sweat softly and reapplying water-resistant sunscreen.',
        ],
        steps: [
          'Lighten daytime cream layers first before tossing working cleansers.',
          'Carry soft blotting papers or clean towels rather than harsh alcohol wipes.',
          'Check rainy cloudy outdoor days—UVA rays still pierce light clouds daily.',
        ],
        mistakes: [
          'Over-washing shiny summer foreheads four times daily until oil rebounds sharply.',
          'Skipping broad-spectrum sunscreen purely because skies turn gray during summer storms.',
        ],
        precautions: 'Rinse sweaty wet hairbands and clean damp helmets consistently to protect hairline skin cleanly.',
        takeaways: [
          'Lighten cream density in heat; hold gentle washing steady.',
          'Clouds reduce sun glare yet still pass skin-aging UVA light.',
        ],
        related: ['Oily Skin Care', 'Hair Frizz'],
        sourceIds: ['aad-oily-skin', 'aad-sunscreen-faqs'],
      }),
      L('clim-cold-dry-winter', 'Cold Wind, Indoor Heating & Winter Dryness Recovery', {
        intro: 'Frigid outdoor wind combined with dry indoor radiator heat drains skin lipids relentlessly, turning silky normal cheeks scratchy overnight.',
        objectives: [
          'Shift toward comforting cream cleansers and lipid-dense evening moisturizers.',
          'Lower piping-hot winter shower temperatures to protect skin softness.',
          'Shield exposed hands, lips, and cheekbones against crisp outdoor wind.',
        ],
        explanation: 'When indoor radiators drop relative humidity severely, thin summer gels pull little moisture from dry room air and hot celebratory winter showers melt away protective lipids fast. Dermatologists advise five-to-ten-minute comfortably warm—never steaming scalding—baths with fragrance-free gentle washes, smoothing rich ceramide or emollient barrier cream swiftly onto damp skin afterward. Dialing back exfoliating acids and using bedside cool-mist humidifiers rescue winter tightness remarkably.',
        examples: [
          'Switching winter showers down from steaming scalding red skin to lukewarm comfort.',
          'Adding richer barrier lotion onto damp arms and shins immediately after toweling off.',
        ],
        steps: [
          'Keep shower temperatures warm rather than steamy red-skin hot.',
          'Step up moisturizer richness across dry cheeks and shins during freezing months.',
          'Coat exposed chapped lips with thick unflavored balm before wind walks.',
        ],
        mistakes: [
          'Licking chapped dry lips constantly (saliva dries even faster and enzymes irritate lip skin).',
          'Cranking exfoliating glycolic scrubs trying to buff off dry winter flakes.',
        ],
        precautions: 'Wash dry flaky skin softly rather than scraping peeling skin manually—moisturize calmly instead.',
        takeaways: [
          'Warm short showers + quick damp moisturizing transform winter skin.',
          'Dry peeling needs barrier lipids, never extra scraping.',
        ],
        related: ['Dry Skin Tips', 'Winter Hair'],
        sourceIds: ['aad-dry-skin', 'pmc-emollient'],
      }),
      L('clim-altitude-uv', 'Sun, Snow Reflection & High-Altitude Protection', {
        intro: 'Winter frost rarely stops UV damage: clean snow reflects significant sunlight straight upward onto chins, noses, and exposed lips.',
        objectives: [
          'Recognize elevated UV intensity across snowy mountain resorts and breezy beaches.',
          'Remember under-chin, nose undersides, and ears during outdoor cold weather.',
          'Wear broad-spectrum SPF lip balms and protective sunglasses reliably.',
        ],
        explanation: 'Temperature never measures ultraviolet radiation. At higher elevations, thinner atmosphere filters fewer harmful UV rays while clean snow reflects high percentages of sunlight back upward onto facial contours ordinarily shaded. Even crisp March mountain walks demand generous Broad Spectrum SPF 30+ across nose, cheekbones, ears, and lips alongside polarized wraparound sunglasses.',
        examples: [
          'Stashing SPF 30 balm neatly inside winter ski jacket pockets.',
          'Remembering sunscreen across high-altitude flights and sunny snow commutes.',
        ],
        steps: [
          'Apply Broad Spectrum SPF 30+ onto cold-exposed skin before outdoor walks regardless of chill.',
          'Include under-chins and nostrils when hiking snowy paths.',
          'Shield exposed eyes with UV-blocking sunglasses.',
        ],
        mistakes: [
          'Assuming freezing temperatures render sunburn impossible.',
          'Storing open winter ski balms beside blistering car windshield defrosters.',
        ],
        precautions: 'Cold windburn combined with sneaky UV sunburn worsens raw cheek tenderness doubly—protect both with balm and SPF.',
        takeaways: [
          'Cold days can still burn and photoage exposed unprotected skin.',
          'Snow bounces reflected UV back onto chins and noses.',
        ],
        related: ['Sunscreen Guide', 'Lip Care'],
        sourceIds: ['aad-sunscreen-faqs', 'medlineplus-sun'],
      }),
      L('clim-water-hardness', 'Hard Water, Swimming Pools & Hair/Skin Mineral Load', {
        intro: 'Mineral-heavy hard tap water and chlorinated pools leave skin stiff and curly hair tangled dry even when gentle shampoos sit inside showers.',
        objectives: [
          'Spot hard-water mineral stiffness vs cleanser dryness.',
          'Pre-wet hair with clean tap water and coat slightly with conditioner before pool laps.',
          'Use occasional chelating or gentle clarifying care sparingly after heavy swimming.',
        ],
        explanation: 'Calcium and magnesium minerals inside hard domestic water bind lightly with harsh soaps to deposit stubborn chalky scum on tubs, scalps, and skin. Swimmer pools compound dryness further as disinfectant chlorine lifts natural protective hair and skin coatings. Pre-soaking hair lengths thoroughly under clean shower water before dipping into chlorinated pools reduces thirsty sponge uptake of pool water markedly—followed by clean prompt rinsing and gentle lotion afterward.',
        examples: [
          'Wet hair soaked under locker-room shower + light coat of conditioner right under a swim cap.',
          'Moisturizing clean skin promptly within minutes after pool showers.',
        ],
        steps: [
          'Soak hair cleanly in non-chlorinated shower water right before pool entry.',
          'Rinse chlorine off promptly after exiting water rather than baking dry in sun.',
          'Replenish damp skin moisture swiftly with gentle fragrance-free lotion.',
        ],
        mistakes: [
          'Jumping bone-dry unprotected hair straight into chlorine pools.',
          'Scrubbing stiff pool skin violently with coarse loofahs.',
        ],
        precautions: 'Check gentle swimming shampoos if scalp itchiness follows heavy weekly lap seasons.',
        takeaways: [
          'Pre-wetting hair cuts chlorinated pool soak noticeably.',
          'Switch from alkaline true soaps toward mild syndet cleansers in hard-water homes.',
        ],
        related: ['Hair Washing', 'Syndet Cleansers'],
        sourceIds: ['aad-hair-habits', 'aad-dry-skin'],
      }),
      L('clim-micro-adjustments', 'Smart Seasonal Layer Tweaks Without New Purchases', {
        intro: 'Seasonal adapting often means simply shifting quantity or drop order of products already sitting cleanly on your shelf.',
        objectives: [
          'Learn quantity scaling: two lotion pumps in winter vs half pump in August.',
          'Keep active frequencies softer across frigid wind periods.',
          'Adjust Routine Studio plans smoothly twice annually.',
        ],
        explanation: 'Rather than buying entirely separate spring, summer, autumn, and winter collections, adapt smartly using existing shelves: scale exfoliating acids down from twice weekly to once weekly in January; blend one gentle lipid drop into your plain moisturizer around crisp chilly evenings; or omit morning moisturizer altogether underneath richly creamy summer SPF in July. Simple seasonal dosage tweaks keep skin calm while sparing budgets completely.',
        examples: [
          'Skipping daytime separate lotion in July under hydrating SPF while keeping both happily stacked in December.',
          'Rotating light watery lotion back into winter morning under a gentle evening balm.',
        ],
        steps: [
          'Assess season shifts around spring thaw and autumn chill twice yearly.',
          'Tweak application quantities and active cadence before buying brand-new jars.',
          'Check My Shelf dates twice yearly as you tidy seasonal setups.',
        ],
        mistakes: [
          'Buying twelve seasonal bottles that go rancid waiting eight quiet months.',
          'Running rigid unchanging summer acid strength straight into snowstorm weeks.',
        ],
        precautions: 'Notice dry indoor air-conditioning in scorching summers mirrors dry winter radiator effects locally.',
        takeaways: [
          'Adjust dosage and frequency before shopping new seasonal wardrobes.',
          'Comfort adapts smoothly with simple two-step shifts.',
        ],
        related: ['Routine Adjustments', 'Smart Budgeting'],
        sourceIds: ['aad-dry-skin', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which shower habit prevents dry flaky skin spikes most clearly during cold dry winters?',
          options: [
            'Short lukewarm showers followed within a minute by gentle cream on damp skin.',
            'Long steaming scalding hot baths followed by rubbing hard.',
            'Washing dry cheeks with harsh alkaline deodorant soap.',
            'Licking dry windy lips repeatedly outdoors.',
          ],
          correctOptionIndex: 0,
          explanation: 'Warm (not hot) short washes plus immediate damp-skin cream protect precious winter lipids cleanly.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why should Broad Spectrum sunscreen remain in morning routines during cool or snowy winter days?',
          options: [
            'UV rays persist year-round regardless of chill, and bright snow reflects strong UV onto chins and cheeks.',
            'Sunscreen works strictly to thaw frost off lashes.',
            'Cold air removes UVA protection completely.',
            'Winter air creates chemical SPF naturally.',
          ],
          correctOptionIndex: 0,
          explanation: 'Temperature never measures UV exposure; snowy reflection intensifies glare onto unprotected skin.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'How can swimmers reduce dry tangled hair damage quickly before entering a chlorinated pool?',
          options: [
            'Saturate hair completely with clean shower water beforehand (and coat lightly with conditioner under a cap).',
            'Enter with bone-dry unprotected porous curls.',
            'Soak hair in lemon juice before swimming.',
            'Wait three hours after exiting before rinsing.',
          ],
          correctOptionIndex: 0,
          explanation: 'Pre-wetting fills hair cuticles with clean water so far less chlorinated pool water soaks inside.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'During humid muggy monsoon months, which simple daytime skincare tweak reduces sticky heaviness cleanly?',
          options: [
            'Swap heavy lipid balms for lightweight fluid lotions or rely on moisturizing Broad Spectrum SPF directly.',
            'Scrub shiny noses five times daily with strong alcohol wipes.',
            'Quit applying sunscreen under scattered clouds.',
            'Paint heavy petrolatum across oily foreheads.',
          ],
          correctOptionIndex: 0,
          explanation: 'Lighter hydrating fluids keep comfort smooth in humid air while gentle cleansing prevents rebound shine.',
        },
        {
          difficulty: 'advanced',
          prompt: 'What causes repeated lip-licking on cold windy afternoons to worsen cracked dry chapping?',
          options: [
            'Saliva evaporates quickly pulling moisture away while digestive enzymes gently irritate delicate lip skin.',
            'Saliva coats lips with permanent ceramides.',
            'Wind freezes balm solid beneath tongues.',
            'Lips cannot soften unless dry.',
          ],
          correctOptionIndex: 0,
          explanation: 'Repeated wetting and evaporation dries fragile lips rapidly; smooth unflavored balm guards moisture far kindly.',
        },
      ],
    },
  },
  {
    courseCode: 'routine-tracking-personal-journaling',
    academy: 'routines',
    category: 'Journaling & Insights',
    difficulty: 'beginner',
    featured: false,
    title: 'Routine Tracking, Journaling & Meaningful Progress',
    summary: 'Log calm check-ins, triggers, weather shifts, and realistic milestone trends in Beauty Journal without turning self-care into anxious scrutiny.',
    overview: 'Personal care moves gradually across seasons. Learn how honest private notes inside Beauty Journal reveal genuine progress and isolate sneaky flare triggers gracefully.',
    objectives: [
      'Use brief 30-second weekly skin & hair check-ins effectively.',
      'Correlate reactions cleanly alongside shelf changes, weather, and stress.',
      'Practice healthy mirror distance instead of obsessive daily pore-zooming.',
    ],
    prerequisites: [],
    relatedCourses: ['gradual-product-introduction', 'usage-directions-realistic-goals'],
    tags: ['journal', 'progress', 'check-in', 'triggers', 'mindset'],
    sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
    glossary: ['Weekly Check-In', 'Trigger Correlation', 'Baseline Progress'],
    chapters: [
      { title: 'Logging Observations Constructively', summary: 'Noting feel, sleep, humidity, and product changes cleanly.' },
      { title: 'Spotting Trends Without Mirror Anxiety', summary: 'Keeping personal tracking supportive and realistic.' },
    ],
    lessons: [
      L('jour-brief-checkins', 'Why Short Calm Check-Ins Beat Long Daily Essays', {
        intro: 'Writing ten paragraphs about morning pores burns motivation inside four days. Brief structured weekly tags gather vastly richer signal.',
        objectives: [
          'Capture useful weekly impressions: comfort, hydration feel, shine balance, flaking.',
          'Add new-bottle tags immediately on shift dates.',
          'Keep check-ins positive, neutral, and non-judgmental.',
        ],
        explanation: 'A practical Beauty Journal entry asks just three quick signals: overall skin or scalp comfort today, any notable reactions like tightness or redness, and recent changes (such as travel, missed sleep, windy weather, or starting Bottle X). Scanning six clean weekly check-ins lets you trace soothing improvements over winter dry patches clearly—even on mornings when tired eyes feel discouraged.',
        examples: [
          'Quick Sunday note: "Week 3 gentle lotion — cheeks calm indoors; forehead slightly shiny at 4 PM."',
          'Logging hair wash day feel cleanly: "Conditioned ends smoothly; slight static in cold wind."',
        ],
        steps: [
          'Reserve two quiet weekly check-in minutes rather than inspecting magnified pores every hour.',
          'Focus entries on how skin FEELS (tight, comfortable, itchy, oily) alongside look.',
          'Cross-tag newly started My Shelf products neatly.',
        ],
        mistakes: [
          'Obsessively scrutinizing normal pores three inches from magnifying vanity mirrors daily.',
          'Logging only angry flare days while forgetting quiet four-week comfort streaks.',
        ],
        precautions: 'Remember normal living skin always features fine visible pores, dynamic crease lines, and subtle daily texture.',
        takeaways: [
          'Brief regular tags spot trends effortlessly.',
          'Track comfort feel equally with visual impressions.',
        ],
        related: ['Beauty Journal', 'Progress Insights'],
        sourceIds: ['aad-basic-care', 'aad-healthier-skin'],
      }),
      L('jour-isolating-triggers', 'Connecting Dots: Environment, Friction & Product Flares', {
        intro: 'Sudden cheek redness isn’t always the moisturizer sitting in front of you—sometimes it’s stiff new pillowcases, windy commutes, or hot shower water.',
        objectives: [
          'Look evenly at non-product culprits alongside cosmetics during unexpected flares.',
          'Distinguish localized contact patterns from global systemic flares.',
          'Use neutral detective curiosity rather than panicking over whole bathroom cabinets.',
        ],
        explanation: 'Checking real location clues answers half of mystery flare-ups promptly. Irritation solely around the left cheek? Inspect clean cell-phone screens or cozy wool scarves rubbed daily! Sudden bumps strictly along forehead edges? Check sticky hair sprays, greasy conditioner runoff, or sweaty ball caps. Journaling quick environmental clues stops throwing out innocent soothing face lotions.',
        examples: [
          'Tracing persistent temple irritation cleanly to fragrant hair pomade transferring onto pillowcases.',
          'Noticing cheek dryness spiked directly on days office space heaters blew beside desks.',
        ],
        steps: [
          'Note exact facial or scalp zone location whenever irritation happens.',
          'Check friction items touching that exact spot (glasses, hats, phone, wool, hair serum).',
          'Cross-check recent 14-day shelf introductions inside My Shelf.',
        ],
        mistakes: [
          'Blaming an entire gentle routine blindly before checking pillow laundry detergent or scarves.',
          'Testing three harsh fixes simultaneously when calm observation works cleaner.',
        ],
        precautions: 'Seek clinical advice promptly when symmetrical or persistent worsening rashes escape ordinary simple causes.',
        takeaways: [
          'Location patterns reveal friction and hair-transfer culprits fast.',
          'Environment and gentle care act together.',
        ],
        related: ['Sensitivity Awareness', 'Hair Transfer'],
        sourceIds: ['aad-healthier-skin', 'medlineplus-cosmetics'],
      }),
      L('jour-honest-comparison', 'Consistent Lighting If Taking Personal Reference Photos', {
        intro: 'If you keep optional private check-in notes, wild shifting shadows make completely identical skin look unrecognizable week over week.',
        objectives: [
          'Keep lighting even near indirect daylight windows rather than harsh yellow overhead spotlights.',
          'Focus on steady monthly shifts rather than Tuesday morning vs Thursday afternoon fluctuations.',
          'Delete or secure private photos safely if kept locally.',
        ],
        explanation: 'Overhead bathroom bulbs carve sharp shadows under normal cheek texture, while warm sunny afternoons shift perceived tone dramatically compared against gloomy mornings. Evaluating real cosmetic hydration or softness calmly every four weeks in neutral indirect daylight eliminates false panic completely. Remember RadiantSkincare keeps privacy tight and never forces public sharing or unrequested beauty grading.',
        examples: [
          'Noting comfort improvement across four cold winter weeks objectively.',
          'Remembering mild morning pillow creases fade smoothly within thirty minutes.',
        ],
        steps: [
          'Judge true product comfort primarily by month-over-month steady softness and calm.',
          'Stand naturally at normal conversational arm’s length from soft mirrors.',
          'Ignore temporary shadows from severe overhead bathroom bulbs.',
        ],
        mistakes: [
          'Comparing dimly lit exhausted night skin against bright afternoon studio filters.',
          'Using cruel magnifying mirrors to hunt invisible non-problems.',
        ],
        precautions: 'Protect personal privacy tightly whenever storing wellness notes or private imagery on shared devices.',
        takeaways: [
          'Ambient overhead shadows create fake texture panic.',
          'Normal conversational mirror distance shows realistic healthy perspective.',
        ],
        related: ['Privacy & Safety', 'Healthy Expectations'],
        sourceIds: ['aad-healthier-skin', 'aad-basic-care'],
      }),
      L('jour-realistic-timelines', 'Patience With Timelines: Days vs. Weeks vs. Months', {
        intro: 'Dry tightness softens inside days with good cream—while uneven tone appearance and hair length quality move patiently across quiet months.',
        objectives: [
          'Calibrate realistic patience bands across cleansing, hydration, exfoliation, and hair length.',
          'Avoid abandoning calm gentle habits at Day 6 simply because deep transformation isn’t done.',
          'Celebrate calm routine consistency streaks cleanly.',
        ],
        explanation: 'Understanding natural biological pacing dissolves endless product-hopping frustration! Gentle soothing hydration eases tight flaking within 3 to 7 days of steady cream care. Surface mild smoothing from gentle exfoliants or niacinamide takes 4 to 8 steady weeks to show subtly cleaner bounce. Meanwhile, fragile newly conditioned hair growth only exits the follicle half an inch per month—meaning wise gentle care protects existing weathered ends for many quiet months ahead.',
        examples: [
          'Expecting immediate softening from good conditioner, yet giving low-heat protection six patient months to keep splits away.',
          'Giving Broad Spectrum SPF and calm moisturizer eight quiet weeks to settle tone consistency.',
        ],
        steps: [
          'Write realistic time windows next to every Personal Care Goal inside Dashboard.',
          'Judge hydration feel weekly; evaluate uneven-tone appearance across 6–12 calm weeks.',
          'Protect hair patiently against heat snap rather than praying for overnight foot-long growth.',
        ],
        mistakes: [
          'Dumping calm serums onto clearance racks after just five days.',
          'Believing hair oils double root growth speed overnight.',
        ],
        precautions: 'Rapid extreme skin transformation promises from unregulated jars remain a universal safety red flag.',
        takeaways: [
          'Hydration responds in days; tone balance and smooth strength build calmly over weeks and months.',
          'Patience keeps budgets calm and barriers intact.',
        ],
        related: ['Realistic Goals', 'Hair Growth Reality'],
        sourceIds: ['aad-basic-care', 'pmc-niacinamide', 'aad-healthy-hair'],
      }),
      L('jour-healthy-relationship', 'Healthy Mirror Mindset: Comfort Over Chasing Perfection', {
        intro: 'Social media lighting filters fabricate poreless rubber skin that doesn’t exist biologically anywhere on Earth. Calm care celebrates comfortable, resilient real skin.',
        objectives: [
          'Spot digital smoothing filters and unrealistic close-up marketing angles effortlessly.',
          'Measure success by skin comfort, self-trust, and calmer morning habits.',
          'Know when personal skin fixation hurts joy—and step back smoothly.',
        ],
        explanation: 'Human skin contains active oil glands, fine peach fuzz, subtle seasonal freckles, and expression creases—every single healthy surface displays natural texture under directional sunlight. Good personal care helps skin stay calm, protected against UV burn, clean without stinging, and comfortably moisturized—it isn’t an endless exhausting war against visible normal anatomy. Checking Routine Studio calmly and spending extra evening time away from mirrors supports wellbeing thoroughly.',
        examples: [
          'Logging a proud win: "Went a whole month calmly with zero irritating experiments!"',
          'Closing magnifying mirrors after normal quick evening wash.',
        ],
        steps: [
          'Define concrete comfort goals like "less winter flaking" rather than blurry perfection.',
          'Retire magnifying vanity mirrors from daily sinks.',
          'Use Learning Hub knowledge to feel calmly confident when shopping aisles.',
        ],
        mistakes: [
          'Measuring real bare cheeks against airbrushed advertisements.',
          'Scratching or squeezing minor calm bumps until lasting marks remain.',
        ],
        precautions: 'Avoid picking or squeezing bumps—gentle warm compresses or clinician care prevent permanent scarring.',
        takeaways: [
          'Healthy skin has natural texture, pores, and movement.',
          'Calm comfort and consistent UV protection represent genuine everyday wins.',
        ],
        related: ['Realistic Goals', 'Confidence'],
        sourceIds: ['aad-healthier-skin', 'aad-basic-care'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which timeframe is realistic for gentle daily moisturizing and SPF habits to ease uneven appearance gradually?',
          options: [
            'Six to twelve calm consistent weeks.',
            'Overnight while asleep.',
            'Roughly thirty seconds after washing.',
            'Two days without sleep.',
          ],
          correctOptionIndex: 0,
          explanation: 'Surface hydration calms quickly, while tone evenness and smooth turnover build patiently over weeks and months.',
        },
        {
          difficulty: 'beginner',
          prompt: 'What simple detail in a Beauty Journal note helps pinpoint mystery cheek irritation fastest?',
          options: [
            'Checking exact affected zone plus touching items like phone screens, scarves, hair styling sprays, or fresh bottle dates.',
            'Checking daily room ceiling wattage.',
            'Measuring shampoo weight strictly.',
            'Counting total adjectives on lotion labels.',
          ],
          correctOptionIndex: 0,
          explanation: 'Pattern location and recent environmental/product overlap point cleanly toward real triggers.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why should harsh magnifying vanity mirrors stay packed away during everyday washing?',
          options: [
            'Close magnification exaggerates totally normal pores and fuzz, driving needless harsh squeezing or scrubbing.',
            'Mirrors focus sunlight burning walls inside dark closets.',
            'Magnification turns gentle creams acidic.',
            'Cleansers rinse slower near glass.',
          ],
          correctOptionIndex: 0,
          explanation: 'Conversational distance keeps perspective sane and discourages destructive picking.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What prevents journal tracking from becoming exhausting daily work?',
          options: [
            'Brief 30-second weekly comfort and shelf check-ins rather than writing exhausting daily essays.',
            'Recording every single hair fallen daily under magnifying lamps.',
            'Buying five new apps concurrently.',
            'Evaluating only when sunburns happen.',
          ],
          correctOptionIndex: 0,
          explanation: 'Concise weekly check-ins maintain valuable long-term context effortlessly.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Why is picking or squeezing small calm facial bumps strongly discouraged compared to leaving calm routines untouched?',
          options: [
            'Squeezing forces irritation deeper and breaks surface skin cleanly, risking prolonged dark marks or scars.',
            'Squeezing permanently removes pores.',
            'Hands convert mild sebum into SPF.',
            'Tapping bumps doubles moisturizer strength.',
          ],
          correctOptionIndex: 0,
          explanation: 'Mechanical trauma dramatically slows healing and introduces post-blemish marks or scarring.',
        },
      ],
    },
  },
  {
    courseCode: 'usage-directions-realistic-goals',
    academy: 'routines',
    category: 'Smart Practice',
    difficulty: 'beginner',
    featured: false,
    title: 'Following Usage Directions & Setting Realistic Goals',
    summary: 'Follow real product directions on amount, timing, eye distance, and sun precautions while building grounded personal goals you can stick with.',
    overview: 'Carelessness with dose, leave-on timing, and unrealistic promises sinks good intentions quickly. Master careful bottle directions and set rewarding cosmetic goals.',
    objectives: [
      'Measure realistic amounts—pea-size actives versus full two-finger sunscreen.',
      'Respect critical label distinctions between rinse-off vs leave-on products.',
      'Frame Personal Goals around manageable care habits instead of impossible transformations.',
    ],
    prerequisites: [],
    relatedCourses: ['routine-tracking-personal-journaling', 'cosmetic-safety-foundations'],
    tags: ['usage directions', 'dosage', 'goals', 'labels'],
    sourceIds: ['fda-labeling', 'aad-basic-care', 'fda-sunscreen'],
    glossary: ['Rinse-Off vs Leave-On', 'Pea-Size Dose', 'Actionable Goal'],
    chapters: [
      { title: 'Reading Back-of-Pack Instructions Carefully', summary: 'Dosage, eye borders, rinse times, and sun notices.' },
      { title: 'Turning Aspirations Into Calm Concrete Goals', summary: 'Realistic personal care goals.' },
    ],
    lessons: [
      L('use-rinse-vs-leaveon', 'Rinse-Off vs. Leave-On: Never Mix Up Usage Rules', {
        intro: 'Leaving an intense glycolic wash on for twenty minutes "like a mask" or keeping rinse-off hair conditioner unwashed inside fine roots changes risk dramatically.',
        objectives: [
          'Honor clean contact durations printed cleanly on rinse-off cleansers and peels.',
          'Spot why surfactants and higher active washes presume prompt rinsing.',
          'Know exact zones to dodge cleanly around eyes and lips.',
        ],
        explanation: 'Formulators engineer rinse-off products—shampoos, high-strength salicylic washes, short-contact peel solutions—with much higher surfactant or acid power specifically assuming tap water dilutes and removes them within one to three minutes! Leaving a rinse-off detergent cleanser drying overnight like a mask destroys gentle surface lipids severely. Conversely, leave-on serums balance concentrations patiently for extended gentle absorption. Read the complete "Directions" paragraph every time before first pump.',
        examples: [
          'Setting a gentle two-minute cap on wash-off exfoliating masks instead of reading whole chapters mid-soak.',
          'Double-checking bottles gifted in foreign scripts via exact verified translations before putting on faces.',
        ],
        steps: [
          'Read complete front AND back usage sentences before unboxing.',
          'Never repurpose rinse-off cleansers or peels as overnight masks.',
          'Keep active washes clear of eyelids and inner mouth lines.',
        ],
        mistakes: [
          'Sleeping in wash-off glycolic peel pastes.',
          'Using concentrated foaming shampoos as dry leave-in curl gels.',
        ],
        precautions: 'Rinse immediately with cool abundant tap water if rinse-off acids sting eyelids accidentally.',
        takeaways: [
          'Contact duration dictates safety just as heavily as ingredient percentage.',
          'Follow wash-off timelines precisely.',
        ],
        related: ['Label Literacy', 'Cosmetic Safety'],
        sourceIds: ['fda-labeling', 'medlineplus-cosmetics'],
      }),
      L('use-dosage-amounts', 'Right Amount Matters: Pea Size vs. Generous Protection', {
        intro: 'Confusing active dosing and sunscreen dosing reverses logic backwards: people pile thick handfuls of strong retinol while rationing sunscreen in microscopic dots!',
        objectives: [
          'Apply pea-sized restraint on potent leave-on retinoids and exfoliants.',
          'Apply generous full coverage strictly on Broad Spectrum sunscreens and gentle moisturizers.',
          'Spot visual cues preventing sticky waste and irritation.',
        ],
        explanation: 'With potent concentrated actives—especially retinoids or high-percent exfoliating acids—applying three times more cream never triples benefit; it merely pools irritating surplus down neck folds and mouth creases. One tiny pea-sized dot spread thinly covers an entire face cleanly. With protective sunscreen, by contrast, skimping drops effective SPF sharply—full two-finger facial amounts protect evenly. Knowing which bottles love stingy restraint versus generous shields changes outcomes cleanly.',
        examples: [
          'Dotting one split pea amount of gentle retinol lightly across forehead, cheeks, and chin cleanly.',
          'Spreading full two-finger strips of comfortable Broad Spectrum SPF every sunlit morning.',
        ],
        steps: [
          'Memorize "Stingy on Actives, Generous on Sunscreens."',
          'Spread moisturizers evenly until soft satin comfort—never heavy greasy puddles.',
          'Check neck creases carefully so concentrated night actives don’t gather into itchy folds.',
        ],
        mistakes: [
          'Pumping three full scoops of strong exfoliating cream thinking thicker works faster.',
          'Dabbing three tiny rice drops of sunscreen.',
        ],
        precautions: 'Wash fingertips neatly after pressing concentrated active peas before petting eyes or gentle neck folds.',
        takeaways: [
          'Pea-size dosing guards active tolerance calmly.',
          'Full measured coats maintain rated Broad Spectrum SPF protection.',
        ],
        related: ['Sunscreen Coverage', 'Retinoid Safety'],
        sourceIds: ['aad-sunscreen-faqs', 'medlineplus-tretinoin'],
      }),
      L('use-sun-warnings', 'Heeding Back-Label Sun & Allergy Alerts', {
        intro: 'Tiny "Sunburn Alert" boxes tucked onto AHA creams and "Avoid Eye Area" notes exist due to real regulatory safety observations—never filler printing.',
        objectives: [
          'Spot official FDA Alpha Hydroxy Acid sunburn alert rules.',
          'Honor "Use sunscreen and limit sun exposure for a week afterward" warnings.',
          'Read hair-dye allergy strand/patch advisories dutifully.',
        ],
        explanation: 'Under FDA cosmetic guidance, products containing AHAs like glycolic or lactic acid carry explicit Sunburn Alert wording reminding consumers that exfoliating outer surface dead cells increases skin sensitivity to ultraviolet sunburn for at least a week afterward. Similarly, salon and home hair colorants mandate allergy alert timing before every dye session regardless of past clean years. Taking tiny safety panels seriously avoids sudden severe blisters and prolonged pigmentation.',
        examples: [
          'Pairing glycolic lotion firmly with reliable morning hats and SPF 30+ every sunny week.',
          'Following hair-color sensitivity check intervals cleanly prior to full scalp dyeing.',
        ],
        steps: [
          'Scan every newly bought box for bold "Warnings," "Sunburn Alert," or "Caution" frames.',
          'Maintain strict morning UV care across every week containing AHAs or retinoids.',
          'Follow enclosed allergy screening inserts for permanent hair dyes without shortcuts.',
        ],
        mistakes: [
          'Skipping sunscreens during beach vacations immediately after glycolic peel routines.',
          'Reusing leftover old unmixed dye bottles across open irritated scalps.',
        ],
        precautions: 'Never apply chemical peels, dyes, or fragranced sprays onto broken, sunburned, or bleeding skin.',
        takeaways: [
          'Sunburn Alerts accompany AHAs because loosened surface layers expose fresh cells quickly.',
          'Respect warning panels every opening day.',
        ],
        related: ['AHAs Explained', 'Patch Testing'],
        sourceIds: ['fda-ahas', 'fda-labeling-guide'],
      }),
      L('use-setting-goals', 'Setting Realistic Cosmetic Care Goals That Actually Motivate', {
        intro: 'Impossible fantasy goals ("never look aged," "erase all visible pores") breed cynicism inside two weeks. Grounded practical goals build steady wins.',
        objectives: [
          'Craft clear action-oriented Personal Goals instead of impossible physical absolutes.',
          'Track habit targets (morning SPF, heat-protectant before blow-drying, weekly wash consistency).',
          'Revisit and celebrate progress steadily every season.',
        ],
        explanation: 'Real progress grows easiest when goals control actions YOU direct directly: "Wear Broad Spectrum SPF 30+ five mornings a week," "Replace scalding hot showers with lukewarm washes this winter," or "Pause heat styling tools completely for thirty gentle curl days." Notice none demand unnatural biology—they measure calm daily kindness toward skin and hair barriers, which quietly translates into healthier feel and calm self-trust.',
        examples: [
          'Goal: "Complete evening wash + ceramide lotion gently 6 nights weekly this winter."',
          'Goal: "Read full INCI ingredient decks cleanly before purchasing any impulse product."',
        ],
        steps: [
          'Open Personal Goals and swap vague perfection phrases for repeatable simple habits.',
          'Target one skin goal and one hair goal concurrently at most.',
          'Review goals monthly and adjust gently around changing seasons.',
        ],
        mistakes: [
          'Chasing zero-pore photoshop expectations.',
          'Setting ten punishing goals simultaneously across day one.',
        ],
        precautions: 'Consult clinical care smoothly rather than forcing tough DIY goals over medical symptoms.',
        takeaways: [
          'Controllable habit goals drive real consistent personal-care outcomes.',
          'Small daily consistency builds resilient hair and skin comfort.',
        ],
        related: ['Beauty Journal', 'Habit Stacking'],
        sourceIds: ['aad-basic-care', 'aad-healthy-hair'],
      }),
      L('use-sharing-safety', 'Household Sharing Hygiene & Sanitary Care', {
        intro: 'Borrowing family moisturizers with clean pumps feels effortless—sharing dipped eye liners, sweaty combs, or open jar creams spreads unexpected irritation fast.',
        objectives: [
          'Keep eye products, lip balms, and razors strictly personal.',
          'Use clean spatulas or pumps cleanly on shared household body lotions.',
          'Wash makeup brushes and detangling combs steadily with mild soap.',
        ],
        explanation: 'Eye fluids carry natural microbes easily transferred across damp mascara wands or lip applicators; sharing eye cosmetics risks unpleasant infections rapidly. Even harmless face creams packed inside open wide jars gather skin oils and bathroom bacteria if four family members dip unwashed fingers into them daily. Meanwhile, simple mild washing of makeup brushes and hairbrushes every two weeks clears trapped sebum, conditioner dust, and flakes cleanly.',
        examples: [
          'Washing foundation sponges and wide-tooth shower combs every alternate Sunday with gentle mild shampoo.',
          'Choosing pump bottles over open finger-dipping tubs in shared bathrooms.',
        ],
        steps: [
          'Never share eye mascaras, liquid eyeliners, or lip pots.',
          'Wash grooming combs and cosmetic brushes regularly in lukewarm soapy water and air dry thoroughly.',
          'Use pump cleansers or clean plastic spatulas in shared family homes.',
        ],
        mistakes: [
          'Lending opened mascara wands across friend groups.',
          'Dunking damp sticky makeup brushes straight back into dry powders.',
        ],
        precautions: 'Discard eye cosmetics cleanly right away if eye irritation, pink eye redness, or infection occurs.',
        takeaways: [
          'Eye and lip tools stay strictly personal.',
          'Clean brushes and pump jars prevent lingering microbial buildup.',
        ],
        related: ['Storage & Expiry', 'Brush Care'],
        sourceIds: ['fda-testing', 'medlineplus-cosmetics'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which dosing comparison applies safely across typical skincare steps?',
          options: [
            'Pea-sized restraint for potent actives like retinoids; generous two-finger coverage for daily facial sunscreen.',
            'Generous scoops of exfoliating acid; microscopic single dots of sunscreen.',
            'Apply equal quarter-cup scoops of every serum and wash.',
            'Use drop-counts solely for foaming shampoos.',
          ],
          correctOptionIndex: 0,
          explanation: 'Full generous sunscreen maintains tested UV protection, while tiny pea-sized active coats curb irritation.',
        },
        {
          difficulty: 'beginner',
          prompt: 'Why should an intense wash-off AHA cleanser NEVER be left drying on cheeks overnight like a cream mask?',
          options: [
            'Wash-off surfactants and higher acid formulas presume brief dilution with clean water; prolonged drying risks burns.',
            'Water evaporates leaving extra SPF behind.',
            'Wash-off cleansers contain zero surfactants.',
            'Night humidity doubles cleansing shine naturally.',
          ],
          correctOptionIndex: 0,
          explanation: 'Always honor Rinse-Off vs Leave-On usage labels because wash-off formulations anticipate quick water removal.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What essential advice sits inside the FDA’s required AHA Sunburn Alert panel?',
          options: [
            'Exfoliating AHAs heighten sunburn vulnerability—wear sunscreen, protective hats, and limit sun for a week afterward.',
            'Apply AHAs straight before tanning oils.',
            'AHAs double zinc sunscreen strength permanently.',
            'Rinse AHAs purely with freezing water.',
          ],
          correctOptionIndex: 0,
          explanation: 'Removing compacted outer dead cells leaves surface skin measurably more sensitive to UV exposure.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Which Personal Goal statement is realistic, measurable, and motivating?',
          options: [
            '"Apply Broad Spectrum SPF 30+ every weekday morning and keep a gentle evening moisturizer routine."',
            '"Eliminate every natural skin pore cleanly within 72 hours."',
            '"Force fine strands to grow four inches taller this month."',
            '"Switch entire routines every three days until skin glows infinitely."',
          ],
          correctOptionIndex: 0,
          explanation: 'Action-focused routine goals reward healthy consistency rather than demanding biological impossibilities.',
        },
        {
          difficulty: 'advanced',
          prompt: 'Which cosmetic items should remain strictly single-person personal tools rather than shared across households?',
          options: [
            'Eye mascaras, liquid eyeliners, lip jars, and open finger-dipped creams.',
            'Sealed pump hand soaps.',
            'Closed unopened backup tubes.',
            'Wall mirrors.',
          ],
          correctOptionIndex: 0,
          explanation: 'Warm moist eye and lip applicators spread infectious bacteria quickly if shared.',
        },
      ],
    },
  },
  {
    courseCode: 'wash-day-and-weekly-cadence',
    academy: 'routines',
    category: 'Hair Routines',
    difficulty: 'beginner',
    featured: false,
    title: 'Organizing Wash Days & Weekly Hair Care Cadence',
    summary: 'Match scalp wash frequency to oil levels and curl shape, stream detangling neatly, protect hair overnight, and build calm weekly schedules.',
    overview: 'Washing either way too seldom or needlessly daily disrupts scalp comfort and hair elasticity alike. Design calm wash-day rhythms matched to your true hair type.',
    objectives: [
      'Choose realistic wash frequencies from every 2 days through weekly/biweekly curls cleanly.',
      'Order wash-day prep, scalp cleanse, wet conditioning, soft drying, and overnight protection.',
      'Refresh second-day styles cleanly without daily soaking.',
    ],
    prerequisites: ['haircare-fundamentals'],
    relatedCourses: ['weekly-wash-day-planning', 'shampoos-conditioners-treatments'],
    tags: ['wash day', 'hair routine', 'weekly plan', 'night hair'],
    sourceIds: ['aad-hair-care', 'aad-healthy-hair', 'aad-hair-habits'],
    glossary: ['Wash Frequency', 'Pre-Poo Prep', 'Microfiber Drying', 'Silk/Satin Shield'],
    chapters: [
      { title: 'Dialing In Your True Wash Frequency', summary: 'Adapting wash intervals cleanly across oiliness and sweat.' },
      { title: 'Protecting Hair Between Wash Days', summary: 'Refresh habits, friction guards, and bedtime care.' },
    ],
    lessons: [
      L('wash-frequency-truth', 'Finding Your Ideal Wash Interval (Zero One-Size Rule)', {
        intro: 'Daily gym commuters with fine oily scalps and coarse coiled hair with dry winter lengths follow totally opposite calendars—and both are right.',
        objectives: [
          'Judge wash cadence honestly by scalp itchiness, excess oil, and flake comfort.',
          'Spot harms from pushing oily itchy scalps three straight unwashed weeks.',
          'Avoid drying out tight fragile curls with daily stripping washes.',
        ],
        explanation: 'Scalp skin grows healthiest when sebum, sweat, and styling polymers get cleared smoothly before discomfort sets in. Fine straight strands spread scalp oil smoothly down every shaft within 24–48 hours, often calling for brisk gentle washing every one to two days. Coarse waves or tight spirals slow oil movement naturally, often thriving on calm washes every 4 to 10 days alongside gentle light scalp refreshes after intense exercise sweat.',
        examples: [
          'Fine straight hair with oily gym scalp washing gently every alternate day with mild shampoo.',
          'Medium coarse curls washing comfortably every Saturday while misting ends midweek.',
        ],
        steps: [
          'Observe how soon scalp skin feels greasy, stale, or mildly itchy after washing.',
          'Set wash frequency strictly around scalp health—condition ends softly every time.',
          'Rinse clean gentle sweat soon after heavy summer fitness classes without automatically over-stripping.',
        ],
        mistakes: [
          'Forcing "train oily hair not to wash for 21 days" myths past itchy inflamed scalp discomfort.',
          'Soaking fragile curls with harsh sulfate foam daily when ends feel crackly.',
        ],
        precautions: 'Consult health care promptly if painful weeping crusts, patchy circular hair loss, or fiery redness appears on scalp skin.',
        takeaways: [
          'Scalp comfort dictates wash spacing; hair porosity dictates moisture layering.',
          'Never leave oily itchy dandruff unwashed for weeks on myth alone.',
        ],
        related: ['Scalp Care', 'Dandruff Myths'],
        sourceIds: ['aad-hair-care', 'aad-dandruff'],
      }),
      L('wash-step-by-step-flow', 'Streamlined Wash-Day Flow: Prep, Cleanse, Slip, Dry', {
        intro: 'Rushing straight out of showers to yank cold combs through dripping knots accounts for half of preventable bathroom hair snapping.',
        objectives: [
          'Loosen mild dry tangles gently before stepping into water when helpful for straight/wavy hair.',
          'Detangle curly/coily hair exclusively drenched in slick shower conditioner.',
          'Blot water gently inside microfiber or soft cotton t-shirts rather than rough terry towels.',
        ],
        explanation: 'Wet hair stretches much more easily than dry strands and breaks swiftly under brute pulling. Straight and fine wavy locks handle slow finger-detangling comfortably dry right BEFORE stepping into showers, while denser curly or coily hair detangles infinitely more safely coated with generous conditioner in water. Afterward, press water gently downward in a soft cotton t-shirt or microfiber towel—never scrub rough terrycloth towels side-to-side across fragile cuticles.',
        examples: [
          'Clipping clean conditioner sections neatly while letting slick cream sit three quiet shower minutes.',
          'Swapping heavy twisted terry towel turbans pulling hairline temples for light soft cotton.',
        ],
        steps: [
          'Prepare brush/comb choice to match wet vs dry hair safely.',
          'Cleanse scalp softly in clean section parts, rinse clean, and coat lengths in conditioner.',
          'Squeeze excess moisture gently downward inside smooth microfiber.',
        ],
        mistakes: [
          'Yanking fine-tooth brushes rapidly downward from wet crowns toward tight bottom knots.',
          'Twisting tight heavy cotton bath towels furiously around wet temples.',
        ],
        precautions: 'Always start detangling bottom two inches first, gradually climbing upward gently.',
        takeaways: [
          'Bottom-up detangling cuts breakage substantially.',
          'Gentle cotton/microfiber blotting replaces abrasive terry rubbing.',
        ],
        related: ['Detangling Safety', 'Hair Habits'],
        sourceIds: ['aad-hair-habits', 'aad-healthy-hair'],
      }),
      L('wash-drying-heat', 'Air Drying vs. Gentle Low-Heat Drying Done Safely', {
        intro: 'Air drying works cleanly unless heavy soaking lengths remain chilly and weighed down for seven straight hours; low warm diffusing protects safely.',
        objectives: [
          'Compare gentle air drying against diffused low-temperature blow-drying.',
          'Keep dryer nozzles six inches moving steadily with protectant applied.',
          'Avoid going straight to sleep with cold soaking drenched locks.',
        ],
        explanation: 'Leaving wet fragile hair rubbing wet across rough cotton pillowcases for hours stretches cuticles while encouraging humid scalp discomfort. Gentle air drying partially (until 70% dry) followed by cool-to-low-heat diffusing six inches away with smooth heat protectant leaves shafts calm and speeds tidy sets cleanly without sizzling heat blisters.',
        examples: [
          'Partially air drying while doing facial routine, then low-heat blow-drying roots smoothly.',
          'Always testing air heat softly against bare forearm skin first.',
        ],
        steps: [
          'Blot dripping water calmly first before drying.',
          'Mist/coat gentle heat protectant evenly if turning dryers on.',
          'Hold warm nozzles steady six inches back in motion rather than hovering fiercely on one lock.',
        ],
        mistakes: [
          'Going straight to bed nightly on soaked un-dried scalps.',
          'Pressing blazing concentrator nozzles directly onto damp fragile strands.',
        ],
        precautions: 'If warm dryer air burns your wrist instantly, it burns hair shafts too.',
        takeaways: [
          'Low heat with space + protectant preserves hair strength safely.',
          'Never crush soaked dripping wet strands straight against pillows.',
        ],
        related: ['Heat Protection', 'Overnight Hair'],
        sourceIds: ['aad-hair-habits', 'pmc-hair'],
      }),
      L('wash-sleep-friction', 'Between Washes: Overnight Protection & Next-Day Refresh', {
        intro: 'Tossing eight nightly hours against thirsty cotton sheets pulls moisture out of ends and frizzes hard-earned wash-day smooth curls.',
        objectives: [
          'Reduce mechanical pillow snagging using smooth satin/silk pillowcases or loose scarves.',
          'Tie loose high bands softly rather than tight straining rubber elastics.',
          'Refresh second-day frizz lightly with damp mist and minimal product.',
        ],
        explanation: 'Rough cotton weave catches lifted microscopic cuticle scales relentlessly during restless sleep while absorbing helpful leave-in oils cleanly. Smooth satin or silk pillowcases let strands glide gently with far less morning matting. Avoid ripping tight elastic bands around one identical daily ponytail height—rotating loose cloth scrunchies or soft braids prevents hairline traction breakage cleanly.',
        examples: [
          'Using a loose smooth spiral cloth tie high softly overnight instead of tight elastic loops.',
          'Lightly glazing wet hands plus a speck of leave-in across crushed morning curls rather than re-washing completely.',
        ],
        steps: [
          'Slip onto smooth clean satin/silk pillowcases or bonnets gently.',
          'Never clamp wet tight buns overnight—hair weakens tightly stretched wet.',
          'Refresh crumpled sections lightly with plain water palms before gentle resmoothing.',
        ],
        mistakes: [
          'Pulling damp wet locks into rock-tight buns daily until temple hair thins.',
          'Piling dry thick waxes every unwashed morning until follicles coat sticky.',
        ],
        precautions: 'Stop any braided or pulled hairstyle instantly if scalp skin aches, stings, or shows tiny tender bumps along hairlines.',
        takeaways: [
          'Smooth pillow textures and loose holds shield brittle cuticles effortlessly.',
          'Tight constant tension harms hairlines over months.',
        ],
        related: ['Hair Habits', 'Traction Awareness'],
        sourceIds: ['aad-hair-habits', 'aad-healthy-hair'],
      }),
      L('wash-weekly-plan-sync', 'Building Your Weekly Care Calendar in Hair Care & Routine Studio', {
        intro: 'Synced reminders for scalp wash days, biweekly clarifying resets, and gentle brush cleaning turn scattered guessing into calm smooth routines.',
        objectives: [
          'Assign practical wash days matching gym, weather, and social schedules.',
          'Space periodic clarifying washes strictly once or twice monthly.',
          'Sync hair tasks calmly alongside daily facial care inside Routine Studio.',
        ],
        explanation: 'Instead of hunting dry ends randomly every Tuesday night, anchor weekly hair cycles clearly: note primary wash days, biweekly deep masks if curly/processed, monthly gentle clarifying resets if product builds up, and light midweek refreshes. Combining clean simple plans inside RadiantSkincare keeps morning hair and skin expectations coordinated without double bathroom traffic.',
        examples: [
          'Sunday evening full wash + detangle mask; Wednesday quick mild rinse after workouts.',
          'First Sunday monthly gentle clarifying wash + hairbrush soap clean.',
        ],
        steps: [
          'Choose predictable wash nights comfortably clear of rushed 6 AM departures.',
          'Schedule periodic clarifying washes and comb cleaning together monthly.',
          'Adjust calendar cadence promptly whenever dry winter or swampy August hits.',
        ],
        mistakes: [
          'Trying complex multi-step masks on mornings with zero free minutes.',
          'Forgetting to wash heavy styling brushes weekly while wondering why clean hair feels coated.',
        ],
        precautions: 'Adjust weekly wash cadence gently whenever dry winter scalp tightness or post-swim chlorine requires care.',
        takeaways: [
          'Predictable relaxed wash windows keep detangling gentle and rush-free.',
          'Clean brushes keep fresh hair light.',
        ],
        related: ['Hair Routine Studio', 'Weekly Plan'],
        sourceIds: ['aad-hair-care', 'aad-healthy-hair'],
      }),
    ],
    quiz: {
      questions: [
        {
          difficulty: 'beginner',
          prompt: 'Which tool safely blots excess water out of wet clean hair without roughing fragile cuticles?',
          options: [
            'Gently squeezing downward with a soft cotton t-shirt or microfiber towel.',
            'Scrubbing back and forth harshly with coarse terry bath towels.',
            'Clamping hot flat irons onto soaking water drips.',
            'Brushing violently from root down with sharp metal teeth.',
          ],
          correctOptionIndex: 0,
          explanation: 'Pressing gently inside smooth cotton or microfiber protects delicate wet cuticle scales cleanly.',
        },
        {
          difficulty: 'beginner',
          prompt: 'When starting to comb tangled wet curly or wavy hair coated in conditioner, where should you start?',
          options: [
            'At the bottom two inches near ends, gently working knots free upward toward roots.',
            'Yank briskly right down from top scalp crown.',
            'Dry-brush rough curls completely without conditioner.',
            'Cut small knots blindly with kitchen scissors.',
          ],
          correctOptionIndex: 0,
          explanation: 'Bottom-up detangling avoids tightening knots into solid clumps.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'What subtle hairline damage builds silently from wearing tight high pulled buns or tight braids daily?',
          options: [
            'Traction breakage and persistent stress around temples and hairline edges.',
            'Accelerated scalp oil conversion into shampoo.',
            'Instant permanent curl straightening.',
            'Increased vitamin absorption.',
          ],
          correctOptionIndex: 0,
          explanation: 'Constant tight mechanical pulling strains follicles cleanly—favor loose holds and varied positions.',
        },
        {
          difficulty: 'intermediate',
          prompt: 'Why should hairbrush cushions and wide-tooth combs be washed gently every few weeks?',
          options: [
            'Trapped dust, sebum, and leftover styling conditioners transfer straight back onto clean freshly washed locks.',
            'Tap water sharpens plastic comb teeth.',
            'Dust shields strands from humidity.',
            'Washing combs prevents split ends chemically.',
          ],
          correctOptionIndex: 0,
          explanation: 'Clean grooming tools keep freshly shampooed roots airy instead of coating them in stale residue.',
        },
        {
          difficulty: 'advanced',
          prompt: 'If someone exercises intensively five mornings weekly with a sweaty fine oily scalp, forcing a 10-day wash ban usually results in:',
          options: [
            'Scalp discomfort, stale buildup, flaking itchiness, and unhappy roots—tailor mild washes cleanly to scalp feel.',
            'Follicles magically shutting off sebum forever.',
            'Dry ends growing twice as fast.',
            'Zero sweat accumulation.',
          ],
          correctOptionIndex: 0,
          explanation: 'Scalp hygiene needs match actual sweat and oil output; choose mild gentle shampoos cleanly rather than neglecting itchy scalps.',
        },
      ],
    },
  },
];

const ROUTINES_ACADEMY_COURSES = RAW_ROUTINES_COURSES.map((course, idx) =>
  buildCourse(course, idx + 35)
);

module.exports = { ROUTINES_ACADEMY_COURSES };
