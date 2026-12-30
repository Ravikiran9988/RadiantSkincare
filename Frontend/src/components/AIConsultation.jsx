import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from './ui/WorkspaceHeader.jsx';
import { Icon } from './GlowIcon.jsx';
import { addAnalysisHistory, analyzeSkin, explainResults } from '../services/api.js';
import { getRecommendations, normalizeConcern, normalizeSkinType } from '../data/skincareRecommender.js';
import { getSkincareTips } from '../data/skincareTips.js';
import './AIConsultation.css';

const quickConcerns = [
  'Dryness and flaking',
  'Redness and sensitivity',
  'Oily T-zone and breakouts',
  'Dullness and uneven tone',
];

const ANALYSIS_TYPES = [
  'Complete Skin Analysis',
  'Skin Type',
  'Skin Concerns',
  'Skin Health',
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function AIConsultation() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [analysisType, setAnalysisType] = useState('Complete Skin Analysis');
  const [notes, setNotes] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressStage, setProgressStage] = useState('');
  const [error, setError] = useState('');
  const [unavailableNotices, setUnavailableNotices] = useState([]);
  const [result, setResult] = useState(null);
  const [explanation, setExplanation] = useState('');
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setError('Please upload a valid JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image size must be 5 MB or less.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setPhotoConsent(false);
    setError('');
    setUnavailableNotices([]);
    setResult(null);
    setExplanation('');
    setSavedToHistory(false);
  };

  const handleSubmit = async (event) => {
    if (event) event.preventDefault();
    if (!imageFile) {
      setError('Please upload a clear skin photo (JPEG, PNG, or WebP) to run AI analysis.');
      return;
    }

    if (!photoConsent) {
      setError('Please review and accept the photo-processing disclosure before continuing.');
      return;
    }

    setError('');
    setUnavailableNotices([]);
    setLoading(true);
    setResult(null);
    setExplanation('');
    setSavedToHistory(false);
    setProgressStage('Uploading image and running AI screening models…');

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('analysisType', analysisType);
      formData.append('consentGiven', 'true');
      if (notes.trim()) {
        formData.append('skinIssues', notes.trim());
      }

      const { data: resBody } = await analyzeSkin(formData);
      const analysis = resBody?.data || {};
      setResult(analysis);

      const detectedSkinType = normalizeSkinType(analysis.skinType) || '';
      const primaryConcernObj = analysis.screeningConcerns?.[0];
      const modelConcern = primaryConcernObj?.canonicalConcern || '';
      const userConcern = normalizeConcern(notes);
      const detectedConcern = modelConcern || userConcern;

      setProgressStage('Preparing skincare guidance…');
      const matchedProducts = detectedSkinType || detectedConcern
        ? getRecommendations(detectedConcern, detectedSkinType, 'Any Product', 3)
        : [];
      const routineTips = detectedSkinType && detectedConcern
        ? getSkincareTips(detectedSkinType, detectedConcern)
        : [];

      if (detectedSkinType || detectedConcern) {
        try {
          const { data: expBody } = await explainResults({
            skinProfile: {
              skinType: detectedSkinType,
              canonicalConcern: detectedConcern,
              concern: primaryConcernObj?.label || notes.trim(),
            },
            recommendedProducts: matchedProducts,
            routineTips,
          });
          setExplanation(expBody?.explanation || '');
        } catch {
          setExplanation('');
        }
      } else {
        setExplanation('The screening did not return a reliable skin type or concern for personalized matching. You can still review the observations above or complete a manual profile assessment.');
      }

      if (isLoggedIn) {
        try {
          const summaryText =
            primaryConcernObj?.label ||
            (analysis.skinType ? `Skin Type: ${analysis.skinType}` : 'AI Skin Screening');
          const confidence =
            typeof primaryConcernObj?.confidence === 'number'
              ? primaryConcernObj.confidence
              : typeof analysis.skinTypeConfidence === 'number'
                ? analysis.skinTypeConfidence
                : null;

          await addAnalysisHistory({
            skinType: detectedSkinType,
            skinIssues: notes.trim() || modelConcern,
            result: summaryText,
            confidence,
            source: analysis.source || 'ai',
          });
          setSavedToHistory(true);
        } catch {
          toast.info('Analysis complete, but could not save to your history.');
        }
      }
    } catch (err) {
      const payload = err.response?.data || {};
      const msg =
        payload.message ||
        'AI analysis service could not be reached. Please try again.';
      const warnings = Array.isArray(payload?.data?.warnings) ? payload.data.warnings : [];
      setUnavailableNotices(warnings);
      setError(msg);
    } finally {
      setLoading(false);
      setProgressStage('');
    }
  };

  const detectedSkinType = normalizeSkinType(result?.skinType) || '';
  const detectedConcern =
    result?.screeningConcerns?.[0]?.canonicalConcern ||
    normalizeConcern(notes) ||
    '';

  return (
    <section id="aiConsultation" className="dashboard-page consultation-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="skin"
          breadcrumbs={[
            { label: 'Dashboard', to: isLoggedIn ? '/dashboard' : '/' },
            { label: 'Skin Care', to: '/skin/dashboard' },
            { label: 'AI Skin Assessment' },
          ]}
          eyebrow="Glow with AI · Skin Analysis"
          title="AI-Assisted Skin Analysis"
          subtitle="Upload a clear photo and optionally describe what your skin is experiencing for educational, non-diagnostic screening and personalized product matching."
          actions={
            <Link to="/skin/assessment" className="btn btn-secondary btn-sm">
              Try Manual Assessment
            </Link>
          }
        />

        <div className="consultation-layout">
          <div className="card consultant-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">AI Skin Screening</h2>
                <p className="card-subtitle">
                  JPEG, PNG, or WebP up to 5 MB. Informational screening only — not a medical diagnosis.
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="sparkle" size={22} />
              </span>
            </div>

            <div className="concern-chips" role="group" aria-label="Quick concern suggestions">
              {quickConcerns.map((concern) => (
                <button
                  key={concern}
                  type="button"
                  className="chip"
                  aria-pressed={notes === concern}
                  onClick={() => {
                    setNotes(concern);
                    setError('');
                  }}
                >
                  {concern}
                </button>
              ))}
            </div>

            <form className="consultation-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="analysis-type">
                  Analysis focus
                </label>
                <select
                  id="analysis-type"
                  className="form-select"
                  value={analysisType}
                  onChange={(e) => setAnalysisType(e.target.value)}
                >
                  {ANALYSIS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ai-photo-upload">
                  Skin photo
                </label>
                <input
                  ref={fileInputRef}
                  id="ai-photo-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-input"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
                {previewUrl && (
                  <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img
                      src={previewUrl}
                      alt="Skin upload preview"
                      style={{
                        width: '88px',
                        height: '88px',
                        objectFit: 'cover',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        if (previewUrl) URL.revokeObjectURL(previewUrl);
                        setImageFile(null);
                        setPreviewUrl(null);
                        setPhotoConsent(false);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="skin-concerns">
                  Additional notes (optional)
                </label>
                <textarea
                  id="skin-concerns"
                  className="form-textarea"
                  placeholder="Describe your skin issues (e.g., oily T-zone, redness, dryness)…"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (error) setError('');
                  }}
                  rows={3}
                />
              </div>

              <div className="form-field" style={{ marginTop: '0.25rem' }}>
                <label htmlFor="ai-photo-consent" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer' }}>
                  <input
                    id="ai-photo-consent"
                    type="checkbox"
                    checked={photoConsent}
                    onChange={(e) => setPhotoConsent(e.target.checked)}
                    disabled={loading}
                    style={{ marginTop: '0.25rem' }}
                  />
                  <span>I consent to my skin photo being sent to Hugging Face Inference Providers solely to generate non-diagnostic skincare observations.</span>
                </label>
                <p className="card-subtitle" style={{ margin: '0.4rem 0 0 1.6rem' }}>
                  Your uploaded photo is discarded after analysis by default unless site-level retention is enabled. The assessment result may be saved to your RadiantSkincare account history. See our{' '}
                  <Link to="/privacy">Privacy Policy</Link> and <Link to="/terms">Terms of Use</Link>. This is not medical diagnosis or advertising use.
                </p>
              </div>

              {error && (
                <div className="alert alert-error" role="alert" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="alert-icon" aria-hidden="true">
                      <Icon name="alert" size={17} />
                    </span>
                    <span>{error}</span>
                  </div>
                  {unavailableNotices.length > 0 && (
                    <ul style={{ margin: '0.2rem 0 0 1.4rem', fontSize: '0.88rem' }}>
                      {unavailableNotices.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  )}
                  <div style={{ marginTop: '0.25rem' }}>
                    <Link to="/skin/assessment/manual" className="btn btn-secondary btn-sm">
                      Try Manual Skin Assessment Instead
                    </Link>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> {progressStage || 'Analyzing…'}
                  </>
                ) : (
                  <>
                    Run AI Screening <Icon name="arrowRight" size={17} />
                  </>
                )}
              </button>
            </form>

            {result && (
              <div className="alert alert-info consultation-response" role="status" aria-live="polite" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icon name="sparkle" size={17} />
                  <strong>AI Screening Summary</strong>
                  {savedToHistory && (
                    <span className="badge badge-green" style={{ marginLeft: '0.5rem' }}>
                      Saved to History
                    </span>
                  )}
                </div>

                {result.skinType && (
                  <p style={{ margin: 0 }}>
                    <strong>Estimated Skin Type:</strong> {result.skinType}
                    {typeof result.skinTypeConfidence === 'number' ? ` (${result.skinTypeConfidence}% model confidence)` : ''}
                  </p>
                )}

                {Array.isArray(result.screeningConcerns) && result.screeningConcerns.length > 0 ? (
                  <div>
                    <strong>Screening Observations:</strong>
                    <ul style={{ margin: '0.25rem 0 0 1.2rem' }}>
                      {result.screeningConcerns.map((c, idx) => (
                        <li key={idx}>
                          {c.label}
                          {typeof c.confidence === 'number' ? ` (${c.confidence}% confidence)` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : result.status === 'UNAVAILABLE' || result.status === 'FAILED' ? (
                  <p style={{ margin: 0 }}>
                    AI screening could not be completed for your photo right now. No result was saved — please try the guided Manual Skin Assessment instead.
                  </p>
                ) : (
                  <p style={{ margin: 0 }}>
                    No supported cosmetic concern observations were returned by the active visual model.
                  </p>
                )}

                {result.skinSignals?.available && (
                  <div>
                    <p style={{ margin: 0 }}>
                      <strong>Model-reported visual signal scores:</strong>{' '}
                      {[
                        result.skinSignals.hydration !== null && `Hydration signal: ${result.skinSignals.hydration}%`,
                        result.skinSignals.structure !== null && `Structure signal: ${result.skinSignals.structure}%`,
                        result.skinSignals.elasticity !== null && `Elasticity signal: ${result.skinSignals.elasticity}%`,
                        result.skinSignals.sunDamage !== null && `Sun-exposure signal: ${result.skinSignals.sunDamage}%`,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.82rem' }}>
                      These are raw model scores, not measured hydration, elasticity, skin structure, or sun damage.
                    </p>
                  </div>
                )}

                {explanation && <p style={{ margin: 0 }}>{explanation}</p>}

                {Array.isArray(result.warnings) && result.warnings.length > 0 && (
                  <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.85 }}>
                    Note: {result.warnings.join(' | ')}
                  </p>
                )}

                {Array.isArray(result.limitations) && result.limitations.length > 0 && (
                  <details style={{ margin: 0, fontSize: '0.85rem' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Important limitations of AI screening</summary>
                    <ul style={{ margin: '0.35rem 0 0 1.1rem' }}>
                      {result.limitations.map((limitation, index) => (
                        <li key={index}>{limitation}</li>
                      ))}
                    </ul>
                  </details>
                )}

                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 500, display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                  <Icon name="alert" size={16} />
                  <span>{result.disclaimer || 'AI screening is informational only and is not a medical diagnosis. Consult a qualified dermatologist for medical concerns.'}</span>
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      navigate('/products', {
                        state: {
                          skinType: detectedSkinType || undefined,
                          concern: detectedConcern || undefined,
                        },
                      })
                    }
                  >
                    View Matched Products <Icon name="arrowRight" size={14} />
                  </button>
                  {!isLoggedIn && (
                    <Link to="/login" className="btn btn-secondary btn-sm">
                      Log in to save history
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          <aside className="consultation-aside" aria-label="Consultation tips and next steps">
            <div className="card">
              <h2 className="card-title">How to get better screening results</h2>
              <ul className="aside-list">
                <li>
                  <Icon name="checkCircle" size={17} /> Use natural, even lighting with a clean face.
                </li>
                <li>
                  <Icon name="checkCircle" size={17} /> Avoid heavy filters or blurry close-ups.
                </li>
                <li>
                  <Icon name="checkCircle" size={17} /> Mention sensitivities or active products you currently use.
                </li>
              </ul>
            </div>

            <div className="card aside-cta">
              <h2 className="card-title">Ready for your full routine?</h2>
              <p className="card-subtitle">
                Track morning and evening steps, view screening trends, and get climate-aware skincare guidance on your dashboard.
              </p>
              <div className="aside-actions">
                <Link to="/dashboard" className="btn btn-primary">
                  Open Dashboard
                </Link>
                <Link to="/products" className="btn btn-secondary">
                  Browse 318+ Formulations
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default AIConsultation;
