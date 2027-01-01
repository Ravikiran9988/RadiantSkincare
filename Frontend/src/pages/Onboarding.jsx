import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { getCurrentUser, saveOnboarding } from '../services/api.js';
import '../styles.css';

const FOCUS_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'ingredients', label: 'Ingredient clarity' },
  { id: 'routines', label: 'Daily routines' },
];

const SKIN_CONCERN_OPTIONS = [
  { id: 'acne', label: 'Breakouts' },
  { id: 'dryness', label: 'Dryness' },
  { id: 'oiliness', label: 'Oiliness' },
  { id: 'dark_spots', label: 'Dark spots' },
  { id: 'dullness', label: 'Dullness' },
  { id: 'redness', label: 'Redness' },
  { id: 'uneven_tone', label: 'Uneven tone' },
  { id: 'texture', label: 'Uneven texture' },
  { id: 'fine_lines', label: 'Fine lines' },
  { id: 'sensitivity', label: 'Sensitivity' },
];

const HAIR_CONCERN_OPTIONS = [
  { id: 'dryness', label: 'Dryness' },
  { id: 'frizz', label: 'Frizz' },
  { id: 'breakage', label: 'Breakage' },
  { id: 'damage', label: 'Damage' },
  { id: 'tangles', label: 'Tangles' },
  { id: 'oiliness', label: 'Oiliness' },
  { id: 'buildup', label: 'Product buildup' },
  { id: 'scalp_flaking', label: 'Scalp flaking' },
  { id: 'scalp_itchiness', label: 'Scalp discomfort / itchiness' },
  { id: 'shedding_appearance', label: 'Visible shedding' },
];

function toggleSelection(setter, value) {
  setter((previous) =>
    previous.includes(value)
      ? previous.filter((item) => item !== value)
      : [...previous, value]
  );
}

