import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandSparkle, Icon } from './GlowIcon.jsx';
import { clearAuthSession, getCurrentUser, logout as logoutApi } from '../services/api.js';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');
    return token && isLoggedIn && username ? { username } : null;
  });
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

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

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session even if server is unreachable
    }
    clearAuthSession();
    setUser(null);
    closeMenu();
    navigate('/');
  };

  const renderGreeting = () => {
    if (!user) return null;

    return (
      <button
        type="button"
        className="nav-user"
        onClick={() => navigate('/dashboard')}
        aria-label={`Go to ${user.username}'s dashboard`}
      >
        <Icon name="user" size={16} />
        <span>Hi, {user.username}</span>
      </button>
    );
  };

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <header className="navbar">
      <nav className="navbar-container" aria-label="Primary navigation">
        <Link to="/" className="logo" aria-label="Radiant Skincare — Home" onClick={closeMenu}>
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
          <NavLink to="/haircare" className={navLinkClass} onClick={closeMenu}>
            Haircare
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/skincare-plan" className={navLinkClass} onClick={closeMenu}>
            Skincare Plan
          </NavLink>
          {user && (
            <NavLink to="/profile" className={navLinkClass} onClick={closeMenu}>
              Profile
            </NavLink>
          )}
          <NavLink to="/about" className={navLinkClass} onClick={closeMenu}>
            About
          </NavLink>

          <div className="nav-buttons">
            {user ? (
              <>
                {renderGreeting()}
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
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
