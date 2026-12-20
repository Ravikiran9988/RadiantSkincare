# Information Architecture & Navigation Design

> **Status:** `BLUEPRINT` (Prompt 4 implementation spec) | **Last Verified:** 2026-12-20

## 1. Public Navigation (Before Login)

- **Brand:** RadiantSkincare logo (`/` — *Glow with AI. Care made simple.*)
- **Primary links:**
  - `Skin Care` → `/skin` (overview)
  - `Hair Care` → `/haircare` (overview)
  - `Explore` ▾ dropdown:
    - Product Explorer → `/products`
    - Ingredient Intelligence → `/intelligence`
    - Routine Studio overview → `/routines/overview`
  - `Learn` → `/discover` (public Learning Hub overview)
  - `About` → `/about`
- **Actions:** `Sign In` (`/login`) · `Get Started` (`/register`) · `Explore as Guest` (`/guest`)

## 2. Guest Navigation (Temporary Session)

Compact indicator badge: `Guest: <username>` + subtle `Create Account` CTA.
- `Guest Dashboard` (`/guest/dashboard`)
- `Skin Care` · `Hair Care` · `Explore` (Products, Ingredients, Example Routines) · `Learn`
- Locked personal actions show a clear, calm explanation modal linking to `/register`.

## 3. Verified User Navigation (After OTP Login)

- `Dashboard` (`/dashboard`)
- `Skin Care` ▾: Skin Overview · Skin Dashboard · Skin Analysis (`/ai-consultation`) · Skin Profile · Skin Goals
- `Hair Care` ▾: Hair Overview · Hair Dashboard (`/haircare`) · Hair Analysis · Hair Profile · Haircare Plan (`/haircare-plan`)
- `Explore` ▾: Product Explorer (`/products`) · Ingredient Intelligence (`/intelligence`)
- `My Care` ▾: Routine Studio (`/routines`) · My Shelf (`/routines?tab=shelf`) · Personal Care Planner (`/planner`) · Journal & Progress (`/journal`)
- `Learning Hub` (`/learn` / `/discover`)
- `AI Assistant` (`/assistant`)
- `Notifications` bell icon (`/notifications`)
- `Profile` avatar menu: My Profile (`/profile`) · Account Settings · Privacy & Security · *(Admin Portal if `role === 'admin'`)* · Sign Out

**Mobile:** Accessible drawer with expandable section groups, visible active state, Escape-to-close, focus restoration.

## 4. Admin Navigation (Separate Control Plane — `/admin`)

- Admin Dashboard (`/admin`)
- Users (`/admin/users`) & Guest Sessions (`/admin/guests`)
- Roles & Permissions (`/admin/roles`)
- Products (`/admin/products`) · Ingredients (`/admin/ingredients`)
- Skin & Hair Content · Routine Templates · Learning CMS
- Notifications · AI Configuration · Analytics · Audit Logs · System Health · Application Settings

*(Server-side authorization guards every `/api/admin/*` route regardless of frontend menu visibility.)*
