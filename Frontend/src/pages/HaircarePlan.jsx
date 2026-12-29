import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import SeasonalGuidancePanel from '../components/SeasonalGuidancePanel.jsx';
import BeginnerEducationAccordion from '../components/BeginnerEducationAccordion.jsx';
import {
  addHaircarePlanStep,
  fetchWeatherByCity,
  fetchWeatherByCoords,
  generateHaircarePlan,
  getHaircarePlan,
  getHaircareRoutineDraft,
  removeHaircarePlanStep,
  saveHaircarePlan,
  updateHaircarePlanPreferences,
} from '../services/api.js';
import './SkincarePlan.css';

const WASH_OPTIONS = [
  'Daily',
  'Every other day',
  '2-3 times/week',
  'Weekly',
  'Less than weekly',
  'Flexible',
];

function HairStepCard({ step, onRemove, removing }) {
  const usage = step.usageGuidance || {};
  return (
    <article className="plan-step-card">
      <header className="plan-step-header">
        <div className="plan-step-title-wrap">
          <span className="plan-step-order" aria-label={`Step ${step.order}`}>
            {step.order}
          </span>
          <div>
            <h3 className="plan-step-title">{step.stepName}</h3>
            <p className="plan-step-meta">
              {step.category}
              {step.nonPersonalized ? ' · Non-personalized starter reference' : ''}
            </p>
          </div>
        </div>
        <div className="plan-chip-row">
          <span className={`plan-badge ${step.isCore ? 'plan-badge--core' : 'plan-badge--optional'}`}>
            {step.isCore ? 'Core' : 'Optional'}
          </span>
          {step.suitability && (
            <span
              className={`plan-badge ${
                step.suitability === 'Good match'
                  ? 'plan-badge--ok'
                  : step.suitability === 'Insufficient information'
                    ? 'plan-badge--warn'
                    : 'plan-badge--info'
              }`}
            >
              {step.suitability}
            </span>
          )}
        </div>
      </header>

      <p className="plan-step-body"><strong>Purpose:</strong> {step.purpose}</p>
      <p className="plan-step-body"><strong>Why included:</strong> {step.whyRelevant}</p>
      <p className="plan-muted"><strong>Frequency:</strong> {step.frequency}</p>

      <div className="plan-product-box">
        <strong>
          {step.suggestedProductName
            ? `Suggested product: ${step.suggestedProductName}`
            : `Category guidance: ${step.category} (no catalog product entries yet)`}
        </strong>
        <p className="plan-muted">
          <strong>What to look for:</strong> {step.whatToLookFor || usage.whatToLookFor}
        </p>
      </div>

      <details className="plan-disclosure">
        <summary>
          <span>How to use &amp; precautions</span>
          <Icon name="info" size={16} />
        </summary>
        <div className="plan-disclosure-body">
          <p className="plan-step-body">
            <strong>{usage.generalGuidanceLabel || 'General educational guidance'}:</strong> {usage.generalGuidance}
          </p>
          <p className="plan-step-body">
            <strong>Manufacturer instructions:</strong>{' '}
            {usage.manufacturerInstructionsAvailable
              ? usage.manufacturerInstructions
              : usage.manufacturerInstructionsNote}
          </p>
          <p className="plan-step-body">
            <strong>Patch-test guidance:</strong> {usage.patchTestGuidance}
          </p>
          {Array.isArray(step.precautions) && step.precautions.length > 0 && (
            <ul className="plan-inline-list">
              {step.precautions.map((p, idx) => <li key={idx}>{p}</li>)}
            </ul>
          )}
        </div>
      </details>

      {!step.isCore && onRemove && (
        <div className="plan-step-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={removing}
            onClick={() => onRemove(step.stepId)}
          >
            {removing ? 'Removing…' : 'Remove optional step'}
          </button>
        </div>
      )}
    </article>
  );
}

