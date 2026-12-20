import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import Modal from '../components/Modal.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import HelpTooltip from '../components/ui/HelpTooltip.jsx';
import '../components/ui/BeginnerUI.css';
import {
  addAnalysisHistory,
  addChecklistItem,
  analyzeSkin,
  clearAnalysisHistory,
  deleteHistoryItem,
  exportAnalysisHistory,
  fetchDashboardData,
  fetchWeatherByCity,
  fetchWeatherByCoords,
  updateChecklist,
} from '../services/api.js';
import { SKIN_CONCERNS, SKIN_TYPES } from '../data/products.js';
import { getRecommendations } from '../data/skincareRecommender.js';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip);

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function buildManualClimateGuidance(climate) {
  const key = String(climate || '').toLowerCase();
  if (key === 'rainy' || key === 'humid') {
    return {
      location: 'Manual Climate (Humid)',
      condition: 'Humid',
      temperatureC: null,
      humidity: null,
      tips: 'High humidity detected. Opt for lightweight, non-comedogenic gel textures and gentle pore-clearing care.',
      recommendedProductTypes: ['Foaming Gel Cleanser', 'Niacinamide Serum', 'Oil-Free Gel Moisturizer'],
    };
  }
  if (key === 'sunny') {
    return {
      location: 'Manual Climate (Sunny / High UV)',
      condition: 'Sunny',
      temperatureC: null,
      humidity: null,
      tips: 'High UV exposure. Prioritize broad-spectrum SPF 50+ reapplication and morning antioxidant support.',
      recommendedProductTypes: ['Broad-Spectrum SPF 50', 'Vitamin C Serum', 'Hydrating Mist'],
    };
  }
  if (key === 'cold') {
    return {
      location: 'Manual Climate (Cold / Dry)',
      condition: 'Cold',
      temperatureC: null,
      humidity: null,
      tips: 'Cool or dry air can stress your moisture barrier. Layer humectants under ceramide-rich creams.',
      recommendedProductTypes: ['Ceramide Barrier Cream', 'Hyaluronic Acid Serum', 'Gentle Cream Cleanser'],
    };
  }
  return {
    location: 'Manual Climate (Mild)',
    condition: 'Mild',
    temperatureC: null,
    humidity: null,
    tips: 'Mild conditions. Maintain a balanced cleanse, hydrate, and daily SPF routine.',
    recommendedProductTypes: ['Gentle Daily Cleanser', 'Hyaluronic Acid Serum', 'Broad-Spectrum SPF 30+'],
  };
}

