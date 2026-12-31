import React from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './ContentPages.css';

const values = [
  {
    icon: 'target',
    tone: 'purple',
    title: 'Personal, not generic',
    text: 'Guidance is shaped around your skin and hair profiles, preferences, and local climate — never one-size-fits-all advice.',
  },
  {
    icon: 'bulb',
    tone: 'pink',
    title: 'Clarity over complexity',
    text: 'We turn ingredient labels and routines into calm, plain-language steps so beginners always know what to do next.',
  },
  {
    icon: 'lock',
    tone: 'green',
    title: 'Privacy & honest limits',
    text: 'Explicit photo consent, data export/deletion, no sponsored store, and clear non-diagnostic disclaimers.',
  },
];

const highlights = [
  {
    icon: 'scan',
    tone: 'purple',
    label: 'AI-Assisted Skin Analysis',
    detail: 'Educational skin screening with consent, clear limitations, and private history.',
  },
  {
    icon: 'leaf',
    tone: 'pink',
    label: 'Haircare & Skincare Plans',
    detail: 'Flexible AM/PM skincare suggestions and weekly hair wash-day outlines.',
  },
  {
    icon: 'shield',
    tone: 'green',
    label: 'Ingredients & Routine Tools',
    detail: 'Ingredient lookup, compatibility checks, product shelf expiry, and beauty journal.',
  },
];

function About() {
  return (
    <div className="dashboard-page content-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
          eyebrow="Glow with AI"
          title="Your personal skincare & haircare companion"
          subtitle="RadiantSkincare brings together beginner-friendly education, ingredient intelligence, flexible routines, and AI-assisted guidance — care made simple."
          actions={
            <>
              <Link to="/products" className="btn btn-primary btn-sm">Explore Products</Link>
              <Link to="/learn" className="btn btn-secondary btn-sm">Learning Hub</Link>
            </>
          }
        />

        <section className="about-highlights" aria-label="What Radiant Skincare offers">
          {highlights.map((item) => (
            <div key={item.label} className="card card-hover about-highlight">
              <div className="about-card-head">
                <span className={`icon-badge icon-badge--${item.tone}`} aria-hidden="true">
                  <Icon name={item.icon} size={20} />
                </span>
                <h2>{item.label}</h2>
              </div>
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
              <Link to="/skin/dashboard" className="btn btn-primary">
                Explore Skin Care <Icon name="arrowRight" size={17} />
              </Link>
              <Link to="/haircare/dashboard" className="btn btn-secondary">
                Explore Hair Care
              </Link>
              <Link to="/ingredients" className="btn btn-secondary">
                Ingredients Guide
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
                <div className="about-card-head">
                  <span className={`icon-badge icon-badge--${value.tone}`} aria-hidden="true">
                    <Icon name={value.icon} size={20} />
                  </span>
                  <h3>{value.title}</h3>
                </div>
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
