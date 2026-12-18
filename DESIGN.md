# Radiant Skincare — Design System

> Version 1 identity · "Glow with AI"
>
> This document is the design authority for the Radiant Skincare frontend in this
> repository. It preserves the original V1 brand identity — Poppins, lavender and
> soft-pink atmosphere, white cards, purple and pink gradients — while adding
> consistent structure, states, responsiveness and accessibility across every
> existing route.

---

## 1. Brand Identity

Radiant Skincare is a friendly, calming skincare companion, not a clinical or
enterprise SaaS tool. The interface should feel:

- **Warm and approachable** — rounded shapes, soft pink/lavender washes, gentle
  copy and generous whitespace.
- **Clear and reassuring** — one obvious primary action per section, plain-language
  labels and readable insight cards.
- **Smart but human** — AI is presented as "Glow with AI", a supportive guide,
  paired with doctor chat when human expertise is appropriate.
- **Calm, not dark or neon** — light surfaces, subtle shadows and controlled
  gradients; no glassmorphism walls, no neon glows, no dark AI sections.

### Non-negotiables

| Element | Standard |
| --- | --- |
| Typeface | **Poppins** (Google Fonts in `Frontend/index.html`) |
| Signature line | **"Glow with AI"** |
| Logo | Brand mark (custom SVG brand sparkle in a purple-to-magenta rounded square) + "Radiant" in purple and "Skincare" in pink |
| Atmosphere | Lavender, soft pink and blush-pink backgrounds; white cards; rounded corners |
| Primary action | Purple-to-magenta gradient pill button with white text |
| Tone | Friendly, concise, encouraging, never alarming or overly medical |

Do **not** introduce a V2 homepage, a different typeface (such as Plus Jakarta
Sans), a dark AI theme, unrelated SaaS dashboard chrome, or a new palette.

---

## 2. Design Tokens

All tokens live in [`Frontend/src/styles/tokens.css`](Frontend/src/styles/tokens.css)
and are imported before the global stylesheet in `Frontend/src/main.jsx`. Use
`var(--token)` in component CSS — never hard-code brand hex values in new styles.

### 2.1 Colour Palette

#### Brand & surfaces

| Token | Value | Role |
| --- | --- | --- |
| `--color-lavender` | `#E6E6FA` | Lavender wash, gradient stop |
| `--color-canvas` | `#F7FAFC` | Page canvas, subtle panels |
| `--color-soft-pink` | `#FFF1F2` | Soft pink section wash |
| `--color-blush-pink` | `#FDE2E4` | Blush accent wash |
| `--color-primary` | `#6B46C1` | Primary purple, links, focus ring |
| `--color-primary-hover` | `#5A32A3` | Purple hover / pressed |
| `--color-primary-soft` | `#F3EFFC` | Purple-tinted chips, completed states |
| `--color-pink` | `#EC4899` | Primary pink accent |
| `--color-pink-secondary` | `#ED64A6` | Secondary pink accent |
| `--color-pink-hover` | `#D53F8C` | Pink hover |
| `--color-pink-strong` | `#A63B8F` | Gradient end for contrast-safe primary buttons |
| `--color-pink-soft` | `#FDF2F8` | Pink-tinted chips, icon tiles |
| `--color-pink-ink` | `#9D2C6B` | High-contrast pink text on soft pink chips |
| `--color-surface` | `#FFFFFF` | Cards, nav, inputs, modal |
| `--color-surface-subtle` | `#FBFCFE` | Nested panels, list rows |
| `--color-border` | `#E2E8F0` | Default borders and dividers |
| `--color-border-strong` | `#CBD5E0` | Stronger dividers |
| `--color-overlay` | `rgba(45, 55, 72, 0.55)` | Modal backdrop |

#### Text

| Token | Value | Role |
| --- | --- | --- |
| `--color-heading` | `#2D3748` | Headings, strong values |
| `--color-body` | `#4A5568` | Body copy |
| `--color-muted` | `#6B7280` | Secondary text, hints, metadata |

#### Status