function Dashboard() {
  const fileInputRef = useRef(null);

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [userInfo, setUserInfo] = useState(null);

  // Morning & Evening Routines
  const [routineChecklist, setRoutineChecklist] = useState([]);
  const [routineTab, setRoutineTab] = useState('ALL');
  const [newStepText, setNewStepText] = useState('');
  const [newStepTime, setNewStepTime] = useState('AM');
  const [savingRoutine, setSavingRoutine] = useState(false);

  // AI Skin Screening
  const [skinIssues, setSkinIssues] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [photoConsent, setPhotoConsent] = useState(false);

  // Screening History
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('ALL');

  // Product Recommendations
  const [productForm, setProductForm] = useState({ concern: '', skin_type: '' });
  const [productMatches, setProductMatches] = useState([]);
  const [productError, setProductError] = useState('');

  // Climate-Aware Weather Guidance (Backend-proxied)
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [manualClimate, setManualClimate] = useState('');

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const { data } = await fetchDashboardData();
      setRoutineChecklist(Array.isArray(data.routineChecklist) ? data.routineChecklist : []);
      setAnalysisHistory(Array.isArray(data.analysisHistory) ? data.analysisHistory : []);
      setUserInfo(data.user || {});
    } catch (err) {
      setDashboardError(
        err.response?.data?.message || 'We could not load your saved dashboard data right now.'
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadGeoWeather = useCallback(() => {
    if (!navigator.geolocation) {
      setWeatherLoading(false);
      setWeatherError('Geolocation is not supported by your browser. Enter a city or choose a climate below.');
      return;
    }

    setWeatherLoading(true);
    setWeatherError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { data } = await fetchWeatherByCoords(coords.latitude, coords.longitude);
          setWeatherData(data);
        } catch (err) {
          setWeatherError(
            err.response?.data?.message || 'Live weather is unavailable right now. Use city lookup or manual climate mode.'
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
  }, []);

  useEffect(() => {
    loadDashboard();
    loadGeoWeather();
  }, [loadDashboard, loadGeoWeather]);

  // Routine handlers
  const filteredRoutine = useMemo(() => {
    return routineChecklist
      .map((item, idx) => ({ ...item, _idx: idx }))
      .filter((item) => {
        if (routineTab === 'AM') return item.timeOfDay === 'AM' || item.timeOfDay === 'AM | PM' || !item.timeOfDay;
        if (routineTab === 'PM') return item.timeOfDay === 'PM' || item.timeOfDay === 'AM | PM' || !item.timeOfDay;
        return true;
      });
  }, [routineChecklist, routineTab]);

  const completedCount = routineChecklist.filter((i) => i.done).length;
  const completionPct =
    routineChecklist.length > 0 ? Math.round((completedCount / routineChecklist.length) * 100) : 0;

  const handleToggleStep = async (index) => {
    const previous = routineChecklist;
    const updated = routineChecklist.map((item, idx) =>
      idx === index ? { ...item, done: !item.done } : item
    );
    setRoutineChecklist(updated);

    try {
      const { data } = await updateChecklist(updated);
      if (Array.isArray(data.routineChecklist)) {
        setRoutineChecklist(data.routineChecklist);
      }
    } catch {
      setRoutineChecklist(previous);
      toast.error('Could not save routine update.');
    }
  };

  const handleAddCustomStep = async (e) => {
    e.preventDefault();
    if (!newStepText.trim()) return;
    setSavingRoutine(true);
    try {
      const { data } = await addChecklistItem({
        step: newStepText.trim(),
        timeOfDay: newStepTime,
      });
      if (Array.isArray(data.routineChecklist)) {
        setRoutineChecklist(data.routineChecklist);
      }
      setNewStepText('');
      toast.success(data.alreadyExists ? 'Step already in routine.' : 'Added routine step.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add routine step.');
    } finally {
      setSavingRoutine(false);
    }
  };

  const handleRemoveStep = async (index) => {
    const previous = routineChecklist;
    const updated = routineChecklist.filter((_, idx) => idx !== index);
    setRoutineChecklist(updated);
    try {
      const { data } = await updateChecklist(updated);
      if (Array.isArray(data.routineChecklist)) {
        setRoutineChecklist(data.routineChecklist);
      }
    } catch {
      setRoutineChecklist(previous);
      toast.error('Could not remove routine step.');
    }
  };

  // AI Screening handler
  const handleFileChange = (file) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      setAnalysisError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setAnalysisError('Image must be 5 MB or smaller.');
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setPhotoConsent(false);
    setAnalysisError('');
  };

  const handleSkinAnalysisSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setAnalysisError('Please upload a skin photo for AI screening.');
      return;
    }
    if (!photoConsent) {
      setAnalysisError('Please review and accept the photo-processing disclosure before continuing.');
      return;
    }

    setAnalysisLoading(true);
    setAnalysisError('');
    setAnalysisResult(null);

    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      fd.append('analysisType', 'Complete Skin Analysis');
      fd.append('consentGiven', 'true');
      if (skinIssues.trim()) fd.append('skinIssues', skinIssues.trim());

      const { data: resBody } = await analyzeSkin(fd);
      const resultData = resBody?.data || {};
      setAnalysisResult(resultData);

      const topConcern = resultData.screeningConcerns?.[0];
      const summary =
        topConcern?.label ||
        (resultData.skinType ? `Skin Type: ${resultData.skinType}` : 'AI Skin Screening');
      const rawConfidence =
        typeof topConcern?.confidence === 'number'
          ? topConcern.confidence
          : resultData.skinTypeConfidence;
      const confidence =
        typeof rawConfidence === 'number' && Number.isFinite(rawConfidence) &&
        rawConfidence >= 0 && rawConfidence <= 100
          ? rawConfidence
          : null;

      const { data: historyRes } = await addAnalysisHistory({
        skinType: resultData.skinType || '',
        skinIssues: skinIssues.trim() || topConcern?.canonicalConcern || 'General screening',
        result: summary,
        confidence,
        source: resultData.source || 'ai',
      });
      if (Array.isArray(historyRes.analysisHistory)) {
        setAnalysisHistory(historyRes.analysisHistory);
      }
      toast.success('AI screening complete and saved to history.');
    } catch (err) {
      setAnalysisError(
        err.response?.data?.message || 'AI screening failed. Please check backend AI configuration.'
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Product Matcher handler
  const handleProductMatchSubmit = (e) => {
    e.preventDefault();
    if (!productForm.concern && !productForm.skin_type) {
      setProductError('Please select at least a skin type or skin concern.');
      return;
    }
    setProductError('');
    const matches = getRecommendations(productForm.concern, productForm.skin_type, 'Any Product', 4);
    setProductMatches(matches);
  };

  const handleAddProductToRoutine = async (product) => {
    try {
      const { data } = await addChecklistItem({
        step: `${product.product_name} (${product.product_type})`,
        timeOfDay: product.routine || 'AM | PM',
        productId: product.product_id,
        productName: product.product_name,
      });
      if (Array.isArray(data.routineChecklist)) {
        setRoutineChecklist(data.routineChecklist);
      }
      toast.success(
        data.alreadyExists
          ? `${product.product_name} is already in your routine.`
          : `Added ${product.product_name} to your routine.`
      );
    } catch {
      toast.error('Failed to add product to routine.');
    }
  };

  // Weather handlers
  const handleCitySearch = async (e) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const { data } = await fetchWeatherByCity(cityInput.trim());
      setWeatherData(data);
    } catch (err) {
      setWeatherError(err.response?.data?.message || 'City lookup failed. Try manual climate selection.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleManualClimate = (e) => {
    e.preventDefault();
    if (!manualClimate) return;
    setWeatherError('');
    setWeatherData(buildManualClimateGuidance(manualClimate));
  };

  // Screening History filtering & chart
  const handleExportHistory = async (format) => {
    try {
      const response = await exportAnalysisHistory(format);
      const mime = format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json';
      const blob = new Blob([response.data], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `radiant-skincare-screening-history.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Screening history exported (${format.toUpperCase()}).`);
    } catch {
      toast.error('Could not export screening history.');
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    if (!id) return;
    try {
      const { data } = await deleteHistoryItem(id);
      setAnalysisHistory(Array.isArray(data.analysisHistory) ? data.analysisHistory : []);
      toast.success('Screening record removed.');
    } catch {
      toast.error('Could not remove screening record.');
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Clear all screening history records? This cannot be undone.')) return;
    try {
      await clearAnalysisHistory();
      setAnalysisHistory([]);
      toast.success('Screening history cleared.');
    } catch {
      toast.error('Could not clear screening history.');
    }
  };

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'ALL') return analysisHistory;
    return analysisHistory.filter(
      (item) => (item.skinType || '').toLowerCase() === historyFilter.toLowerCase()
    );
  }, [analysisHistory, historyFilter]);

  const confidenceChartData = useMemo(() => {
    const withConf = [...analysisHistory]
      .filter((item) => typeof item.confidence === 'number')
      .reverse();
    if (withConf.length < 2) return null;

    return {
      labels: withConf.map((item) =>
        item.date ? new Date(item.date).toLocaleDateString() : 'Record'
      ),
      datasets: [
        {
          label: 'Model Confidence (%)',
          data: withConf.map((item) => item.confidence),
          borderColor: '#ec4899',
          backgroundColor: 'rgba(236, 72, 153, 0.2)',
          tension: 0.3,
        },
      ],
    };
  }, [analysisHistory]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Personal skincare hub
            </span>
            <h1>Welcome, {userInfo?.username || localStorage.getItem('username') || 'Friend'}</h1>
            <p>
              Run AI skin screening, manage your morning &amp; evening routines, track screening history, and check climate-aware guidance.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/skincare-plan" className="btn btn-primary">
              My Skincare Plan
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Explore Formulations
            </Link>
            <Link to="/profile" className="btn btn-secondary">
              Account Settings
            </Link>
          </div>
        </header>

        {/* Beginner Quick-Start & Explore Hub */}
        <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="quick-start-title">
          <div className="card-header" style={{ marginBottom: '0.25rem' }}>
            <div>
              <h2 id="quick-start-title" className="card-title">
                Quick Start &amp; Explore
              </h2>
              <p className="card-subtitle">
                New here? Pick any starting point below — you can go at your own pace.
              </p>
            </div>
          </div>

          <div className="quick-start-grid">
            <Link to="/ai-consultation" className="quick-start-card">
              <strong>
                <Icon name="scan" size={16} /> Skin Analysis
              </strong>
              <span>Upload a photo with consent for educational skin observations.</span>
            </Link>
            <Link to="/skincare-plan" className="quick-start-card">
              <strong>
                <Icon name="clipboard" size={16} /> My Skincare Plan
              </strong>
              <span>Simple morning &amp; evening suggestions tailored to your profile.</span>
            </Link>
            <Link to="/haircare" className="quick-start-card">
              <strong>
                <Icon name="leaf" size={16} /> Haircare &amp; Wash Days
              </strong>
              <span>Build your hair profile and plan flexible weekly care.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong>
                <Icon name="shield" size={16} /> Ingredients Guide
              </strong>
              <span>Understand labels, compare formulas, and check compatibility.</span>
            </Link>
            <Link to="/routines" className="quick-start-card">
              <strong>
                <Icon name="history" size={16} /> My Routine &amp; Shelf
              </strong>
              <span>Track daily steps, open dates, expiry, and patch tests.</span>
            </Link>
            <Link to="/assistant" className="quick-start-card">
              <strong>
                <Icon name="sparkle" size={16} /> AI Beauty Assistant
              </strong>
              <span>Ask beginner skincare &amp; haircare questions anytime.</span>
            </Link>
          </div>

          <div className="glossary-strip" aria-label="Common beauty terms explained">
            <strong>Quick terms:</strong>
            <span className="glossary-item">
              Skin barrier <HelpTooltip termKey="skin-barrier" />
            </span>
            <span className="glossary-item">
              Sebum <HelpTooltip termKey="sebum" />
            </span>
            <span className="glossary-item">
              Hair porosity <HelpTooltip termKey="hair-porosity" />
            </span>
            <span className="glossary-item">
              INCI <HelpTooltip termKey="inci" />
            </span>
            <span className="glossary-item">
              PAO <HelpTooltip termKey="pao" />
            </span>
          </div>
        </section>

        <section
          className="card"
          style={{
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            background: 'var(--gradient-spotlight)',
          }}
          aria-labelledby="dashboard-plan-cta-title"
        >
          <div>
            <h2 id="dashboard-plan-cta-title" className="card-title" style={{ margin: '0 0 0.25rem' }}>
              Personalized AM &amp; PM Skincare Plan
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              View your suggested morning &amp; evening plan, product usage guidance, seasonal adaptations, and beginner basics—separate from your daily checklist below.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/skincare-plan" className="btn btn-primary btn-sm">
              Open Skincare Plan <Icon name="arrowRight" size={16} />
            </Link>
            <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
              Open Haircare Plan
            </Link>
          </div>
        </section>

        {dashboardError && (
          <div className="alert alert-error" role="alert">
            <span>{dashboardError}</span>
          </div>
        )}

        <div className="dashboard-grid">
          {/* 1. Morning & Evening Routines */}
          <section className="card dashboard-card" aria-labelledby="routine-title">
            <div className="card-header">
              <div>
                <h2 id="routine-title" className="card-title">
                  Morning &amp; Evening Routines
                </h2>
                <p className="card-subtitle">
                  {completedCount} of {routineChecklist.length} steps completed ({completionPct}%)
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="checkCircle" size={20} />
              </span>
            </div>

            <div className="filter-chips" style={{ marginBottom: '0.75rem' }}>
              {['ALL', 'AM', 'PM'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className="chip"
                  aria-pressed={routineTab === tab}
                  onClick={() => setRoutineTab(tab)}
                >
                  {tab === 'ALL' ? 'All Steps' : tab === 'AM' ? 'Morning (AM)' : 'Evening (PM)'}
                </button>
              ))}
            </div>

            {dashboardLoading ? (
              <p>Loading your saved routine…</p>
            ) : filteredRoutine.length === 0 ? (
              <p className="empty-text">No steps in this view yet. Add a custom step or pick a product from our catalog.</p>
            ) : (
              <ul className="routine-list">
                {filteredRoutine.map((item) => (
                  <li key={`${item._idx}-${item.step}`} className="routine-item">
                    <label className="routine-label">
                      <input
                        type="checkbox"
                        checked={Boolean(item.done)}
                        onChange={() => handleToggleStep(item._idx)}
                      />
                      <span className={item.done ? 'done-step' : ''}>
                        {item.step} <small>({item.timeOfDay || 'AM | PM'})</small>
                      </span>
                    </label>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleRemoveStep(item._idx)}
                      aria-label={`Remove ${item.step}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddCustomStep} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Add custom step (e.g., Vitamin C Serum)"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
                style={{ flex: '1 1 180px' }}
              />
              <select
                className="form-select"
                value={newStepTime}
                onChange={(e) => setNewStepTime(e.target.value)}
                aria-label="Time of day"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
                <option value="AM | PM">AM | PM</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingRoutine}>
                {savingRoutine ? 'Adding…' : 'Add Step'}
              </button>
            </form>
          </section>

          {/* 2. AI Skin Screening */}
          <section className="card dashboard-card" aria-labelledby="ai-screen-title">
            <div className="card-header">
              <div>
                <h2 id="ai-screen-title" className="card-title">
                  AI Skin Screening
                </h2>
                <p className="card-subtitle">
                  Upload a skin photo for backend-proxied AI screening (not a medical diagnosis).
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="sparkle" size={20} />
              </span>
            </div>

            <form onSubmit={handleSkinAnalysisSubmit} className="dashboard-form">
              <div className="form-field">
                <label className="form-label" htmlFor="dash-skin-issues">
                  Notes / Concerns (optional)
                </label>
                <input
                  id="dash-skin-issues"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Redness, dryness, breakouts"
                  value={skinIssues}
                  onChange={(e) => setSkinIssues(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="dash-skin-image">
                  Skin Photo (JPEG, PNG, WebP · max 5 MB)
                </label>
                <input
                  ref={fileInputRef}
                  id="dash-skin-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-input"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
              </div>
              {preview && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <img
                    src={preview}
                    alt="Selected skin photo preview"
                    style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '10px' }}
                  />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsPreviewOpen(true)}>
                    Inspect Photo
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={analysisLoading}
                    onClick={() => {
                      if (preview) URL.revokeObjectURL(preview);
                      setPreview(null);
                      setImageFile(null);
                      setPhotoConsent(false);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                      setAnalysisResult(null);
                      setAnalysisError('');
                    }}
                  >
                    Remove photo
                  </button>
                </div>
              )}

              <div className="form-field" style={{ marginTop: '0.25rem' }}>
                <label htmlFor="dash-skin-photo-consent" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer' }}>
                  <input
                    id="dash-skin-photo-consent"
                    type="checkbox"
                    checked={photoConsent}
                    onChange={(e) => setPhotoConsent(e.target.checked)}
                    disabled={analysisLoading}
                    style={{ marginTop: '0.25rem' }}
                  />
                  <span>I consent to my skin photo being sent to Hugging Face Inference Providers solely to generate non-diagnostic skincare observations.</span>
                </label>
                <p className="card-subtitle" style={{ margin: '0.4rem 0 0 1.6rem' }}>
                  Your uploaded photo is discarded after analysis by default unless site-level retention is enabled. The assessment result may be saved to your RadiantSkincare account history.
                </p>
              </div>

              {analysisError && (
                <div className="alert alert-error" role="alert">
                  <span>{analysisError}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={analysisLoading}>
                {analysisLoading ? 'Running AI Screening…' : 'Analyze Skin Photo'}
              </button>
            </form>

            {analysisResult && (
              <div className="alert alert-info" style={{ marginTop: '0.75rem', flexDirection: 'column', alignItems: 'flex-start' }}>
                {analysisResult.skinType && (
                  <p style={{ margin: 0 }}>
                    <strong>Skin Type:</strong> {analysisResult.skinType}
                    {typeof analysisResult.skinTypeConfidence === 'number'
                      ? ` (${analysisResult.skinTypeConfidence}% model confidence)`
                      : ''}
                  </p>
                )}
                {analysisResult.screeningConcerns?.[0] && (
                  <p style={{ margin: 0 }}>
                    <strong>Observation:</strong> {analysisResult.screeningConcerns[0].label}
                    {typeof analysisResult.screeningConcerns[0].confidence === 'number'
                      ? ` (${analysisResult.screeningConcerns[0].confidence}% confidence)`
                      : ''}
                  </p>
                )}
                <p style={{ margin: 0, fontSize: '0.82rem' }}>
                  ⚠️ Informational screening only — not a medical diagnosis.
                </p>
              </div>
            )}
          </section>

          {/* 3. Climate-Aware Guidance */}
          <section className="card dashboard-card" aria-labelledby="weather-title">
            <div className="card-header">
              <div>
                <h2 id="weather-title" className="card-title">
                  Climate-Aware Skincare Guidance
                </h2>
                <p className="card-subtitle">
                  Powered securely via our backend weather service.
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="sun" size={20} />
              </span>
            </div>

            {weatherLoading ? (
              <p>Checking local weather…</p>
            ) : weatherData ? (
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <p style={{ margin: 0 }}>
                  <strong>Location:</strong> {weatherData.location}
                  {weatherData.temperatureC !== null && ` · ${weatherData.temperatureC}°C`}
                  {weatherData.humidity !== null && ` · ${weatherData.humidity}% humidity`}
                  {weatherData.condition && ` (${weatherData.condition})`}
                </p>
                {weatherData.updatedAt && (
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                    Updated: {new Date(weatherData.updatedAt).toLocaleString()} · UV index: {weatherData.uvIndex ?? 'Not available'}
                  </p>
                )}
                <p style={{ margin: 0 }}>{weatherData.tips}</p>
                {Array.isArray(weatherData.recommendedProductTypes) && (
                  <div className="catalog-tags">
                    {weatherData.recommendedProductTypes.map((p) => (
                      <span key={p} className="badge badge-purple">
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {weatherError && (
              <p className="form-hint" style={{ marginTop: '0.5rem' }}>
                {weatherError}
              </p>
            )}

            <form onSubmit={handleCitySearch} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Enter city (e.g., Mumbai, London)"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                Check City
              </button>
            </form>

            <form onSubmit={handleManualClimate} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <select
                className="form-select"
                value={manualClimate}
                onChange={(e) => setManualClimate(e.target.value)}
                aria-label="Manual climate selector"
              >
                <option value="">Or select climate manually…</option>
                <option value="sunny">Sunny / High UV</option>
                <option value="humid">Rainy / Humid</option>
                <option value="cold">Cold / Dry</option>
                <option value="mild">Mild / Balanced</option>
              </select>
              <button type="submit" className="btn btn-secondary btn-sm">
                Apply
              </button>
            </form>
          </section>

          {/* 4. Quick Product Recommendation */}
          <section className="card dashboard-card" aria-labelledby="rec-title">
            <div className="card-header">
              <div>
                <h2 id="rec-title" className="card-title">
                  Quick Product Match
                </h2>
                <p className="card-subtitle">
                  Deterministic formulation matching from our 132-product catalog.
                </p>
              </div>
            </div>

            <form onSubmit={handleProductMatchSubmit} style={{ display: 'grid', gap: '0.6rem' }}>
              <select
                className="form-select"
                value={productForm.skin_type}
                onChange={(e) => setProductForm({ ...productForm, skin_type: e.target.value })}
                aria-label="Skin Type"
              >
                <option value="">Select Skin Type</option>
                {SKIN_TYPES.filter((s) => s !== 'Not Sure').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                className="form-select"
                value={productForm.concern}
                onChange={(e) => setProductForm({ ...productForm, concern: e.target.value })}
                aria-label="Skin Concern"
              >
                <option value="">Select Skin Concern</option>
                {SKIN_CONCERNS.filter((c) => c !== 'Not Sure').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {productError && <p className="form-error">{productError}</p>}
              <button type="submit" className="btn btn-primary btn-sm">
                Find Matches
              </button>
              {(productForm.skin_type || productForm.concern) && (
                <Link
                  to="/products"
                  state={{ skinType: productForm.skin_type, concern: productForm.concern }}
                  className="btn btn-secondary btn-sm"
                  style={{ textAlign: 'center' }}
                >
                  Open Full Catalog &amp; Ingredient Details
                </Link>
              )}
            </form>

            {productMatches.length > 0 && (
              <ul className="routine-list" style={{ marginTop: '0.75rem' }}>
                {productMatches.map(({ product, score }) => (
                  <li key={product.product_id} className="routine-item">
                    <div>
                      <strong>{product.product_name}</strong> ({score}% match)
                      <div style={{ fontSize: '0.82rem' }}>{product.how_to_use}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleAddProductToRoutine(product)}
                    >
                      + Routine
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* 5. Screening History & Confidence Trends */}
        <section className="card" style={{ marginTop: '1.5rem' }} aria-labelledby="history-title">
          <div className="card-header">
            <div>
              <h2 id="history-title" className="card-title">
                Screening History
              </h2>
              <p className="card-subtitle">
                Your persisted skin screening records. Model confidence indicates algorithmic certainty, not medical improvement.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <select
                className="form-select"
                style={{ width: 'auto' }}
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                aria-label="Filter screening history by skin type"
              >
                <option value="ALL">All Skin Types</option>
                {SKIN_TYPES.filter((s) => s !== 'Not Sure').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {analysisHistory.length > 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleExportHistory('csv')}
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleExportHistory('json')}
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleClearHistory}
                  >
                    Clear All
                  </button>
                </>
              )}
            </div>
          </div>

          {confidenceChartData && (
            <div style={{ maxHeight: '220px', marginBottom: '1rem' }}>
              <Line
                data={confidenceChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { y: { min: 0, max: 100 } },
                }}
              />
            </div>
          )}

          {filteredHistory.length === 0 ? (
            <p className="empty-text">
              No screening records found. Run an AI Skin Screening above or on the AI Consultation page to record real history.
            </p>
          ) : (
            <ul className="routine-list">
              {filteredHistory.map((item, idx) => (
                <li key={item._id || idx} className="routine-item">
                  <div>
                    <strong>{item.result || 'Skin Screening'}</strong>
                    <div style={{ fontSize: '0.85rem' }}>
                      {item.date ? new Date(item.date).toLocaleString() : 'Recent'}
                      {item.skinType && ` · Skin Type: ${item.skinType}`}
                      {typeof item.confidence === 'number' && ` · Model Confidence: ${item.confidence}%`}
                    </div>
                  </div>
                  {item._id && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteHistoryItem(item._id)}
                      aria-label={`Delete screening record from ${item.date ? new Date(item.date).toLocaleDateString() : 'history'}`}
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Skin Photo Preview"
      >
        {preview && (
          <img
            src={preview}
            alt="Full skin upload preview"
            style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '10px' }}
          />
        )}
      </Modal>
    </div>
  );
}

export default Dashboard;
