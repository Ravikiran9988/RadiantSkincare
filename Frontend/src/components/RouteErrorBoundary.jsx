import React from 'react';
import { Link } from 'react-router-dom';

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error UI is displayed below; avoid logging sensitive user data.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            maxWidth: '560px',
            margin: '4rem auto',
            padding: '2rem',
            borderRadius: '16px',
            border: '1px solid var(--border-subtle, #e8dff2)',
            background: 'var(--surface-card, #ffffff)',
            textAlign: 'center',
          }}
        >
          <h1 style={{ marginTop: 0 }}>Something went wrong</h1>
          <p>
            This page ran into an unexpected display error. Your saved account data has not been changed.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={this.handleReload}>
              Reload Page
            </button>
            <Link
              to="/"
              className="btn btn-secondary btn-sm"
              onClick={() => this.setState({ hasError: false })}
            >
              Return Home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
