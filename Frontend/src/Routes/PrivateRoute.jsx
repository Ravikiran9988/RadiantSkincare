import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { clearAuthSession } from '../services/api.js';

function isTokenExpired(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function hasValidSession() {
  const token = localStorage.getItem('token');
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  return Boolean(isLoggedIn && token && !isTokenExpired(token));
}

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const [expiredNotice, setExpiredNotice] = useState(false);
  const [valid, setValid] = useState(() => hasValidSession());

  useEffect(() => {
    const syncAuth = () => setValid(hasValidSession());
    const handleExpired = () => {
      setExpiredNotice(true);
      setValid(false);
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth:expired', handleExpired);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth:expired', handleExpired);
    };
  }, [location.pathname]);

  if (!valid) {
    const hadSession =
      Boolean(localStorage.getItem('token')) ||
      localStorage.getItem('isLoggedIn') === 'true';
    if (hadSession) {
      clearAuthSession();
    }
    const safeFrom =
      location.pathname && location.pathname !== '/login'
        ? location.pathname
        : '/dashboard';
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: safeFrom,
          message:
            expiredNotice || hadSession
              ? 'Your session has expired. Please log in again.'
              : 'Please log in to access this page.',
        }}
      />
    );
  }

  return children;
};

export default PrivateRoute;
