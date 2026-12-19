import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../components/GlowIcon.jsx";
import { register, resendOtp } from "../services/api.js";
import "../styles.css";

const RegisterWithOTP = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setNeedsVerification(false);

    const cleanUsername = formData.username.trim();
    const cleanEmail = formData.email.trim().toLowerCase();

    if (cleanUsername.length < 2 || cleanUsername.length > 80) {
      setError("Username must be between 2 and 80 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        username: cleanUsername,
        email: cleanEmail,
        password: formData.password,
      });
      sessionStorage.setItem("pendingVerifyEmail", cleanEmail);
      navigate("/verify-otp", { state: { email: cleanEmail } });
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.needsVerification) {
        setNeedsVerification(true);
      }
      setError(err.response?.data?.message || "Error sending OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyExisting = async () => {
    const cleanEmail = formData.email.trim().toLowerCase();
    try {
      await resendOtp(cleanEmail);
    } catch {
      // Proceed to verify page even if cooldown applies
    }
    sessionStorage.setItem("pendingVerifyEmail", cleanEmail);
    navigate("/verify-otp", { state: { email: cleanEmail } });
  };

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card--wide">
        <div className="auth-header">
          <h1>Create your account</h1>
          <p>Sign up to save routines, run AI screening, and manage your beauty profile.</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <div>
              <span>{error}</span>
              {needsVerification && formData.email.trim() && (
                <div style={{ marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleVerifyExisting}
                  >
                    Verify Email / Resend OTP
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={sendOTP} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="register-username">
              Username
            </label>
            <input
              id="register-username"
              type="text"
              name="username"
              className="form-input"
              placeholder="How should we call you?"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              minLength={2}
              maxLength={80}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-email">
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              name="email"
              className="form-input"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="password-field">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                className="form-input"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-confirm-password">
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              className="form-input"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={6}
              required
            />
            <p className="form-hint">
              We&apos;ll email a 6-digit code (valid for 5 minutes). Browsing products never requires an account.
            </p>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending OTP…
              </>
            ) : (
              "Send OTP"
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterWithOTP;
