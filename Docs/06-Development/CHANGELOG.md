- Hardened desktop/mobile scroll-follow state by settling only after scroll events become idle, rather than releasing the programmatic-scroll lock after a fixed 850 ms; added a desktop regression journey that sends again after moving away from the latest message.
- Made mobile follow-to-latest composer-aware: the latest message is aligned to the visible top edge of the sticky composer instead of a fixed viewport offset; the mobile E2E path now sends a follow-up from the top of the page and checks the newest row remains visible above the composer.
## [Unreleased] — AI Assistant Desktop & Mobile Chat UX (`2027-01-02`)
- Added optimistic user-message rendering and an immediate assistant pending/typing row before the message API completes; replace temporary rows with persisted messages on success and clean them up on failure.
- Redesigned desktop chat as a viewport-aware workspace with a height-managed transcript, an anchored composer, smooth follow-to-latest while the reader is at the bottom, and a floating “Latest message” control when the reader scrolls upward.
- Redesigned mobile as a viewport-height chat workspace with one dedicated transcript scroller, a composer that stays visible inside the chat panel, collapsible history, and safe-area-aware spacing. Auto-follow now scrolls the transcript itself instead of moving the whole document.
- Added responsive auto-growing input with Enter-to-send / Shift+Enter for new lines, plus Playwright coverage for delayed-send visibility, desktop auto-follow/jump navigation, and mobile overflow/history behavior.
- Tightened mobile mode controls, message density, header actions, empty-state starters and narrow-screen spacing; kept desktop layout and API behavior unchanged.
- Updated the authenticated mobile Playwright journey to verify the dedicated transcript scroller and send-from-history auto-follow behavior.
- No token-streaming or API contract changes; the existing assistant status still advertises streaming as unsupported.

## [Unreleased] — Dashboard Category Navigation Redesign (`2027-01-02`)
- Replaced the tall, simultaneously expanded feature directory with eight horizontally scrollable category controls and one selected feature panel at a time.
- Added responsive feature cards (three desktop columns, two tablet columns, one mobile column), category counts, clear selected states, and reduced-motion handling.
- Refined category navigation so desktop and tablet show all eight categories in a two-row grid without horizontal scrolling; only compact mobile widths use swipeable tabs.
- Preserved all existing module destinations, admin-only visibility and the disabled AI Hair Detection roadmap item; expanded authenticated Playwright coverage to visit every category, verify all destinations, and check mobile overflow behavior.

## [Unreleased] — Complete Dashboard Feature Directory (`2027-01-02`)
- Expanded the dashboard directory into eight groups and added direct deep links for all distinct user-facing modules and supported subviews: Skin Care, Hair Care, AI tools, ingredient/product intelligence, Discover, Learning Hub, Routine Studio, Journal, Progress, Planner, Shelf, Care Tools, Notifications, Profile and onboarding.
- Added URL deep-link support for Hair Intelligence sections (Education Hub, Guided Assessment, Hair Profile and Recommendations) so dashboard links can open each section directly.
- Kept AI Hair Detection visible as a disabled “Coming soon” item until a validated model is connected; exposed Admin Console only when the authenticated account role is admin.
- Added authenticated Playwright coverage asserting the complete set of 57 regular-user dashboard destinations, no duplicate links, the disabled roadmap item and Hair Intelligence deep-link behavior.
- Kept authentication, legal pages, route aliases and dynamic product/ingredient/course/share detail URLs out of the feature directory; those are reached through their owning flows or the public footer.

## [Unreleased] — Dashboard Feature Directory Completeness (`2027-01-02`)
- Expanded the Dashboard directory to list Ingredient Library and Ingredient Spotlights separately, plus AI Beauty, Skin and Hair Assistants and AI Skin Detection, matching the available navbar submenu destinations.
- Added direct links to the Skin Assessment Hub, Hair Intelligence Hub and Hair Assessment Hub; excluded AI Hair Detection while it remains unavailable.
- Added authenticated Playwright assertions for the feature-directory destinations and removed duplicate Product Intelligence / Discover entries.

## [Unreleased] — Dashboard Welcome & Layout Refinement (`2027-01-02`)
- Reduced the dashboard welcome heading and separated the greeting prefix from the emphasized username; tightened the eyebrow/date metadata and added long-name wrapping.
- Standardized the primary Skin Care / Hair Care workspace grid, compacted the Your Day status tiles and Recent Activity rows, and changed the module directory to a three-column desktop layout with responsive tablet/mobile stacking.
- Added authenticated Playwright checks for dashboard welcome typography and desktop/mobile grid behavior.

