import React from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import '../components/ui/BeginnerUI.css';
import './ContentPages.css';

function SkinOverview() {
  const isLoggedIn =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  return (
    <div className="content-page">
      <div className="page-shell">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Skin Care' }]} />

        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Glow with AI · Skin Care
          </span>
          <h1>Understand your skin, step by step</h1>
          <p>
            Explore educational skin screening, personalized AM/PM skincare plans, ingredient
            intelligence, and daily routine tracking — always beginner-friendly and non-diagnostic.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '1.25rem' }}>
            <Link to="/skin/assessment" className="btn btn-primary btn-lg">
              Discover Your Skin Type
            </Link>
            <Link to={isLoggedIn ? '/skin/dashboard' : '/products'} className="btn btn-secondary btn-lg">
              {isLoggedIn ? 'Open Skin Care Dashboard' : 'Explore Products'}
            </Link>
          </div>
        </header>

        <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="skin-tools-title">
          <h2 id="skin-tools-title" className="card-title">What Skin Care Offers</h2>
          <p className="card-subtitle">Every tool works independently and connects to your personal care space.</p>
          <div className="quick-start-grid">
            <Link to="/ai-consultation" className="quick-start-card">
              <strong><Icon name="scan" size={16} /> Skin Analysis</strong>
              <span>Upload a photo with explicit consent for educational, non-diagnostic observations.</span>
            </Link>
            <Link to="/skincare-plan" className="quick-start-card">
              <strong><Icon name="clipboard" size={16} /> AM/PM Skincare Plans</strong>
              <span>Simple morning and evening guidance adapted to your skin profile and climate.</span>
            </Link>
            <Link to="/products" className="quick-start-card">
              <strong><Icon name="bottle" size={16} /> Product Explorer</strong>
              <span>Browse 132 validated non-branded skincare formulation references.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong><Icon name="shield" size={16} /> Ingredient Intelligence</strong>
              <span>Decode labels, check active compatibility, and understand cautions.</span>
            </Link>
            <Link to="/routines" className="quick-start-card">
              <strong><Icon name="history" size={16} /> Routines &amp; Patch Tests</strong>
              <span>Track daily completion, opened dates, expiry, and patch-test observations.</span>
            </Link>
            <Link to="/journal" className="quick-start-card">
              <strong><Icon name="chart" size={16} /> Skin Journal &amp; Progress</strong>
              <span>Log private reflections and export your own records anytime.</span>
            </Link>
          </div>
        </section>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            Skin Care tools provide general cosmetic education and do not diagnose diseases or
            replace advice from a licensed dermatologist.
          </span>
        </p>
      </div>
    </div>
  );
}

export default SkinOverview;