| Token | Value | Role |
| --- | --- | --- |
| `--color-success` | `#276749` | Success text, result labels |
| `--color-success-bg` | `#F0FFF4` | Success alert background |
| `--color-success-border` | `#9AE6B4` | Success border |
| `--color-error` | `#C53030` | Error text |
| `--color-error-bg` | `#FFF5F5` | Error alert background |
| `--color-error-border` | `#FEB2B2` | Error border |
| `--color-warning` | `#975A16` | Warning text |
| `--color-warning-bg` | `#FFFAF0` | Warning alert background |
| `--color-warning-border` | `#FBD38D` | Warning border |
| `--color-info` | `#2B6CB0` | Info text |
| `--color-info-bg` | `#EBF8FF` | Info alert background |
| `--color-info-border` | `#90CDF4` | Info border |

### 2.2 Gradients

| Token | Value | Use |
| --- | --- | --- |
| `--gradient-brand` | `linear-gradient(135deg, #6B46C1 0%, #A63B8F 100%)` | Primary buttons, logo mark, chat bubbles, quote mark, CTA banners |
| `--gradient-brand-hover` | `linear-gradient(135deg, #5A32A3 0%, #8E2F7B 100%)` | Primary button hover |
| `--gradient-pink` | `linear-gradient(135deg, #EC4899 0%, #ED64A6 100%)` | Decorative pink accents only |
| `--gradient-hero` | `linear-gradient(155deg, #FFF1F2 0%, #FDE2E4 46%, #E6E6FA 100%)` | Hero, auth shell, content page hero |
| `--gradient-canvas` | `linear-gradient(135deg, #F7FAFC 0%, #E6E6FA 100%)` | Body and app page backgrounds |
| `--gradient-footer` | `linear-gradient(180deg, #FFF5F7 0%, #F5F0FB 100%)` | Footer wash |
| `--gradient-spotlight` | `linear-gradient(145deg, #F3EFFC 0%, #FDF2F8 100%)` | Soft tinted panels and icon-tile washes |
| `--gradient-scan` | `linear-gradient(150deg, #FFF1F2 0%, #EDE9FE 54%, #E6E6FA 100%)` | Illustration backdrops (hero stage, product thumbs) |

Display headings keep a single solid colour (`.hero-accent` uses `--color-primary`
with a pink marker underline); do not use gradient-filled text.

**Contrast rule:** all interactive buttons with white text use either
`--gradient-brand` / `--gradient-brand-hover` or a solid token whose white-text
contrast meets WCAG AA. `--gradient-pink` is decorative and must not carry body
text.

### 2.3 Typography

- **Family:** `'Poppins', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`
- **Scale** (rem, 16px base):

| Token | Size | Typical use |
| --- | --- | --- |
| `--font-size-xs` | `0.75rem` (12px) | Eyebrows, metadata, helper tags, footer legal |
| `--font-size-sm` | `0.875rem` (14px) | Body in cards, forms, nav small controls |
| `--font-size-base` | `1rem` (16px) | Default body, inputs |
| `--font-size-md` | `1.125rem` (18px) | Card titles, result values |
| `--font-size-lg` | `1.25rem` (20px) | Chat titles, compact section headings |
| `--font-size-xl` | `1.5rem` (24px) | Stat values, prominent subheadings |
| `--font-size-2xl` | `1.875rem` (30px) | Page titles (clamped on small screens) |
| `--font-size-3xl` | `2.25rem` (36px) | Large display headings |
| `--font-size-4xl` | `2.75rem` (44px) | Hero heading desktop |
| `--font-size-5xl` | `3.25rem` (52px) | Reserved for larger marketing display |

- **Line heights:** tight `1.2` (headings), snug `1.35`, base `1.6` (body),
  relaxed `1.75` (long-form).
- **Weights:** regular 400, medium 500, semibold 600, bold 700.
- **Tracking:** `-0.02em` on headings, `0.04em` wide on uppercase eyebrow/labels.
- **Rule:** headings use `--color-heading`; never rely on browser-default sizes
  for page or section titles — set them explicitly with the scale above.

### 2.4 Spacing (4px base)

