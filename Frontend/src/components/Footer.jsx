import React from "react";
import { Link } from "react-router-dom";
import { BrandSparkle, Icon } from "./GlowIcon.jsx";
import "../styles.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="custom-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo" aria-label="Radiant Skincare — Home">
              <span className="logo-mark" aria-hidden="true">
                <BrandSparkle size={20} />
              </span>
              Radiant<span className="logo-accent">Skincare</span>
            </Link>
            <p className="footer-text">
              Stay beautiful with smart skincare powered by AI. Personalized insights, gentle
              product picks and routines that fit your day.
            </p>
          </div>

          <div>
            <h2 className="footer-title">Explore</h2>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/ai-consultation">AI Consultation</Link>
              </li>
              <li>
                <Link to="/products">Products</Link>
              </li>
              <li>
                <Link to="/about">About</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-title">Support</h2>
            <ul className="footer-links">
              <li>
                <Link to="/consultation">Chat With Doctor</Link>
              </li>
              <li>
                <Link to="/dashboard">Your Dashboard</Link>
              </li>
              <li>
                <Link to="/doctor-login">Doctor Login</Link>
              </li>
            </ul>
            <div className="footer-socials">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Radiant Skincare on Facebook"
              >
                <Icon name="facebook" size={18} />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Radiant Skincare on Instagram"
              >
                <Icon name="instagram" size={18} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Radiant Skincare on Twitter"
              >
                <Icon name="xSocial" size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} Radiant Skincare. All rights reserved.</span>
          <span>AI-powered skincare, made with care.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
