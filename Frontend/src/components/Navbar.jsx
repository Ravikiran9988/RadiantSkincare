import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandSparkle, Icon } from './GlowIcon.jsx';
import { clearAuthSession, getCurrentUser, listNotifications, logout as logoutApi } from '../services/api.js';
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
  const [myCareOpen, setMyCareOpen] = useState(false);
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');
  const [user, setUser] = useState(() => getCachedNavUser(localStorage));

  const headerRef = useRef(null);
  const myCareRef = useRef(null);
  const ingredientsRef = useRef(null);
  const assistantRef = useRef(null);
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
      if (hadStaleSession) {
        clearAuthSession({ expired: Boolean(token && isTokenExpired(token)) });
      }
      return;
    }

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

  // Load real unread notification count for authenticated users only.
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return undefined;
    }
    let active = true;
    listNotifications()
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.notifications)
            ? data.notifications
            : [];
        const count = list.filter((n) => n && n.status !== 'read' && n.status !== 'dismissed').length;
        setUnreadCount(count);
      })
      .catch(() => {
        if (active) setUnreadCount(0);
      });
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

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
    setMyCareOpen(false);
    setIngredientsOpen(false);
    setAssistantOpen(false);
    
    focusOnOpenRef.current = null;
  }, [location.pathname]);

  const closeMenus = () => {
    setIsOpen(false);
    setAccountOpen(false);
    setMyCareOpen(false);
    setIngredientsOpen(false);
    setAssistantOpen(false);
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
    if (!isOpen && !accountOpen && !myCareOpen && !ingredientsOpen && !assistantOpen) return undefined;
    const handlePointerDown = (event) => {
      if (myCareOpen && myCareRef.current && !myCareRef.current.contains(event.target)) {
        setMyCareOpen(false);
      }
      if (ingredientsOpen && ingredientsRef.current && !ingredientsRef.current.contains(event.target)) {
        setIngredientsOpen(false);
      }
      if (assistantOpen && assistantRef.current && !assistantRef.current.contains(event.target)) {
        setAssistantOpen(false);
      }
      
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
  }, [isOpen, accountOpen, myCareOpen, ingredientsOpen, assistantOpen]);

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
  const menuLinkClass = ({ isActive }) =>
    `nav-menu-link${isActive ? ' active' : ''}`;

  const logoHomePath = user
    ? user.role === 'admin'
      ? '/admin'
      : '/dashboard'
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
                <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Home
                </NavLink>
                <NavLink to="/discover" className={navLinkClass} onClick={closeMenus}>Discover</NavLink>
                <NavLink to="/skin/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Skin Care
                </NavLink>
                <NavLink to="/haircare/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Hair Care
                </NavLink>
                <NavLink to="/products" className={navLinkClass} onClick={closeMenus}>
                  Products
                </NavLink>
                <div className="nav-account nav-ingredients" ref={ingredientsRef}>
                  <button type="button" className={`nav-link nav-ingredients-trigger${location.pathname.startsWith('/ingredients') ? ' active' : ''}`} aria-haspopup="menu" aria-expanded={ingredientsOpen} aria-controls="ingredients-menu" onClick={() => { setMyCareOpen(false); setAssistantOpen(false); setIngredientsOpen((v) => !v); }} onKeyDown={(event) => { if (event.key === 'Escape') setIngredientsOpen(false); }}>
                    Ingredients <span aria-hidden="true">▾</span>
                  </button>
                  {ingredientsOpen && <div id="ingredients-menu" className="nav-account-menu" role="menu" aria-label="Ingredients">
                    <NavLink to="/ingredients" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="leaf" size={16}/><span><strong>Ingredient Library</strong><small>Browse skincare and haircare ingredients</small></span></NavLink>
                    <NavLink to="/discover" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="sparkle" size={16}/><span><strong>Ingredient Spotlights</strong><small>Featured ingredient discoveries</small></span></NavLink>
                  </div>}
                </div>
                <div className="nav-account nav-my-care" ref={myCareRef}>
                  <button
                    type="button"
                    className={`nav-link nav-my-care-trigger${
                      ['/routines', '/shelf', '/planner', '/journal', '/progress'].some((p) =>
                        location.pathname.startsWith(p)
                      )
                        ? ' active'
                        : ''
                    }`}
                    aria-haspopup="menu"
                    aria-expanded={myCareOpen}
                    aria-controls="my-care-menu"
                    onClick={() => {
                      setAssistantOpen(false);
                      
                      setMyCareOpen((prev) => !prev);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setMyCareOpen(false);
                    }}
                  >
                    My Care ▾
                  </button>
                  {myCareOpen && (
                    <div
                      id="my-care-menu"
                      className="nav-account-menu"
                      role="menu"
                      aria-label="My Care"
                    >
                      <NavLink to="/routines" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="clipboard" size={16} />
                        <span>Routine Studio</span>
                      </NavLink>
                      <NavLink to="/shelf" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="bottle" size={16} />
                        <span>My Shelf</span>
                      </NavLink>
                      <NavLink to="/planner" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="calendar" size={16} />
                        <span>Planner</span>
                      </NavLink>
                      <NavLink to="/journal" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="chart" size={16} />
                        <span>Journal &amp; Progress</span>
                      </NavLink>
                    </div>
                  )}
                </div>
                <div className="nav-account nav-my-care" ref={myCareRef}>
                  <button type="button" className="nav-link nav-my-care-trigger" aria-haspopup="menu" aria-expanded={myCareOpen} aria-controls="my-care-menu" onClick={() => { setIngredientsOpen(false); setAssistantOpen(false); setMyCareOpen((v) => !v); }}>
                    My Care ▾
                  </button>
                  {myCareOpen && <div id="my-care-menu" className="nav-account-menu" role="menu" aria-label="My Care">
                    <NavLink to="/routines" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="clipboard" size={16}/><span>Routine Studio</span></NavLink>
                    <NavLink to="/shelf" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="bottle" size={16}/><span>My Shelf</span></NavLink>
                    <NavLink to="/planner" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="calendar" size={16}/><span>Planner</span></NavLink>
                    <NavLink to="/journal" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="chart" size={16}/><span>Journal &amp; Progress</span></NavLink>
                  </div>}
                </div>
                <NavLink to="/learn" className={navLinkClass} onClick={closeMenus}>Learn</NavLink>
                <div className="nav-account nav-ai-assistant" ref={assistantRef}>
                  <button type="button" className={`nav-link nav-ai-assistant-trigger${location.pathname.startsWith('/assistant') || location.pathname.startsWith('/ai-consultation') ? ' active' : ''}`} aria-haspopup="menu" aria-expanded={assistantOpen} aria-controls="ai-assistant-menu" onClick={() => { setMyCareOpen(false); setIngredientsOpen(false); setAssistantOpen((v) => !v); }}>
                    AI Assistant <span aria-hidden="true">▾</span>
                  </button>
                  {assistantOpen && <div id="ai-assistant-menu" className="nav-account-menu" role="menu" aria-label="AI Assistant">
                    <NavLink to="/assistant" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="sparkle" size={16}/><span><strong>AI Beauty Assistant</strong><small>All-round beauty guidance</small></span></NavLink>
                    <NavLink to="/assistant?mode=skin" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="scan-face" size={16}/><span><strong>AI Skin Assistant</strong><small>Skin routines and ingredients</small></span></NavLink>
                    <NavLink to="/assistant?mode=hair" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="sparkles" size={16}/><span><strong>AI Hair Assistant</strong><small>Hair and scalp care guidance</small></span></NavLink>
                    <div className="nav-menu-divider" role="separator"/>
                    <NavLink to="/ai-consultation" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="scan-face" size={16}/><span><strong>AI Skin Detection</strong><small>Photo-based skin screening</small></span></NavLink>
                    <div className="nav-menu-link nav-menu-link-disabled" role="menuitem" aria-disabled="true"><Icon name="sparkles" size={16}/><span><strong>AI Hair Detection</strong><small>Coming soon · Model not connected yet</small></span></div>
                  </div>}
                </div>
                <div className="nav-account nav-ai-assistant" ref={assistantRef}>
                  <button
                    type="button"
                    className={`nav-link nav-ai-assistant-trigger${location.pathname.startsWith('/assistant') ? ' active' : ''}`}
                    aria-haspopup="menu"
                    aria-expanded={assistantOpen}
                    aria-controls="ai-assistant-menu"
                    onClick={() => {
                      setMyCareOpen(false);
                      
                      setAssistantOpen((previous) => !previous);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') setAssistantOpen(false);
                    }}
                  >
                    AI Assistant <span aria-hidden="true">▾</span>
                  </button>
                  {assistantOpen && (
                    <div id="ai-assistant-menu" className="nav-account-menu" role="menu" aria-label="AI Assistant">
                      <NavLink to="/assistant" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="sparkle" size={16} />
                        <span><strong>AI Beauty Assistant</strong><small>All-round beauty guidance</small></span>
                      </NavLink>
                      <NavLink to="/assistant?mode=skin" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="scan-face" size={16} />
                        <span><strong>AI Skin Assistant</strong><small>Skin routines and ingredients</small></span>
                      </NavLink>
                      <NavLink to="/assistant?mode=hair" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="sparkles" size={16} />
                        <span><strong>AI Hair Assistant</strong><small>Hair and scalp care guidance</small></span>
                      </NavLink>
                      <div className="nav-menu-divider" role="separator" />
                      <NavLink to="/ai-consultation" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
                        <Icon name="scan-face" size={16} />
                        <span><strong>AI Skin Detection</strong><small>Photo-based skin screening</small></span>
                      </NavLink>
                      <div className="nav-menu-link nav-menu-link-disabled" role="menuitem" aria-disabled="true">
                        <Icon name="sparkles" size={16} />
                        <span><strong>AI Hair Detection</strong><small>Coming soon · Model not connected yet</small></span>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <NavLink to="/" end className={navLinkClass} onClick={closeMenus}>
                  Home
                </NavLink>
                <NavLink to="/discover" className={navLinkClass} onClick={closeMenus}>Discover</NavLink>
                <NavLink to="/skin/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Skin Care
                </NavLink>
                <NavLink to="/haircare/dashboard" className={navLinkClass} onClick={closeMenus}>
                  Hair Care
                </NavLink>
                <NavLink to="/products" className={navLinkClass} onClick={closeMenus}>
                  Products
                </NavLink>
                <div className="nav-account nav-ingredients" ref={ingredientsRef}>
                  <button type="button" className={`nav-link nav-ingredients-trigger${location.pathname.startsWith('/ingredients') ? ' active' : ''}`} aria-haspopup="menu" aria-expanded={ingredientsOpen} aria-controls="ingredients-menu" onClick={() => { setMyCareOpen(false); setAssistantOpen(false); setIngredientsOpen((v) => !v); }} onKeyDown={(event) => { if (event.key === 'Escape') setIngredientsOpen(false); }}>
                    Ingredients <span aria-hidden="true">▾</span>
                  </button>
                  {ingredientsOpen && <div id="ingredients-menu" className="nav-account-menu" role="menu" aria-label="Ingredients">
                    <NavLink to="/ingredients" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="leaf" size={16}/><span><strong>Ingredient Library</strong><small>Browse skincare and haircare ingredients</small></span></NavLink>
                    <NavLink to="/discover" role="menuitem" className={menuLinkClass} onClick={closeMenus}><Icon name="sparkle" size={16}/><span><strong>Ingredient Spotlights</strong><small>Featured ingredient discoveries</small></span></NavLink>
                  </div>}
                </div>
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
            {user ? (
              <>
                <NavLink
                  to="/notifications"
                  className={navLinkClass}
                  aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
                  title={unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'Notifications'}
                  onClick={closeMenus}
                  style={{ position: 'relative', padding: '0.45rem' }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '8px',
                        height: '8px',
                        borderRadius: '999px',
                        background: 'var(--color-pink, #EC4899)',
                      }}
                    />
                  )}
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
                        to="/ingredients"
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
                      {user.role === 'admin' && (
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
            ) : (
              <div className="nav-guest-actions">
                <Link to="/login" className="btn btn-secondary nav-auth-btn" onClick={closeMenus}>
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary nav-auth-btn" onClick={closeMenus}>
                  Sign Up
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
