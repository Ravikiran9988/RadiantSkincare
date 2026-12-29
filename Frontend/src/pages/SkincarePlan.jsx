import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import SkincareStepCard from '../components/SkincareStepCard.jsx';
import SeasonalGuidancePanel from '../components/SeasonalGuidancePanel.jsx';
import BeginnerEducationAccordion from '../components/BeginnerEducationAccordion.jsx';
import {
  addSkincarePlanStep,
  fetchWeatherByCity,
  fetchWeatherByCoords,
  generateSkincarePlan,
  getSkincarePlan,
  getSkincareRoutineDraft,
  removeSkincarePlanStep,
  saveSkincarePlan,
  updateSkincarePlanPreferences,
} from '../services/api.js';
import './SkincarePlan.css';

function SkincarePlan() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasSavedPlan, setHasSavedPlan] = useState(false);
  const [plan, setPlan] = useState(null);
  const [isOutdated, setIsOutdated] = useState(false);
  const [outdatedReasons, setOutdatedReasons] = useState([]);
  const [profileOverview, setProfileOverview] = useState(null);
  const [allowedCategories, setAllowedCategories] = useState([
    'Cleanser',
    'Essence',
    'Serum',
    'Treatment',
    'Moisturizer',
    'Sunscreen',
    'Eye Care',
    'Body Care',
  ]);
  const [educationModules, setEducationModules] = useState([]);

  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [removingStepId, setRemovingStepId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Weather / Seasonal state
  const [liveWeather, setLiveWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  // Preference editing state
  const [prefsForm, setPrefsForm] = useState({
    planComplexity: 'balanced',
    includeOptionalActives: true,
    fragrancePreference: 'no_preference',
    budgetRange: 'any',
    climatePreference: '',
    exclusionsText: '',
  });

  // Add custom step state
  const [newStep, setNewStep] = useState({
    timeOfDay: 'PM',
    category: 'Serum',
    stepName: '',
    purpose: '',
  });
  const [addingStep, setAddingStep] = useState(false);

  // Task 06 draft preview state
  const [routineDraft, setRoutineDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);

  const syncPrefsForm = (planObj) => {
    const p = planObj?.preferences || {};
    setPrefsForm({
      planComplexity: p.planComplexity || 'balanced',
      includeOptionalActives: p.includeOptionalActives !== false,
      fragrancePreference: p.fragrancePreference || 'no_preference',
      budgetRange: p.budgetRange || 'any',
      climatePreference: p.climatePreference || '',
      exclusionsText: Array.isArray(p.exclusions) ? p.exclusions.join(', ') : '',
    });
  };

  const loadPlan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getSkincarePlan();
      setHasSavedPlan(Boolean(data.hasSavedPlan));
      setPlan(data.plan || null);
      setIsOutdated(Boolean(data.isOutdated));
      setOutdatedReasons(Array.isArray(data.outdatedReasons) ? data.outdatedReasons : []);
      setProfileOverview(data.profileOverview || null);
      if (Array.isArray(data.allowedCategories) && data.allowedCategories.length > 0) {
        setAllowedCategories(data.allowedCategories);
      }
      if (Array.isArray(data.beginnerEducation)) {
        setEducationModules(data.beginnerEducation);
      }
      if (data.plan) syncPrefsForm(data.plan);
      setHasUnsavedChanges(false);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your personalized skincare plan right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const parseExclusions = (text) =>
    String(text || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const buildPrefsPayload = () => ({
    planComplexity: prefsForm.planComplexity,
    includeOptionalActives: Boolean(prefsForm.includeOptionalActives),
    fragrancePreference: prefsForm.fragrancePreference,
    budgetRange: prefsForm.budgetRange,
    climatePreference: prefsForm.climatePreference,
    exclusions: parseExclusions(prefsForm.exclusionsText),
  });

  const handleRegenerate = async ({ save = false, weatherOverride = liveWeather, climateOverride = null } = {}) => {
    setRegenerating(true);
    setError('');
    try {
      const prefs = buildPrefsPayload();
      if (climateOverride !== null) prefs.climatePreference = climateOverride;
      const { data } = await generateSkincarePlan({
        preferences: prefs,
        weatherData: weatherOverride || undefined,
        save,
      });
      setPlan(data.plan || null);
      if (data.plan) syncPrefsForm(data.plan);
      if (Array.isArray(data.beginnerEducation)) setEducationModules(data.beginnerEducation);
      if (save) {
        setHasSavedPlan(true);
        setIsOutdated(false);
        setOutdatedReasons([]);
        setHasUnsavedChanges(false);
        toast.success('Updated and saved your skincare plan.');
      } else {
        setHasUnsavedChanges(true);
        toast.info('Generated fresh suggestions. Review and click Save Plan to keep them.');
      }
      setRoutineDraft(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not regenerate your skincare plan.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      const { data } = await saveSkincarePlan({
        preferences: buildPrefsPayload(),
        amSteps: plan.amSteps || [],
        pmSteps: plan.pmSteps || [],
        suggestedFocus: plan.suggestedFocus || [],
        profileSnapshot: plan.profileSnapshot || {},
        warnings: plan.warnings || [],
        conflicts: plan.conflicts || [],
        dataNotices: plan.dataNotices || [],
        educationalNotes: plan.educationalNotes || [],
        generatedAt: plan.generatedAt,
        weatherData: liveWeather || undefined,
      });
      setPlan(data.plan || plan);
      setHasSavedPlan(true);
      setIsOutdated(false);
      setOutdatedReasons([]);
      setHasUnsavedChanges(false);
      setRoutineDraft(null);
      toast.success('Your personalized skincare plan is saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save skincare plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePreferencesOnly = async () => {
    const prefs = buildPrefsPayload();
    if (!hasSavedPlan) {
      await handleRegenerate({ save: false });
      return;
    }
    setSaving(true);
    try {
      const { data } = await updateSkincarePlanPreferences(prefs);
      setPlan(data.plan || plan);
      toast.success('Preferences updated. Regenerate to refresh step recommendations.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update plan preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAlternative = (timeOfDay, stepId, alt) => {
    if (!plan || !alt) return;
    const field = timeOfDay === 'AM' ? 'amSteps' : 'pmSteps';
    const nextSteps = (plan[field] || []).map((step) => {
      if (step.stepId !== stepId) return step;
      const oldPrimary = step.suggestedProductId
        ? {
            productId: step.suggestedProductId,
            productName: step.suggestedProductName,
            productType: step.category,
            suitability: step.selectedSuitability || '',
            differenceNote: 'Previous selection for this step.',
            price: null,
            keyIngredients: step.selectedKeyIngredients || [],
            unavailableFields: step.unavailableFields || [],
          }
        : null;
      const remainingAlts = (step.alternatives || []).filter((a) => a.productId !== alt.productId);
      return {
        ...step,
        suggestedProductId: alt.productId,
        suggestedProductName: alt.productName,
        selectedProductUnavailable: false,
        selectedSuitability: alt.suitability || step.selectedSuitability,
        selectedKeyIngredients: alt.keyIngredients || [],
        alternatives: oldPrimary ? [oldPrimary, ...remainingAlts].slice(0, 3) : remainingAlts,
      };
    });
    setPlan({ ...plan, [field]: nextSteps });
    setHasUnsavedChanges(true);
    toast.info(`Selected ${alt.productName}. Click Save Plan to keep this change.`);
  };

  const handleRemoveOptionalStep = async (stepId, timeOfDay) => {
    if (!plan) return;
    if (!hasSavedPlan) {
      const field = timeOfDay === 'AM' ? 'amSteps' : 'pmSteps';
      const filtered = (plan[field] || [])
        .filter((s) => s.stepId !== stepId)
        .map((s, idx) => ({ ...s, order: idx + 1 }));
      setPlan({ ...plan, [field]: filtered });
      setHasUnsavedChanges(true);
      return;
    }

    setRemovingStepId(stepId);
    try {
      const { data } = await removeSkincarePlanStep(stepId);
      setPlan(data.plan || plan);
      toast.success('Removed optional step from saved plan.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove step.');
    } finally {
      setRemovingStepId(null);
    }
  };

  const handleAddStep = async (e) => {
    e.preventDefault();
    if (!newStep.stepName.trim()) return;
    if (!hasSavedPlan) {
      toast.info('Save your plan first before adding custom steps.');
      return;
    }
    setAddingStep(true);
    try {
      const { data } = await addSkincarePlanStep({
        timeOfDay: newStep.timeOfDay,
        category: newStep.category,
        stepName: newStep.stepName.trim(),
        purpose: newStep.purpose.trim(),
      });
      setPlan(data.plan || plan);
      setNewStep({ ...newStep, stepName: '', purpose: '' });
      if (Array.isArray(data.warnings) && data.warnings.length > 0) {
        toast.warning(data.warnings[0]);
      } else {
        toast.success('Added optional step to your saved plan.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add step.');
    } finally {
      setAddingStep(false);
    }
  };

  // Weather & Seasonal handlers
  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setWeatherError('Geolocation is not supported in this browser. Search a city or choose a climate manually.');
      return;
    }
    setWeatherLoading(true);
    setWeatherError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { data } = await fetchWeatherByCoords(coords.latitude, coords.longitude);
          setLiveWeather(data);
          await handleRegenerate({ save: false, weatherOverride: data });
        } catch (err) {
          setWeatherError(
            err.response?.data?.message || 'Live weather is unavailable right now. Use city lookup or manual climate selection.'
          );
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setWeatherLoading(false);
        setWeatherError('Location permission denied or unavailable. Enter a city or choose a climate manually.');
      },
      { timeout: 8000 }
    );
  };

  const handleSearchCity = async (city) => {
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const { data } = await fetchWeatherByCity(city);
      setLiveWeather(data);
      await handleRegenerate({ save: false, weatherOverride: data });
    } catch (err) {
      setWeatherError(
        err.response?.data?.message || 'Could not fetch live weather for that city. Try manual climate selection.'
      );
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleManualClimate = async (climateKey) => {
    setLiveWeather(null);
    setWeatherError('');
    setPrefsForm((prev) => ({ ...prev, climatePreference: climateKey }));
    await handleRegenerate({ save: false, weatherOverride: null, climateOverride: climateKey });
  };

  const handlePreviewRoutineDraft = async () => {
    if (!hasSavedPlan) {
      toast.info('Save your plan first to preview the Task 06 routine handoff.');
      return;
    }
    setDraftLoading(true);
    try {
      const { data } = await getSkincareRoutineDraft();
      setRoutineDraft(data.routineDraft || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load routine handoff preview.');
    } finally {
      setDraftLoading(false);
    }
  };

  const originLabel = (origin) => {
    if (origin === 'self_reported') return 'User-reported';
    if (origin === 'manual_estimated') return 'Manual self-check';
    if (origin === 'ai_estimated') return 'AI-estimated';
    return 'Not set';
  };

  return (
    <div className="plan-page">
      <div className="plan-shell">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Skin Care', to: '/skin/dashboard' },
            { label: 'Skincare Plan' },
          ]}
        />
        <header className="plan-hero">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Personalized guidance · Suggested plan (not a tracker)
            </span>
            <h1>Your Skincare Plan</h1>
            <p className="plan-hero-copy">
              Understand simple morning and evening steps tailored to your available skin profile, learn how to use products responsibly, and adapt to changing weather—without medical claims or invented scores.
            </p>
          </div>
          <div className="plan-hero-actions">
            <Link to="/ai-consultation" className="btn btn-secondary">
              Skin Assessment
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading || regenerating}
              onClick={() => handleRegenerate({ save: false })}
            >
              {regenerating ? 'Regenerating…' : 'Regenerate Suggestions'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading || saving || !plan}
              onClick={handleSavePlan}
            >
              {saving ? 'Saving…' : hasSavedPlan ? (hasUnsavedChanges ? 'Save Changes' : 'Save New Version') : 'Save Plan'}
            </button>
          </div>
        </header>

        {loading ? (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your skin profile and skincare plan…</span>
          </div>
        ) : error ? (
          <div className="plan-banner plan-banner--error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadPlan}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {!profileOverview?.hasSkinProfile && (
              <div className="plan-banner plan-banner--info" role="status">
                <div>
                  <strong>Starting point: complete your skin profile when ready</strong>
                  <p style={{ margin: '0.2rem 0 0' }}>
                    You are seeing a gentle, non-personalized starter outline below. Run an assessment or update your profile to tailor suggestions to your skin type and concerns.
                  </p>
                </div>
                <Link to="/ai-consultation" className="btn btn-secondary btn-sm">
                  Go to Skin Assessment
                </Link>
              </div>
            )}

            {isOutdated && (
              <div className="plan-banner" role="status">
                <div>
                  <strong>Your skin profile or assessment has changed</strong>
                  <ul className="plan-banner-list">
                    {outdatedReasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={regenerating}
                  onClick={() => handleRegenerate({ save: false })}
                >
                  Regenerate Plan
                </button>
              </div>
            )}

            {/* Profile & Plan Overview */}
            <section className="plan-overview-grid" aria-label="Skin profile and plan overview">
              <div className="plan-stat-card">
                <span className="plan-stat-label">Skin profile</span>
                <span className="plan-stat-value">
                  {plan?.profileSnapshot?.effectiveSkinType || 'Uncertain'}
                </span>
                <span className="plan-stat-sub">
                  Source: {originLabel(plan?.profileSnapshot?.effectiveSkinTypeOrigin)}
                </span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Latest assessment</span>
                <span className="plan-stat-value">
                  {profileOverview?.latestAssessment
                    ? `${profileOverview.latestAssessment.method === 'ai' ? 'AI screening' : 'Manual check'} (${profileOverview.latestAssessment.status})`
                    : 'None recorded yet'}
                </span>
                <span className="plan-stat-sub">
                  {profileOverview?.latestAssessment?.createdAt
                    ? new Date(profileOverview.latestAssessment.createdAt).toLocaleDateString()
                    : 'Optional starting point'}
                </span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Main concerns</span>
                <span className="plan-stat-value">
                  {Array.isArray(plan?.profileSnapshot?.effectiveConcerns) &&
                  plan.profileSnapshot.effectiveConcerns.length > 0
                    ? plan.profileSnapshot.effectiveConcerns.join(', ')
                    : 'None set yet'}
                </span>
                <span className="plan-stat-sub">
                  Focus: {(plan?.suggestedFocus || ['Gentle basics'])[0]}
                </span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Plan status</span>
                <span className="plan-stat-value">
                  {hasSavedPlan ? `Saved (v${plan?.version || 1})` : 'Unsaved preview'}
                </span>
                <span className="plan-stat-sub">
                  {plan?.generatedAt ? `Generated ${new Date(plan.generatedAt).toLocaleString()}` : 'Draft'}
                  {hasUnsavedChanges ? ' · Unsaved edits' : ''}
                </span>
              </div>
            </section>

            {/* Suggested categories, conflicts & notices */}
            <section className="card" aria-label="Recommended focus and notices">
              <div className="plan-chip-row" style={{ marginBottom: '0.5rem' }}>
                <span className="plan-stat-label">Suggested categories:</span>
                {(plan?.recommendedCategories || []).map((cat) => (
                  <span key={cat} className="badge badge-purple">
                    {cat}
                  </span>
                ))}
              </div>
              {Array.isArray(plan?.conflicts) && plan.conflicts.length > 0 && (
                <div className="plan-banner plan-banner--error" style={{ marginTop: '0.5rem' }} role="alert">
                  <ul className="plan-banner-list">
                    {plan.conflicts.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}
              {Array.isArray(plan?.warnings) && plan.warnings.length > 0 && (
                <div className="plan-banner" style={{ marginTop: '0.5rem' }} role="status">
                  <ul className="plan-banner-list">
                    {plan.warnings.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}
              {Array.isArray(plan?.dataNotices) && plan.dataNotices.length > 0 && (
                <div className="plan-banner plan-banner--info" style={{ marginTop: '0.5rem' }} role="status">
                  <ul className="plan-banner-list">
                    {plan.dataNotices.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* AM / PM Suggested Plan Columns */}
            <section aria-label="Suggested morning and evening skincare plan">
              <div className="plan-columns">
                <div className="plan-column">
                  <div className="plan-column-header">
                    <h2 className="plan-column-title">
                      <Icon name="sun" size={20} /> Morning (AM) Plan
                    </h2>
                    <span className="plan-badge plan-badge--core">
                      {(plan?.amSteps || []).length} steps
                    </span>
                  </div>
                  {(plan?.amSteps || []).map((step) => (
                    <SkincareStepCard
                      key={step.stepId}
                      step={step}
                      budgetRange={prefsForm.budgetRange}
                      onSelectAlternative={handleSelectAlternative}
                      onRemoveStep={handleRemoveOptionalStep}
                      removing={removingStepId === step.stepId}
                    />
                  ))}
                </div>

                <div className="plan-column">
                  <div className="plan-column-header">
                    <h2 className="plan-column-title">
                      <Icon name="sparkle" size={20} /> Evening (PM) Plan
                    </h2>
                    <span className="plan-badge plan-badge--optional">
                      {(plan?.pmSteps || []).length} steps
                    </span>
                  </div>
                  {(plan?.pmSteps || []).map((step) => (
                    <SkincareStepCard
                      key={step.stepId}
                      step={step}
                      budgetRange={prefsForm.budgetRange}
                      onSelectAlternative={handleSelectAlternative}
                      onRemoveStep={handleRemoveOptionalStep}
                      removing={removingStepId === step.stepId}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Customize Preferences & Add Optional Step */}
            <section className="card" aria-labelledby="plan-customize-title">
              <div className="card-header">
                <div>
                  <h2 id="plan-customize-title" className="card-title">
                    Customize Plan Preferences
                  </h2>
                  <p className="card-subtitle">
                    Keep your routine minimal or balanced, set known ingredient exclusions, and regenerate suggestions.
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="settings" size={20} />
                </span>
              </div>

              <div className="plan-prefs-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="plan-complexity">
                    Plan complexity
                  </label>
                  <select
                    id="plan-complexity"
                    className="form-select"
                    value={prefsForm.planComplexity}
                    onChange={(e) => setPrefsForm({ ...prefsForm, planComplexity: e.target.value })}
                  >
                    <option value="minimal">Minimal (core steps only)</option>
                    <option value="balanced">Balanced (up to 1–2 optional steps)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="plan-fragrance">
                    Fragrance preference
                  </label>
                  <select
                    id="plan-fragrance"
                    className="form-select"
                    value={prefsForm.fragrancePreference}
                    onChange={(e) =>
                      setPrefsForm({ ...prefsForm, fragrancePreference: e.target.value })
                    }
                  >
                    <option value="no_preference">No preference</option>
                    <option value="fragrance_free">Prefer fragrance-free</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="plan-budget">
                    Budget preference
                  </label>
                  <select
                    id="plan-budget"
                    className="form-select"
                    value={prefsForm.budgetRange}
                    onChange={(e) => setPrefsForm({ ...prefsForm, budgetRange: e.target.value })}
                  >
                    <option value="any">Any budget</option>
                    <option value="budget">Budget-friendly</option>
                    <option value="mid_range">Mid-range</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="plan-exclusions">
                    Ingredient exclusions (comma-separated)
                  </label>
                  <input
                    id="plan-exclusions"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Salicylic Acid, Retinol"
                    value={prefsForm.exclusionsText}
                    onChange={(e) => setPrefsForm({ ...prefsForm, exclusionsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="plan-chip-row" style={{ marginTop: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={prefsForm.includeOptionalActives}
                    onChange={(e) =>
                      setPrefsForm({ ...prefsForm, includeOptionalActives: e.target.checked })
                    }
                  />
                  Include optional targeted serum/treatment when justified by my concerns
                </label>
              </div>

              <div className="plan-chip-row" style={{ marginTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={saving}
                  onClick={handleSavePreferencesOnly}
                >
                  Update Preferences
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={regenerating}
                  onClick={() => handleRegenerate({ save: false })}
                >
                  {regenerating ? 'Regenerating…' : 'Apply & Regenerate Plan'}
                </button>
              </div>

              <hr style={{ margin: '1.25rem 0', border: 0, borderTop: '1px solid var(--color-border)' }} />

              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Add an optional step</h3>
              <form onSubmit={handleAddStep} className="plan-add-step-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="add-step-time">
                    Time of day
                  </label>
                  <select
                    id="add-step-time"
                    className="form-select"
                    value={newStep.timeOfDay}
                    onChange={(e) => setNewStep({ ...newStep, timeOfDay: e.target.value })}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="add-step-category">
                    Category
                  </label>
                  <select
                    id="add-step-category"
                    className="form-select"
                    value={newStep.category}
                    onChange={(e) => setNewStep({ ...newStep, category: e.target.value })}
                  >
                    {allowedCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="add-step-name">
                    Step name
                  </label>
                  <input
                    id="add-step-name"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Hydrating Essence"
                    value={newStep.stepName}
                    onChange={(e) => setNewStep({ ...newStep, stepName: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-secondary btn-sm" disabled={addingStep}>
                  {addingStep ? 'Adding…' : '+ Add Step'}
                </button>
              </form>
            </section>

            {/* Seasonal & Weather Guidance */}
            <SeasonalGuidancePanel
              seasonalGuidance={plan?.seasonalGuidance}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              onUseGeolocation={handleUseGeolocation}
              onSearchCity={handleSearchCity}
              onSelectManualClimate={handleManualClimate}
            />

            {/* Beginner-Friendly Skincare Education */}
            <BeginnerEducationAccordion modules={educationModules} />

            {/* Prior Plan Versions & Task 06 Integration Preview */}
            <section className="card" aria-labelledby="plan-history-title">
              <div className="card-header">
                <div>
                  <h2 id="plan-history-title" className="card-title">
                    Saved Plan History &amp; Future Routine Handoff
                  </h2>
                  <p className="card-subtitle">
                    Suggested plans stay separate from tracked daily routines. Daily checklists, calendars, streaks, and reminders belong to Routine Management (Task 06).
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="history" size={20} />
                </span>
              </div>

              {Array.isArray(plan?.history) && plan.history.length > 0 ? (
                <ul className="plan-inline-list" style={{ marginBottom: '1rem' }}>
                  {plan.history.map((entry, idx) => (
                    <li key={`${entry.version}-${idx}`}>
                      <strong>Version {entry.version}</strong> ({entry.reason}) —{' '}
                      {entry.effectiveSkinType} · {entry.amStepCount} AM / {entry.pmStepCount} PM steps ·{' '}
                      {entry.generatedAt ? new Date(entry.generatedAt).toLocaleString() : 'Prior snapshot'}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="plan-muted" style={{ marginBottom: '1rem' }}>
                  Previous plan versions will appear here whenever you regenerate or save updates.
                </p>
              )}

              <div className="plan-chip-row">
                <Link to="/routines?tab=builder" className="btn btn-primary btn-sm">
                  Convert to Tracked Routine →
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={draftLoading || !hasSavedPlan}
                  onClick={handlePreviewRoutineDraft}
                >
                  {draftLoading ? 'Loading contract…' : 'Preview Routine Handoff'}
                </button>
                <Link to="/dashboard" className="btn btn-ghost btn-sm">
                  Back to Dashboard
                </Link>
                <Link to="/products" className="btn btn-ghost btn-sm">
                  Browse Full Catalog
                </Link>
              </div>

              {routineDraft && (
                <div className="plan-product-box" style={{ marginTop: '0.75rem' }}>
                  <p className="plan-step-body">
                    <strong>Contract:</strong> {routineDraft.contractVersion} ·{' '}
                    <strong>Steps ready:</strong> {(routineDraft.steps || []).length} ·{' '}
                    <strong>Tracking created:</strong> No (preview only)
                  </p>
                  <p className="plan-muted">{routineDraft.note}</p>
                </div>
              )}
            </section>

            <p className="plan-disclaimer">
              <Icon name="shield" size={16} />
              <span>
                All skincare plans and product guidance are informational and cosmetic only—never medical advice, diagnoses, or guarantees of results. RadiantSkincare does not sell, stock, or process payments for products.
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default SkincarePlan;