`--space-1` 4px · `--space-2` 8px · `--space-3` 12px · `--space-4` 16px ·
`--space-5` 20px · `--space-6` 24px · `--space-7` 28px · `--space-8` 32px ·
`--space-10` 40px · `--space-12` 48px · `--space-16` 64px · `--space-20` 80px ·
`--space-24` 96px.

Use token steps for gaps and padding. Fluid section padding uses
`clamp(1.5rem, 4vw, 2.75rem)` or similar to keep mobile compact and desktop airy.

### 2.5 Radii, Elevation & Motion

| Token group | Values |
| --- | --- |
| Radii | `--radius-xs` 6px · `sm` 10px · `md` 14px · `lg` 18px · `xl` 24px · `2xl` 32px · `full` 9999px |
| Shadows | `--shadow-xs` subtle 1px · `sm` 2px/8px · `md` 8px/24px · `lg` 16px/40px · `card` soft card lift · `float` layered floating card · `brand` purple glow · `pink` pink glow · `focus` 4px purple ring |
| Transitions | `--transition-fast` 150ms ease · `base` 220ms ease · `slow` 320ms ease |
| Layers | navbar 1000 · dropdown 1100 · modal 1200 · toast 1300 |

Shadows are soft and low-contrast. Avoid stacking heavy blur or glass effects.

### 2.6 Layout

| Token | Value | Use |
| --- | --- | --- |
| `--container-sm` | `640px` | Narrow reading content |
| `--container-md` | `820px` | Profile, focused forms |
| `--container-lg` | `1120px` | Standard page shell, footer inner |
| `--container-xl` | `1200px` | Dashboard shell |
| `--navbar-height` | `76px` (`68px` at ≤560px) | Sticky header offset |

The `#root` element is a flex column with `main { flex: 1 0 auto }`, so the
footer always sits at the bottom of short pages. Full-bleed page sections use
their own background wash; the footer follows immediately with no gap.

---

## 3. Breakpoints & Responsive Behaviour

The layout uses intentionally simple, content-driven breakpoints:

| Breakpoint | Key adaptations |
| --- | --- |
| `≤ 1024px` | Dashboard stats become 2 columns; dashboard main/sidebar becomes a single column with side cards in 2 columns |
| `≤ 960px` | Desktop nav links collapse into the accessible mobile menu toggle; nav CTA buttons stack below links |
| `≤ 940px` | Homepage hero switches from 2 columns to stacked copy + visual |
| `≤ 900px` | About, product CTA, AI consultation and booking split layouts stack; value/highlight grids use one column |
| `≤ 820px` | Footer switches to 2 columns (brand spans full width) |
| `≤ 760px` | Profile and doctor profile grids stack; doctor info fields become 1 column |
| `≤ 720px` | Dashboard hero stacks; stats become 1 column; product form row stacks |
| `≤ 640px` | Chat container adopts full mobile height and tighter rounding; bubbles widen to 88% |
| `≤ 560px` | Navbar shrinks to 68px; footer becomes 1 column; buttons allow wrapping; card headers stack; CTA actions go full-width |
| `≤ 480px` | Dashboard buttons and climate controls go full-width and stack |

Rules:

- No horizontal page overflow at any width (verified at 390px, 768px and
  1440px).
- Touch targets for interactive controls are at least 44px on mobile.
- Never use fixed pixel widths for text containers; prefer `max-width` and
  `minmax(0, 1fr)` grids so long text wraps.
- Buttons and controls may go full-width on small screens but never overflow.

---

## 4. Component Rules

Shared components live in [`Frontend/src/styles.css`](Frontend/src/styles.css).
Page-specific CSS is scoped under page/component class prefixes so it cannot
leak across routes.

### 4.1 Buttons (`.btn`)

- Base: pill shape (`radius-full`), inline flex, centered, semibold, 2px
  transparent border, transitions on background/colour/shadow/transform.
- Variants: `.btn-primary` (purple→magenta gradient, white text),
  `.btn-secondary` (white surface, purple text, soft border),
  `.btn-ghost` (transparent), `.btn-light` (white button on brand gradient),
  `.btn-on-brand` (outlined white on brand gradient).
- Sizes: `.btn-sm`, default, `.btn-lg`, `.btn-block`.
- Disabled: `disabled` or `aria-disabled="true"` → 60% opacity, `not-allowed`
  cursor, no hover lift or shadow.
