# Navigation Structure

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Primary Navbar (`Frontend/src/components/Navbar.jsx`)

| Item | Target Route | Visibility | Auth Behavior |
|---|---|---|---|
| Logo (`RadiantSkincare`) | `/` | Always | Public |
| `Home` | `/` | Always | Public |
| `AI Consultation` | `/ai-consultation` | Always | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| `Products` | `/products` | Always | Public (Add-to-Routine prompts auth modal if logged out; links to `/intelligence`) |
| `Product Intel` | `/intelligence` | Always | Public (`optionalAuth` explorer, analyzer, compatibility, compare; Saved tab & Save actions require sign-in) |
| `Haircare` | `/haircare` | Always | Public (education + guest preview; auth enables saving `HairProfile` & recommendations) |
| `Dashboard` | `/dashboard` | Always | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| `My Routine` | `/routines` | Signed-in main nav | Protected via `PrivateRoute` (Today, Builder, Calendar, My Products, Patch Tests, Reminders & History) |
| `Skincare Plan` | `/skincare-plan` | Signed-in account menu | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| `Beauty Journal` | `/journal` | Signed-in account menu | Protected via `PrivateRoute` (Journal, Check-in, Goals, Product Experiences, Progress Insights) |
| `Profile` | `/profile` | Signed-in only | Protected via `PrivateRoute` |
| `About` | `/about` | Always | Public |
| `Hi, {username}` | `/dashboard` | Signed-in only | Button |
| `Logout` | `/` (clears session) | Signed-in only | Clears `token`, `isLoggedIn`, `username` |
| `Login` / `Register` | `/login`, `/register` | Signed-out only | Public |

- Initializes `user` synchronously from `localStorage` (`token`, `isLoggedIn`, `username`) to prevent UI flicker, then verifies via `GET /api/user/me`.
- Listens to `storage` and custom `profileUpdated` events.

## Footer (`Frontend/src/components/Footer.jsx`)

- **Explore:** `/`, `/ai-consultation`, `/products`, `/about`.
- **Support:** `/dashboard`, `/profile`.
- **Socials:** Generic placeholder URLs (`facebook.com`, `instagram.com`, `twitter.com`) — update when official handles exist.

## Verified Navigation Issues to Fix (`CURRENT`)

1. `Herosection.jsx:12` links **"AI Skin Analysis"** feature card to `/dashboard` while `L28` links **"Weather-Aware Routines"** to `/ai-consultation` — **swapped** relative to where each dedicated experience lives.
2. `Herosection.jsx:363-368` links featured product cards to `/products` with no pre-selected `location.state`.
3. `App.jsx:30` comment `{/* Public Routes */}` incorrectly sits above protected `/onboarding` and `/ai-consultation`.
4. `Products.jsx` filter state is not synced to URL query params (`RS-057`).

## Planned Navigation Additions (`PLANNED`)

- Haircare (`/haircare`), Ingredients (`/ingredients`), Product Shelf (`/shelf`), Beauty Journal (`/journal`), Learning Hub (`/learn`), AI Beauty Assistant (`/assistant`), Admin Console (`/admin` — role-gated).
