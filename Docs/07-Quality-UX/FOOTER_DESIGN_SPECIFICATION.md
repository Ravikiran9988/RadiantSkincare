# Footer Design Specification

**Component:** `Frontend/src/components/Footer.jsx`  
**Attribute:** `data-footer-variant="public | guest | user | admin"`

## Variants
- **Public (`public`):** Full branded footer (`Glow with AI`, Platform links, Account & Info links, copyright, non-medical disclaimer).
- **Guest (`guest`):** Simplified public module links, Learning Hub, Privacy & Safety, and Upgrade Account.
- **Verified User (`user`):** Compact workspace shortcuts (`Skin Care`, `Hair Care`, `Routine Studio`, `My Shelf`, `Planner`, `Progress`, `Learning Hub`, `Privacy & Profile`).
- **Admin (`admin`):** Minimal operational footer (`RadiantSkincare Administration · Glow with AI · Operational & audited access only`).

## Integrity Rules
- Single shared component mounted in `App.jsx` — no duplicated or nested footers.
- Zero placeholder social links, fabricated contact info, or non-existent legal routes.
- Uses existing theme tokens for light and dark mode compatibility.