## [Unreleased] — Application-wide Compact Workspace UI (`2027-01-02`)
- Standardized compact, responsive header and card sizing across Discover, Ingredient Spotlights and the Ingredient Library, Products, AI Beauty/Skin/Hair Assistants, AI Skin Detection, Dashboard, Skin Care, Hair Care, Routine Studio, My Shelf, Journal, Care Tools, Learning Hub, and skincare/haircare plans.
- Added opt-in page-scoped density rules to avoid shrinking unrelated forms, long-form learning content, or other workspaces; tightened grid widths, panel spacing, and card padding while preserving readable text and touch targets.
- Simplified the Discover hero copy and made Featured Ingredient Spotlights use a dedicated grid/card style rather than sharing the general ingredient card layout.
- Added Playwright coverage for compact card dimensions across the key workspaces.

## [Unreleased] — Discover Navigation & Compact Catalog UX (`2027-01-02`)
- Added URL-synced Discover workspace tabs (`/discover?tab=ingredients`) so Ingredient Spotlights opens directly and the selected workspace survives refresh/share links; updated the Ingredients dropdown destination.
- Improved Discover mobile navigation with a compact horizontally scrollable tab strip and consistent touch targets.
- Reduced Products and Ingredients workspace hero, stat tile, and catalogue-card spacing; tightened product glyphs and ingredient card grids while preserving readable content and responsive single-column mobile layouts.

# Changelog

## [Unreleased] — Ingredient Hub Navigation & Catalog Coverage Clarity (`2027-01-02`)
- Corrected the fourth Ingredients overview tile to show the number of ingredients relevant to both skincare and haircare; selecting it now filters to dual-domain records.
- Preserved catalogue coverage as a separate, non-interactive summary showing matched ingredient links, covered products, and distinct linked ingredients.
- Extended the Ingredients dashboard Playwright coverage for the shared-domain metric, URL filter, and catalogue coverage summary.


> **Status:** `CURRENT` | **Last Verified:** 2026-12-31

## [Unreleased] — Landing Page Feature Directory & Compact Footer (`2027-01-01`)
- Replaced the landing-page feature summary with a complete directory for assessment, plans, routines, planner, shelf tracking, journal/progress, care tools, three AI assistants, learning, and privacy/profile controls.
- Added verified platform counts for the `318` formulation references, `231` curated ingredients, `60` skincare profile combinations, and three specialist assistant modes.
- Removed the em dash from the browser and Open Graph titles, added off-screen section rendering hints for faster landing-page paint, and disabled expensive backdrop blur on mobile.
- Tightened public and signed-in footer spacing while preserving 44px footer-link touch targets; verified zero horizontal overflow at 390px and 1440px widths.
- Verified: Frontend `19/19`, lint, production build, `validateProducts.js`, and `testRecommender.js` passed. Vite reports the existing large application chunk warning.

## [Unreleased] — Dashboard Feature Hub & Desktop Density (`2027-01-01`)
- Added a complete Dashboard module directory covering daily care, discovery and learning, Product Intelligence, skincare/haircare plans, profiles, notifications, progress, and both care workspaces.
- Replaced the split Plan & Manage / Explore & Learn lists with responsive grouped module cards so the Dashboard exposes the full app surface without duplicating deep-page workflows.
- Reduced desktop shell density through compact navigation, card, button, hero, and Dashboard spacing across shared workspace pages while preserving the existing visual identity and mobile layouts.
- Verified: Backend `200/201` passed with `1` PostgreSQL integration test skipped without explicit integration configuration; Frontend `19/19`, lint, build, `validateProducts.js`, and `testRecommender.js` passed.

## [Unreleased] — AI Assistant Mode Navigation (`2027-01-01`)
- Added an in-page Beauty / Skin / Hair assistant mode switcher with active-state styling, plus a direct AI Skin Detection shortcut.
- Differentiated the modes with Beauty purple, Skin pink, and Hair green accents while keeping one shared assistant engine and interaction model.
- Replaced the conversation-history delete text glyph with the shared close icon and retained accessible labels/tooltips.
- Verified: Frontend `19/19`, lint, and production build pass.