- Loading: replace label with `<span className="spinner" aria-hidden="true" />`
  plus present-tense text ("Logging in…", "Analyzing…").
- Never use bare `<div onClick>`; use a `<button>` or `<Link>`.

### 4.2 Forms

- Every control has a visible `<label class="form-label" htmlFor="...">`; use
  `.sr-only` labels only when a visible label would be redundant and an
  `aria-label` is not sufficient.
- Inputs use `.form-input`; selects use `.form-select`; group rows with
  `.form-row` / `.booking-fields`.
- Hints use `.form-hint`; field-level errors use `.form-error` with
  `role="alert"`.
- Password fields use `.password-field` with a `.password-toggle` button that
  exposes `aria-pressed` and a clear "Show/Hide password" accessible name.
- Validate before submission and show inline alerts instead of `alert()`.
- Use correct `type`, `inputMode`, `autoComplete` and `required` attributes.

### 4.3 Cards

- `.card`: white surface, 1px `--color-border`, generous `--radius-xl` or
  `--radius-lg` radius, soft shadow, responsive padding.
- `.card-header`: flex row with title/subtitle block and optional `.card-icon`
  tile; stacks at ≤560px.
- `.card-title` and `.card-subtitle` establish the standard heading hierarchy.
- `.card-hover` adds a subtle lift/border highlight for interactive-feeling
  content cards (catalog items, value cards).
- `.icon-badge` is a 40–52px rounded-square SVG icon tile (purple default,
  `--pink` or `--green` tone) with a soft tinted gradient background.
- Content cards use white or near-white surfaces with `--shadow-card`; hover
  states lift gently and deepen the border rather than adding top accent bars.

### 4.4 Alerts, Badges & Chips

- `.alert` is a flex row with icon tile and message:
  `.alert-info`, `.alert-success`, `.alert-warning`, `.alert-error`.
  - Errors use `role="alert"`; success/status messages use `role="status"` or
    `aria-live="polite"`.
  - Do not encode meaning by colour alone — include an icon/prefix and text.
  - Alerts may contain a trailing `.btn-sm` action (e.g. Retry).
- `.badge` (`.badge-purple`, `.badge-pink`, `.badge-green`, `.badge-neutral`)
  labels categories and tags.
- `.chip` is a filter/quick-fill control with `aria-pressed` state and a
  visibly filled active state.

### 4.5 States

Every data-driven view must implement these explicitly:

- **Loading:** `.loading-state` with spinner + text, marked `role="status"`;
  buttons disable while submitting.
- **Empty:** `.empty-state` with icon, bold lead sentence and next-step copy.
- **Error:** inline `.alert-error` or `.alert-warning` with a retry action where
  recovery is possible. Avoid blocking browser dialogs.
- **Success:** inline confirmation or toast (React Toastify for global CRUD
  confirmations such as profile/password updates).

### 4.6 Navigation

- Sticky top navbar with brand link, primary links, and account actions.
- Active route is shown with `NavLink` (`aria-current="page"`) and a lavender
  pill background.
- On ≤960px, `.menu-toggle` controls `#primary-navigation` with
  `aria-expanded` and `aria-controls`; closes on Escape, outside click/route
  change. Menu is scrollable within viewport height.
- Logged-in users/doctors see a greeting chip linking to their dashboard/profile
  and a Logout button; logged-out users see Login and Register.
- Skip link is the first focusable element and moves focus to `<main id="main-content">`.

### 4.7 Modal

`Frontend/src/components/Modal.jsx` renders an accessible portal dialog:

- `role="dialog"`, `aria-modal="true"`, labelled by the title.
- Closes on Escape and backdrop click.
- Moves focus into the dialog on open and restores focus to the trigger on
  close.
- Used on the dashboard to enlarge an uploaded skin photo.
- Backdrop (`modal-backdrop`) and dialog (`modal-dialog`) share the purple
  overlay token and white rounded surface.

### 4.8 Chat

- Shared room layout `.chat-page` / `.chat-container` with sticky-style header,
  scrollable message area and fixed input row.
