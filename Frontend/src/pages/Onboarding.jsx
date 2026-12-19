import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { getCurrentUser, saveOnboarding } from '../services/api.js';
import '../styles.css';

const FOCUS_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare (coming soon)' },
  { id: 'ingredients', label: 'Ingredient clarity' },
  { id: 'routines', label: 'Daily routines' },
];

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
            Public browsing (home, products, about) never requires an account. Detailed skin and hair
            profiles will expand in upcoming updates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
