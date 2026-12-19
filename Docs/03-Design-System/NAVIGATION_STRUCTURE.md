# Navigation Structure

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Primary Navbar (`Frontend/src/components/Navbar.jsx`)

| Item | Target Route | Visibility | Auth Behavior |
|---|---|---|---|
| Logo (`RadiantSkincare`) | `/` | Always | Public |
| `Home` | `/` | Always | Public |
| `Skin Analysis` (renamed from "AI Consultation"; route unchanged) | `/ai-consultation` | Always | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| `Products` | `/products` | Always | Public (Add-to-Routine prompts auth modal if logged out; links to `/intelligence`) |
| `Product Intel` | `/intelligence` | Always | Public (`optionalAuth` explorer, analyzer, compatibility, compare; Saved tab & Save actions require sign-in) |
| `Haircare` | `/haircare` | Always | Public (education + guest preview; auth enables saving `HairProfile` & recommendations) |
| `Discover` | `/discover` | Always | Public (`optionalAuth` daily tip, feed, Ingredient Spotlights, challenges; auth unlocks Save, Dismiss, Join & Achievements) |
| `My Routine` | `/routines` | Signed-in main nav | Protected via `PrivateRoute` (Today, Builder, Calendar, My Products, Patch Tests, Reminders & History) |
| `About` | `/about` | Guest only | Public |
| `Dashboard` (compact primary button) | `/dashboard` | Signed-in only | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| Profile avatar (gradient circle; real image only when the API supplies a safe http(s)/root-relative URL, else initials or user icon) | Account dropdown | Signed-in only | Semantic `<button>` with `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` |
| → `Skincare Plan` | `/skincare-plan` | Signed-in (account menu) | Protected via `PrivateRoute` → redirects to `/login` (`state.from`) |
| → `Beauty Journal` | `/journal` | Signed-in (account menu) | Protected via `PrivateRoute` |
| → `AI Assistant` | `/assistant` | Public route (signed-in account menu shortcut) | Guests get stateless public RAG chat; signed-in users get persistent conversations, profile-aware context & confirmed actions |
| → `Admin Console` | `/admin` | `admin` / `super_admin` (account menu) | Protected via `PrivateRoute` + live backend RBAC (`requirePermission`) |
| → `Super-admin` | `/super-admin` | `super_admin` (account menu) | Protected via `PrivateRoute` + live backend `requireRole('super_admin')` |
| → `My Profile` | `/profile` | Signed-in (account menu) | Protected via `PrivateRoute` |
| → `Sign out` | `/` (clears session) | Signed-in (account menu) | `POST /api/logout` with current token, then clears `token`, `isLoggedIn`, `username` |
| `Sign in` | `/login` | Guest only | Public |
| `Sign up` | `/register` | Guest only | Public |

- Initializes `user` synchronously from `localStorage` (`token`, `isLoggedIn`, `username`); JWT expiry is checked via `utils/navbarUi.js` so an expired token never renders authenticated navigation; then verifies via `GET /api/user/me`.
- Reacts immediately to `storage`, `profileUpdated`, and `auth:expired` events - login/logout update the navbar without a manual refresh; a JWT-expiry timer and the axios 401 interceptor both call `clearAuthSession({ expired: true })`.
- Transient network errors on `/api/user/me` keep the cached user while the JWT is valid; 401/403/404 clear the session.
- `Sign out` clears the authenticated UI first, then awaits `POST /api/logout` token revocation, and redirects to `/`.
- Account dropdown closes on outside click, route change, and `Escape` (focus returns to the avatar trigger); ArrowUp/ArrowDown/Home/End move between `role="menuitem"` entries.
- No dedicated "Account Settings" route exists - `/profile` (`My Profile`) hosts account settings, so no separate dropdown entry was added (no fabricated routes).

## Footer (`Frontend/src/components/Footer.jsx`)

- **Explore:** `/`, `/ai-consultation`, `/products`, `/about`.
- **Support:** `/dashboard`, `/profile`.
- **Socials:** Generic placeholder URLs (`facebook.com`, `instagram.com`, `twitter.com`) - update when official handles exist.

## Verified Navigation Issues to Fix (`CURRENT`)

1. `Herosection.jsx:12` links **"AI Skin Analysis"** feature card to `/dashboard` while `L28` links **"Weather-Aware Routines"** to `/ai-consultation` - **swapped** relative to where each dedicated experience lives.
2. `Herosection.jsx:363-368` links featured product cards to `/products` with no pre-selected `location.state`.
3. `App.jsx:30` comment `{/* Public Routes */}` incorrectly sits above protected `/onboarding` and `/ai-consultation`.
4. `Products.jsx` filter state is not synced to URL query params (`RS-057`).

## Planned Navigation Additions (`PLANNED`)

- Ingredients (`/ingredients`), Product Shelf (`/shelf`), Learning Hub (`/learn`), AI Beauty Assistant (`/assistant`), Admin Console (`/admin` - role-gated).