- Doctor/own messages align right with the brand gradient bubble; patient/other
  messages align left on a white bordered bubble.
- Message list auto-scrolls its **own container** (`scrollTop`) — never scrolls
  the page/window.
- Enter sends; Shift+Enter is reserved for future multiline; Send button is
  disabled for empty input.
- Error loading history shows a warning alert with Retry, while still allowing
  new messages to be sent.

### 4.10 Iconography & illustration

All UI iconography comes from [`Frontend/src/components/GlowIcon.jsx`](Frontend/src/components/GlowIcon.jsx).
Do not use emoji, symbol characters or text glyphs as icons anywhere in the UI.

- **`BrandSparkle`**: the signature four-point sparkle mark used in the navbar,
  footer, eyebrow pills, hero title, quote mark and CTA ornaments. Auth pages
  use a clean centered heading without a decorative mark.
- **`Icon`**: one coherent 24×24 rounded-stroke SVG family (`strokeWidth` 1.8
  default) — sparkle, scan, leaf, sun, shield, chat, lock, user, stethoscope,
  clipboard, calendar, chart, checkCircle, cloudSun, history, settings, search,
  copy, arrowRight, arrowLeft, menu, close, mail, bulb, alert, check, drop,
  heart, target, eye, clock, upload, info, bottle, send, facebook, instagram,
  xSocial.
- **`ProductGlyph`**: hand-drawn 120×120 product packaging illustrations with
  eight variants — `cleanser`, `moisturizer`, `sunscreen`, `mist`, `cream`,
  `lipbalm`, `mattifying`, `daily` — coloured via `tone` (`purple`, `pink`,
  `green`) inheriting `currentColor`.
- Decorative icons and illustrations are `aria-hidden="true"` /
  `focusable="false"`; pass `title` to `Icon`/`BrandSparkle` when the icon
  carries meaning on its own.
- Icon sizes are set by the `size` prop and refined per context in CSS
  (`.eyebrow`, `.card-icon`, `.icon-badge`, `.stat-icon`, `.btn`).
- Illustrations (hero skin-profile card, floating reminder pills, product
  thumbnails, analysis preview) use `.hero-stage` / `.product-thumb` /
  `.catalog-thumb` backdrops from `--gradient-scan` and stay inside the light
  lavender/soft-pink brand palette.

### 4.11 Footer

Three-part footer on the soft gradient wash: brand summary, Explore links,
Support links and social icon links. Collapses to two columns at ≤820px and one
column at ≤560px. Copyright year is dynamic.

---

## 5. Page Patterns

| Route | Shell / pattern | Notes |
| --- | --- | --- |
| `/` | Hero with layered glow stage and skin-profile card + feature cards + connected 3-step timeline + illustrated analysis preview + product discovery with `ProductGlyph` thumbnails + trust panel + gradient CTA | Preserves "Glow with AI", primary CTA routes logged-in users to `/dashboard` and guests to `/login` with `redirectAfterLogin` |
| `/about` | `page-hero` + highlights + story/quote split + values grid + CTA banner | Uses shared `.page-shell`, `.page-cta`, `.content-disclaimer` |
| `/products` | `page-hero` + accessible filter chips + responsive catalog grid + empty state + CTA | Client-side filtering by concern and skin type; matches product names used in dashboard weather/recommendation logic |
| `/ai-consultation` | Two-column form + guidance sidebar | Quick-concern chips fill the textarea; preserves placeholder AI response behaviour until backend endpoint is wired |
| `/login`, `/register`, `/verify-otp`, `/doctor-login` | `.auth-shell` + `.auth-card` | Shared accessible form, show-password, inline errors, loading states; preserve OTP flow and localStorage keys |
| `/dashboard` | Dashboard hero + 4 stat cards + main/sidebar grid | Analysis upload with image preview modal, result card, product recommendation, routine progress checklist, weather/climate card, history, account shortcuts |
| `/profile` | Profile header + 2-card grid | Update username/email and change password; toast confirmations |
| `/consultation` | Booking form + "what to expect" aside | Date/time inputs with min=today, inline errors, loading; schedules via API helper |
| `/doctor/dashboard` | Doctor hero + profile card + consultations list | Avatar fallback initial, specialization/experience/languages badges, resilient patient name resolution, empty/error/loading states |
| `/chat/:consultationId` | Shared chat room | Accessible to both patient and doctor sessions via `ChatPrivateRoute`; socket messaging preserved |

