import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandSparkle, Icon } from './GlowIcon.jsx';
import { clearAuthSession, getCurrentUser, logout as logoutApi } from '../services/api.js';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');
    return token && isLoggedIn && username ? { username } : null;
  });
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => {
    setUserMenuOpen(false);
    setIsOpen((prev) => !prev);
  };
  const closeMenus = () => {
    setIsOpen(false);
    setUserMenuOpen(false);
  };
  const closeMenu = closeMenus;

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      return;
    }

    try {
      const { data } = await getCurrentUser();
      if (data?.username) {
        setUser(data);
        return;
      }
      setUser(null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setUser(null);
      }
      // Keep cached display name on transient network errors
    }
  };

  useEffect(() => {
    fetchProfile();

    const handleStorageChange = () => fetchProfile();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('profileUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdated', handleStorageChange);
    };
  }, []);

  // Close menus whenever the route changes.
  useEffect(() => {
    setIsOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Close open menus with Escape.
  useEffect(() => {
    if (!isOpen && !userMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, userMenuOpen]);

  // Close the account dropdown when clicking outside it.
  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [userMenuOpen]);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session even if server is unreachable
    }
    clearAuthSession();
    setUser(null);
    closeMenus();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  const menuLinkClass = ({ isActive }) => `nav-menu-link${isActive ? ' active' : ''}`;

  const renderAccountMenu = () => {
    if (!user) return null;

    return (
      <div className="nav-user-wrap" ref={userMenuRef}>
        <button
          type="button"
          className="nav-user"
          onClick={() => setUserMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={userMenuOpen}
          aria-controls="account-menu"
          aria-label={`Account menu for ${user.username}`}
        >
          <Icon name="user" size={16} />
          <span className="nav-user-name">Hi, {user.username}</span>
          <span className="nav-caret" aria-hidden="true" />
        </button>
        {userMenuOpen && (
          <div id="account-menu" className="nav-menu" role="menu" aria-label="Account">
            <div className="nav-menu-heading">My account</div>
            <NavLink to="/dashboard" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
              Dashboard
            </NavLink>
            <NavLink to="/profile" role="menuitem" className={menuLinkClass} onClick={closeMenus}>
              Profile
            </NavLink>
            <div className="nav-menu-divider" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="nav-menu-link nav-menu-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="navbar">
      <nav className="navbar-container" aria-label="Primary navigation">
        <Link to="/" className="logo" aria-label="Radiant Skincare - Home" onClick={closeMenus}>
          <span className="logo-mark" aria-hidden="true">
            <BrandSparkle size={22} />
          </span>
          Radiant<span className="logo-accent">Skincare</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {isOpen ? <Icon name="close" size={22} strokeWidth={2.2} /> : <Icon name="menu" size={22} strokeWidth={2.2} />}
        </button>

        <div id="primary-navigation" className={`nav-links${isOpen ? ' open' : ''}`}>
          <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/ai-consultation" className={navLinkClass} onClick={closeMenu}>
            AI Consultation
          </NavLink>
          <NavLink to="/products" className={navLinkClass} onClick={closeMenu}>
            Products
          </NavLink>
          <NavLink to="/intelligence" className={navLinkClass} onClick={closeMenu}>
            Product Intel
          </NavLink>
          <NavLink to="/haircare" className={navLinkClass} onClick={closeMenu}>
            Haircare
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/skincare-plan" className={navLinkClass} onClick={closeMenu}>
            Skincare Plan
          </NavLink>
          <NavLink to="/about" className={navLinkClass} onClick={closeMenu}>
            About
          </NavLink>

          <div className="nav-buttons">
            {user ? (
              renderAccountMenu()
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
