# Project Glossary

> **Status:** `CURRENT` / `PLANNED` | **Last Verified:** 2026-12-19

| Term | Definition | Label |
|---|---|---|
| **AM / PM / AM \| PM** | Time-of-day routine tag indicating morning, evening, or twice-daily use in `User1.routineChecklist` and `products.js`. | `CURRENT` |
| **Analysis History** | Array of cosmetic skin screening records stored in `User1.analysisHistory` (max 50 via `/dashboard/add-history`, unbounded via `/submit`). | `CURRENT` |
| **Barrier Support** | Strengthening the skin's outermost lipid layer using ceramides, cholesterol, fatty acids, squalane, and panthenol. | `CURRENT` |
| **Beauty Journal** | Chronological user log capturing daily skin/hair observations, routine adherence, weather, lifestyle factors, and optional consented photos. | `PLANNED` |
| **Canonical Concern** | One of the 12 standardized non-`"Not Sure"` concern strings in `SKIN_CONCERNS` (`Frontend/src/data/products.js:30-44`) used to bridge AI labels, recommender, and tips. | `CURRENT` |
| **CI/CD** | Automated continuous integration and deployment pipelines (currently absent from repository). | `PLANNED` |
| **Cosmetic Screening** | Non-diagnostic visual/text assessment returning general skincare observations and model confidence — never a medical diagnosis. | `CURRENT` |
| **Everyday Essentials** | 8 foundational beginner-friendly product profiles in `Frontend/src/data/everydayEssentials.js` displayed when users pick `"Not Sure"`. | `CURRENT` |
| **HF Router Inference** | Hugging Face Inference API endpoint (`https://router.huggingface.co/hf-inference/models/<model>`) called by `Backend/services/hfService.js`. | `CURRENT` |
| **INCI** | International Nomenclature of Cosmetic Ingredients — standardized ingredient naming for future full dictionary expansion. | `PLANNED` |
| **Ingredient Intelligence** | Educational descriptions, concern mappings, pairing/avoidance guidance, and interaction warnings (`ingredientIntelligence.js`). | `CURRENT` |
| **JWT** | JSON Web Token signed with `process.env.JWT_SECRET` carrying `{ id, role: 'user' }`, 7-day expiry, stored in `localStorage`. | `CURRENT` |
| **Model Confidence** | Raw probability/score (`0`–`100%`) output by an ML classifier expressing algorithmic certainty — **not** skin health score or medical improvement. | `CURRENT` |
| **Non-Branded Formulation** | Generic product category entry (`PROD001`–`PROD132`) describing type, actives, and usage without promoting commercial store SKUs. | `CURRENT` |
| **OTP** | 6-digit numeric one-time passcode generated via `crypto.randomInt`, bcrypt-hashed in MongoDB `Otp` collection with 5-minute TTL and 5-attempt cap. | `CURRENT` |
| **PAO (Period After Opening)** | Months a cosmetic remains safe after opening (e.g., `6M`, `12M`), planned for Product Shelf expiry tracking. | `PLANNED` |
| **Product Shelf** | User's personal inventory of owned skincare/haircare products with open dates, PAO/expiry dates, ratings, and repurchase notes. | `PLANNED` |
| **RBAC** | Role-Based Access Control separating `guest`, `user`, `admin`, and `super_admin` permissions (`Backend/middleware/auth.js` currently enforces `role === 'user'` only). | `CURRENT` / `PLANNED` |
| **Resend API** | Primary transactional email provider (`https://api.resend.com/emails`) in `Backend/utils/sendEmail.js` using `RESEND_API_KEY`. | `CURRENT` |
| **Skin Signals** | Optional hydration, structure, elasticity, and sun-exposure scores returned by `skinSignalsService.js` (returns `null` when unavailable — never fabricated). | `CURRENT` |
| **Third-Party Product Reference** | Informational entry referencing an existing external cosmetic product without hosting checkout, payments, or inventory. | `PLANNED` |
| **V1 Identity** | RadiantSkincare's canonical light pastel lavender/soft-pink/purple-magenta visual design system using Poppins and `GlowIcon`. | `CURRENT` |
| **Workstream (WS 0–16)** | Major phased execution group in [`IMPLEMENTATION_ROADMAP.md`](../06-Development/IMPLEMENTATION_ROADMAP.md). | `PLANNED` |
