# Skin Type Assessment Specification

**Route:** `/skin/assessment` (`Frontend/src/pages/SkinTypeAssessment.jsx`) + AI screening at `/ai-consultation`  
**Access:** Open to **Guests** (temporary `sessionStorage`) and **Verified Users**

## Dual Methods
1. **Guided Manual Skin Assessment (available immediately for Guests & Users):**
   - Gentle post-cleansing 30–60 min observation guide (stops if uncomfortable).
   - Evaluates post-cleanse feel, T-zone shine, cheek dryness, visible flaking, optional blotting-paper check.
   - Tracks **sensitivity tendency separately** from skin type (never a mutually exclusive type).
   - Returns transparent reasoning (`Normal`, `Oily`, `Dry`, `Combination`, `Uncertain / Mixed`) with **no arbitrary skin-health score**.
   - Users can review or override their result before confirming.
2. **AI-Assisted Skin Assessment (`/ai-consultation`):**
   - Consent-gated facial photo upload backed by `Backend/routes/ai.js` for visible characteristics only.
   - Never claims a single photo measures underlying sebum production, hydration, or sensitivity without user-reported answers.
   - Never diagnoses acne, eczema, cancer, or medical conditions.
