import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import HairRecommendationCard from './HairRecommendationCard.jsx';

function HairManualAssessment({
  questionnaire,
  isAuthenticated = false,
  onEvaluate,
}) {
  const questions = Array.isArray(questionnaire?.questions) ? questionnaire.questions : [];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ concerns: [], goals: [] });
  const [stepError, setStepError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [outcome, setOutcome] = useState(null);

  if (questions.length === 0) return null;

  const current = questions[step];
  const progressPct = Math.round(((step + 1) / questions.length) * 100);

  const selectSingle = (qId, value) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    setStepError('');
  };

  const toggleMulti = (qId, value) => {
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId]) ? prev[qId] : [];
      const next = existing.includes(value)
        ? existing.filter((item) => item !== value)
        : [...existing, value];
      return { ...prev, [qId]: next };
    });
    setStepError('');
  };

  const isCurrentValid = () => {
    if (!current.required) return true;
    const val = answers[current.id];
    if (current.type === 'single') return Boolean(val);
    return Array.isArray(val) && val.length > 0;
  };

  const handleNext = async () => {
    if (!isCurrentValid()) {
      setStepError('Please select an option to continue.');
      return;
    }
    setStepError('');
    if (step < questions.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    setSubmitting(true);
    try {
      const data = await onEvaluate(answers, isAuthenticated && saveToProfile);
      setOutcome(data);
    } catch (err) {
      setStepError(err.response?.data?.message || 'Could not evaluate assessment right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setOutcome(null);
    setStep(0);
    setStepError('');
  };

  if (outcome?.assessment) {
    const r = outcome.assessment.result || {};
    const recs = outcome.recommendations?.categoryRecommendations || [];

    return (
      <section className="card" aria-label="Manual hair assessment results">
        <div className="card-header">
          <div>
            <h2 className="card-title">Guided Hair Assessment Summary</h2>
            <p className="card-subtitle">
              {outcome.saved
                ? outcome.appliedToProfile
                  ? 'Saved to your account and applied to your hair profile.'
                  : 'Saved to assessment history (hair profile unchanged).'
                : 'Guest trial preview — nothing was saved to an account.'}
            </p>
          </div>
          <span className="hair-badge hair-badge--origin">
            Certainty: {outcome.assessment.certainty}
          </span>
        </div>

        <div className="hair-grid-2">
          <div className="hair-edu-card">
            <span className="hair-muted">Estimated hair type</span>
            <strong>{r.hairType?.value || 'Unknown'}</strong>
          </div>
          <div className="hair-edu-card">
            <span className="hair-muted">Porosity observation (non-definitive)</span>
            <strong>{r.porosity?.value || 'Unknown'}</strong>
          </div>
          <div className="hair-edu-card">
            <span className="hair-muted">Self-reported scalp category</span>
            <strong>{r.scalpType?.value || 'Unknown'}</strong>
          </div>
          <div className="hair-edu-card">
            <span className="hair-muted">Selected concerns</span>
            <strong>
              {Array.isArray(r.concerns) && r.concerns.length > 0
                ? r.concerns.map((c) => c.value).join(', ')
                : 'None selected'}
            </strong>
          </div>
        </div>

        {Array.isArray(r.conflicts) && r.conflicts.length > 0 && (
          <div className="hair-banner hair-banner--warn" style={{ marginTop: '1rem' }} role="status">
            <ul className="hair-list">
              {r.conflicts.map((item, idx) => <li key={idx}>{item}</li>)}
            </ul>
          </div>
        )}

        {Array.isArray(r.observations) && r.observations.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <h3 className="hair-card-title" style={{ marginBottom: '0.35rem' }}>How this estimate was formed</h3>
            <ul className="hair-list">
              {r.observations.map((item, idx) => <li key={idx}>{item}</li>)}
            </ul>
          </div>
        )}

        {recs.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <h3 className="hair-card-title" style={{ marginBottom: '0.5rem' }}>
              Suggested Haircare Categories
            </h3>
            <div className="hair-grid-2">
              {recs.slice(0, 6).map((item) => (
                <HairRecommendationCard key={item.category} recommendation={item} />
              ))}
            </div>
          </div>
        )}

        <p className="hair-muted" style={{ marginTop: '1rem' }}>{r.disclaimer}</p>

        <div className="hair-actions-bar" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={handleRestart}>
            Edit / Retake Assessment
          </button>
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-primary">
              Sign in to Save Your Profile
            </Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="card" aria-labelledby="hair-assessment-title">
      <div className="card-header">
        <div>
          <h2 id="hair-assessment-title" className="card-title">
            Guided Hair Self-Check ({step + 1} of {questions.length})
          </h2>
          <p className="card-subtitle">
            {isAuthenticated
              ? 'Save your answers to update your hair profile and personalize category guidance.'
              : 'Guest trial: explore the guided assessment without creating an account (results are not stored).'}
          </p>
        </div>
      </div>

      <div className="hair-progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="hair-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
        <h3 className="hair-card-title">{current.question}</h3>

        <div className="hair-option-list" role="group" aria-label={current.question}>
          {current.options.map((opt) => {
            const selected =
              current.type === 'single'
                ? answers[current.id] === opt.value
                : Array.isArray(answers[current.id]) && answers[current.id].includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                className="hair-option-btn"
                aria-pressed={selected}
                onClick={() =>
                  current.type === 'single'
                    ? selectSingle(current.id, opt.value)
                    : toggleMulti(current.id, opt.value)
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {step === questions.length - 1 && isAuthenticated && (
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={saveToProfile}
              onChange={(e) => setSaveToProfile(e.target.checked)}
            />
            Update my saved hair profile with these results
          </label>
        )}

        {stepError && (
          <div className="hair-banner hair-banner--error" role="alert">
            <span>{stepError}</span>
          </div>
        )}

        <div className="hair-actions-bar">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={step === 0 || submitting}
            onClick={() => {
              setStep((s) => Math.max(0, s - 1));
              setStepError('');
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={submitting}
            onClick={handleNext}
          >
            {submitting
              ? 'Evaluating…'
              : step === questions.length - 1
                ? 'View Assessment Summary'
                : 'Next Question'}
          </button>
        </div>
      </div>

      {questionnaire?.disclaimer && (
        <p className="hair-muted" style={{ marginTop: '1rem' }}>
          {questionnaire.disclaimer}
        </p>
      )}
    </section>
  );
}

export default HairManualAssessment;
