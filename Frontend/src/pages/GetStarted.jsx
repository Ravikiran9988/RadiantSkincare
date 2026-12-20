import React from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './RoutineHub.css';

function GetStarted() {
  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Get Started' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.75rem' }}>
            <BrandSparkle size={14} />
            Welcome to RadiantSkincare
          </div>
          <h1>Choose how you&apos;d like to continue</h1>
          <p>
            Glow with AI. Care made simple. Start with a verified personal account, sign back in, or explore public
            guides as a guest.
          </p>
        </div>
      </header>

      <div className="rh-shell" style={{ paddingBottom: '3.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '1.25rem',
            alignItems: 'stretch',
          }}
        >
          {/* Option A — Primary: Create Account */}
          <article
            className="rh-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              border: '2px solid var(--accent-primary, #7c3aed)',
              boxShadow: '0 12px 30px rgba(124, 58, 237, 0.12)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span className="rh-badge">Recommended</span>
              <Icon name="sparkle" size={18} />
            </div>
            <h2 style={{ margin: 0 }}>Create Your Account</h2>
            <p className="rh-muted" style={{ margin: 0, flexGrow: 1 }}>
              Verify your email with a one-time code to unlock saved skin and hair profiles, personal routines, My Shelf,
              Beauty Journal, Learning Hub progress, and the private AI Assistant.
            </p>
            <Link to="/register" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              Create Account <Icon name="arrowRight" size={16} />
            </Link>
          </article>

          {/* Option B — Secondary: Sign In */}
          <article
            className="rh-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span className="rh-badge">Returning User</span>
              <Icon name="lock" size={18} />
            </div>
            <h2 style={{ margin: 0 }}>Already Have an Account? Sign In</h2>
            <p className="rh-muted" style={{ margin: 0, flexGrow: 1 }}>
              Access your existing RadiantSkincare dashboard, saved products, routines, journal entries, and progress
              history securely.
            </p>
            <Link to="/login" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              Sign In
            </Link>
          </article>

          {/* Option C — Quiet: Continue as Guest */}
          <article
            className="rh-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              background: 'var(--surface-soft, rgba(244, 238, 252, 0.55))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span className="rh-badge">Limited Access</span>
              <Icon name="user" size={18} />
            </div>
            <h2 style={{ margin: 0 }}>Just Exploring? Continue as Guest</h2>
            <p className="rh-muted" style={{ margin: 0, flexGrow: 1 }}>
              Choose a display username for a temporary guest session to browse Skin Care and Hair Care overviews,
              public products, ingredients, and Learning Hub lessons. Guest sessions do not include permanent personal
              profiles, routines, shelf, or journal storage.
            </p>
            <Link to="/guest" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              Continue as Guest
            </Link>
          </article>
        </div>

        <p className="rh-muted" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          Non-clinical personal-care education only. RadiantSkincare does not offer medical diagnoses or online checkout.
        </p>
      </div>
    </div>
  );
}

export default GetStarted;
