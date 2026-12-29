import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';
import './styles.css';
import App from './App';

// Enforce V1 light visual identity across all sessions.
if (typeof document !== 'undefined') {
  document.documentElement.removeAttribute('data-theme');
}
try {
  localStorage.removeItem('theme');
} catch {
  // ignore storage errors
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
