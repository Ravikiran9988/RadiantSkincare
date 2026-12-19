# UI / UX Guidelines

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Core Interaction Principles

1. **Always Communicate State Clearly:**
   - **Loading:** Use `.loading-state` with `.spinner` and `role="status"` (currently missing on `Dashboard.jsx:458,623`).
   - **Empty:** Use `.empty-state` with `.empty-state-icon` and an actionable next step (currently plain `<p className="empty-text">` on `Dashboard.jsx:460,802`).
   - **Error:** Use `.alert.alert-error` with `<Icon name="alert" />` and `role="alert"`.
   - **Success / Info:** Use `.alert.alert-success` / `.alert.alert-info` with `role="status"`.
2. **No Bare Non-Semantic Click Targets:** Always use `<button>` or `<Link>` (never `<div onClick>` or `<img onClick>` — fix `Dashboard.jsx:558-563`).
3. **Consistent Iconography (No Emoji/Unicode Glyphs):** Always render SVG icons via `GlowIcon.jsx` rather than raw Unicode characters (fix `⚠️` at `AIConsultation.jsx:364`, `Dashboard.jsx:600` and `✕` at `Dashboard.jsx:481`).
4. **Honest Framing:** Always label illustrative preview examples (`"Illustrative example"` on `Herosection.jsx:313`), never show fake confidence scores as real user history, and pair every AI output with non-diagnostic notices.
5. **Avoid Heavy Glassmorphism:** Keep `backdrop-filter: blur()` subtle (used only on `.eyebrow`, sticky `.navbar`, `.products-filters`, and hero pills).
6. **Eliminate Inline Layout Styles:** Prefer reusable classes in `styles.css` or page stylesheets over inline `style={{...}}` (currently 29 in `Products.jsx`, 24 in `Dashboard.jsx`, 13 in `AIConsultation.jsx`).
7. **Single-Source Counts:** Always interpolate `catalogProducts.length` instead of hardcoding `"132"` (`AIConsultation.jsx:418`, `Dashboard.jsx:412,691`).
8. **Preserve V1 Identity:** Never introduce dark-mode AI neon themes, glass walls, or substitute `Plus Jakarta Sans` for `Poppins`.
