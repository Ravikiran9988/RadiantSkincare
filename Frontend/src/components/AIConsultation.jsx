import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from './GlowIcon.jsx';
import './AIConsultation.css';

const quickConcerns = [
  'Dryness and flaking',
  'Redness and sensitivity',
  'Oily T-zone and breakouts',
  'Dullness and uneven tone',
];

function AIConsultation() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');

  const getAIAdvice = (event) => {
    if (event) event.preventDefault();
    if (!input.trim()) {
      setError('Please describe your skin concerns so we can help.');
      setResponse('');
      return;
    }
    setError('');
    setResponse('Analyzing your concerns... (AI response coming soon!)');
  };

  return (
    <section id="aiConsultation" className="consultation-page">
      <div className="page-shell">
        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> AI consultation
          </span>
          <h1>Start Your AI Consultation</h1>
          <p>
            Describe what your skin is experiencing. The more detail you share, the more helpful
            your skincare guidance can be.
          </p>
        </header>

        <div className="consultation-layout">
          <div className="card consultant-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Tell us about your skin</h2>
                <p className="card-subtitle">
                  Share concerns like texture, sensitivity, dryness or breakouts.
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="sparkle" size={22} />
              </span>
            </div>

            <div className="concern-chips" aria-label="Quick concern suggestions">
              {quickConcerns.map((concern) => (
                <button
                  key={concern}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setInput(concern);
                    setError('');
                  }}
                >
                  {concern}
                </button>
              ))}
            </div>

            <form className="consultation-form" onSubmit={getAIAdvice} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="skin-concerns">
                  Your skin concerns
                </label>
                <textarea
                  id="skin-concerns"
                  className="form-textarea"
                  placeholder="Describe your skin issues..."
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                    if (error) setError('');
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'skin-concerns-error' : 'skin-concerns-hint'}
                  rows={5}
                />
                {error ? (
                  <p id="skin-concerns-error" className="form-error" role="alert">
                    {error}
                  </p>
                ) : (
                  <p id="skin-concerns-hint" className="form-hint">
                    For example: “My cheeks feel tight and flaky after washing, with some redness.”
                  </p>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-lg">
                Get AI Advice <Icon name="arrowRight" size={17} />
              </button>
            </form>

            {response && (
              <div className="alert alert-info consultation-response" role="status" aria-live="polite">
                <span className="alert-icon" aria-hidden="true">
                  <Icon name="sparkle" size={17} />
                </span>
                <div>
                  <strong>Preliminary insight</strong>
                  <p>{response}</p>
                </div>
              </div>
            )}
          </div>

          <aside className="consultation-aside" aria-label="Consultation tips and next steps">
            <div className="card consultation-aside-card">
              <span className="icon-badge" aria-hidden="true">
                <Icon name="clipboard" size={22} />
              </span>
              <h2 className="card-title">What to share</h2>
              <ul className="aside-list">
                <li>Where on your face you notice the concern</li>
                <li>How long it has been present</li>
                <li>Products or routines you currently use</li>
                <li>Any known allergies or sensitivities</li>
              </ul>
            </div>

            <div className="card consultation-next">
              <span className="icon-badge icon-badge--pink" aria-hidden="true">
                <Icon name="scan" size={22} />
              </span>
              <h2 className="card-title">Want a closer look?</h2>
              <p className="card-subtitle">
                Upload a photo in your dashboard for a skin analysis, or browse products matched to
                your skin type and concerns.
              </p>
              <div className="consultation-links">
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Go to dashboard
                </Link>
                <Link to="/products" className="btn btn-secondary btn-sm">
                  Browse products
                </Link>
              </div>
            </div>
          </aside>
        </div>

        <p className="consultation-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            AI advice is for general skincare education and is not a medical diagnosis. For
            persistent, painful or severe concerns, please consult a qualified professional.
          </span>
        </p>
      </div>
    </section>
  );
}

export default AIConsultation;
