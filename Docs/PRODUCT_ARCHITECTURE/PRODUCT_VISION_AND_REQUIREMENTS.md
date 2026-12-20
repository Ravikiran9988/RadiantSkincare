# RadiantSkincare — Product Vision & Requirements

> **Status:** `BLUEPRINT` (Prompt 1 Architecture) | **Baseline Verified:** 2026-12-20 (`34115677`, Neon PostgreSQL `16.16`)  
> **Brand Tagline:** *"Glow with AI"* · **Hero Headline:** *"Care made simple"*  
> **Positioning:** *"Understand your skin. Care for your hair. Build your beauty routine."*

## 1. Product Vision

RadiantSkincare is a modular, beginner-friendly **personal skincare, haircare, and beauty companion** helping users understand their skin and hair, decode cosmetic ingredients, organize daily routines, track personal observations, learn step by step, and ask everyday questions via a grounded educational AI Assistant.

## 2. Strict Product Exclusions (Non-Negotiable)

- No medical diagnosis, clinical claims, or cancer/disease detection.
- No doctor consultations, telehealth booking, doctor-patient chat, or clinic management.
- No online cosmetics store, shopping cart, checkout, payments, or manufacturing.
- No fabricated skin/hair scores, fake product prices, fake brands, or invented user history.

## 3. Target Access Model (3 Top-Level Roles)

| Role | Entry | Summary |
|---|---|---|
| **`guest`** | "Continue as Guest" + username (server-issued temporary session) | Browse public Skin/Hair/Product/Ingredient/Learning content and limited educational previews. Zero permanent personal records or admin access. |
| **`user`** | Email registration + 6-digit OTP verification | Full personal workspaces: Skin Care, Hair Care, Routine Studio, My Shelf, Personal Care Planner, Journal & Progress, Learning Hub progress, AI Assistant, Profile, export & deletion. |
| **`admin`** | Securely provisioned via CLI (`bootstrapSuperAdmin.js`) or authorized Admin | Full administrative portal: user management, guest-session monitoring, roles/permissions, catalog/ingredient/content CMS, routine templates, notifications, AI config, analytics, audit logs, system health, settings & feature flags. |

*(Note on current codebase: Existing implementation also distinguishes `admin` and `super_admin` roles with granular `adminPermissions[]`. Prompt 3 unifies the top-level role model into `guest | user | admin` with granular permission flags preserving super-admin protections.)*

## 4. Independent Application Modules (11 Workspaces)

1. **Skin Care** (overview, dashboard, profile, AI-assisted analysis, goals, AM/PM routines, patch tests, journal)
2. **Hair Care** (overview, dashboard, profile, manual assessment, wash-day planner, scalp/porosity education, goals)
3. **Product Explorer** (`132` validated formulation references + `8` essentials; search, filter, compare, bookmark)
4. **Ingredient Intelligence** (`52` curated ingredients, `22` compatibility rules, INCI decoder, cautions)
5. **Routine Studio** (multiple named AM/PM/haircare/custom routines, step ordering, templates, completion logs)
6. **My Shelf** (personal inventory, open date, printed expiry vs PAO estimation, patch tests, routine links)
7. **Journal & Progress** (skin/hair diary, daily check-ins, goals, product experiences, descriptive charts, CSV/JSON export)
8. **Personal Care Planner** (combined skin + hair calendar, schedules, reminders, upcoming tasks)
9. **Learning Hub** (dedicated Skincare Academy, Haircare Academy, Ingredient School, courses, quizzes, bookmarks, progress)
10. **AI Assistant** (grounded RAG over curated knowledge + consented personal context, safety guards, confirmed actions)
11. **Admin Portal** (RBAC, users, guest sessions, CMS, catalog, ingredients, templates, analytics, audit logs, settings, system health)

## 5. Non-Functional Requirements

- **Identity:** Preserve V1 design system (`Poppins`, lavender/soft-pink/blush washes, purple-to-magenta gradient, `GlowIcon`, light mode default, `"Glow with AI"` + `"Care made simple"`).
- **Database:** Neon PostgreSQL 16 (`DATABASE_URL` pooled runtime, `DATABASE_URL_UNPOOLED` direct migrations).
- **Accessibility:** WCAG 2.2 AA target (semantic HTML, keyboard nav, focus traps, contrast ≥ 4.5:1, plain-language jargon helpers).
- **Privacy & Security:** Explicit photo consent, `SKIN_IMAGE_RETENTION_DAYS=0` default, backend RBAC + ownership checks, parameterized SQL, data export & cascading deletion.