const Onboarding = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [focusAreas, setFocusAreas] = useState(['skincare']);
  const [routineComplexity, setRoutineComplexity] = useState('balanced');
  const [fragrancePreference, setFragrancePreference] = useState('no_preference');
  const [budgetRange, setBudgetRange] = useState('any');
  const [climatePreference, setClimatePreference] = useState('');
  const [selfReportedSkinType, setSelfReportedSkinType] = useState('');
  const [selfReportedSkinConcerns, setSelfReportedSkinConcerns] = useState([]);
  const [selfReportedHairPattern, setSelfReportedHairPattern] = useState('');
  const [selfReportedHairPorosity, setSelfReportedHairPorosity] = useState('');
  const [selfReportedScalpType, setSelfReportedScalpType] = useState('');
  const [selfReportedHairConcerns, setSelfReportedHairConcerns] = useState([]);
  const [aiConsentAcknowledged, setAiConsentAcknowledged] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const { data } = await getCurrentUser();
        if (!active) return;
        setDisplayName(data.preferences?.displayName || data.username || '');
        if (Array.isArray(data.preferences?.focusAreas) && data.preferences.focusAreas.length > 0) {
          setFocusAreas(data.preferences.focusAreas);
        }
        setRoutineComplexity(data.preferences?.routineComplexity || 'balanced');
        setFragrancePreference(data.preferences?.fragrancePreference || 'no_preference');
        setBudgetRange(data.preferences?.budgetRange || 'any');
        setClimatePreference(data.preferences?.climatePreference || '');
        setSelfReportedSkinType(data.preferences?.selfReportedSkinType || '');
        setSelfReportedSkinConcerns(Array.isArray(data.preferences?.selfReportedSkinConcerns) ? data.preferences.selfReportedSkinConcerns : []);
        setSelfReportedHairPattern(data.preferences?.selfReportedHairPattern || '');
        setSelfReportedHairPorosity(data.preferences?.selfReportedHairPorosity || '');
        setSelfReportedScalpType(data.preferences?.selfReportedScalpType || '');
        setSelfReportedHairConcerns(Array.isArray(data.preferences?.selfReportedHairConcerns) ? data.preferences.selfReportedHairConcerns : []);
        setAiConsentAcknowledged(Boolean(data.privacy?.aiConsentAcknowledged));
      } catch {
        // Keep editable defaults if initial fetch fails
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const toggleFocus = (id) => {
    setFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveOnboarding({
        skip: false,
        preferences: {
          displayName: displayName.trim(),
          focusAreas,
          routineComplexity,
          fragrancePreference,
          budgetRange,
          climatePreference,
          selfReportedSkinType,
          selfReportedSkinConcerns,
          selfReportedHairPattern,
          selfReportedHairPorosity,
          selfReportedScalpType,
          selfReportedHairConcerns,
        },
        privacy: { aiConsentAcknowledged },
      });
      toast.success('Preferences saved! Welcome to Radiant Skincare.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your preferences right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    setSaving(true);
    try {
      await saveOnboarding({ skip: true });
    } catch {
      // Allow moving forward even if skip call fails
    } finally {
      setSaving(false);
      navigate('/dashboard', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="auth-shell">
        <div className="auth-card loading-state" role="status">
          <span className="spinner" aria-hidden="true" />
          Preparing your welcome setup…
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card--wide">
        <div className="auth-header">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Welcome setup (optional)
          </span>
          <h1>Personalize your companion</h1>
          <p>
            Share a few general beauty preferences so we can tailor future guidance. You can skip this
            step or change it anytime in Profile settings.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-field">
            <label className="form-label" htmlFor="onboarding-display-name">
              Preferred display name
            </label>
            <input
              id="onboarding-display-name"
              type="text"
              className="form-input"
              placeholder="How should we greet you?"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="form-field" role="group" aria-labelledby="onboarding-focus-label">
            <span id="onboarding-focus-label" className="form-label">
              What are you most interested in?
            </span>
            <div className="filter-chips">
              {FOCUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="chip"
                  aria-pressed={focusAreas.includes(opt.id)}
                  onClick={() => toggleFocus(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <section
            className="onboarding-care-section"
            aria-labelledby="onboarding-care-profile-title"
            style={{ display: 'grid', gap: '1rem', padding: '1rem', border: '1px solid rgba(107, 70, 193, 0.14)', borderRadius: '14px', background: 'linear-gradient(135deg, #ffffff 0%, #faf7ff 70%, #fdf5fb 100%)' }}
          >
            <div className="form-field">
              <h2 id="onboarding-care-profile-title" style={{ margin: 0, fontSize: '1.08rem' }}>Skin &amp; Hair Starting Point</h2>
              <p className="form-hint" style={{ margin: '0.2rem 0 0' }}>
                Optional self-reported details are saved as starting notes. They are not diagnoses and do not replace formal assessments.
              </p>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="onboarding-skin-type">How would you describe your skin type?</label>
              <select id="onboarding-skin-type" className="form-select" value={selfReportedSkinType} onChange={(e) => setSelfReportedSkinType(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="not_sure">Not sure yet</option>
                <option value="normal">Normal / balanced</option>
                <option value="dry">Dry</option>
                <option value="oily">Oily</option>
                <option value="combination">Combination</option>
                <option value="sensitive">Sensitive</option>
              </select>
            </div>

            <div className="form-field" role="group" aria-labelledby="onboarding-skin-concerns-label">
              <span id="onboarding-skin-concerns-label" className="form-label">What would you like to focus on? (Choose any)</span>
              <div className="filter-chips">
                {SKIN_CONCERN_OPTIONS.map((option) => (
                  <button key={option.id} type="button" className="chip" aria-pressed={selfReportedSkinConcerns.includes(option.id)} onClick={() => toggleSelection(setSelfReportedSkinConcerns, option.id)}>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="onboarding-hair-pattern">Which best describes your hair pattern?</label>
              <select id="onboarding-hair-pattern" className="form-select" value={selfReportedHairPattern} onChange={(e) => setSelfReportedHairPattern(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="not_sure">Not sure yet</option>
                <option value="straight">Straight</option>
                <option value="wavy">Wavy</option>
                <option value="curly">Curly</option>
                <option value="coily">Coily</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="onboarding-hair-porosity">Do you know your hair porosity?</label>
              <select id="onboarding-hair-porosity" className="form-select" value={selfReportedHairPorosity} onChange={(e) => setSelfReportedHairPorosity(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="not_sure">Not sure yet</option>
                <option value="low">Low</option>
                <option value="medium">Medium / normal</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="onboarding-scalp-type">How does your scalp usually feel?</label>
              <select id="onboarding-scalp-type" className="form-select" value={selfReportedScalpType} onChange={(e) => setSelfReportedScalpType(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="not_sure">Not sure yet</option>
                <option value="normal">Balanced</option>
                <option value="dry">Dry</option>
                <option value="oily">Oily</option>
                <option value="combination">Combination</option>
                <option value="sensitive">Sensitive</option>
              </select>
            </div>

            <div className="form-field" role="group" aria-labelledby="onboarding-hair-concerns-label">
              <span id="onboarding-hair-concerns-label" className="form-label">What hair or scalp topics matter to you? (Choose any)</span>
              <div className="filter-chips">
                {HAIR_CONCERN_OPTIONS.map((option) => (
                  <button key={option.id} type="button" className="chip" aria-pressed={selfReportedHairConcerns.includes(option.id)} onClick={() => toggleSelection(setSelfReportedHairConcerns, option.id)}>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="form-field">
            <label className="form-label" htmlFor="onboarding-complexity">
              Preferred routine length
            </label>
            <select
              id="onboarding-complexity"
              className="form-select"
              value={routineComplexity}
              onChange={(e) => setRoutineComplexity(e.target.value)}
            >
              <option value="minimal">Minimal (2–3 steps)</option>
              <option value="balanced">Balanced (3–5 steps)</option>
              <option value="detailed">Detailed (5+ steps)</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="onboarding-fragrance">
              Fragrance preference
            </label>
            <select
              id="onboarding-fragrance"
              className="form-select"
              value={fragrancePreference}
              onChange={(e) => setFragrancePreference(e.target.value)}
            >
              <option value="no_preference">No preference</option>
              <option value="fragrance_free">Prefer fragrance-free options</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="onboarding-budget">
              Typical product budget preference
            </label>
            <select
              id="onboarding-budget"
              className="form-select"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
            >
              <option value="any">Any budget</option>
              <option value="budget">Budget-friendly</option>
              <option value="mid_range">Mid-range</option>
              <option value="premium">Premium</option>
            </select>
            <p className="form-hint">
              Radiant Skincare recommends third-party categories and never sells products.
            </p>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="onboarding-climate">
              Typical local climate (optional)
            </label>
            <select
              id="onboarding-climate"
              className="form-select"
              value={climatePreference}
              onChange={(e) => setClimatePreference(e.target.value)}
            >
              <option value="">Not specified</option>
              <option value="humid">Humid</option>
              <option value="dry">Dry</option>
              <option value="sunny">Sunny / High UV</option>
              <option value="cold">Cold</option>
              <option value="mild">Mild / Balanced</option>
            </select>
          </div>

          <label className="checkbox-field" htmlFor="onboarding-ai-consent">
            <input
              id="onboarding-ai-consent"
              type="checkbox"
              checked={aiConsentAcknowledged}
              onChange={(e) => setAiConsentAcknowledged(e.target.checked)}
            />
            <span>
              I understand AI screening is educational only (not medical advice or diagnosis).
            </span>
          </label>

          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? 'Saving…' : 'Save & Continue to Dashboard'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={saving}
            onClick={handleSkip}
          >
            Skip for now
          </button>
        </form>

        <div className="auth-footer">
          <p className="form-hint">
            Public browsing (home, products, about) never requires an account. You can refine these
            starting preferences later in Profile settings or complete the separate skin and hair assessments.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