## [Unreleased] — Ingredients Dashboard & 231-Ingredient Encyclopedia Expansion (`2026-12-31`)
- Expanded canonical ingredient KB from `52` → **`231`** distinct records (`200` skincare-relevant, `161` haircare/scalp-relevant, `130` dual-domain across `14` categories) with modular data files (`ingredientSchemaHelpers.js`, `skincareIngredients.js`, `haircareIngredients.js`, `additionalCosmeticIngredients.js`), collision-free aliases, institutional source links (`EU CosIng`, `CIR`, `FDA`, `PubMed/NCBI`, `AAD`, `EU Fragrance Allergens`), `40` compatibility rules, and `Backend/scripts/validateIngredients.js`.
- Updated `seedReferenceData.js` to store enriched metadata and clear stale M:N rows per product; seeded live Neon PostgreSQL 16 (`231` `ingredients`, `318` `catalog_products`, **`1029`** `product_ingredients` links, `0` duplicates).
- Added `SavedIngredient` & `RecentlyViewedIngredient` (compound unique `[['userId', 'ingredientId']]`), `SavedIngredientComparison`, `ingredientComparisonService.js`, `ingredientCatalogCache.js` (30s TTL invalidated by CMS), enhanced `/api/product-intelligence/ingredients/*` endpoints, function-grouped Analyzer output with KB links, and strict Admin CMS ingredient validation (`dup ID`, `dup INCI`, `alias conflict`, `invalid URL`, `broken product ref`, `includeReference`).
- Built dedicated `/ingredients` Dashboard (`IngredientsDashboard.jsx`), 19-section `IngredientDetail.jsx`, `IngredientComparisonTab.jsx`, updated `ProductDetail.jsx` relationship badges, and upgraded `CmsManagementPanel.jsx` (`ingredients` mode with live Preview & canonical KB search).
- Verified: `validateIngredients.js` (`231` / `98%` catalog match), backend targeted tests (`30/30`), Frontend `npm test` (`18/18`), `npm run lint` (`0` errors), `validateProducts.js` (`318`), `testRecommender.js`, `npm run build`, and Playwright E2E (`48/48` across desktop/tablet/mobile).

## [Unreleased] — Products Dashboard & 318-Item Catalogue Expansion (`2026-12-31`)
- Expanded canonical non-branded formulation catalogue from `167` → **`318`** entries (`210` skincare `PROD001`–`PROD210`, `24` everyday essentials `ess-001`–`ess-024`, `84` haircare `HAIR001`–`HAIR084`), adding `Toner`, `Exfoliant`, `Face Mask`, and `Lip Care` types and prohibited medical-claim / duplicate checks in `Frontend/scripts/validateProducts.js`.
- Seeded live Neon PostgreSQL 16 idempotently (`318` `catalog_products`, `0` duplicates, `52` `ingredients`, `906` `product_ingredients` links) via `Backend/scripts/seedReferenceData.js`.
- Added `RecentlyViewedProduct`, `GET /api/product-intelligence/recommendations` (5-tier grouping keeping skin/hair separate), `GET/POST /api/product-intelligence/recently-viewed`, `groupedAlternatives`, `ingredientLinks`, `domain=essentials`, texture/subcategory/sort filtering with honest `sortNotices`, hair porosity/scalp compatibility checks, 30s catalog cache invalidation, and `POST /api/admin/cms/products/:productId/verify` (requiring brand + `dataSource` and `admin.products.publish`).
- Rebuilt `/products` as the full Products Discovery & Intelligence Dashboard (`Products.jsx`), `/products/:productId` with 12 sections (`ProductDetail.jsx`), expanded `ProductComparisonTab.jsx`, and upgraded Admin CMS product editing/preview/verification (`CmsManagementPanel.jsx`).
- Verified: `validateProducts.js` (`318`), `testRecommender.js`, Frontend `npm test` (`16/16`), `npm run lint`, `npm run build`, all 22 Backend test files including live Neon PG integration (`5/5`), and Playwright E2E (`39/39` across desktop/tablet/mobile).

## [Unreleased] — Task 10B: MongoDB Integration Test Foundation (`2026-12-20`)
- Added `Backend/tests/mongodb.integration.test.js` with real MongoDB-backed API tests for readiness, user-isolated dashboard reads, checklist/history persistence, and JWT revocation after `tokenVersion` changes.
- Added an ephemeral MongoDB 7 service container and a dedicated test database to the backend GitHub Actions job. Integration tests require explicit opt-in and reject database names without a `test` segment.
- Verified GitHub Actions run `50527476292`: backend suite 139 passed, 0 failed, 0 skipped; frontend lint, catalogue validation, recommender checks, and production build passed.
- Browser E2E, account export/deletion, dependency remediation, full accessibility audit, secrets-rotation confirmation, backup/restore verification, and live external-service smoke tests remain open.


