# Navigation Specification (Prompt 4)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-20

| State | Primary Links | Actions |
|---|---|---|
| **Public** | `Skin Care` (`/skin`), `Hair Care` (`/haircare/overview`), `Products` (`/products`), `Ingredients` (`/intelligence`), `Learn` (`/discover`), `About` (`/about`) | `ThemeToggle`, `Sign in` (`/login`), `Get Started` (`/register`) |
| **Guest** | `Guest Hub` (`/guest/dashboard`), `Skin Care` (`/skin`), `Hair Care` (`/haircare/overview`), `Products`, `Learn` | `ThemeToggle`, `Guest: <name>`, `Upgrade` (`/register`) |
| **Verified User / Admin** | `Skin Care` (`/skin/dashboard`), `Hair Care` (`/haircare/dashboard`), `Products`, `My Routine` (`/routines`), `Learn` | `ThemeToggle`, `Dashboard` (`/dashboard`), Avatar Menu (`Skincare Plan`, `Haircare Plan`, `Ingredients Guide`, `Beauty Journal`, `AI Assistant`, role-gated `Admin Console` / `Super-admin`, `My Profile`, `Sign out`) |

- **Keyboard:** Full Escape, ArrowUp/Down, Home/End support on account dropdown.
- **Mobile:** Responsive drawer toggling `#primary-navigation` with `aria-expanded` & focus restoration.
- **Authorization:** Navigation visibility is UX only; all backend RBAC checks remain authoritative.
