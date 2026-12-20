import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { endGuestSession, getGuestSession } from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

function readStoredGuest() {
  try {
    const raw = localStorage.getItem('guestSession');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function GuestDashboard() {
  const navigate = useNavigate();
  const [guest, setGuest] = useState(readStoredGuest);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('guestToken');
    if (!token) {
      navigate('/guest', { replace: true });
      return;
    }
    getGuestSession(token)
      .then(({ data }) => {
        if (data?.guest) {
          setGuest(data.guest);
          localStorage.setItem('guestSession', JSON.stringify(data.guest));
        }
      })
      .catch(() => {
        localStorage.removeItem('guestToken');
        localStorage.removeItem('guestSession');
        toast.info('Your temporary guest session ended. Start a new one anytime.');
        navigate('/guest', { replace: true });
      })
      .finally(() => setChecking(false));
  }, [navigate]);

  const handleEndSession = async () => {
    const token = localStorage.getItem('guestToken');
    try {
      if (token) await endGuestSession(token);
    } catch {
      // Clear local session regardless
    }
    localStorage.removeItem('guestToken');
    localStorage.removeItem('guestSession');
    window.dispatchEvent(new Event('storage'));
    toast.info('Guest session ended.');
    navigate('/', { replace: true });
  };

  if (checking && !guest) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <p>Checking your guest session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Temporary Guest Session
            </span>
            <h1>Welcome, {guest?.username || 'Guest'}</h1>
            <p>
              Explore public skincare, haircare, products, ingredients, and beginner learning
              guides. Upgrade anytime to unlock saved personal workspaces.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/register" className="btn btn-primary">
              Upgrade Account
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleEndSession}>
              End Guest Session
            </button>
          </div>
        </header>

        <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="guest-explore-title">
          <h2 id="guest-explore-title" className="card-title">
            Available to Guests
          </h2>
          <p className="card-subtitle">
            Browse freely — no account required.
          </p>
          <div className="quick-start-grid">
            <Link to="/products" className="quick-start-card">
              <strong><Icon name="bottle" size={16} /> Product Explorer</strong>
              <span>Browse 132 validated non-branded formulation references.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong><Icon name="shield" size={16} /> Ingredient Intelligence</strong>
              <span>Look up 52+ ingredients and check compatibility rules.</span>
            </Link>
            <Link to="/haircare" className="quick-start-card">
              <strong><Icon name="leaf" size={16} /> Hair Care Education</strong>
              <span>Learn about hair types, porosity, scalp care, and try the preview quiz.</span>
            </Link>
            <Link to="/discover" className="quick-start-card">
              <strong><Icon name="bulb" size={16} /> Learn &amp; Discover</strong>
              <span>Read beginner skincare and haircare guides and daily tips.</span>
            </Link>
            <Link to="/assistant" className="quick-start-card">
              <strong><Icon name="sparkle" size={16} /> Guest AI Preview</strong>
              <span>Ask general educational questions (history is not saved).</span>
            </Link>
          </div>
        </section>

        <section className="card" aria-labelledby="guest-locked-title">
          <h2 id="guest-locked-title" className="card-title">
            Requires a Verified Account
          </h2>
          <p className="card-subtitle">
            Personal data stays private and isolated — never stored in temporary guest sessions.
          </p>
          <ul style={{ margin: '0.75rem 0 1.25rem', paddingLeft: '1.25rem', lineHeight: 1.8 }}>
            <li>AI-Assisted Skin Analysis &amp; private screening history</li>
            <li>Saved Skincare &amp; Haircare Plans</li>
            <li>Routine Studio, completion calendar &amp; reminders</li>
            <li>My Shelf, expiry tracking &amp; patch-test records</li>
            <li>Beauty Journal, check-ins, goals &amp; data export/deletion</li>
          </ul>
          <Link to="/register" className="btn btn-primary btn-sm">
            Create Free Verified Account
          </Link>
        </section>
      </div>
    </div>
  );
}

export default GuestDashboard;
