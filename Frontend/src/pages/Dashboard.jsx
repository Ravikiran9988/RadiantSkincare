import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Modal from '../components/Modal.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({ skinIssues: '', image: null });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');
  const [resultType, setResultType] = useState('');
  const [formError, setFormError] = useState('');
  const [disease, setDisease] = useState('');
  const [copySuccess, setCopySuccess] = useState('');
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [routineChecklist, setRoutineChecklist] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const [weatherTip, setWeatherTip] = useState('');
  const [weatherProducts, setWeatherProducts] = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [manualClimate, setManualClimate] = useState('');
  const [climateError, setClimateError] = useState('');
  const [concerns, setConcerns] = useState([]);
  const [skinTypes, setSkinTypes] = useState([]);
  const [productForm, setProductForm] = useState({ concern: '', skin_type: '' });
  const [productRecommendation, setProductRecommendation] = useState(null);
  const [productError, setProductError] = useState('');
  const [productLoading, setProductLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) {
        setDashboardLoading(false);
        return;
      }

      try {
        const res = await fetch('http://localhost:5000/api/dashboard/data', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch dashboard data');
        const data = await res.json();
        setRoutineChecklist(data.routineChecklist || []);
        setAnalysisHistory(data.analysisHistory || []);
        setUserInfo(data.user || {});
      } catch (err) {
        console.error('Error loading dashboard data:', err.message);
        setDashboardError('We could not load your saved dashboard data right now.');
      } finally {
        setDashboardLoading(false);
      }
    };

    const fetchOptions = async () => {
      try {
        const response = await axios.get('http://localhost:5004/options');
        setConcerns(response.data.concerns || []);
        setSkinTypes(response.data.skin_types || []);
      } catch (err) {
        console.error('Failed to fetch product form options:', err.message);
      }
    };

    fetchDashboardData();
    fetchOptions();
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const generateWeatherTips = (condition, temp = 25, humidity = 50) => {
    let tip = '';
    let products = [];

    if (condition.includes('rain') || condition.includes('humid') || humidity > 75) {
      tip = 'It’s humid! Use lightweight, non-comedogenic products.';
      products = ['Oil-Free Moisturizer by NeutroCare', 'Mattifying Sunscreen by ClearSkin'];
    } else if (condition.includes('clear') || condition.includes('sunny') || temp > 30) {
      tip = 'It’s sunny! Don’t skip broad-spectrum sunscreen and hydration.';
      products = ['SPF 50 Sunscreen by SunSafe', 'Hydrating Mist by AquaDerm'];
    } else if (condition.includes('cold') || temp < 15) {
      tip = 'It’s cold! Use thick moisturizers and lip balms.';
      products = ['Deep Nourish Cream by DermaCozy', 'SPF Lip Balm by GlowFix'];
    } else {
      tip = 'Mild weather today. Maintain a balanced skincare routine.';
      products = ['Gentle Cleanser by PureGlow', 'Daily Moisturizer by DermaBalance'];
    }

    setWeatherTip(tip);
    setWeatherProducts(products);
    setWeatherLoading(false);
  };

  const fetchWeather = async () => {
    try {
      if (!navigator.geolocation) {
        setWeatherLoading(false);
        setWeatherTip('Geolocation not supported. Please select climate manually.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          try {
            const { latitude, longitude } = coords;
            const apiKey = '23bfad4463c848daa6ef9b170f98efa0';
            const res = await fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`
            );
            if (!res.ok) throw new Error('Failed to fetch weather data');
            const data = await res.json();
            const { temp, humidity } = data.main;
            const condition = data.weather[0].main.toLowerCase();
            generateWeatherTips(condition, temp, humidity);
          } catch (err) {
            console.error('Weather fetch error:', err);
            setWeatherLoading(false);
            setWeatherTip('Weather data unavailable. Please select climate manually.');
          }
        },
        (err) => {
          console.error('Geolocation error:', err);
          setWeatherLoading(false);
          setWeatherTip('Unable to fetch location. Please select climate manually.');
        }
      );
    } catch (err) {
      console.error('Weather fetch error:', err);
      setWeatherLoading(false);
      setWeatherTip('Weather data unavailable. Please select climate manually.');
    }
  };

  const handleManualClimate = (e) => {
    e.preventDefault();
    if (manualClimate.trim()) {
      setClimateError('');
      generateWeatherTips(manualClimate.toLowerCase());
    } else {
      setClimateError('Please choose a climate first.');
    }
  };

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (formError) setFormError('');
  };

  const handleImageChange = (file) => {
    if (!file) return;
    setForm({ ...form, image: file });
    setPreview(URL.createObjectURL(file));
    if (formError) setFormError('');
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setForm({ ...form, image: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleProductInputChange = (e) => {
    setProductForm({ ...productForm, [e.target.name]: e.target.value });
    if (productError) setProductError('');
  };

  const toggleChecklist = async (index) => {
    const previous = routineChecklist;
    const updated = routineChecklist.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    );
    setRoutineChecklist(updated);
    try {
      const res = await fetch('http://localhost:5000/api/dashboard/update-checklist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ checklist: updated }),
      });
      if (!res.ok) throw new Error('Checklist update failed');
    } catch (err) {
      console.error('Checklist update failed:', err.message);
      setRoutineChecklist(previous);
      toast.error('Could not save your routine progress. Please try again.');
    }
  };

  const copyToClipboard = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(disease).then(() => {
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { skinIssues, image } = form;

    if (!skinIssues.trim() || !image) {
      setFormError('Please fill in skin issues and upload an image.');
      return;
    }

    if (!token) {
      setFormError('You must be logged in.');
      return;
    }

    setFormError('');
    setResponseMsg('');
    setResultType('');
    setDisease('');

    const formData = new FormData();
    formData.append('skinIssues', skinIssues);
    formData.append('image', image);

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5003/api/submit', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setResponseMsg(data.message || 'Analysis complete.');
        setResultType('success');
        setDisease(data.disease || 'No disease identified');
        const newEntry = {
          skinIssues,
          result: data.disease || 'No disease identified',
        };
        setAnalysisHistory((prev) => [...prev, newEntry]);

        try {
          const historyRes = await fetch('http://localhost:5000/api/dashboard/add-history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ entry: newEntry }),
          });
          if (!historyRes.ok) throw new Error('Could not save analysis history');
        } catch (historyErr) {
          console.error('History save error:', historyErr.message);
          toast.error('Analysis complete, but history could not be saved.');
        }
      } else {
        setResponseMsg(data.message || 'We could not analyze this image. Please try again.');
        setResultType('error');
        setDisease('');
      }
    } catch (err) {
      console.error('Submit error:', err.message);
      setResponseMsg('An error occurred during submission.');
      setResultType('error');
      setDisease('');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const { concern, skin_type } = productForm;
    if (!concern || !skin_type) {
      setProductError('Please select both a skin concern and skin type.');
      return;
    }

    setProductError('');
    setProductLoading(true);
    try {
      const response = await axios.post('http://localhost:5004/', productForm, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      setProductRecommendation(response.data);
    } catch (err) {
      console.error('Product recommendation error:', err.message);
      setProductError('Failed to get product recommendation. Please try again.');
      setProductRecommendation(null);
    } finally {
      setProductLoading(false);
    }
  };

  const totalSteps = routineChecklist.length;
  const completedSteps = routineChecklist.filter((item) => item.done).length;
  const routineProgress = totalSteps ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const displayName = userInfo?.username || localStorage.getItem('username') || 'User';

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-hero">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Your skin space
            </span>
            <h1>Welcome, {displayName}!</h1>
            <p>Get customized skincare insights and tools.</p>
          </div>
          <div className="dashboard-hero-actions">
            <Link to="/products" className="btn btn-primary btn-sm">
              <Icon name="leaf" size={15} /> Browse products
            </Link>
            <Link to="/profile" className="btn btn-secondary btn-sm">
              <Icon name="user" size={15} /> Profile &amp; settings
            </Link>
          </div>
        </header>

        {dashboardError && (
          <div className="alert alert-warning dashboard-alert" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{dashboardError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        <section className="stats-grid" aria-label="Dashboard overview">
          <div className="stat-card">
            <span className="stat-icon" aria-hidden="true">
              <Icon name="chart" size={21} />
            </span>
            <div>
              <p className="stat-label">Analyses saved</p>
              <p className="stat-value">{dashboardLoading ? '—' : analysisHistory.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon stat-icon--pink" aria-hidden="true">
              <Icon name="checkCircle" size={21} />
            </span>
            <div>
              <p className="stat-label">Routine progress</p>
              <p className="stat-value">
                {dashboardLoading ? '—' : `${completedSteps}/${totalSteps}`}
              </p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon stat-icon--green" aria-hidden="true">
              <Icon name="cloudSun" size={21} />
            </span>
            <div>
              <p className="stat-label">Weather picks</p>
              <p className="stat-value stat-value--small">
                {weatherLoading ? 'Checking…' : `${weatherProducts.length} suggestions`}
              </p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon stat-icon--pink" aria-hidden="true">
              <Icon name="sparkle" size={21} />
            </span>
            <div>
              <p className="stat-label">Latest insight</p>
              <p
                className="stat-value stat-value--small stat-value--truncate"
                title={analysisHistory.length ? analysisHistory[analysisHistory.length - 1].result : ''}
              >
                {analysisHistory.length
                  ? analysisHistory[analysisHistory.length - 1].result
                  : 'Not yet'}
              </p>
            </div>
          </div>
        </section>

        <div className="dashboard-grid">
          <div className="dashboard-main">
            {/* Skin Analysis */}
            <section className="card dashboard-card" aria-labelledby="skin-analysis-title">
              <div className="card-header">
                <div>
                  <h2 id="skin-analysis-title" className="card-title">
                    AI Skin Analysis
                  </h2>
                  <p className="card-subtitle">
                    Upload a clear photo and describe your skin concerns.
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="scan" size={22} />
                </span>
              </div>

              <form onSubmit={handleSubmit} className="dashboard-form" noValidate>
                <div className="form-field">
                  <label className="form-label" htmlFor="skin-issues">
                    Skin issues
                  </label>
                  <input
                    id="skin-issues"
                    type="text"
                    name="skinIssues"
                    className="form-input"
                    value={form.skinIssues}
                    onChange={handleInputChange}
                    placeholder="e.g., acne, redness"
                    aria-describedby="skin-issues-hint"
                    required
                  />
                  <p id="skin-issues-hint" className="form-hint">
                    Mention texture, breakouts, dryness or sensitivity.
                  </p>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="skin-image">
                    Upload image
                  </label>
                  <input
                    id="skin-image"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(e.target.files?.[0])}
                    aria-describedby="skin-image-hint"
                    required
                  />
                  <p id="skin-image-hint" className="form-hint">
                    A well-lit, front-facing photo works best (JPG or PNG).
                  </p>
                </div>

                {preview && (
                  <div className="image-preview">
                    <button
                      type="button"
                      className="image-preview-open"
                      onClick={() => setIsPreviewOpen(true)}
                      aria-label="Open uploaded image preview in a larger window"
                    >
                      <img src={preview} alt="Selected skin photo preview" />
                      <span className="image-preview-hint">Click to enlarge</span>
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={removeImage}>
                      Remove image
                    </button>
                  </div>
                )}

                {formError && (
                  <div className="alert alert-error" role="alert">
                    <span className="alert-icon" aria-hidden="true">
                      <Icon name="alert" size={17} />
                    </span>
                    <span>{formError}</span>
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Analyzing...
                    </>
                  ) : (
                    'Analyze My Skin'
                  )}
                </button>
              </form>

              {responseMsg ? (
                <div
                  className={`alert result-alert ${
                    resultType === 'error' ? 'alert-error' : 'alert-success'
                  }`}
                  role={resultType === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  <span className="alert-icon" aria-hidden="true">
                    <Icon name={resultType === 'error' ? 'alert' : 'checkCircle'} size={18} />
                  </span>
                  <div className="result-content">
                    <strong>Analysis result</strong>
                    <p>{responseMsg}</p>
                    {disease && (
                      <div className="disease">
                        <span className="disease-label">Disease:</span>
                        <p className="disease-value">{disease}</p>
                        <div className="disease-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={copyToClipboard}
                          >
                            <Icon name="copy" size={14} /> Copy
                          </button>
                          {copySuccess && (
                            <span className="copy-success" role="status">
                              {copySuccess}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                !loading && (
                  <div className="empty-state dashboard-empty">
                    <span className="empty-state-icon" aria-hidden="true">
                      <Icon name="sparkle" size={20} />
                    </span>
                    <span>
                      <strong>Your next insight will appear here.</strong> Add a photo and concerns
                      above to get started.
                    </span>
                  </div>
                )
              )}
            </section>

            {/* Product recommendation */}
            <section className="card dashboard-card" aria-labelledby="product-rec-title">
              <div className="card-header">
                <div>
                  <h2 id="product-rec-title" className="card-title">
                    Get Product Recommendation
                  </h2>
                  <p className="card-subtitle">
                    Choose a concern and skin type to find a matching product.
                  </p>
                </div>
                <span className="card-icon card-icon--pink" aria-hidden="true">
                  <Icon name="leaf" size={22} />
                </span>
              </div>

              <form onSubmit={handleProductSubmit} className="dashboard-form" noValidate>
                <div className="form-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor="product-concern">
                      Skin concern
                    </label>
                    <select
                      id="product-concern"
                      name="concern"
                      className="form-select"
                      value={productForm.concern}
                      onChange={handleProductInputChange}
                      required
                    >
                      <option value="">Select</option>
                      {concerns.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="product-skin-type">
                      Skin type
                    </label>
                    <select
                      id="product-skin-type"
                      name="skin_type"
                      className="form-select"
                      value={productForm.skin_type}
                      onChange={handleProductInputChange}
                      required
                    >
                      <option value="">Select</option>
                      {skinTypes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {productError && (
                  <div className="alert alert-error" role="alert">
                    <span className="alert-icon" aria-hidden="true">
                      <Icon name="alert" size={17} />
                    </span>
                    <span>{productError}</span>
                  </div>
                )}

                <button type="submit" className="btn btn-primary" disabled={productLoading}>
                  {productLoading ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Finding product…
                    </>
                  ) : (
                    'Get Recommendation'
                  )}
                </button>
              </form>

              {productRecommendation ? (
                <div className="recommendation-result" role="status" aria-live="polite">
                  <h3 className="recommendation-title">Recommended Product</h3>
                  <dl className="recommendation-details">
                    <div>
                      <dt>Product</dt>
                      <dd>{productRecommendation.product_name || '—'}</dd>
                    </div>
                    <div>
                      <dt>Ingredients</dt>
                      <dd>{productRecommendation.ingredients || '—'}</dd>
                    </div>
                    <div>
                      <dt>How to use</dt>
                      <dd>{productRecommendation.how_to_use || '—'}</dd>
                    </div>
                    <div>
                      <dt>Tips</dt>
                      <dd>{productRecommendation.tips || '—'}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="empty-state dashboard-empty">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Icon name="leaf" size={20} />
                  </span>
                  <span>
                    <strong>No recommendation yet.</strong> Select your skin concern and skin type
                    above.
                  </span>
                </div>
              )}
            </section>
          </div>

          <aside className="dashboard-side">
            {/* Routine */}
            <section className="card dashboard-card" aria-labelledby="routine-title">
              <div className="card-header">
                <div>
                  <h2 id="routine-title" className="card-title">
                    Your Routine
                  </h2>
                  <p className="card-subtitle">
                    {totalSteps ? `${completedSteps} of ${totalSteps} steps complete` : 'Your daily checklist'}
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="checkCircle" size={22} />
                </span>
              </div>

              {dashboardLoading ? (
                <div className="loading-state" role="status">
                  <span className="spinner" aria-hidden="true" /> Loading routine…
                </div>
              ) : routineChecklist.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Icon name="bottle" size={20} />
                  </span>
                  <span>
                    <strong>No routine yet.</strong> Complete your first skin analysis to build your
                    daily routine.
                  </span>
                </div>
              ) : (
                <>
                  <div
                    className="routine-progress"
                    role="progressbar"
                    aria-valuenow={routineProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Routine completion"
                  >
                    <span style={{ width: `${routineProgress}%` }} />
                  </div>
                  <ul className="checklist">
                    {routineChecklist.map((item, index) => (
                      <li
                        key={index}
                        className={`checklist-item${item.done ? ' is-done' : ''}`}
                      >
                        <label className="checkbox-field">
                          <input
                            type="checkbox"
                            checked={Boolean(item.done)}
                            onChange={() => toggleChecklist(index)}
                          />
                          <span>{item.step}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            {/* Weather */}
            <section className="card dashboard-card" aria-labelledby="weather-title">
              <div className="card-header">
                <div>
                  <h2 id="weather-title" className="card-title">
                    Weather &amp; Skin
                  </h2>
                  <p className="card-subtitle">Climate-aware care for today.</p>
                </div>
                <span className="card-icon card-icon--pink" aria-hidden="true">
                  <Icon name="cloudSun" size={22} />
                </span>
              </div>

              {weatherLoading ? (
                <div className="loading-state" role="status">
                  <span className="spinner" aria-hidden="true" /> Checking your local weather…
                </div>
              ) : (
                <>
                  <p className="weather-tip">{weatherTip || 'Select a climate below to get a tip.'}</p>
                  {weatherProducts.length > 0 && (
                    <div className="weather-products">
                      <h3 className="mini-heading">Weather-based products</h3>
                      <ul>
                        {weatherProducts.map((product, i) => (
                          <li key={i}>{product}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              <form onSubmit={handleManualClimate} className="climate-form" noValidate>
                <div className="form-field">
                  <label className="form-label" htmlFor="manual-climate">
                    Choose climate manually
                  </label>
                  <div className="climate-controls">
                    <select
                      id="manual-climate"
                      className="form-select"
                      value={manualClimate}
                      onChange={(e) => {
                        setManualClimate(e.target.value);
                        if (climateError) setClimateError('');
                      }}
                      required
                    >
                      <option value="">Select climate</option>
                      <option value="sunny">Sunny</option>
                      <option value="rainy">Rainy</option>
                      <option value="humid">Humid</option>
                      <option value="cold">Cold</option>
                      <option value="mild">Mild</option>
                    </select>
                    <button type="submit" className="btn btn-secondary btn-sm">
                      Apply
                    </button>
                  </div>
                  {climateError && (
                    <p className="form-error" role="alert">
                      {climateError}
                    </p>
                  )}
                </div>
              </form>
            </section>

            {/* History */}
            <section className="card dashboard-card" aria-labelledby="history-title">
              <div className="card-header">
                <div>
                  <h2 id="history-title" className="card-title">
                    AI Analysis History
                  </h2>
                  <p className="card-subtitle">Your saved insights over time.</p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="history" size={22} />
                </span>
              </div>

              {dashboardLoading ? (
                <div className="loading-state" role="status">
                  <span className="spinner" aria-hidden="true" /> Loading history…
                </div>
              ) : analysisHistory.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Icon name="sparkle" size={20} />
                  </span>
                  <span>
                    <strong>No analyses yet.</strong> Upload a photo above to start your history.
                  </span>
                </div>
              ) : (
                <ul className="history-list">
                  {analysisHistory.map((entry, index) => (
                    <li key={index} className="history-item">
                      <span className="history-dot" aria-hidden="true" />
                      <div>
                        <p className="history-concern">{entry.skinIssues || 'Skin concern'}</p>
                        <p className="history-result">{entry.result || 'No result recorded'}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Account */}
            <section className="card dashboard-card" aria-labelledby="account-title">
              <div className="card-header">
                <div>
                  <h2 id="account-title" className="card-title">
                    Account Settings
                  </h2>
                  <p className="card-subtitle">Manage your profile and password.</p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="settings" size={22} />
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => navigate('/profile')}
              >
                Go to Profile &amp; Settings
              </button>
            </section>
          </aside>
        </div>
      </div>

      <Modal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Uploaded image preview"
      >
        {preview && (
          <img className="modal-preview-image" src={preview} alt="Uploaded skin photo enlarged preview" />
        )}
      </Modal>
    </div>
  );
}

export default Dashboard;
