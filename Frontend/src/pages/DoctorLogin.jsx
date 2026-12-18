import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/GlowIcon.jsx';

const DoctorLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('http://localhost:5000/api/doctor/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Invalid credentials');
        return;
      }

      // Store doctor token and basic info
      localStorage.setItem('doctorToken', data.token);
      localStorage.setItem('doctorName', data.doctor.name);
      localStorage.setItem('isDoctorLoggedIn', 'true');

      // Dispatch event to notify the Navbar about profile update
      window.dispatchEvent(new Event('profileUpdated'));

      navigate('/doctor/dashboard');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-mark" aria-hidden="true">
            <Icon name="stethoscope" size={24} />
          </span>
          <h1>Doctor Login</h1>
          <p>Sign in to view your consultations and connect with patients.</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="doctor-email">
              Email address
            </label>
            <input
              id="doctor-email"
              type="email"
              name="email"
              className="form-input"
              placeholder="doctor@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="doctor-password">
              Password
            </label>
            <div className="password-field">
              <input
                id="doctor-password"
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
            Are you a patient? <Link to="/login">Login here</Link>
          </p>
          <p>
            New to Radiant Skincare? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorLogin;
