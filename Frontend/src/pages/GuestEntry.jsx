import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { createGuestSession } from '../services/api.js';
import './Login.css';

function GuestEntry() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const clean = username.trim().replace(/\s+/g, ' ');
    if (!/^[A-Za-z0-9][A-Za-z0-9 _.-]{1,39}$/.test(clean)) {
      setError('Enter a display name of 2–40 characters (letters, numbers, spaces, _, ., -).');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await createGuestSession(clean);
      localStorage.setItem('guestToken', data.token);
      localStorage.setItem('guestSession', JSON.stringify(data.guest));
      window.dispatchEvent(new Event('storage'));
      toast.success(`Welcome, ${data.guest.username}! Exploring as Guest.`);
      navigate('/guest/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not start a guest session right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card card">
        <div className="login-header">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Glow with AI · Guest Access
          </span>
          <h1>Explore as Guest</h1>
          <p>
            Enter a temporary display name to browse public skincare, haircare, ingredients,
            products, and learning guides. No email required.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="form-field">
            <label htmlFor="guest-username" className="form-label">
              Display username
            </label>
            <input
              id="guest-username"
              type="text"
              className="form-input"
              placeholder="e.g. Alex"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={40}
              required
              autoFocus
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon" aria-hidden="true">
                <Icon name="alert" size={16} />
              </span>
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Starting guest session…' : 'Continue as Guest'}
          </button>
        </form>

        <p className="login-hint" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
          Guest sessions last 24 hours and do not save personal records, journals, routines, or
          photos. Ready for full access? <Link to="/register">Create a free account</Link> or{' '}
          <Link to="/login">Sign in</Link>.
        </p>
      </div>
    </div>
  );
}

export default GuestEntry;
