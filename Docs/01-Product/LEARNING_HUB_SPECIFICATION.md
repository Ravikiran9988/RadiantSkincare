# RadiantSkincare Learning Hub — Product & Educational Specification

> **Status:** `CURRENT` | **Branch:** `feat/learning-hub-expansion` | **Scope:** Non-diagnostic cosmetic personal-care literacy

## 1. Educational Purpose & Product Boundaries

The RadiantSkincare Learning Hub provides structured, approachable cosmetic education across skincare, haircare, cosmetic ingredients, product label literacy, everyday routines, and consumer safety.

### Strict Non-Medical Scope

- Content is strictly **cosmetic and educational**: it teaches daily hygiene habits, moisturization, label reading (INCI & Drug Facts distinctions), patch testing, photoprotection awareness, and practical routine design.
- Content **never** provides medical diagnoses, cancer/melanoma screening, infection management, prescription dosing, or disease treatment claims.
- Every academy and course explicitly reminds learners to seek qualified in-person dermatologists or healthcare clinicians for changing skin lesions, infections, severe pain, patchy hair loss, or prenatal/medication compatibility.
- Only verified public-health, regulatory, and peer-reviewed references in [`Backend/data/learning/sources.js`](../../Backend/data/learning/sources.js) are cited (37 live-verified HTTP 200 URLs from AAD, FDA, MedlinePlus/NIH, CIR, and PMC).

## 2. Six Academies & Curriculum Scale

The seeded Learning Hub currently comprises **6 academies**, **6 guided learning paths**, **50 courses**, **100 chapters**, **250 structured lessons**, and **50 server-graded quizzes** (**250 total questions**):

| Academy Slug | Title | Courses | Lessons | Difficulty Scope | Focus |
|---|---|---|---|---|---|
| `skincare` | Skincare Foundations | 8 | 40 | Beginner to Intermediate | Barrier structure, skin classification, independent sensitivity, manual wash-and-wait test, hydration vs sebum, AM/PM habits, SPF basics |
| `haircare` | Haircare Foundations | 8 | 40 | Beginner to Intermediate | Hair & scalp biology, curl typing, strand thickness/density/porosity, scalp care, shampoo/conditioner chemistry, wash-day flow, masks & frizz |
| `ingredients` | Ingredient School | 10 | 50 | Beginner to Advanced | INCI rules, surfactants, humectants, emollients & occlusives, niacinamide, vitamin C & antioxidants, cosmetic retinoids, AHA/BHA acids, ceramides, preservation/fragrance/layering |
| `products` | Product Education | 8 | 40 | Beginner to Intermediate | Non-branded references, missing label info, cleansers, moisturizers, SPF labels, serums/toners/essences, hair formulations, claims/budgeting, cosmetic vs OTC drug laws |
| `routines` | Routine Building & Personal Care | 8 | 40 | Beginner to Intermediate | Sustainable 3-step baselines, AM/PM scheduling, thin-to-thick layering & buffering, single-bottle onboarding, climate/season shifts, private journaling habits, usage dosing & goals, wash-day cadence |
| `safety` | Cosmetic Safety & Evidence Literacy | 8 | 40 | Beginner to Advanced | Toxicology dose/exposure & CIR reviews, consumer patch testing, over-exfoliation & allergic vs irritant clues, expiry/PAO/storage, scientific evidence hierarchies, AI photo limits & privacy, clinical boundaries, multi-layer UV defense |

## 3. Structured 10-Part Lesson Architecture

Every curriculum lesson built via [`curriculumBuilder.js`](../../Backend/data/learning/curriculumBuilder.js) stores structured JSONB `sections` plus a readable plain-text `body` fallback without raw HTML injection (`dangerouslySetInnerHTML` is unused):

1. Introduction
2. Learning Objectives
3. Detailed Explanation
4. Practical Everyday Examples
5. Step-by-Step Practice
6. Common Mistakes to Avoid
7. Safety & Practical Precautions
8. Key Takeaways
9. Connected Concepts (linking directly into Learning Hub search)
10. Verified Authoritative References (external publisher links)

## 4. Two-Role Access Control & Personal Workspace (`My Learning`)

Consistent with RadiantSkincare's two-role architecture (`user`, `admin` — no guest sessions):

- **Public Visitors:** May browse all 6 academies, 6 learning paths, 50 published courses, 250 lessons, 50 quiz prompts (never `correctOptionIndex` or grading explanations), search/filter/sort/paginate, and view citations.
- **Signed-In Registered Users (`user` & `admin`):** Gain server-persisted progress tracking (`/learn/dashboard` / **My Learning** tab), `Mark as Complete`, Continue Learning resume (`recentCourse`), course & lesson bookmarks, private owner-scoped study notes, server-graded quiz attempts + retry history, deterministic completion recognition IDs (`RAD-...` generated strictly after 100% course lessons + passing quiz attempt), and reproducible learning milestones.
- **Authorized Admins (`admin` with `admin.content.*` permissions):** Manage Learning Hub drafts, preview unpublished courses, edit metadata/chapters/lessons/quiz settings, publish/unpublish/archive courses, and view/restore snapshots in `/admin` (`Learning Hub` CMS tab).
