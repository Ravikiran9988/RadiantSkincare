# RadiantSkincare Learning Hub — Complete Curriculum Catalog

> **Status:** `CURRENT` | **Last Verified:** 2026-12-31 (`feat/learning-hub-final-readiness`, verified via `npm run db:verify-catalog` and `validateLearningEcosystem()`)  
> **Verified Totals:** 6 Academies · 9 Learning Paths · 56 Courses · 112 Chapters · 280 Lessons · 56 Quizzes (280 Questions) · 12 Flashcard Decks (96 Flashcards) · 14 Achievement Badge Definitions  
> **Explicit Exclusions:** Zero completion certificates, zero certificate IDs/verification pages, zero video lessons, zero paid course tiers.  
> **Source Modules:** [`Backend/data/learning/`](../../Backend/data/learning/index.js) · [`seedLearningHub.js`](../../Backend/scripts/seedLearningHub.js)

Each course contains 2 ordered chapters, 5 structured 10-part lessons, accessible non-video visual aids where configured, live-verified educational references (`aad.org`, `fda.gov`, `medlineplus.gov`, `cir-safety.org`, `pmc.ncbi.nlm.nih.gov`), and a 5-question server-graded quiz.

## 1. Nine Guided Learning Paths

| # | Path Code | Title | Courses | Est. Min | Difficulty | Prerequisites |
|---|---|---|---|---|---|---|
| 1 | `beginner-skincare-journey` | Beginner Skincare Journey | 7 | 175 | beginner | None |
| 2 | `skin-types-understanding-journey` | Skin Types, Sensitivity & Barrier Understanding | 5 | 145 | intermediate | `beginner-skincare-journey` |
| 3 | `haircare-fundamentals-journey` | Haircare Fundamentals Journey | 7 | 180 | beginner | None |
| 4 | `haircare-ingredients-products-journey` | Hair Types, Scalp Care & Haircare Products | 6 | 160 | intermediate | `haircare-fundamentals-journey` |
| 5 | `ingredient-literacy-journey` | Ingredient Literacy & Compatibility Journey | 8 | 220 | intermediate | `beginner-skincare-journey` |
| 6 | `product-selection-journey` | Product Selection & Label Literacy Journey | 7 | 185 | beginner | None |
| 7 | `routine-mastery-journey` | Personal Care Routine Mastery | 6 | 155 | intermediate | `beginner-skincare-journey` |
| 8 | `cosmetic-safety-literacy` | Cosmetic Safety & Evidence Literacy | 7 | 185 | intermediate | None |
| 9 | `advanced-skin-hair-mastery` | Advanced Skincare & Haircare Knowledge | 6 | 195 | advanced | `ingredient-literacy-journey`, `haircare-ingredients-products-journey` |

## 2. Six Academies & All 56 Courses (280 Lessons / 56 Quizzes)

### Academy 1: Skincare Foundations (`skincare` — 9 Courses / 45 Lessons)
`skincare-fundamentals` *(legacy codes preserved)*, `skin-structure-barrier`, `skin-types-classification`, `sensitivity-vs-skin-type`, `manual-skin-assessment-guide`, `hydration-vs-oiliness`, `am-pm-skincare-routines`, `sunscreen-and-concern-basics`, `skincare-myths-vs-facts`

### Academy 2: Haircare Foundations (`haircare` — 10 Courses / 50 Lessons)
`haircare-fundamentals` *(legacy codes preserved)*, `hair-structure-scalp-basics`, `curl-patterns-texture-guide`, `thickness-density-porosity`, `scalp-tendencies-care`, `shampoo-conditioner-science`, `weekly-wash-day-planning`, `masks-leaveins-frizz-care`, `haircare-myths-vs-facts`, `porosity-moisture-protein-balance`

### Academy 3: Ingredient School (`ingredients` — 12 Courses / 60 Lessons)
`ingredient-school` *(legacy codes preserved)*, `surfactants-and-cleansers`, `humectants-hydration-science`, `emollients-and-occlusives`, `niacinamide-explained`, `vitamin-c-and-antioxidants`, `retinoids-cosmetic-guide`, `aha-bha-exfoliating-acids`, `ceramides-and-barrier-lipids`, `preservatives-fragrance-layering`, `haircare-ingredients-guide`, `ingredient-compatibility-matrix`

### Academy 4: Product Education (`products` — 9 Courses / 45 Lessons)
`product-education` *(legacy codes preserved)*, `cleanser-formulations-guide`, `moisturizer-textures-guide`, `sunscreen-labels-spf-guide`, `serums-essences-toners`, `shampoos-conditioners-treatments`, `label-literacy-claims-budget`, `cosmetic-vs-medical-claims`, `comparing-products-effectively`

### Academy 5: Routine Building & Personal Care (`routines` — 8 Courses / 40 Lessons)
`three-step-routine-mastery`, `am-pm-schedule-design`, `product-layering-absorption`, `gradual-product-introduction`, `seasonal-climate-care-adaptation`, `routine-tracking-personal-journaling`, `usage-directions-realistic-goals`, `wash-day-and-weekly-cadence`

### Academy 6: Cosmetic Safety & Evidence Literacy (`safety` — 8 Courses / 40 Lessons)
`cosmetic-safety-foundations`, `cautious-patch-testing`, `recognizing-irritation-discontinuation`, `storage-expiry-pao-management`, `scientific-evidence-ingredient-research`, `ai-analysis-limitations-privacy`, `when-to-seek-professional-care`, `sun-uv-safety-literacy`

## 3. Twelve Flashcard Decks (96 Flashcards — 8 Cards Each)

`deck-skin-barrier`, `deck-skin-types-spf`, `deck-skincare-myths`, `deck-hair-structure`, `deck-scalp-washday`, `deck-haircare-myths`, `deck-moisture-ingredients`, `deck-actives-deep`, `deck-compatibility`, `deck-inci-reading`, `deck-routines-layering`, `deck-safety-evidence`

## 4. Fourteen Achievement Badge Definitions (Learning Milestones Only)

`first-lesson`, `first-course`, `learning-explorer`, `skincare-starter`, `haircare-starter`, `ingredient-explorer`, `quiz-master`, `revision-champion`, `consistency-streak-3`, `consistency-streak-7`, `daily-goal-achieved`, `academy-milestone`, `advanced-learner`, `mindful-note-keeper`

All badges are computed server-side from verified learner activity and persisted idempotently in `user_learning_badges`. They represent personal learning activity and milestones only — never certificates or professional qualifications.