function HaircarePlan() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasSavedPlan, setHasSavedPlan] = useState(false);
  const [plan, setPlan] = useState(null);
  const [isOutdated, setIsOutdated] = useState(false);
  const [outdatedReasons, setOutdatedReasons] = useState([]);
  const [profileOverview, setProfileOverview] = useState(null);
  const [allowedCategories, setAllowedCategories] = useState([]);
  const [allowedActivityTypes, setAllowedActivityTypes] = useState([]);
  const [weekdays, setWeekdays] = useState([]);
  const [educationModules, setEducationModules] = useState([]);

  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [liveWeather, setLiveWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  const [prefsForm, setPrefsForm] = useState({
    planComplexity: 'balanced',
    includeOptionalSteps: true,
    washFrequencyPreference: '',
    activityLevel: '',
    climatePreference: '',
    fragrancePreference: 'no_preference',
    sensitivitiesText: '',
  });

  const [newActivity, setNewActivity] = useState({
    day: 'Wednesday',
    activityType: 'Moisture Maintenance',
    title: '',
    description: '',
  });
  const [newStep, setNewStep] = useState({
    target: 'wash_day',
    category: 'Hair mask',
    stepName: '',
  });

  const [routineDraft, setRoutineDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);

  const syncPrefs = (p) => {
    const prefs = p?.preferences || {};
    setPrefsForm({
      planComplexity: prefs.planComplexity || 'balanced',
      includeOptionalSteps: prefs.includeOptionalSteps !== false,
      washFrequencyPreference: prefs.washFrequencyPreference || '',
      activityLevel: prefs.activityLevel || '',
      climatePreference: prefs.climatePreference || '',
      fragrancePreference: prefs.fragrancePreference || 'no_preference',
      sensitivitiesText: Array.isArray(prefs.knownSensitivities) ? prefs.knownSensitivities.join(', ') : '',
    });
  };

  const loadPlan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getHaircarePlan();
      setHasSavedPlan(Boolean(data.hasSavedPlan));
      setPlan(data.plan || null);
      setIsOutdated(Boolean(data.isOutdated));
      setOutdatedReasons(Array.isArray(data.outdatedReasons) ? data.outdatedReasons : []);
      setProfileOverview(data.profileOverview || null);
      setAllowedCategories(Array.isArray(data.allowedCategories) ? data.allowedCategories : []);
      setAllowedActivityTypes(Array.isArray(data.allowedActivityTypes) ? data.allowedActivityTypes : []);
      setWeekdays(Array.isArray(data.weekdays) ? data.weekdays : []);
      setEducationModules(Array.isArray(data.beginnerEducation) ? data.beginnerEducation : []);
      if (data.plan) syncPrefs(data.plan);
      setHasUnsavedChanges(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your haircare plan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const buildPrefs = () => ({
    planComplexity: prefsForm.planComplexity,
    includeOptionalSteps: Boolean(prefsForm.includeOptionalSteps),
    washFrequencyPreference: prefsForm.washFrequencyPreference,
    activityLevel: prefsForm.activityLevel,
    climatePreference: prefsForm.climatePreference,
    fragrancePreference: prefsForm.fragrancePreference,
    knownSensitivities: prefsForm.sensitivitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const handleRegenerate = async ({ save = false, weatherOverride = liveWeather, climateOverride = null } = {}) => {
    setRegenerating(true);
    try {
      const preferences = buildPrefs();
      if (climateOverride !== null) preferences.climatePreference = climateOverride;
      const { data } = await generateHaircarePlan({
        preferences,
        weatherData: weatherOverride || undefined,
        save,
      });
      setPlan(data.plan || null);
      if (data.plan) syncPrefs(data.plan);
      if (save) {
        setHasSavedPlan(true);
        setIsOutdated(false);
        setOutdatedReasons([]);
        setHasUnsavedChanges(false);
        toast.success('Haircare plan regenerated and saved.');
      } else {
        setHasUnsavedChanges(true);
        toast.info('Updated suggestions generated. Click Save Plan to keep them.');
      }
      setRoutineDraft(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not regenerate haircare plan.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      const { data } = await saveHaircarePlan({
        preferences: buildPrefs(),
        washDaySteps: plan.washDaySteps || [],
        betweenWashSteps: plan.betweenWashSteps || [],
        weeklySchedule: plan.weeklySchedule || [],
        washingSchedule: plan.washingSchedule || {},
        profileSnapshot: plan.profileSnapshot || {},
        warnings: plan.warnings || [],
        notices: plan.notices || [],
        generatedAt: plan.generatedAt,
        weatherData: liveWeather || undefined,
      });
      setPlan(data.plan || plan);
      setHasSavedPlan(true);
      setIsOutdated(false);
      setOutdatedReasons([]);
      setHasUnsavedChanges(false);
      setRoutineDraft(null);
      toast.success('Haircare plan saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save haircare plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrefsOnly = async () => {
    if (!hasSavedPlan) {
      await handleRegenerate({ save: false });
      return;
    }
    setSaving(true);
    try {
      const { data } = await updateHaircarePlanPreferences(buildPrefs());
      setPlan(data.plan || plan);
      toast.success('Preferences saved. Regenerate to update suggested steps.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (stepId) => {
    if (!hasSavedPlan) {
      setPlan({
        ...plan,
        washDaySteps: (plan.washDaySteps || []).filter((s) => s.stepId !== stepId).map((s, i) => ({ ...s, order: i + 1 })),
        betweenWashSteps: (plan.betweenWashSteps || []).filter((s) => s.stepId !== stepId).map((s, i) => ({ ...s, order: i + 1 })),
        weeklySchedule: (plan.weeklySchedule || []).filter((a) => a.activityId !== stepId),
      });
      setHasUnsavedChanges(true);
      return;
    }
    setRemovingId(stepId);
    try {
      const { data } = await removeHaircarePlanStep(stepId);
      setPlan(data.plan || plan);
      toast.success('Removed optional item.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove item.');
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddWeekly = async (e) => {
    e.preventDefault();
    if (!newActivity.title.trim()) return;
    if (!hasSavedPlan) {
      toast.info('Save your plan first to add custom weekly activities.');
      return;
    }
    try {
      const { data } = await addHaircarePlanStep({
        target: 'weekly',
        ...newActivity,
        title: newActivity.title.trim(),
      });
      setPlan(data.plan || plan);
      setNewActivity({ ...newActivity, title: '', description: '' });
      toast.success('Added weekly activity.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add weekly activity.');
    }
  };

  const handleAddStep = async (e) => {
    e.preventDefault();
    if (!newStep.stepName.trim()) return;
    if (!hasSavedPlan) {
      toast.info('Save your plan first to add custom steps.');
      return;
    }
    try {
      const { data } = await addHaircarePlanStep({
        target: newStep.target,
        category: newStep.category,
        stepName: newStep.stepName.trim(),
      });
      setPlan(data.plan || plan);
      setNewStep({ ...newStep, stepName: '' });
      toast.success('Added optional haircare step.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add step.');
    }
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setWeatherError('Geolocation is not supported. Try city lookup or manual climate mode.');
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
          setWeatherError(err.response?.data?.message || 'Weather unavailable. Use manual climate selection.');
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setWeatherLoading(false);
        setWeatherError('Location permission denied. Enter a city or select climate manually.');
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
      setWeatherError(err.response?.data?.message || 'Could not fetch weather for that city.');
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

  const handlePreviewDraft = async () => {
    if (!hasSavedPlan) {
      toast.info('Save your haircare plan first to preview the Task 06 handoff.');
      return;
    }
    setDraftLoading(true);
    try {
      const { data } = await getHaircareRoutineDraft();
      setRoutineDraft(data.routineDraft || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load handoff preview.');
    } finally {
      setDraftLoading(false);
    }
  };

  return (
    <div className="plan-page">
      <div className="plan-shell">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care', to: '/haircare/dashboard' },
            { label: 'Haircare Plan' },
          ]}
        />
        <header className="plan-hero">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Haircare Plan · Suggested weekly care (not a tracker)
            </span>
            <h1>Your Personalized Haircare Plan</h1>
            <p className="plan-hero-copy">
              Turn your hair profile into a simple wash-day and weekly care plan with flexible scheduling, clear product usage education, and seasonal tips—separate from daily routine tracking.
            </p>
          </div>
          <div className="plan-hero-actions">
            <Link to="/haircare" className="btn btn-secondary">
              Hair Profile &amp; Assessment
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading || regenerating}
              onClick={() => handleRegenerate({ save: false })}
            >
              {regenerating ? 'Regenerating…' : 'Regenerate Plan'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading || saving || !plan}
              onClick={handleSave}
            >
              {saving ? 'Saving…' : hasSavedPlan ? (hasUnsavedChanges ? 'Save Changes' : 'Save New Version') : 'Save Plan'}
            </button>
          </div>
        </header>

        {loading ? (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your hair profile and plan…</span>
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
            {!profileOverview?.hasHairProfile && (
              <div className="plan-banner plan-banner--info" role="status">
                <div>
                  <strong>Starting point: complete your hair profile when ready</strong>
                  <p style={{ margin: '0.2rem 0 0' }}>
                    You are seeing simple, non-personalized wash &amp; conditioning basics. Complete your Hair Profile or Guided Assessment to personalize suggestions.
                  </p>
                </div>
                <Link to="/haircare" className="btn btn-secondary btn-sm">
                  Go to Hair Assessment
                </Link>
              </div>
            )}

            {isOutdated && (
              <div className="plan-banner" role="status">
                <div>
                  <strong>Your hair profile has changed since this plan was saved</strong>
                  <ul className="plan-banner-list">
                    {outdatedReasons.map((r, idx) => <li key={idx}>{r}</li>)}
                  </ul>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleRegenerate({ save: false })}>
                  Regenerate Plan
                </button>
              </div>
            )}

            {/* Overview Grid */}
            <section className="plan-overview-grid" aria-label="Hair profile overview">
              <div className="plan-stat-card">
                <span className="plan-stat-label">Hair type</span>
                <span className="plan-stat-value">
                  {plan?.profileSnapshot?.hairType || 'Unknown'}
                  {plan?.profileSnapshot?.subcategory ? ` (${plan.profileSnapshot.subcategory})` : ''}
                </span>
                <span className="plan-stat-sub">Self-reported / manual profile</span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Porosity</span>
                <span className="plan-stat-value">{plan?.profileSnapshot?.porosity || 'Unknown'}</span>
                <span className="plan-stat-sub">Non-definitive cosmetic clue</span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Scalp</span>
                <span className="plan-stat-value">{plan?.profileSnapshot?.scalpType || 'Unknown'}</span>
                <span className="plan-stat-sub">Separate from hair lengths</span>
              </div>
              <div className="plan-stat-card">
                <span className="plan-stat-label">Plan status</span>
                <span className="plan-stat-value">
                  {hasSavedPlan ? `Saved (v${plan?.version || 1})` : 'Unsaved preview'}
                </span>
                <span className="plan-stat-sub">
                  {plan?.generatedAt ? new Date(plan.generatedAt).toLocaleString() : 'Draft'}
                  {hasUnsavedChanges ? ' · Unsaved edits' : ''}
                </span>
              </div>
            </section>

            {/* Washing Schedule */}
            <section className="card" aria-labelledby="wash-schedule-title">
              <div className="card-header">
                <div>
                  <h2 id="wash-schedule-title" className="card-title">
                    Flexible Washing Schedule Guidance
                  </h2>
                  <p className="card-subtitle">
                    Suggested rhythm: <strong>{plan?.washingSchedule?.effectiveLabel || 'Flexible'}</strong>
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="drop" size={20} />
                </span>
              </div>
              <ul className="plan-inline-list">
                {(plan?.washingSchedule?.reasons || []).map((r, idx) => <li key={idx}>{r}</li>)}
              </ul>
              <p className="plan-muted" style={{ marginTop: '0.5rem' }}>
                {plan?.washingSchedule?.note}
              </p>
            </section>

            {Array.isArray(plan?.warnings) && plan.warnings.length > 0 && (
              <div className="plan-banner" role="status">
                <ul className="plan-banner-list">
                  {plan.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                </ul>
              </div>
            )}
            {Array.isArray(plan?.notices) && plan.notices.length > 0 && (
              <div className="plan-banner plan-banner--info" role="status">
                <ul className="plan-banner-list">
                  {plan.notices.map((n, idx) => <li key={idx}>{n}</li>)}
                </ul>
              </div>
            )}

            {/* Wash Day & Between Wash Steps */}
            <div className="plan-columns">
              <div className="plan-column">
                <div className="plan-column-header">
                  <h2 className="plan-column-title">
                    <Icon name="drop" size={20} /> Wash-Day Steps
                  </h2>
                  <span className="plan-badge plan-badge--core">
                    {(plan?.washDaySteps || []).length} steps
                  </span>
                </div>
                {(plan?.washDaySteps || []).map((step) => (
                  <HairStepCard
                    key={step.stepId}
                    step={step}
                    onRemove={handleRemove}
                    removing={removingId === step.stepId}
                  />
                ))}
              </div>

              <div className="plan-column">
                <div className="plan-column-header">
                  <h2 className="plan-column-title">
                    <Icon name="sparkle" size={20} /> Between-Wash Care
                  </h2>
                  <span className="plan-badge plan-badge--optional">
                    {(plan?.betweenWashSteps || []).length} optional
                  </span>
                </div>
                {(plan?.betweenWashSteps || []).length === 0 ? (
                  <div className="card">
                    <p className="plan-muted">
                      No extra between-wash steps needed right now—keep care simple and comfortable.
                    </p>
                  </div>
                ) : (
                  (plan?.betweenWashSteps || []).map((step) => (
                    <HairStepCard
                      key={step.stepId}
                      step={step}
                      onRemove={handleRemove}
                      removing={removingId === step.stepId}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Weekly Haircare Planner */}
            <section className="card" aria-labelledby="weekly-hair-title">
              <div className="card-header">
                <div>
                  <h2 id="weekly-hair-title" className="card-title">
                    Suggested Weekly Haircare Outline
                  </h2>
                  <p className="card-subtitle">
                    Adaptable weekly plan—not a daily completion checklist or streak tracker.
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="calendar" size={20} />
                </span>
              </div>

              <div className="plan-overview-grid">
                {(plan?.weeklySchedule || []).map((act) => (
                  <article key={act.activityId} className="plan-stat-card" style={{ gap: '0.35rem' }}>
                    <div className="plan-product-head">
                      <span className="plan-stat-label">{act.day}</span>
                      <span className={`plan-badge ${act.isCore ? 'plan-badge--core' : 'plan-badge--optional'}`}>
                        {act.activityType}
                      </span>
                    </div>
                    <strong className="plan-stat-value" style={{ fontSize: '0.95rem' }}>{act.title}</strong>
                    <p className="plan-muted">{act.description}</p>
                    {!act.isCore && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ justifySelf: 'start', padding: '0.2rem 0.5rem' }}
                        disabled={removingId === act.activityId}
                        onClick={() => handleRemove(act.activityId)}
                      >
                        Remove
                      </button>
                    )}
                  </article>
                ))}
              </div>

              <hr style={{ margin: '1.25rem 0', border: 0, borderTop: '1px solid var(--color-border)' }} />
              <form onSubmit={handleAddWeekly} className="plan-add-step-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="wk-day">Day</label>
                  <select
                    id="wk-day"
                    className="form-select"
                    value={newActivity.day}
                    onChange={(e) => setNewActivity({ ...newActivity, day: e.target.value })}
                  >
                    {(weekdays.length ? weekdays : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="wk-type">Activity type</label>
                  <select
                    id="wk-type"
                    className="form-select"
                    value={newActivity.activityType}
                    onChange={(e) => setNewActivity({ ...newActivity, activityType: e.target.value })}
                  >
                    {(allowedActivityTypes.length ? allowedActivityTypes : ['Moisture Maintenance', 'Gentle Detangling', 'Scalp Care', 'Hair Observation']).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="wk-title">Title</label>
                  <input
                    id="wk-title"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Gentle end detangling"
                    value={newActivity.title}
                    onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm">+ Add Weekly Activity</button>
              </form>
            </section>

            {/* Customize Preferences & Add Optional Step */}
            <section className="card" aria-labelledby="hair-prefs-title">
              <div className="card-header">
                <div>
                  <h2 id="hair-prefs-title" className="card-title">Customize Haircare Plan Preferences</h2>
                  <p className="card-subtitle">
                    Adjust washing frequency, complexity, activity level, and sensitivities without bypassing recommendation rules.
                  </p>
                </div>
              </div>

              <div className="plan-prefs-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="hp-complexity">Plan complexity</label>
                  <select
                    id="hp-complexity"
                    className="form-select"
                    value={prefsForm.planComplexity}
                    onChange={(e) => setPrefsForm({ ...prefsForm, planComplexity: e.target.value })}
                  >
                    <option value="minimal">Minimal (wash &amp; condition core)</option>
                    <option value="balanced">Balanced (relevant optional steps)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="hp-wash">Preferred wash frequency</label>
                  <select
                    id="hp-wash"
                    className="form-select"
                    value={prefsForm.washFrequencyPreference}
                    onChange={(e) => setPrefsForm({ ...prefsForm, washFrequencyPreference: e.target.value })}
                  >
                    <option value="">Use suggested flexible range</option>
                    {WASH_OPTIONS.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="hp-activity">Sweat / activity level</label>
                  <select
                    id="hp-activity"
                    className="form-select"
                    value={prefsForm.activityLevel}
                    onChange={(e) => setPrefsForm({ ...prefsForm, activityLevel: e.target.value })}
                  >
                    <option value="">Not specified</option>
                    <option value="low">Low</option>
                    <option value="moderate">Moderate</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="hp-sens">Sensitivities (comma-separated)</label>
                  <input
                    id="hp-sens"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Parfum, Essential oils"
                    value={prefsForm.sensitivitiesText}
                    onChange={(e) => setPrefsForm({ ...prefsForm, sensitivitiesText: e.target.value })}
                  />
                </div>
              </div>

              <div className="plan-chip-row" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={handleSavePrefsOnly}>
                  Update Preferences
                </button>
                <button type="button" className="btn btn-primary btn-sm" disabled={regenerating} onClick={() => handleRegenerate({ save: false })}>
                  Apply &amp; Regenerate
                </button>
              </div>

              <hr style={{ margin: '1.25rem 0', border: 0, borderTop: '1px solid var(--color-border)' }} />
              <form onSubmit={handleAddStep} className="plan-add-step-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="hs-target">Section</label>
                  <select
                    id="hs-target"
                    className="form-select"
                    value={newStep.target}
                    onChange={(e) => setNewStep({ ...newStep, target: e.target.value })}
                  >
                    <option value="wash_day">Wash-Day Steps</option>
                    <option value="between_wash">Between-Wash Care</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="hs-cat">Category</label>
                  <select
                    id="hs-cat"
                    className="form-select"
                    value={newStep.category}
                    onChange={(e) => setNewStep({ ...newStep, category: e.target.value })}
                  >
                    {(allowedCategories.length ? allowedCategories : ['Shampoo', 'Conditioner', 'Hair mask', 'Leave-in conditioner', 'Hair oil', 'Serum']).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="hs-name">Step name</label>
                  <input
                    id="hs-name"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Occasional clarifying wash"
                    value={newStep.stepName}
                    onChange={(e) => setNewStep({ ...newStep, stepName: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm">+ Add Optional Step</button>
              </form>
            </section>

            <SeasonalGuidancePanel
              seasonalGuidance={plan?.seasonalGuidance}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              onUseGeolocation={handleUseGeolocation}
              onSearchCity={handleSearchCity}
              onSelectManualClimate={handleManualClimate}
            />

            <BeginnerEducationAccordion
              modules={educationModules}
              title="Beginner-Friendly Haircare Basics"
            />

            {/* Version History & Task 06 Handoff */}
            <section className="card" aria-labelledby="hair-plan-history">
              <div className="card-header">
                <div>
                  <h2 id="hair-plan-history" className="card-title">Saved Plan History &amp; Task 06 Handoff</h2>
                  <p className="card-subtitle">
                    Daily completion tracking, calendars, streaks, and reminders belong to Task 06.
                  </p>
                </div>
              </div>

              {Array.isArray(plan?.history) && plan.history.length > 0 ? (
                <ul className="plan-inline-list" style={{ marginBottom: '1rem' }}>
                  {plan.history.map((h, idx) => (
                    <li key={`${h.version}-${idx}`}>
                      <strong>Version {h.version}</strong> ({h.reason}) — {h.hairType} / {h.porosity} / {h.scalpType} · {h.weeklyActivityCount} weekly items
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="plan-muted" style={{ marginBottom: '1rem' }}>
                  Previous plan snapshots will appear here after regenerating or saving updates.
                </p>
              )}

              <div className="plan-chip-row">
                <Link to="/routines?tab=builder" className="btn btn-primary btn-sm">
                  Convert to Tracked Routine →
                </Link>
                <button type="button" className="btn btn-secondary btn-sm" disabled={draftLoading || !hasSavedPlan} onClick={handlePreviewDraft}>
                  {draftLoading ? 'Loading…' : 'Preview Routine Handoff'}
                </button>
                <Link to="/dashboard" className="btn btn-ghost btn-sm">Back to Dashboard</Link>
              </div>

              {routineDraft && (
                <div className="plan-product-box" style={{ marginTop: '0.75rem' }}>
                  <p className="plan-step-body">
                    <strong>Contract:</strong> {routineDraft.contractVersion} · <strong>Steps ready:</strong> {(routineDraft.steps || []).length} · <strong>Tracking created:</strong> No
                  </p>
                  <p className="plan-muted">{routineDraft.note}</p>
                </div>
              )}
            </section>

            <p className="plan-disclaimer">
              <Icon name="shield" size={16} />
              <span>
                All haircare plans are strictly cosmetic and educational—never medical diagnoses, hair-growth claims, or disease treatment.
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default HaircarePlan;
