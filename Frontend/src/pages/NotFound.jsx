import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './RoutineHub.css';

function NotFound() {
  const { pathname } = useLocation();

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingBlock: '4rem', maxWidth: '680px', textAlign: 'center' }}>
        <div className="rh-card" style={{ display: 'grid', gap: '1rem', padding: '2.5rem 2rem' }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }}>
            <BrandSparkle size={18} />
            <span className="rh-badge">404 — Page Not Found</span>
          </div>
          <h1 style={{ margin: 0 }}>We couldn&apos;t find that page</h1>
          <p className="rh-muted" style={{ margin: 0 }}>
            The address <code>{pathname}</code> does not match an active RadiantSkincare route. It may have moved or
            been mistyped.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.65rem', marginTop: '0.5rem' }}>
            <Link to="/" className="btn btn-primary btn-sm">
              <Icon name="arrowRight" size={14} /> Return Home
            </Link>
            <Link to="/skin/dashboard" className="btn btn-secondary btn-sm">Skin Care</Link>
            <Link to="/haircare/dashboard" className="btn btn-secondary btn-sm">Hair Care</Link>
            <Link to="/products" className="btn btn-secondary btn-sm">Products</Link>
            <Link to="/ingredients" className="btn btn-secondary btn-sm">Ingredients</Link>
            <Link to="/learn" className="btn btn-secondary btn-sm">Learning Hub</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