### Cross-cutting page layout

- Content pages use `.content-page` + `.page-shell` for a consistent max-width
  and vertical rhythm.
- Page hero blocks: `.page-hero` with centered eyebrow, clamp-sized heading and
  muted lead paragraph over the soft pink/lavender wash.
- Brand CTA banner: `.page-cta` gradient panel with white heading, supporting
  copy and light/outline buttons.
- `.content-disclaimer` closes educational pages with a small muted note and
  lightbulb marker.

---

## 6. Accessibility Standards

Target: **WCAG 2.2 AA** for semantics, keyboard operation, contrast and focus.

### Semantics & landmarks

- One `<main id="main-content">` per page; navbar uses `<header>`/`<nav
  aria-label="Primary navigation">`; footer uses `<footer>`.
- Heading hierarchy starts at one `<h1>` per page and descends cleanly.
- Sections with headings use `aria-labelledby`; grouped controls use
  `role="group"` + label.
- Links are real links (`Link`/`<a>`), actions are real buttons.

### Keyboard

- Every interactive element is reachable and operable by keyboard.
- Visible `:focus-visible` outline: 3px solid primary purple with 2px offset;
  inputs also get a soft purple focus ring.
- Skip link appears on first Tab press.
- Mobile menu closes on Escape and returns focus behavior is predictable.
- Modal traps initial focus, closes on Escape, and restores focus to trigger.

### Names, states & feedback

- Decorative icons and illustrations (`GlowIcon` SVG components) use
  `aria-hidden="true"`; meaningful icons carry accessible labels or `title`.
- Active nav links expose `aria-current="page"`; toggle buttons expose
  `aria-expanded` / `aria-pressed`.
- Errors use `role="alert"`; success/status content uses `role="status"` or
  `aria-live="polite"`.
- Form errors are programmatically associated or announced and also provide
  visible text; colour is never the only cue.
- Loading buttons keep an accessible name (spinner is `aria-hidden`) and are
  disabled to prevent double submissions.

### Contrast & motion

- Body text uses `#4A5568` on white/canvas (≥ 7:1); muted metadata `#6B7280`
  on white remains ≥ 4.5:1 for normal text at used sizes.
- Primary buttons use the darker purple→magenta gradient (white text contrast
  passes AA); avoid using `--color-pink` alone behind body text.
- Placeholder text may be lower contrast by nature but never replaces a visible
  label.
- `prefers-reduced-motion: reduce` disables smooth scrolling and collapses
  animation/transition durations to near zero globally.

### Responsive & zoom

- Layout remains usable at 320px width and at 200% browser zoom.
- No horizontal scrolling (`scrollWidth <= innerWidth`) at 390px, 768px and
  1440px in verification.
- Touch targets meet ≥44×44px on mobile controls.

---

## 7. Content & Tone Guidelines

- Headings describe the benefit or action: "Your analysis, made clear",
  "Find products that fit your skin".
- Helper text sets expectations without jargon: explain what a photo is for,
  what data is used for, and what the AI can and cannot do.
- Always include a gentle medical disclaimer on educational/AI pages: guidance
  is educational and not a diagnosis or substitute for professional care.
- Loading and empty states should tell the user what to do next rather than
  simply stating "No data".
- Keep sentence case for buttons and labels; uppercase is reserved for
  eyebrows/metadata with letter-spacing.

---

## 8. Implementation Map

