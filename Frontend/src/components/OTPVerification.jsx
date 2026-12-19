import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "./GlowIcon.jsx";
import { resendOtp, verifyOtp } from "../services/api.js";

const OTPVerification = ({ email }) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit numeric OTP.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp({ email, otp });
      sessionStorage.removeItem("pendingVerifyEmail");
      navigate("/login", {
        state: { message: res.data.message || "Email verified! You can log in now." },
      });
    } catch (err) {
      const remaining = err.response?.data?.attemptsRemaining;
      const baseMsg = err.response?.data?.message || "Invalid OTP. Please try again.";
      setError(
        typeof remaining === "number"
          ? `${baseMsg} (${remaining} attempt${remaining === 1 ? "" : "s"} remaining)`
          : baseMsg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError("");
    setInfo("");
    setResending(true);
    try {
      const res = await resendOtp(email);
      setInfo(res.data?.message || "A new verification code has been sent.");
      setCooldown(60);
    } catch (err) {
      const retryAfter = Number(err.response?.data?.retryAfterSeconds);
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        setCooldown(retryAfter);
      }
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

        <form className="auth-form" onSubmit={handleVerify} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="otp-code">
              One-time code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              className="form-input"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              minLength={6}
              maxLength={6}
              required
            />
            <p className="form-hint">
              This code expires in 5 minutes. Didn&apos;t receive it? Check spam or use Resend OTP below.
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
              disabled={resending || cooldown > 0}
            >
              {resending
                ? "Sending…"
                : cooldown > 0
                  ? `Resend OTP (${cooldown}s)`
                  : "Resend OTP"}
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
