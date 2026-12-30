import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Icon } from '../components/GlowIcon.jsx';
import { login, resendOtp } from '../services/api.js';
import './Login.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message || '';
  const explicitFrom = location.state?.from;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNeedsVerification(false);

    const cleanEmail = form.email.trim().toLowerCase();
    if (!cleanEmail || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await login({ email: cleanEmail, password: form.password });

      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem(
          'username',
          data.user?.name || data.user?.username || data.user?.email || cleanEmail
        );

        window.dispatchEvent(new Event('storage'));

        const needsOnboarding =
          data.user?.onboarding &&
          !data.user.onboarding.completed &&
          !data.user.onboarding.skipped;
        const target =
          explicitFrom && explicitFrom !== '/login'
            ? explicitFrom
            : data.user?.role === 'admin'
              ? '/admin'
              : needsOnboarding
                ? '/onboarding'
                : '/dashboard';

        navigate(target, { replace: true });
      } else {
        setError('Login failed. Please try again.');
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.needsVerification !== false) {
        if (String(err.response?.data?.message || '').toLowerCase().includes('verify')) {
          setNeedsVerification(true);
        }
      }
      setError(err.response?.data?.message || 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoVerify = async () => {
    const cleanEmail = form.email.trim().toLowerCase();
    if (!cleanEmail) return;
    try {
      await resendOtp(cleanEmail);
    } catch {
      // Navigate to verify screen even if cooldown is active
    }
    sessionStorage.setItem('pendingVerifyEmail', cleanEmail);
    navigate('/verify-otp', { state: { email: cleanEmail } });
  };

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card--login">
        <div className="auth-header">
          <h1>Welcome back</h1>
          <p>Login to Radiant Skincare and continue your glow journey.</p>
        </div>

        {successMessage && !error && (
          <div className="alert alert-success" role="status">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="checkCircle" size={17} />
            </span>
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <div>
              <span>{error}</span>
              {needsVerification && form.email.trim() && (
                <div style={{ marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleGoVerify}
                  >
                    Verify Email / Resend OTP
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" /> Logging in…
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            <Link to="/forgot-password">Forgot your password?</Link>
          </p>
          <p>
            New to Radiant Skincare?{' '}
            <Link to="/register" state={explicitFrom ? { from: explicitFrom } : undefined}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
