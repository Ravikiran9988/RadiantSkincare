import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandSparkle } from './GlowIcon.jsx';
import { getCachedNavUser, hasValidAuthSession } from '../utils/navbarUi.js';
import '../styles.css';

function detectFooterVariant(pathname) {
  if (pathname.startsWith('/admin')) {
    return 'admin';
  }
  if (hasValidAuthSession(localStorage)) {
    const cached = getCachedNavUser(localStorage);
    if (cached) return 'user';
  }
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
        <div className="footer-inner footer-inner--user">
          <div className="footer-user-grid">
            <div className="footer-user-brand">
            <Link to="/dashboard" className="logo" aria-label="Radiant Skincare — Dashboard">
              <span className="logo-mark" aria-hidden="true">
                <BrandSparkle size={18} />
              </span>
              Radiant<span className="logo-accent">Skincare</span>
            </Link>
              <p className="footer-text">Your personal beauty workspace for routines, learning, products, and progress.</p>
            </div>

            <nav className="footer-link-group" aria-label="My care links">
              <h2 className="footer-title">My Care</h2>
              <ul className="footer-links">
                <li><Link to="/skin/dashboard">Skin Care</Link></li>
                <li><Link to="/haircare/dashboard">Hair Care</Link></li>
                <li><Link to="/routines">Routine Studio</Link></li>
                <li><Link to="/shelf">My Shelf</Link></li>
                <li><Link to="/planner">Planner</Link></li>
              </ul>
            </nav>

            <nav className="footer-link-group" aria-label="Explore links">
              <h2 className="footer-title">Explore</h2>
              <ul className="footer-links">
                <li><Link to="/discover">Discover Guides</Link></li>
                <li><Link to="/products">Products</Link></li>
                <li><Link to="/ingredients">Ingredients</Link></li>
                <li><Link to="/learn">Learning Hub</Link></li>
                <li><Link to="/assistant">AI Assistant</Link></li>
              </ul>
            </nav>

            <nav className="footer-link-group" aria-label="Account and progress links">
              <h2 className="footer-title">Account</h2>
              <ul className="footer-links">
                <li><Link to="/progress">Progress</Link></li>
                <li><Link to="/care-tools">Care Tools</Link></li>
                <li><Link to="/profile">Privacy &amp; Profile</Link></li>
                <li><Link to="/privacy">Privacy Policy</Link></li>
                <li><Link to="/terms">Terms</Link></li>
              </ul>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>&copy; {year} RadiantSkincare. All rights reserved.</span>
            <span>Non-clinical educational beauty guidance — not medical advice.</span>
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
              <li><Link to="/skin/dashboard">Skin Care</Link></li>
              <li><Link to="/haircare/dashboard">Hair Care</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/ingredients">Ingredients</Link></li>
              <li><Link to="/routines">Routine Studio</Link></li>
              <li><Link to="/assistant">AI Assistant</Link></li>
              <li><Link to="/learn">Learning Hub</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-title">Account &amp; Info</h2>
            <ul className="footer-links">
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Sign Up</Link></li>
              <li><Link to="/discover">Discover Guides</Link></li>
              <li><Link to="/assistant">AI Assistant</Link></li>
              <li><Link to="/about">About &amp; Safety</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Use</Link></li>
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
