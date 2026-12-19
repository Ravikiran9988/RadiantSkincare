# Component Inventory

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## CSS Primitive Components (`Frontend/src/styles.css`)

| Family | Classes / Variants | Notes / Drift |
|---|---|---|
| **Buttons** | `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-soft` *(unused)*, `.btn-ghost`, `.btn-danger` *(unused)*, `.btn-lg`, `.btn-sm`, `.btn-block` | `.btn-light` & `.btn-on-brand` duplicated in `HeroSection.css` & `ContentPages.css` |
| **Cards** | `.card`, `.card-hover`, `.card-header`, `.card-title`, `.card-subtitle`, `.card-icon` (`--pink`, `--green` *unused*), `.icon-badge` (`--pink`, `--green`) | — |
| **Badges** | `.badge`, `.badge-purple`, `.badge-pink` *(unused)*, `.badge-green` *(unused)*, `.badge-neutral` | `.badge-success` used at `AIConsultation.jsx:310` is **undefined** |
| **Chips** | `.chip`, `.chip[aria-pressed='true']`, `.chip.is-active` | — |
| **Forms** | `.form-field`, `.form-label`, `.form-input`, `.form-select`, `.form-textarea`, `.form-hint`, `.form-error`, `.password-field`, `.password-toggle`, `.checkbox-field` *(unused)* | No `.is-invalid` / `[aria-invalid]` error border styles yet |
| **Alerts** | `.alert`, `.alert-icon`, `.alert-error`, `.alert-success`, `.alert-info`, `.alert-warning` *(unused)* | — |
| **States** | `.spinner`, `.loading-state`, `.empty-state`, `.empty-state-icon` | — |
| **Modals** | `.modal-backdrop`, `.modal`, `.modal-header`, `.modal-title`, `.modal-close`, `.modal-body` | Rendered via React portal in `Modal.jsx` |
| **Layout Chrome** | `.navbar`, `.navbar-container`, `.logo`, `.logo-mark`, `.nav-links`, `.nav-buttons`, `.nav-user`, `.menu-toggle`, `.custom-footer`, `.auth-shell`, `.auth-card` (`--wide`) | — |

## React Components (`Frontend/src/components/`)

| Component | Purpose | Used By |
|---|---|---|
| `Navbar.jsx` | Sticky responsive header with active route state & auth controls | `App.jsx` |
| `Footer.jsx` | 3-column footer with links, social icons, dynamic copyright | `App.jsx` |
| `Herosection.jsx` | Full landing page (`/`): hero, features, steps, preview, products, trust, CTA | `App.jsx` |
| `AIConsultation.jsx` | Photo screening form, preview, HF result panel, LLM summary, `/products` handoff | `App.jsx` |
| `OTPVerification.jsx` | 6-digit OTP entry, resend button, error/status alerts | `VerifyOTP.jsx` |
| `Modal.jsx` | Portal dialog (`Escape`, backdrop close, scroll lock) | `Products.jsx`, `Dashboard.jsx` |
| `GlowIcon.jsx` | Exports `BrandSparkle`, `Icon`, `ProductGlyph` | Across all pages |
| `RecommendationCard.jsx` | Suitability badge, origin tags, reasons, conflict/notice boxes, precautions & unavailable-data disclosure (Task 03A) | `Products.jsx`, `RecommendationSummaryPanel.jsx` |
| `RecommendationSummaryPanel.jsx` | Active inputs bar, conflicts, empty fallback essentials, `insufficientInformation` & `excludedRecommendations` (Task 03A) | Reusable |
| `SkincareStepCard.jsx` | AM/PM step card with Core/Optional badge, product reference, usage education disclosure, alternatives swap, remove optional (Task 03B) | `SkincarePlan.jsx` |
| `SeasonalGuidancePanel.jsx` | Live geolocation/city/manual weather controls with `updatedAt` timestamp, `uvIndex: null` honesty & fallback guidance (Task 03B) | `SkincarePlan.jsx` |
| `BeginnerEducationAccordion.jsx` | Expandable beginner education grid (10 skincare modules / 15 haircare modules) | `SkincarePlan.jsx`, `HaircarePlan.jsx` |
| `haircare/HairProfileForm.jsx` | Separate personal hair profile editor with optional subcategories 1A–4C, porosity, scalp, concerns & preferences (Task 04A) | `Haircare.jsx` |
| `haircare/HairManualAssessment.jsx` | Guided hair self-check questionnaire with progress bar, conflict notices, guest preview & auth save (Task 04A) | `Haircare.jsx` |
| `haircare/HairRecommendationCard.jsx` | Category-level / future product suitability badge, rationale, precautions, missing-data & alternative note (Task 04A) | `Haircare.jsx`, `HairManualAssessment.jsx` |
| `haircare/HairEducationPanel.jsx` | Public 4-tab hair education hub incl. non-diagnostic dandruff note & 8 ingredient groups (Task 04A) | `Haircare.jsx` |

## `GlowIcon.jsx` Complete Icon Catalog

- **36 `Icon` Names:**
  - *Used (23):* `sparkle`, `scan`, `leaf`, `sun`, `shield`, `lock`, `user`, `checkCircle`, `cloudSun`, `history`, `search`, `arrowRight`, `arrowLeft`, `menu`, `close`, `bulb`, `alert`, `check`, `drop`, `target`, `facebook`, `instagram`, `xSocial`.
  - *Unused (13):* `clipboard`, `calendar`, `chart`, `settings`, `copy`, `mail`, `heart`, `eye`, `clock`, `upload`, `info`, `bottle`, `spinnerLeaf`.
- **8 `ProductGlyph` Variants (tones: `purple`, `pink`, `green`):**
  `cleanser`, `moisturizer`, `sunscreen`, `mist`, `cream`, `lipbalm`, `mattifying`, `daily`.
- **`BrandSparkle`:** 24×24 filled double 4-point sparkle brand mark.
