import React from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './ContentPages.css';

const values = [
  {
    icon: 'target',
    tone: 'purple',
    title: 'Personal, not generic',
    text: 'Guidance is shaped around your skin type, concerns and daily climate — not one-size-fits-all advice.',
  },
  {
    icon: 'bulb',
    tone: 'pink',
    title: 'Clarity over complexity',
    text: 'We turn skin data into calm, readable insights so you always know what to focus on next.',
  },
  {
    icon: 'lock',
    tone: 'green',
    title: 'Care with privacy',
    text: 'Your photos and personal details are treated with respect and used only to support your skin journey.',
  },
];

const highlights = [
  {
    icon: 'scan',
    tone: 'purple',
    label: 'AI skin analysis',
    detail: 'Understand likely concerns from a photo and description.',
  },
  {
    icon: 'leaf',
    tone: 'pink',
    label: 'Smart product picks',
    detail: 'Match products to your skin type and needs.',
  },
  {
    icon: 'cloudSun',
    tone: 'green',
    label: 'Weather-aware routines',
    detail: 'Daily tips and a simple checklist that adapt to your local climate.',
  },
];

function About() {
  return (
    <div className="content-page">
      <div className="page-shell">
        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> About Radiant Skincare
          </span>
          <h1>Skincare that understands you</h1>
          <p>
            Radiant Skincare is dedicated to helping you understand your skin through AI insights.
            Our goal is to make skincare smart, personal and easy.
          </p>
        </header>

        <section className="about-highlights" aria-label="What Radiant Skincare offers">
          {highlights.map((item) => (
            <div key={item.label} className="card card-hover about-highlight">
              <span className={`icon-badge icon-badge--${item.tone}`} aria-hidden="true">
                <Icon name={item.icon} size={23} />
              </span>
              <h2>{item.label}</h2>
              <p>{item.detail}</p>
            </div>
          ))}
        </section>

        <section className="about-split" aria-labelledby="story-title">
          <div className="about-story card">
            <span className="eyebrow">
              <BrandSparkle size={13} /> Our story
            </span>
            <h2 id="story-title">A friendlier way to care for your skin</h2>
            <p>
              Skincare advice can feel overwhelming — endless products, conflicting tips and
              complicated routines. Radiant Skincare brings everything together in one calm space.
            </p>
            <p>
              We combine computer vision and machine learning with everyday skincare wisdom to help
              you spot patterns, choose gentler products and build habits that actually last.
            </p>
            <p>
              Whether you are dealing with occasional breakouts, dryness or simply want to glow a
              little brighter, we are here to guide you — one simple step at a time.
            </p>
            <div className="about-story-actions">
              <Link to="/ai-consultation" className="btn btn-primary">
                Start an AI consultation <Icon name="arrowRight" size={17} />
              </Link>
              <Link to="/products" className="btn btn-secondary">
                Explore products
              </Link>
            </div>
          </div>

          <div className="about-quote" aria-hidden="true">
            <span className="about-quote-mark">
              <BrandSparkle size={22} />
            </span>
            <p>“Smart skincare should feel simple, gentle and made for you.”</p>
            <span className="about-quote-brand">Radiant Skincare</span>
          </div>
        </section>

        <section className="about-values" aria-labelledby="values-title">
          <div className="section-intro">
            <span className="eyebrow">
              <BrandSparkle size={13} /> What we believe
            </span>
            <h2 id="values-title">Our values</h2>
            <p>Everything we build starts with care, clarity and respect for your skin.</p>
          </div>
          <div className="value-grid">
            {values.map((value) => (
              <article key={value.title} className="card card-hover value-card">
                <span className={`icon-badge icon-badge--${value.tone}`} aria-hidden="true">
                  <Icon name={value.icon} size={23} />
                </span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="page-cta" aria-labelledby="about-cta-title">
          <span className="page-cta-ornament" aria-hidden="true">
            <BrandSparkle size={52} />
          </span>
          <div className="page-cta-copy">
            <h2 id="about-cta-title">Ready to start your glow journey?</h2>
            <p>Discover personalized insights and gentle product picks in moments.</p>
          </div>
          <div className="page-cta-actions">
            <Link to="/" className="btn btn-light">
              Get started
            </Link>
            <Link to="/products" className="btn btn-on-brand">
              Explore products
            </Link>
          </div>
        </section>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            Radiant Skincare provides educational skincare guidance and is not a substitute for
            professional medical advice, diagnosis or treatment.
          </span>
        </p>
      </div>
    </div>
  );
}

export default About;
