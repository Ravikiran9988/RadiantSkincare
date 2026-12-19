import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/GlowIcon.jsx';
import { forgotPassword, resetPassword } from '../services/api.js';
import './Login.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleRequestCode = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await forgotPassword(cleanEmail);
      setEmail(cleanEmail);
      setStep('reset');
      setCooldown(60);
      setInfo(data?.message || 'If an account exists for this email, a reset code has been sent.');
    } catch (err) {
      const retryAfter = Number(err.response?.data?.retryAfterSeconds);
      if (Number.isFinite(retryAfter) && retryAfter > 0) setCooldown(retryAfter);
      setError(err.response?.data?.message || 'Could not request a password reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit numeric reset code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await resetPassword({
        email: email.trim().toLowerCase(),
        otp,
        newPassword,
      });
      navigate('/login', {
        replace: true,
        state: {
          message:
            data?.message || 'Password reset successfully. Please log in with your new password.',
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card--wide">
        <div className="auth-header">
          <h1>Reset your password</h1>
          <p>
            {step === 'request'
              ? 'Enter your account email and we will send a 6-digit reset code.'
              : `Enter the 6-digit code sent to ${email} and choose a new password.`}
          </p>
        </div>

        {info && (
          <div className="alert alert-success" role="status">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="checkCircle" size={17} />
            </span>
            <span>{info}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{error}</span>
          </div>
        )}

        {step === 'request' ? (
          <form className="auth-form" onSubmit={handleRequestCode} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="reset-email">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Sending code…' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleReset} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="reset-otp">
                6-digit reset code
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                className="form-input"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                required
              />
              <p className="form-hint">Codes expire after 5 minutes.</p>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reset-new-password">
                New password
              </label>
              <div className="password-field">
                <input
                  id="reset-new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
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

            <div className="form-field">
              <label className="form-label" htmlFor="reset-confirm-password">
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Updating password…' : 'Reset Password'}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={submitting || cooldown > 0}
              onClick={() => handleRequestCode()}
            >
              {cooldown > 0 ? `Resend code (${cooldown}s)` : 'Resend code'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            Remembered your password? <Link to="/login">Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
