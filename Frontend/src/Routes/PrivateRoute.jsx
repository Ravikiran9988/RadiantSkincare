import React from 'react';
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

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

  if (!isLoggedIn || !token || isTokenExpired(token)) {
    if (token || isLoggedIn) {
      clearAuthSession();
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: 'Please log in to access this page.',
        }}
      />
    );
  }

  return children;
};

export default PrivateRoute;
