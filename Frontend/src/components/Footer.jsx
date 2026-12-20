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
              Your personal skincare, haircare, and beauty companion. Educational guidance, ingredient
              clarity, flexible routines, and non-diagnostic AI support.
            </p>
          </div>

          <div>
            <h2 className="footer-title">Explore</h2>
            <ul className="footer-links">
              <li>
                <Link to="/ai-consultation">Skin Analysis</Link>
              </li>
              <li>
                <Link to="/products">Explore Products</Link>
              </li>
              <li>
                <Link to="/haircare">Haircare</Link>
              </li>
              <li>
                <Link to="/intelligence">Ingredients Guide</Link>
              </li>
              <li>
                <Link to="/discover">Learn</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-title">Your Companion</h2>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">Dashboard</Link>
              </li>
              <li>
                <Link to="/routines">My Routine &amp; Shelf</Link>
              </li>
              <li>
                <Link to="/journal">Beauty Journal</Link>
              </li>
              <li>
                <Link to="/assistant">AI Beauty Assistant</Link>
              </li>
              <li>
                <Link to="/profile">My Profile &amp; Privacy</Link>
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
          <span>&copy; {year} RadiantSkincare. All rights reserved.</span>
          <span>Educational skincare &amp; haircare guidance — not medical advice.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