## [Unreleased] — Task 01: Foundation, Authentication & User Onboarding (`2026-12-19`)
- Added `Backend/config/env.js` (centralized env validation, `JWT_SECRET` ≥ 32), `Backend/utils/logger.js` (secret/PII redacting JSON logger), and `/ready` DB readiness probe + malformed JSON handler + force-exit shutdown timeout in `Backend/server.js`.
- Fixed `Backend/utils/sendEmail.js` placeholder checks (`re_your_resend_api_key`, SMTP placeholders) and added Resend→SMTP runtime fallback.
- Extended `Backend/models/User1.js` (`role`, `isSuspended`, `tokenVersion`, `pendingEmail`, `onboarding`, `preferences`, `privacy`, `otp` `select: false`) and `Backend/models/otp.js` (`purpose`, `userId`, `lastSentAt`, compound index) backward-compatibly.
- Upgraded `Backend/middleware/auth.js` (`HS256` pin, `iss`/`aud`, live DB `tokenVersion`/suspension/verification check, `requireRole`, `requireOwnership`, `requireAdmin`, `requireSuperAdmin`).
- Upgraded `Backend/routes/auth.js` with non-overwriting `/register`, atomic OTP 5-attempt cap, 60s resend cooldown, `/logout` revocation, `/forgot-password`, `/reset-password`, `/user/privacy`, `/user/onboarding`, `/user/request-email-change`, `/user/verify-email-change`, and rate-limited `/user/change-password`.
- Added `Frontend/src/pages/ForgotPassword.jsx` and optional `Frontend/src/pages/Onboarding.jsx`; enhanced `Profile.jsx`, `Login.jsx`, `RegisterWithOTP.jsx`, `OTPVerification.jsx`, `PrivateRoute.jsx`, `Navbar.jsx`, and `api.js`.
- Added `Backend/tests/auth.lifecycle.test.js` (`26/26` tests passing overall in `Backend npm test`).

## [Unreleased] — Documentation Ecosystem (Task 00, `2026-12-19`)
- Added complete 11-area `Docs/` ecosystem (87 new Markdown docs covering Project Brain, Product, Architecture, Design System, AI Intelligence, Security/Privacy, Development, Testing/Quality, Deployment/Operations, Audit Reports, and AI Agent Instructions).
- Added root [`AGENTS.md`](../../AGENTS.md) for automatic AI coding-agent discovery.
- Retained `Docs/DESIGN.md`, `Docs/ARCHITECTURE_AUDIT.md`, and `Docs/SECURITY_AUDIT.md` as historical/baseline references.
- Zero application source code modified.

## Branch `feature/radiant-v2-functional-upgrade-v1-identity` (`173547e`)
- `173547e` — Enhanced auth handling, Resend API email delivery, OTP refresh safety, protected `/ai-consultation` & `/api/ai/*`, always-visible `Dashboard` nav link, catalog pagination, homepage card links, dashboard-to-catalog handoff.
- `5877ada` — Centralized Axios API client (`VITE_API_URL`), backend AI orchestration, weather proxy, 132-product catalog, fixed `everydayEssentials`/`skincareTips`, `ingredientIntelligence.js`, AM/PM routines, Chart.js history, `Backend/tests/api.test.js`, Vite `manualChunks`.
- `5470449` — Removed `model2/test.py`.
- `b036b81` — Removed deprecated doctor/consultation/chat frontend components & socket service.
- `6487b1d`, `99acb94`, `924ec36` — Refined V1 visual design system (`tokens.css`, `GlowIcon.jsx`, `Modal.jsx`, `Docs/DESIGN.md`, `favicon.svg`, Poppins).
- `92036b3` — Merged V2 functional foundation & removed `model1/`/`model2/`/`Doctor` stacks.
- `12cd473` — Added baseline audit documentation (`2026-12-18`).

## [v1.0.0] — Legacy Original Baseline (`a8d8761`, tag `v1.0.0`)
- Original React 19 + Express 5 + Socket.IO telehealth prototype with local Flask `model1/` (ResNet50) and `model2/` (RandomForest). Preserved untouched on `master` / tag `v1.0.0`.
