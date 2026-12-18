import React from "react";
import { Link, useLocation } from "react-router-dom";
import OTPVerification from "../components/OTPVerification";

const VerifyOTP = () => {
  const location = useLocation();
  const { email } = location.state || {};

  if (!email) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-header">
            <span className="auth-mark" aria-hidden="true">
              ✉
            </span>
            <h1>Session expired</h1>
            <p>Please register again to receive a new OTP.</p>
          </div>
          <div className="auth-form">
            <Link to="/register" className="btn btn-primary btn-lg btn-block">
              Register again
            </Link>
            <Link to="/login" className="btn btn-secondary btn-block">
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <OTPVerification email={email} />;
};

export default VerifyOTP;
