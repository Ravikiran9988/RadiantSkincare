import React from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import '../components/ui/BeginnerUI.css';
import './ContentPages.css';

function HairOverview() {
  const isLoggedIn =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  return (
    <div className="content-page">
      <div className="page-shell">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Hair Care' }]} />

        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Glow with AI · Hair Care
          </span>
          <h1>Thoughtful care for your hair &amp; scalp</h1>
          <p>
            A dedicated haircare workspace covering curl pattern, porosity, scalp comfort, flexible
            wash-day scheduling, and plain-language hair education.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '1.25rem' }}>
            <Link to="/haircare/assessment" className="btn btn-primary btn-lg">
              Discover Your Hair Type
            </Link>
            <Link to={isLoggedIn ? '/haircare/dashboard' : '/haircare'} className="btn btn-secondary btn-lg">
              {isLoggedIn ? 'Open Hair Care Dashboard' : 'Hair Education & Quiz'}
            </Link>
          </div>
        </header>

        <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="hair-tools-title">
          <h2 id="hair-tools-title" className="card-title">What Hair Care Offers</h2>
          <p className="card-subtitle">
            Hair Care is completely separate from Skin Care — your skin type never sets your hair profile.
          </p>
          <div className="quick-start-grid">
            <Link to="/haircare" className="quick-start-card">
              <strong><Icon name="leaf" size={16} /> Hair Profile &amp; Assessment</strong>
              <span>Guided questionnaire for hair pattern, porosity, and scalp comfort.</span>
            </Link>
            <Link to="/haircare-plan" className="quick-start-card">
              <strong><Icon name="clipboard" size={16} /> Wash-Day &amp; Weekly Plan</strong>
              <span>Flexible wash scheduling, conditioning guidance, and 15 beginner modules.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong><Icon name="shield" size={16} /> Ingredient Education</strong>
              <span>Understand common haircare ingredients and sensitivity notes.</span>
            </Link>
            <Link to="/routines" className="quick-start-card">
              <strong><Icon name="history" size={16} /> Hair Routines &amp; Shelf</strong>
              <span>Track wash days, masks, oils, opened dates, and reminders.</span>
            </Link>
          </div>
        </section>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            Hair Care guidance is educational and cosmetic. No verified retail haircare SKUs are
            currently listed in the catalog — category-level education is shown honestly instead.
          </span>
        </p>
      </div>
    </div>
  );
}

export default HairOverview;
