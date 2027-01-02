import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from './ui/WorkspaceHeader.jsx';
import { Icon } from './GlowIcon.jsx';
import { addAnalysisHistory, analyzeSkin } from '../services/api.js';
import './AIConsultation.css';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function AIConsultation() {
  const fileInputRef = useRef(null);
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unavailableNotices, setUnavailableNotices] = useState([]);
  const [result, setResult] = useState(null);
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [showManualPrompt, setShowManualPrompt] = useState(false);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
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
    setSavedToHistory(false);
    setShowManualPrompt(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!imageFile) {
      setError('Please upload a clear skin photo to detect your skin type.');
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
    setSavedToHistory(false);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('analysisType', 'Skin Type');
      formData.append('consentGiven', 'true');

      const { data: response } = await analyzeSkin(formData);
      const analysis = response?.data || {};
      setResult(analysis);
      setShowManualPrompt(Boolean(analysis.skinType));

      if (isLoggedIn && analysis.skinType) {
        try {
          await addAnalysisHistory({
            skinType: analysis.skinType,
            skinIssues: '',
            result: `Estimated Skin Type: ${analysis.skinType}`,
            confidence: typeof analysis.skinTypeConfidence === 'number' ? analysis.skinTypeConfidence : null,
            source: analysis.source || 'ai',
          });
          setSavedToHistory(true);
        } catch {
          toast.info('Skin type detected, but could not save it to your history.');
        }
      }
    } catch (err) {
      const payload = err.response?.data || {};
      setError(payload.message || 'Skin type detection is temporarily unavailable. Please try again.');
      setUnavailableNotices(Array.isArray(payload?.data?.warnings) ? payload.data.warnings : []);
    } finally {
      setLoading(false);
    }
  };

  const clearPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    setPhotoConsent(false);
    setResult(null);
    setSavedToHistory(false);
    setShowManualPrompt(false);
    setError('');
    setUnavailableNotices([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <section id="aiConsultation" className="dashboard-page consultation-page consultation-page--compact">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="skin"
          breadcrumbs={[
            { label: 'Dashboard', to: isLoggedIn ? '/dashboard' : '/' },
            { label: 'Skin Care', to: '/skin/dashboard' },
            { label: 'AI Skin Type Detection' },
          ]}
          eyebrow="Glow with AI · Skin Analysis"
          title="AI Skin Type Detection"
          subtitle="Upload a clear face photo to estimate your skin type. This image-based screening is educational and non-diagnostic."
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
                <h2 className="card-title">Detect Your Skin Type</h2>
                <p className="card-subtitle">
                  JPEG, PNG, or WebP up to 5 MB. The image model estimates one skin type only.
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="sparkle" size={22} />
              </span>
            </div>

            <form className="consultation-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="ai-photo-upload">Skin photo</label>
                <input
                  ref={fileInputRef}
                  id="ai-photo-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-input"
                  onChange={(event) => handleFileSelect(event.target.files?.[0])}
                  disabled={loading}
                />
                {previewUrl && (
                  <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img
                      src={previewUrl}
                      alt="Skin photo preview"
                      style={{ width: '112px', height: '112px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <button type="button" className="btn btn-secondary btn-sm" onClick={clearPhoto} disabled={loading}>
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              <div className="form-field" style={{ marginTop: '0.25rem' }}>
                <label htmlFor="ai-photo-consent" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer' }}>
                  <input
                    id="ai-photo-consent"
                    type="checkbox"
                    checked={photoConsent}
                    onChange={(event) => setPhotoConsent(event.target.checked)}
                    disabled={loading}
                    style={{ marginTop: '0.25rem' }}
                  />
                  <span>I consent to my skin photo being sent to Hugging Face Inference Providers solely to estimate my skin type.</span>
                </label>
                <p className="card-subtitle" style={{ margin: '0.4rem 0 0 1.6rem' }}>
                  Your uploaded photo is discarded after analysis by default unless site-level retention is enabled. The estimated skin type may be saved to your RadiantSkincare account history. See our{' '}
                  <Link to="/privacy">Privacy Policy</Link> and <Link to="/terms">Terms of Use</Link>.
                </p>
              </div>

              {error && (
                <div className="alert alert-error" role="alert" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="alert-icon" aria-hidden="true"><Icon name="alert" size={17} /></span>
                    <span>{error}</span>
                  </div>
                  {unavailableNotices.length > 0 && (
                    <ul style={{ margin: '0.2rem 0 0 1.4rem', fontSize: '0.88rem' }}>
                      {unavailableNotices.map((notice, index) => <li key={index}>{notice}</li>)}
                    </ul>
                  )}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <><span className="spinner" aria-hidden="true" /> Detecting skin type…</> : <>Detect Skin Type <Icon name="arrowRight" size={17} /></>}
              </button>
            </form>

            {result && (
              <div className="alert alert-info consultation-response" role="status" aria-live="polite" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.65rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icon name="sparkle" size={17} />
                  <strong>Skin Type Result</strong>
                  {savedToHistory && <span className="badge badge-green" style={{ marginLeft: '0.5rem' }}>Saved to History</span>}
                </div>
                {result.skinType ? (
                  <>
                    <p style={{ margin: 0, fontSize: '1.1rem' }}><strong>Estimated Skin Type: {result.skinType}</strong></p>
                    {typeof result.skinTypeConfidence === 'number' && (
                      <p style={{ margin: 0 }}>Model confidence: {result.skinTypeConfidence}%</p>
                    )}
                  </>
                ) : (
                  <p style={{ margin: 0 }}>The model could not confidently identify a supported skin type from this image. Try a clear, unfiltered photo in natural lighting.</p>
                )}
                {Array.isArray(result.warnings) && result.warnings.length > 0 && (
                  <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                    {result.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
                  </ul>
                )}
                <p style={{ margin: 0, fontSize: '0.85rem' }}>
                  This is an AI estimate, not a medical assessment. Lighting, camera quality, and image conditions can affect the result.
                </p>
                {showManualPrompt && result.skinType && (
                  <div className="skin-manual-prompt" role="dialog" aria-labelledby="skin-manual-prompt-title">
                    <div className="skin-manual-prompt__icon" aria-hidden="true"><Icon name="sparkle" size={20} /></div>
                    <div className="skin-manual-prompt__content">
                      <h3 id="skin-manual-prompt-title">Make your skin profile more reliable</h3>
                      <p>AI can misread a photo because of lighting, camera quality, or temporary skin conditions. Your real-life observations—especially T-zone oiliness and cheek dryness—can help confirm or correct this estimate.</p>
                      <div className="skin-manual-prompt__actions">
                        <Link
                          to="/skin/assessment/manual"
                          state={{ aiSkinType: result.skinType, aiConfidence: result.skinTypeConfidence ?? null }}
                          className="btn btn-primary btn-sm"
                        >
                          Complete Manual Assessment <Icon name="arrowRight" size={15} />
                        </Link>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowManualPrompt(false)}>
                          Maybe Later
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="card consultant-card">
            <h2 className="card-title">Get a clearer result</h2>
            <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.2rem', lineHeight: 1.8 }}>
              <li>Use natural, even lighting.</li>
              <li>Take a clear, front-facing photo.</li>
              <li>Avoid filters, makeup, and heavy shadows.</li>
              <li>Make sure your face is in focus.</li>
            </ul>
            <p className="card-subtitle" style={{ marginTop: '1rem' }}>
              Skin types returned by the model: Oily, Dry, Normal, Combination, Sensitive, or Uncertain.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default AIConsultation;
