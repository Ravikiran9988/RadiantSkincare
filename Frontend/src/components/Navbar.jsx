import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    const doctorToken = localStorage.getItem('doctorToken');

    try {
      if (token) {
        const res = await fetch('http://localhost:5000/api/user/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.username) {
          setUser(data);
          setDoctor(null);
          return;
        }
      }

      if (doctorToken) {
        const res = await fetch('http://localhost:5000/api/doctor/me', {
          headers: { Authorization: `Bearer ${doctorToken}` },
        });
        const data = await res.json();
        if (res.ok && data.name) {
          setDoctor(data);
          setUser(null);
          return;
        }
      }

      setUser(null);
      setDoctor(null);
    } catch (err) {
      console.error('Profile fetch error:', err);
      setUser(null);
      setDoctor(null);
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

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setDoctor(null);
    window.dispatchEvent(new Event('storage'));
    closeMenu();
    navigate('/');
  };

  const renderGreeting = () => {
    if (user) {
      return (
        <button
          type="button"
          className="nav-user"
          onClick={() => navigate('/dashboard')}
          aria-label={`Go to ${user.username}'s dashboard`}
        >
          <span aria-hidden="true">✦</span>
          <span>Hi, {user.username}</span>
        </button>
      );
    }

    if (doctor) {
      return (
        <button
          type="button"
          className="nav-user"
          onClick={() => navigate('/doctor/dashboard')}
          aria-label={`Go to Dr. ${doctor.name}'s dashboard`}
        >
          <span aria-hidden="true">✚</span>
          <span>Dr. {doctor.name}</span>
        </button>
      );
    }

    return null;
  };

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <header className="navbar">
      <nav className="navbar-container" aria-label="Primary navigation">
        <Link to="/" className="logo" aria-label="Radiant Skincare — Home" onClick={closeMenu}>
          <span className="logo-mark" aria-hidden="true">
            ✦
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
          {isOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>

        <div id="primary-navigation" className={`nav-links${isOpen ? ' open' : ''}`}>
          <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/ai-consultation" className={navLinkClass} onClick={closeMenu}>
            AI Consultation
          </NavLink>
          <NavLink to="/consultation" className={navLinkClass} onClick={closeMenu}>
            Chat With Doctor
          </NavLink>
          <NavLink to="/products" className={navLinkClass} onClick={closeMenu}>
            Products
          </NavLink>
          <NavLink to="/about" className={navLinkClass} onClick={closeMenu}>
            About
          </NavLink>

          <div className="nav-buttons">
            {user || doctor ? (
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
