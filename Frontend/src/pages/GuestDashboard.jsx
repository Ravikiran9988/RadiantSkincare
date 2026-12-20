import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { endGuestSession, getGuestSession } from '../services/api.js';
import { clearGuestTrial } from '../utils/guestTrialStore.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

const GUEST_MODULES = [
  {
    to: '/guest/trial/skin',
    icon: 'scan',
    title: 'Skin Care Trial',
    desc: 'Try setting up a skin profile, concerns, and goals with temporary session data.',
    cta: 'Try Skin Care',
  },
  {
    to: '/guest/trial/hair',
    icon: 'leaf',
    title: 'Hair Care Trial',
    desc: 'Explore hair type, porosity, scalp feel, and haircare goals interactively.',
    cta: 'Try Hair Care',
  },
  {
    to: '/products',
    icon: 'bottle',
    title: 'Product Explorer',
    desc: 'Search 132 validated non-branded skincare formulation references.',
    cta: 'Browse Products',
  },
  {
    to: '/ingredients',
    icon: 'shield',
    title: 'Ingredient Intelligence',
    desc: 'Look up 52+ cosmetic ingredients, functions, and formulation notes.',
    cta: 'Search Ingredients',
  },
  {
    to: '/guest/trial/routines',
    icon: 'clipboard',
    title: 'Routine Studio Trial',
    desc: 'Copy real PostgreSQL templates, customize steps, and test checklists.',
    cta: 'Try Routines',
  },
  {
    to: '/guest/trial/shelf',
    icon: 'checkCircle',
    title: 'My Shelf Trial',
    desc: 'Organize temporary product items before creating an account to save them.',
    cta: 'Try My Shelf',
  },
  {
    to: '/guest/trial/journal',
    icon: 'chart',
    title: 'Journal Trial',
    desc: 'Write temporary skincare or haircare notes cleared when you exit.',
    cta: 'Try Journal',
  },
  {
    to: '/learn',
    icon: 'bulb',
    title: 'Learning Hub',
    desc: 'Read structured beginner academies for skincare, haircare, and labels.',
    cta: 'Start Learning',
  },
  {
    to: '/assistant',
    icon: 'sparkle',
    title: 'Guest AI Preview',
    desc: 'Ask general non-medical beauty questions (chat history is not saved).',
    cta: 'Try AI Preview',
  },
];

const VERIFIED_FEATURES = [
  'AI-assisted skin screening & private history',
  'Saved Skincare & Haircare Plans',
  'Routine Studio, completion calendar & in-app reminders',
  'My Shelf, expiry tracking & patch-test records',
  'Beauty Journal, daily check-ins & personal goals',
  'Saved Learning Hub progress & server-graded quizzes',
];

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
    clearGuestTrial();
    window.dispatchEvent(new Event('storage'));
    toast.info('Guest session ended.');
    navigate('/', { replace: true });
  };

  if (checking && !guest) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container" style={{ maxWidth: '1120px', marginInline: 'auto', padding: '2.5rem 1.25rem' }}>
          <p>Checking your guest session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div
        className="dashboard-container"
        style={{
          maxWidth: '1120px',
          marginInline: 'auto',
          padding: 'clamp(1.5rem, 3vw, 2.25rem) clamp(1rem, 3vw, 1.5rem) 3.5rem',
          display: 'grid',
          gap: '1.5rem',
        }}
      >
        {/* Polished Hero Header */}
        <header
          className="card"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            padding: 'clamp(1.4rem, 3vw, 2rem)',
            background:
              'linear-gradient(135deg, rgba(244, 238, 255, 0.92) 0%, rgba(255, 240, 246, 0.88) 100%)',
            border: '1px solid rgba(107, 70, 193, 0.14)',
          }}
        >
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.6rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Glow with AI · Temporary Guest Session
            </span>
            <h1 style={{ margin: '0 0 0.4rem', fontSize: 'clamp(1.6rem, 3vw, 2.15rem)' }}>
              Welcome, {guest?.username || 'Guest'}
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)', lineHeight: 1.6 }}>
              Explore public skincare, haircare, product references, ingredients, and structured learning guides.
              No personal records are saved in guest mode.
            </p>
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <Link to="/register" className="btn btn-primary">
              Create Free Account
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleEndSession}>
              End Session
            </button>
          </div>
        </header>

        {/* Balanced 3x2 Guest Modules Grid */}
        <section className="card" style={{ padding: 'clamp(1.25rem, 2.5vw, 1.75rem)' }} aria-labelledby="guest-explore-title">
          <div style={{ marginBottom: '1.1rem' }}>
            <h2 id="guest-explore-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Available to Guests
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Browse freely — no email or account required.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1rem',
            }}
          >
            {GUEST_MODULES.map((mod) => (
              <Link
                key={mod.to}
                to={mod.to}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                  padding: '1.15rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(107, 70, 193, 0.14)',
                  background: 'var(--surface-card, #ffffff)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'inline-grid',
                      placeItems: 'center',
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      background: 'var(--color-primary-soft, #f3e8ff)',
                      color: 'var(--color-primary, #6b46c1)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={mod.icon} size={17} />
                  </span>
                  <strong style={{ fontSize: '0.98rem', color: 'var(--color-heading)' }}>{mod.title}</strong>
                </div>
                <span style={{ fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--color-body)', flexGrow: 1 }}>
                  {mod.desc}
                </span>
                <span
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--color-primary, #6b46c1)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  {mod.cta} <Icon name="arrowRight" size={14} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Clean Upgrade Callout */}
        <section
          className="card"
          style={{
            padding: 'clamp(1.25rem, 2.5vw, 1.75rem)',
            display: 'grid',
            gap: '1rem',
          }}
          aria-labelledby="guest-locked-title"
        >
          <div>
            <h2 id="guest-locked-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Unlock Personal Workspaces
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Upgrade to a verified account anytime. Personal records stay private and isolated from guest sessions.
            </p>
          </div>
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '0.6rem 1.25rem',
            }}
          >
            {VERIFIED_FEATURES.map((feat) => (
              <li
                key={feat}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  color: 'var(--color-body)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{ color: 'var(--color-primary, #6b46c1)', display: 'inline-flex', flexShrink: 0 }}
                >
                  <Icon name="checkCircle" size={16} />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <div>
            <Link to="/register" className="btn btn-primary btn-sm">
              Create Free Verified Account <Icon name="arrowRight" size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default GuestDashboard;
