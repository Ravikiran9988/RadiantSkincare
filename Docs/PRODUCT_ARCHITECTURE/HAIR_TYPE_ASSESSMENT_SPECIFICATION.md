# Hair Type Assessment Specification

**Route:** `/haircare/assessment` (`Frontend/src/pages/HairTypeAssessment.jsx`) + education/questionnaire at `/haircare`  
**Access:** Open to **Guests** (temporary `sessionStorage`) and **Verified Users**

## Multi-Attribute Manual Assessment (6 Independent Attributes)
1. **Curl pattern:** Type 1 Straight, Type 2 Wavy, Type 3 Curly, Type 4 Coily, Uncertain / Mixed.
2. **Strand thickness:** Fine, Medium, Coarse, Uncertain.
3. **Hair density (non-clinical):** Low, Medium, High, Uncertain (scalp visibility guide).
4. **Hair porosity:** Low, Medium, High, Uncertain (wetting/drying/absorption guide — explicitly notes the water-float test is **not** definitive).
5. **Scalp type:** Normal, Oily, Dry, Sensitive tendency, Uncertain.
6. **Hair condition observations:** Healthy-looking, Dryness, Frizz, Breakage observations, Damage appearance, Easy to tangle.

## Honest AI Status
- No validated hair-vision AI model is currently connected in this build.
- RadiantSkincare does **not** pretend a single photograph can determine porosity, strand thickness, hair density, or scalp condition.
- Hair profile remains strictly independent from skin type.
