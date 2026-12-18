import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { BrandSparkle, Icon } from "../components/GlowIcon.jsx";
import "../styles.css";

const RegisterWithOTP = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await axios.post("http://localhost:5000/api/register", formData);
      navigate("/verify-otp", { state: formData });
    } catch (err) {
      console.error("OTP Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Error sending OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card--wide">
        <div className="auth-header">
          <span className="auth-mark" aria-hidden="true">
            <BrandSparkle size={24} />
          </span>
          <h1>Create your account</h1>
          <p>Sign up and get started with AI-powered skincare</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={sendOTP}>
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
                placeholder="Create a secure password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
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
            <p className="form-hint">We'll email you a 6-digit code to verify your address.</p>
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
          <p>
            Are you a doctor? <Link to="/doctor-login">Login as Doctor</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterWithOTP;
