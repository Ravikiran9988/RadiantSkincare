import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandSparkle } from './GlowIcon.jsx';
import { getCachedNavUser, hasValidAuthSession } from '../utils/navbarUi.js';
import '../styles.css';

function detectFooterVariant(pathname) {
  if (pathname.startsWith('/admin') || pathname.startsWith('/super-admin')) {
    return 'admin';
  }
  if (hasValidAuthSession(localStorage)) {
    const cached = getCachedNavUser(localStorage);
    if (cached) return 'user';
  }
  try {
    if (localStorage.getItem('guestToken')) return 'guest';
  } catch {
    // Ignore storage access errors
  }
  if (pathname.startsWith('/guest')) return 'guest';
  return 'public';
}

const Footer = () => {
  const year = new Date().getFullYear();
  const location = useLocation();
  const [variant, setVariant] = useState(() => detectFooterVariant(location.pathname));

  useEffect(() => {
    const sync = () => setVariant(detectFooterVariant(location.pathname));
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('profileUpdated', sync);
    window.addEventListener('auth:expired', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('profileUpdated', sync);
      window.removeEventListener('auth:expired', sync);
    };
  }, [location.pathname]);

  if (variant === 'admin') {
    return (
      <footer className="custom-footer" data-footer-variant="admin">
        <div className="footer-inner" style={{ paddingBlock: '1.25rem' }}>
          <div className="footer-bottom" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
            <span>
              <strong>RadiantSkincare</strong> Administration · Glow with AI
            </span>
            <span>&copy; {year} RadiantSkincare · Operational &amp; audited access only.</span>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === 'user') {
    return (
      <footer className="custom-footer" data-footer-variant="user">
        <div className="footer-inner" style={{ paddingBlock: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <Link to="/dashboard" className="logo" aria-label="Radiant Skincare — Dashboard">
              <span className="logo-mark" aria-hidden="true">
                <BrandSparkle size={18} />
              </span>
              Radiant<span className="logo-accent">Skincare</span>
            </Link>
            <nav aria-label="Footer shortcuts" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/skin/dashboard">Skin Care</Link>
              <Link to="/haircare/dashboard">Hair Care</Link>
              <Link to="/routines">Routine Studio</Link>
              <Link to="/shelf">My Shelf</Link>
              <Link to="/planner">Planner</Link>
              <Link to="/progress">Progress</Link>
              <Link to="/learn">Learning Hub</Link>
              <Link to="/profile">Privacy &amp; Profile</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>&copy; {year} RadiantSkincare. All rights reserved.</span>
            <span>Non-clinical educational skincare &amp; haircare guidance — not medical advice.</span>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === 'guest') {
    return (
      <footer className="custom-footer" data-footer-variant="guest">
        <div className="footer-inner" style={{ paddingBlock: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <Link to="/guest/dashboard" className="logo" aria-label="Radiant Skincare — Guest Dashboard">
              <span className="logo-mark" aria-hidden="true">
                <BrandSparkle size={18} />
              </span>
              Radiant<span className="logo-accent">Skincare</span>
            </Link>
            <nav aria-label="Guest footer links" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/skin">Skin Care</Link>
              <Link to="/haircare/overview">Hair Care</Link>
              <Link to="/products">Products</Link>
              <Link to="/ingredients">Ingredients</Link>
              <Link to="/learn">Learning Hub</Link>
              <Link to="/about">Privacy &amp; Safety</Link>
              <Link to="/register">Upgrade Account</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>&copy; {year} RadiantSkincare. Temporary guest session.</span>
            <span>Educational guidance only — not medical advice.</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="custom-footer" data-footer-variant="public">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo" aria-label="Radiant Skincare — Home">
              <span className="logo-mark" aria-hidden="true">
                <BrandSparkle size={20} />
              </span>
              Radiant<span className="logo-accent">Skincare</span>
            </Link>
            <p className="footer-text">
              <strong>Glow with AI.</strong> Your personal skincare, haircare, and beauty companion — educational
              guidance, ingredient clarity, flexible routines, and non-diagnostic AI support.
            </p>
          </div>

          <div>
            <h2 className="footer-title">Platform</h2>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/skin">Skin Care</Link></li>
              <li><Link to="/haircare/overview">Hair Care</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/ingredients">Ingredients</Link></li>
              <li><Link to="/routines">Routine Studio</Link></li>
              <li><Link to="/learn">Learning Hub</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-title">Account &amp; Info</h2>
            <ul className="footer-links">
              <li><Link to="/get-started">Get Started</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/guest">Explore as Guest</Link></li>
              <li><Link to="/discover">Discover Guides</Link></li>
              <li><Link to="/about">About &amp; Safety</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} RadiantSkincare. All rights reserved.</span>
          <span>Educational skincare &amp; haircare guidance — not medical advice.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
