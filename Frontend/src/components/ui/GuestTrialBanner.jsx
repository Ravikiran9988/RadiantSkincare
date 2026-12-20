import React from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../GlowIcon.jsx';

function GuestTrialBanner({ featureLabel = 'this workspace' }) {
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        padding: '0.8rem 1.1rem',
        marginBottom: '1.1rem',
        borderRadius: '14px',
        border: '1px solid rgba(107, 70, 193, 0.22)',
        background: 'var(--color-primary-soft, #f3e8ff)',
        fontSize: '0.9rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <BrandSparkle size={14} />
        <span>
          <strong>Guest Trial Mode</strong> — You&apos;re trying {featureLabel} with temporary session data. Nothing is
          permanently saved to a server account.
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <Link to="/register" className="btn btn-primary btn-sm">
          Save &amp; Create Account <Icon name="arrowRight" size={13} />
        </Link>
        <Link to="/guest/dashboard" className="btn btn-secondary btn-sm">
          Guest Hub
        </Link>
      </div>
    </div>
  );
}

export default GuestTrialBanner;
