import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandSparkle, Icon } from './GlowIcon.jsx';
import ThemeToggle from './ui/ThemeToggle.jsx';
import { clearAuthSession, getCurrentUser, logout as logoutApi } from '../services/api.js';
import { clearGuestTrial } from '../utils/guestTrialStore.js';
import {
  getCachedNavUser,
  getDisplayName,
  getInitials,
  getSafeAvatarUrl,
  getTokenExpiryMs,
  hasValidAuthSession,
  isTokenExpired,
} from '../utils/navbarUi.js';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');
  const [user, setUser] = useState(() => getCachedNavUser(localStorage));
  const [guestName, setGuestName] = useState(() => {
    try {
      const hasGuest = Boolean(localStorage.getItem('guestToken'));
      const raw = hasGuest ? localStorage.getItem('guestSession') : null;
      return raw ? JSON.parse(raw)?.username || 'Guest' : '';
    } catch {
      return '';
    }
  });

  const headerRef = useRef(null);
  const menuToggleRef = useRef(null);
  const accountRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const accountMenuRef = useRef(null);
  const focusOnOpenRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchProfile = useCallback(async () => {
    if (!hasValidAuthSession(localStorage)) return;
    const token = localStorage.getItem('token');

    try {
      const { data } = await getCurrentUser();
      if (localStorage.getItem('token') !== token || !hasValidAuthSession(localStorage)) return;

      if (data?.username) {
        localStorage.setItem('username', data.username);
        setUser(data);
      } else {
        setUser(null);
      }
    } catch (err) {
      if (localStorage.getItem('token') !== token) return;
      const status = err.response?.status;
      if (status === 401 || status === 403 || status === 404) {
        clearAuthSession({ expired: status === 401 });
        setUser(null);
        return;
      }
      // Keep the cached display name when the network is temporarily unavailable.
      setUser(getCachedNavUser(localStorage));
    }
  }, []);

  const syncAuthState = useCallback(() => {
    if (!hasValidAuthSession(localStorage)) {
      const token = localStorage.getItem('token');
      const hadStaleSession =
        Boolean(token) || localStorage.getItem('isLoggedIn') === 'true';
      setUser(null);
      try {
        const hasGuest = Boolean(localStorage.getItem('guestToken'));
        const raw = hasGuest ? localStorage.getItem('guestSession') : null;
        setGuestName(raw ? JSON.parse(raw)?.username || 'Guest' : '');
      } catch {
        setGuestName('');
      }
      if (hadStaleSession) {
        clearAuthSession({ expired: Boolean(token && isTokenExpired(token)) });
      }
      return;
    }

    setGuestName('');
    setUser((previous) => {
      const cached = getCachedNavUser(localStorage);
      if (!cached) return null;
      if (previous && previous.username === cached.username) return previous;
      return cached;
    });
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    syncAuthState();

    const handleAuthChange = () => syncAuthState();
    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('profileUpdated', handleAuthChange);
    window.addEventListener('auth:expired', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('profileUpdated', handleAuthChange);
      window.removeEventListener('auth:expired', handleAuthChange);
    };
  }, [syncAuthState]);

  // Clear an authenticated navbar as soon as the current token expires.
  useEffect(() => {
    if (!user) return undefined;
    const token = localStorage.getItem('token');
    const expiresAt = getTokenExpiryMs(token);
    if (expiresAt === null) return undefined;

    const delay = expiresAt - Date.now();
    if (delay <= 0) {
      syncAuthState();
      return undefined;
    }

    const timer = window.setTimeout(() => {
      clearAuthSession({ expired: true });
    }, Math.min(delay, 2147483000));

    return () => window.clearTimeout(timer);
  }, [user, syncAuthState]);

  // Close menus whenever the route changes.
  useEffect(() => {
    setIsOpen(false);
    setAccountOpen(false);
    focusOnOpenRef.current = null;
  }, [location.pathname]);

  const closeMenus = () => {
    setIsOpen(false);
    setAccountOpen(false);
    focusOnOpenRef.current = null;
  };

  const handleMenuToggle = () => {
    setAccountOpen(false);
    setIsOpen((previous) => !previous);
  };

  const openAccountMenu = (focusTarget = 'first') => {
    focusOnOpenRef.current = focusTarget;
    setAccountOpen(true);
  };

  const handleAccountToggle = () => {
    if (accountOpen) {
      setAccountOpen(false);
      return;
    }
    openAccountMenu('first');
  };

  const handleAccountTriggerKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();

    if (!accountOpen) {
      openAccountMenu(event.key === 'ArrowUp' ? 'last' : 'first');
      return;
    }

    const items = Array.from(
      accountMenuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || []
    );
    if (!items.length) return;
    (event.key === 'ArrowUp' ? items[items.length - 1] : items[0]).focus();
  };

  const handleAccountMenuKeyDown = (event) => {
    const items = Array.from(
      accountMenuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || []
    );
    if (!items.length) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setAccountOpen(false);
      accountTriggerRef.current?.focus();
      return;
    }

    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }

    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement);
    let nextIndex = 0;

    if (event.key === 'End') {
      nextIndex = items.length - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    } else {
      nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
    }

    items[nextIndex].focus();
  };

  const handleAccountBlur = (event) => {
    if (!accountOpen) return;
    if (!accountRef.current?.contains(event.relatedTarget)) {
      setAccountOpen(false);
    }
  };

  useEffect(() => {
    if (!accountOpen) return undefined;
    const target = focusOnOpenRef.current;
    focusOnOpenRef.current = null;
    if (!target) return undefined;

    const items = Array.from(
      accountMenuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || []
    );
    if (!items.length) return undefined;
    (target === 'last' ? items[items.length - 1] : items[0]).focus();
    return undefined;
  }, [accountOpen]);

  // Close open menus with Escape and restore focus to their trigger.
  useEffect(() => {
    if (!isOpen && !accountOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (accountOpen) {
        setAccountOpen(false);
        accountTriggerRef.current?.focus();
      } else {
        setIsOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, accountOpen]);

  // Close dropdowns when clicking outside them.
  useEffect(() => {
    if (!isOpen && !accountOpen) return undefined;
    const handlePointerDown = (event) => {
      if (
        accountOpen &&
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
      if (isOpen && headerRef.current && !headerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, accountOpen]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);

    const token = localStorage.getItem('token');
    const revokeRequest =
      token && hasValidAuthSession(localStorage) ? logoutApi(token) : null;

    // Clear the authenticated UI immediately while the revocation request settles.
    clearAuthSession();
    setUser(null);
    closeMenus();
    navigate('/', { replace: true });

    try {
      if (revokeRequest) await revokeRequest;
    } catch {
      // Local session is already cleared even when the server is unreachable.
    } finally {
      setSigningOut(false);
    }
  };

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  const dashboardLinkClass = ({ isActive }) =>
    `btn btn-primary nav-dashboard-btn${isActive ? ' active' : ''}`;
  const menuLinkClass = ({ isActive }) =>
    `nav-menu-link${isActive ? ' active' : ''}`;

  const handleExitGuest = async () => {
    const guestToken = localStorage.getItem('guestToken');
    localStorage.removeItem('guestToken');
    localStorage.removeItem('guestSession');
    clearGuestTrial();
    setGuestName('');
    closeMenus();
    navigate('/', { replace: true });
    if (guestToken) {
      try {
        await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/guest/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${guestToken}` },
        });
      } catch {
        // Local guest state is already cleared.
      }
    }
  };

  const logoHomePath = user
    ? user.role === 'admin' || user.role === 'super_admin'
      ? '/admin'
      : '/dashboard'
    : guestName
      ? '/guest/dashboard'
      : '/';

  const displayName = getDisplayName(user);
  const initials = getInitials(displayName);
  const avatarUrl = getSafeAvatarUrl(user);
  const showAvatarImage = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  return (
    <header className="navbar" ref={headerRef}>
      <nav className="navbar-container" aria-label="Primary navigation">
        <Link to={logoHomePath} className="logo" aria-label="Radiant Skincare - Home" onClick={closeMenus}>
          <span className="logo-mark" aria-hidden="true">
            <BrandSparkle size={22} />
          </span>
          Radiant<span className="logo-accent">Skincare</span>
        </Link>

        <button
          ref={menuToggleRef}
          type="button"
          className="menu-toggle"
          onClick={handleMenuToggle}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {isOpen ? (
            <Icon name="close" size={22} strokeWidth={2.2} />
          ) : (
            <Icon name="menu" size={22} strokeWidth={2.2} />
          )}
        </button>

        <div id="primary-navigation" className={`nav-links${isOpen ? ' open' : ''}`}>
          <div className="nav-main-links">
            {user ? (
              <>
                <NavLink to="/skin/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Skin Care
                </NavLink>
                <NavLink to="/haircare/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Hair Care
                </NavLink>
                <NavLink to="/products" className={navLinkClass} onClick={closeMenus}>
                  Products
                </NavLink>
                <NavLink to="/routines" className={navLinkClass} onClick={closeMenus}>
                  My Routine
                </NavLink>
                <NavLink to="/discover" className={navLinkClass} onClick={closeMenus}>
                  Learn
                </NavLink>
              </>
            ) : guestName ? (
              <>
                <NavLink to="/guest/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Guest Hub
                </NavLink>
                <NavLink to="/skin" className={navLinkClass} onClick={closeMenus}>
                  Skin Care
                </NavLink>
                <NavLink to="/haircare/overview" className={navLinkClass} onClick={closeMenus}>
                  Hair Care
                </NavLink>
                <NavLink to="/products" className={navLinkClass} onClick={closeMenus}>
                  Products
                </NavLink>
                <NavLink to="/ingredients" className={navLinkClass} onClick={closeMenus}>
                  Ingredients
                </NavLink>
                <NavLink to="/learn" className={navLinkClass} onClick={closeMenus}>
                  Learn
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" end className={navLinkClass} onClick={closeMenus}>
                  Home
                </NavLink>
                <NavLink to="/skin" className={navLinkClass} onClick={closeMenus}>
                  Skin Care
                </NavLink>
                <NavLink to="/haircare/overview" className={navLinkClass} onClick={closeMenus}>
                  Hair Care
                </NavLink>
                <NavLink to="/products" className={navLinkClass} onClick={closeMenus}>
                  Products
                </NavLink>
                <NavLink to="/ingredients" className={navLinkClass} onClick={closeMenus}>
                  Ingredients
                </NavLink>
                <NavLink to="/learn" className={navLinkClass} onClick={closeMenus}>
                  Learn
                </NavLink>
                <NavLink to="/about" className={navLinkClass} onClick={closeMenus}>
                  About
                </NavLink>
              </>
            )}
          </div>

          <div className="nav-actions">
            <ThemeToggle />
            {user ? (
              <>
                <NavLink to="/dashboard" className={dashboardLinkClass} onClick={closeMenus}>
                  Dashboard
                </NavLink>
                <div
                  className="nav-account"
                  ref={accountRef}
                  onBlur={handleAccountBlur}
                >
                  <button
                    ref={accountTriggerRef}
                    type="button"
                    className="nav-avatar-btn"
                    onClick={handleAccountToggle}
                    onKeyDown={handleAccountTriggerKeyDown}
                    aria-haspopup="menu"
                    aria-expanded={accountOpen}
                    aria-controls="account-menu"
                    aria-label={`${displayName || 'Account'} — account menu`}
                    title={displayName ? `Account: ${displayName}` : 'Account menu'}
                  >
                    {showAvatarImage ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        className="nav-avatar-img"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedAvatarUrl(avatarUrl)}
                      />
                    ) : initials ? (
                      <span className="nav-avatar-initials" aria-hidden="true">
                        {initials}
                      </span>
                    ) : (
                      <Icon name="user" size={18} />
                    )}
                  </button>

                  {accountOpen && (
                    <div
                      id="account-menu"
                      ref={accountMenuRef}
                      className="nav-account-menu"
                      role="menu"
                      aria-label="Account"
                      onKeyDown={handleAccountMenuKeyDown}
                    >
                      <div className="nav-account-summary">
                        <span className="nav-account-name">{displayName || 'Account'}</span>
                        {user.email && (
                          <span className="nav-account-email">{user.email}</span>
                        )}
                      </div>
                      <div className="nav-menu-divider" role="separator" />
                      <NavLink
                        to="/skincare-plan"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="clipboard" size={16} />
                        <span>Skincare Plan</span>
                      </NavLink>
                      <NavLink
                        to="/haircare-plan"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="leaf" size={16} />
                        <span>Haircare Plan</span>
                      </NavLink>
                      <NavLink
                        to="/intelligence"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="leaf" size={16} />
                        <span>Ingredients Guide</span>
                      </NavLink>
                      <NavLink
                        to="/journal"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="chart" size={16} />
                        <span>Beauty Journal</span>
                      </NavLink>
                      <NavLink
                        to="/assistant"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="sparkle" size={16} />
                        <span>AI Assistant</span>
                      </NavLink>
                      {(user.role === 'admin' || user.role === 'super_admin') && (
                        <NavLink
                          to="/admin"
                          role="menuitem"
                          className={menuLinkClass}
                          onClick={closeMenus}
                        >
                          <Icon name="shield" size={16} />
                          <span>Admin Console</span>
                        </NavLink>
                      )}
                      {user.role === 'super_admin' && (
                        <NavLink
                          to="/super-admin"
                          role="menuitem"
                          className={menuLinkClass}
                          onClick={closeMenus}
                        >
                          <Icon name="lock" size={16} />
                          <span>Super-admin</span>
                        </NavLink>
                      )}
                      <NavLink
                        to="/profile"
                        role="menuitem"
                        className={menuLinkClass}
                        onClick={closeMenus}
                      >
                        <Icon name="user" size={16} />
                        <span>My Profile</span>
                      </NavLink>
                      <div className="nav-menu-divider" role="separator" />
                      <button
                        type="button"
                        role="menuitem"
                        className="nav-menu-link nav-menu-signout"
                        onClick={handleLogout}
                        disabled={signingOut}
                      >
                        {signingOut ? 'Signing out…' : 'Sign out'}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : guestName ? (
              <div className="nav-guest-actions">
                <Link to="/register" className="btn btn-primary nav-auth-btn" onClick={closeMenus}>
                  Upgrade
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary nav-auth-btn"
                  onClick={handleExitGuest}
                >
                  Exit
                </button>
              </div>
            ) : (
              <div className="nav-guest-actions">
                <Link to="/get-started" className="btn btn-primary nav-auth-btn" onClick={closeMenus}>
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