| Concern | Location |
| --- | --- |
| Tokens | `Frontend/src/styles/tokens.css` |
| Global reset, utilities, shared components, nav, footer, auth shell, responsive rules | `Frontend/src/styles.css` |
| Entry point importing tokens + global styles | `Frontend/src/main.jsx` |
| App shell: skip link, `<main>`, all routes | `Frontend/src/App.jsx` |
| Route guards | `Frontend/src/Routes/PrivateRoute.jsx`, `DoctorPrivateRoute.jsx`, `ChatPrivateRoute.jsx` |
| Brand sparkle, icon family & product glyphs | `Frontend/src/components/GlowIcon.jsx` |
| Reusable modal | `Frontend/src/components/Modal.jsx` |
| Navbar / Footer | `Frontend/src/components/Navbar.jsx`, `Footer.jsx` |
| Homepage | `Frontend/src/components/Herosection.jsx`, `HeroSection.css` |
| AI consultation | `Frontend/src/components/AIConsultation.jsx`, `AIConsultation.css` |
| Auth pages | `Frontend/src/pages/Login.jsx` (+ `Login.css`), `RegisterWithOTP.jsx`, `VerifyOTP.jsx`, `DoctorLogin.jsx`, `Frontend/src/components/OTPVerification.jsx` |
| Dashboard & Profile | `Frontend/src/pages/Dashboard.jsx` + `Dashboard.css`, `Profile.jsx` + `Profile.css` |
| About & Products | `Frontend/src/pages/About.jsx`, `Products.jsx`, `ContentPages.css` |
| Consultation booking | `Frontend/src/pages/Consultation.jsx` + `Consultation.css` |
| Doctor dashboard | `Frontend/src/pages/DoctorDashboard.jsx` + `DoctorDashboard.css` |
| Chat | `Frontend/src/pages/ChatPage.jsx` + `ChatPage.css` |
| Font loading, meta, favicon | `Frontend/index.html`, `Frontend/public/favicon.svg` |

### CSS conventions

1. **Tokens first** — no raw brand hexes in new component CSS; add a token if a
   new shade is genuinely required.
2. **Scope page CSS** under a page root class (`.dashboard-page`,
   `.profile-page`, `.chat-page`, `.auth-shell`, etc.). Never write global
   selectors for `h1`, `p`, `button`, `body` or `input` in page stylesheets.
3. **Mobile-last overrides** — start from the shared desktop-friendly rules and
   add `max-width` media queries per breakpoint table.
4. **Reuse shared classes** — `.card`, `.btn`, `.form-*`, `.alert`, `.empty-state`,
   `.loading-state`, `.page-hero`, `.eyebrow`, `.badge`, `.chip` before creating
   page-specific variants.
5. **State completeness** — any new data view ships with loading, empty, error
   and focus states.

---

## 9. Quality Verification

Before considering a frontend change complete:

- `cd Frontend && npm run build` succeeds with no errors.
- Playwright/Chromium audit (mock APIs at `localhost:5000`, `5003`, `5004`)
  checks every route at desktop (1440×900), tablet (768×1024) and mobile
  (390×844):
  - zero horizontal overflow
  - no unlabeled buttons, links or form controls
  - no missing `alt` attributes or duplicate IDs
  - no uncaught page errors or unexpected console errors
- Interaction checks cover: skip link focus, mobile nav open/Escape/route-close,
  register → OTP → login, product filtering + empty state, AI consultation
  validation, dashboard image preview modal + Escape, skin analysis result and
  history update, product recommendation, routine checklist toggle, manual
  climate, profile update toast, consultation booking navigation, doctor
  dashboard profile/consultations, doctor chat room loading and message sending.
- `impeccable detect --json Frontend/src Frontend/index.html` reports no
  findings (no gradient text, no accent stripes, no glyph hacks).
- `npm run lint` has no errors in app source (the standalone
  `scripts/validateProducts.js` script still uses Node `process` without an ESLint
  env declaration).
- Manual visual review confirms brand identity: Poppins, lavender/soft-pink
  atmosphere, white rounded cards, purple→magenta primary actions, "Glow with
  AI", no dark AI theme, no palette drift.

### Tooling note

The Impeccable design skill is installed globally at
`~/.config/opencode/skills/impeccable` and used for this refinement pass
(`impeccable context`, `detect` and its craft/polish guidance). This system
keeps the repository's original V1 identity and WCAG 2.2 accessibility
practices. All checks above were run with the local Vite production build and
headless Chromium via `playwright-core` (27 route/viewport screenshots, 20
interaction checks, zero overflow/a11y/console errors).
