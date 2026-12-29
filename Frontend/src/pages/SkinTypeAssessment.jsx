import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { addAnalysisHistory } from '../services/api.js';
import './RoutineHub.css';

function computeManualSkinResult(answers) {
  const { postCleanse, tZone, cheeks, flaking, sensitivity, blotting } = answers;
  let oilyScore = 0;
  let dryScore = 0;
  let balancedScore = 0;

  if (postCleanse === 'tight') dryScore += 2;
  if (postCleanse === 'shiny') oilyScore += 2;
  if (postCleanse === 'comfortable') balancedScore += 2;

  if (tZone === 'very_shiny') oilyScore += 2;
  if (tZone === 'slightly_shiny') balancedScore += 1;
  if (tZone === 'dry_or_matte') dryScore += 1;

  if (cheeks === 'dry_tight') dryScore += 2;
  if (cheeks === 'shiny') oilyScore += 2;
  if (cheeks === 'comfortable') balancedScore += 2;

  if (flaking === 'yes') dryScore += 2;
  if (blotting === 'all_over') oilyScore += 2;
  if (blotting === 'tzone_only') {
    oilyScore += 1;
    dryScore += 1;
  }

  let skinType = 'Uncertain / Mixed';
  let reasoning = 'Your answers show mixed signals. Reviewing your skin on another comfortable day can help clarify.';
  const isCombination =
    (tZone === 'very_shiny' || blotting === 'tzone_only') && (cheeks === 'dry_tight' || postCleanse === 'tight');

  if (isCombination) {
    skinType = 'Combination';
    reasoning =
      'You reported oiliness or shine across the forehead/nose (T-zone) alongside dryness or tightness on the cheeks.';
  } else if (oilyScore >= dryScore + 2 && oilyScore > balancedScore) {
    skinType = 'Oily';
    reasoning = 'You reported consistent shine or oiliness across facial areas after cleansing.';
  } else if (dryScore >= oilyScore + 2 && dryScore > balancedScore) {
    skinType = 'Dry';
    reasoning = 'You reported tightness, dryness, or visible flaking after cleansing.';
  } else if (balancedScore >= 3 && Math.abs(oilyScore - dryScore) <= 1) {
    skinType = 'Normal';
    reasoning = 'Your skin generally feels comfortable without strong excess shine or marked dryness.';
  }

  const sensitivityTendency =
    sensitivity === 'frequent'
      ? 'High sensitivity tendency (separate attribute)'
      : sensitivity === 'occasional'
        ? 'Occasional sensitivity tendency (separate attribute)'
        : sensitivity === 'rare'
          ? 'Low reported sensitivity tendency'
          : 'Not specified';

  return { skinType, reasoning, sensitivityTendency };
}

