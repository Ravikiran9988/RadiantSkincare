import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "./GlowIcon.jsx";
import { resendOtp, verifyOtp } from "../services/api.js";

const OTPVerification = ({ email }) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await verifyOtp({ email, otp });
      sessionStorage.removeItem("pendingVerifyEmail");
      navigate("/login", {
        state: { message: res.data.message || "Email verified! You can log in now." },
      });
    } catch (err) {
      console.error("OTP verification error:", err);
      setError(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const res = await resendOtp(email);
      setInfo(res.data?.message || "A new verification code has been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Verify your email</h1>
          <p>
            Enter the 6-digit code sent to <strong>{email}</strong>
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

        <form className="auth-form" onSubmit={handleVerify}>
          <div className="form-field">
            <label className="form-label" htmlFor="otp-code">
              One-time code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              className="form-input"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\s/g, "").slice(0, 6))}
              maxLength={6}
              required
            />
            <p className="form-hint">
              Didn't receive it? Check your spam folder or register again for a fresh code.
            </p>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" /> Verifying…
              </>
            ) : (
              "Verify OTP"
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? "Sending…" : "Resend OTP"}
            </button>
          </p>
          <p>
            Wrong email address? <Link to="/register">Register again</Link>
          </p>
          <p>
            Already verified? <Link to="/login">Go to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;