function SkinTypeAssessment() {
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [mode, setMode] = useState('choose'); // choose | manual | result
  const [answers, setAnswers] = useState({
    postCleanse: '',
    tZone: '',
    cheeks: '',
    flaking: '',
    blotting: '',
    sensitivity: '',
  });
  const [overrideType, setOverrideType] = useState('');
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const handleCalculate = (e) => {
    e.preventDefault();
    const computed = computeManualSkinResult(answers);
    setResult(computed);
    setOverrideType(computed.skinType);
    setSavedOk(false);
    setMode('result');
  };

  const handleConfirmSave = async () => {
    const confirmedType = overrideType || result?.skinType || 'Uncertain';
    if (!isAuthenticated) {
      toast.info(`Suggested "${confirmedType}". Sign up or sign in to save your skin profile permanently.`);
      return;
    }
    setSaving(true);
    try {
      await addAnalysisHistory({
        result: `Manual Skin Assessment: ${confirmedType}`,
        skinType: confirmedType,
        skinIssues: result?.sensitivityTendency || '',
        confidence: null,
        source: 'manual',
      });
      setSavedOk(true);
      toast.success(`Saved "${confirmedType}" to your Skin Profile & screening history.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save assessment right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem', display: 'grid', gap: '1.25rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Skin Care', to: '/skin/dashboard' },
            { label: 'Skin Type Detection' },
          ]}
        />



        <header className="rh-card">
          <div className="rh-eyebrow" style={{ marginBottom: '0.5rem' }}>
            <BrandSparkle size={14} /> Skin Type Assessment Centre
          </div>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: 'clamp(1.6rem, 3vw, 2.1rem)' }}>
            Discover Your Skin Type
          </h1>
          <p className="rh-muted" style={{ margin: 0 }}>
            Choose AI-assisted visible characteristic screening or our guided manual questionnaire. Sensitivity is
            tracked separately from skin type. Educational only — never a medical diagnosis.
          </p>
        </header>

        {mode === 'choose' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <article className="rh-card" style={{ display: 'grid', gap: '0.75rem' }}>
              <span className="rh-badge">Method 1 · Guided Questionnaire</span>
              <h2 style={{ margin: 0 }}>Manual Skin Assessment</h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Cleanse gently, wait 30–60 minutes if comfortable (stop if irritated), observe T-zone shine and cheek
                feel, and answer 6 plain-language questions.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => setMode('manual')}>
                Start Manual Assessment <Icon name="arrowRight" size={16} />
              </button>
            </article>

            <article className="rh-card" style={{ display: 'grid', gap: '0.75rem' }}>
              <span className="rh-badge">Method 2 · Photo + Consent</span>
              <h2 style={{ margin: 0 }}>AI-Assisted Skin Assessment</h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Upload a clear facial photo with explicit consent to review visible signals (shine, texture, redness,
                pores, tone). A single photo cannot measure underlying sebum production or sensitivity alone.
              </p>
              <Link to="/ai-consultation" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
                Open AI Skin Analysis <Icon name="arrowRight" size={16} />
              </Link>
              {!isAuthenticated && (
                <p className="rh-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                  Note: Persistent AI screening history requires an account. Visitors can try the Manual Assessment
                  immediately.
                </p>
              )}
            </article>
          </div>
        )}

        {mode === 'manual' && (
          <form className="rh-card" onSubmit={handleCalculate} style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ margin: 0 }}>Guided Manual Questionnaire</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMode('choose')}>
                Back
              </button>
            </div>
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Gentle guide: After cleansing with a mild cleanser, wait 30–60 minutes with no products applied—stop
              immediately if your skin feels uncomfortable or irritated.
            </p>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>1. How does your face feel 30–60 minutes after cleansing?</strong>
              <select className="form-select" value={answers.postCleanse} onChange={(e) => setAnswers({ ...answers, postCleanse: e.target.value })}>
                <option value="">Choose an observation…</option>
                <option value="tight">Tight or dry</option>
                <option value="comfortable">Comfortable and balanced</option>
                <option value="shiny">Noticeably shiny or oily</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>2. Does your forehead and nose (T-zone) look shiny?</strong>
              <select className="form-select" value={answers.tZone} onChange={(e) => setAnswers({ ...answers, tZone: e.target.value })}>
                <option value="">Choose an observation…</option>
                <option value="very_shiny">Very shiny / oily</option>
                <option value="slightly_shiny">Slightly shiny by midday</option>
                <option value="dry_or_matte">Dry, dull, or matte</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>3. How do your cheeks usually feel?</strong>
              <select className="form-select" value={answers.cheeks} onChange={(e) => setAnswers({ ...answers, cheeks: e.target.value })}>
                <option value="">Choose an observation…</option>
                <option value="dry_tight">Dry or tight</option>
                <option value="comfortable">Comfortable / neutral</option>
                <option value="shiny">Shiny or oily</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>4. Do you notice visible flaking or rough dry patches?</strong>
              <select className="form-select" value={answers.flaking} onChange={(e) => setAnswers({ ...answers, flaking: e.target.value })}>
                <option value="">Choose an observation…</option>
                <option value="yes">Yes, noticeable flaking</option>
                <option value="no">No visible flaking</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>5. Optional blotting-paper check</strong>
              <select className="form-select" value={answers.blotting} onChange={(e) => setAnswers({ ...answers, blotting: e.target.value })}>
                <option value="">Skipped / not done</option>
                <option value="all_over">Oil across forehead, nose, and cheeks</option>
                <option value="tzone_only">Oil mostly on forehead/nose only</option>
                <option value="minimal">Little to no oil visible</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>6. Sensitivity tendency (tracked separately from skin type)</strong>
              <select className="form-select" value={answers.sensitivity} onChange={(e) => setAnswers({ ...answers, sensitivity: e.target.value })}>
                <option value="">Not sure / prefer not to say</option>
                <option value="rare">Rarely reacts to new products</option>
                <option value="occasional">Occasionally feels stinging or reactive</option>
                <option value="frequent">Reacts easily to fragranced or active products</option>
              </select>
            </label>

            <div>
              <button type="submit" className="btn btn-primary">
                See Assessment Result <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </form>
        )}

        {mode === 'result' && result && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <span className="rh-badge">Method: Guided Manual Questionnaire · Non-clinical</span>
            <h2 style={{ margin: 0 }}>Suggested Skin Type: {result.skinType}</h2>
            <p className="rh-muted" style={{ margin: 0 }}>{result.reasoning}</p>
            <p style={{ margin: 0 }}>
              <strong>Sensitivity attribute (separate):</strong> {result.sensitivityTendency}
            </p>
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              No arbitrary skin-health score is shown. Skin observations can vary by climate, season, and routine.
            </p>

            <label style={{ display: 'grid', gap: '0.35rem', maxWidth: '340px' }}>
              <strong>Review or correct your skin type</strong>
              <select className="form-select" value={overrideType} onChange={(e) => setOverrideType(e.target.value)}>
                <option>Normal</option>
                <option>Oily</option>
                <option>Dry</option>
                <option>Combination</option>
                <option>Uncertain / Mixed</option>
              </select>
            </label>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={handleConfirmSave}>
                {saving ? 'Saving…' : savedOk ? 'Saved to History' : 'Confirm & Save Result'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMode('manual')}>
                Edit Answers
              </button>
              <Link to={isAuthenticated ? '/skincare-plan' : '/register'} className="btn btn-secondary btn-sm">
                {isAuthenticated ? 'Explore Routines' : 'Sign Up to Save'}
              </Link>
              <Link to="/products" className="btn btn-secondary btn-sm">
                Browse Products
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default SkinTypeAssessment;
