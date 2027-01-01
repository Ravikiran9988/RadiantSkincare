import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandSparkle, Icon, ProductGlyph } from "./GlowIcon.jsx";
import "./HeroSection.css";

const howItWorksSteps = [
  {
    number: "01",
    title: "Create your starting profile",
    text: "Sign up in moments and optionally share your skin or hair preferences — skip anything you are unsure about.",
  },
  {
    number: "02",
    title: "Explore guided insights",
    text: "Run an optional AI-assisted skin screening, complete a hair assessment, or browse plain-language ingredient guides.",
  },
  {
    number: "03",
    title: "Build a simple routine",
    text: "Organize AM/PM skincare or weekly wash days, track your product shelf, and log observations at your own pace.",
  },
];

const platformModules = [
  {
    icon: "scan",
    tone: "purple",
    title: "Skin Analysis",
    text: "Optional AI-assisted photo screening with explicit consent, readable skin signals, and clear non-diagnostic guidance.",
    link: "/ai-consultation",
    linkLabel: "Try Skin Analysis",
  },
  {
    icon: "clipboard",
    tone: "pink",
    title: "Skincare Plans",
    text: "Personalized morning and evening routine suggestions matched to your profile, climate, and comfort level.",
    link: "/skincare-plan",
    linkLabel: "Open Skincare Plan",
  },
  {
    icon: "leaf",
    tone: "green",
    title: "Haircare & Wash Days",
    text: "Guided hair profiles covering curl pattern, porosity, and scalp comfort — with flexible weekly care outlines.",
    link: "/haircare",
    linkLabel: "Explore Haircare",
  },
  {
    icon: "bottle",
    tone: "purple",
    title: "Product Library",
    text: "Search and filter 318+ validated non-branded skincare, haircare, and essential formulation references with usage and precaution notes.",
    link: "/products",
    linkLabel: "Explore Products",
  },
  {
    icon: "shield",
    tone: "pink",
    title: "Ingredient Intelligence",
    text: "Explore 231 curated cosmetic ingredients, compare formulations side by side, and check routine compatibility in plain language.",
    link: "/ingredients",
    linkLabel: "Ingredients Guide",
  },
  {
    icon: "history",
    tone: "green",
    title: "Routine Studio",
    text: "Create custom AM/PM or wash-day routines, mark daily completion, and keep every care step organized.",
    link: "/routines",
    linkLabel: "Open Routine Studio",
  },
  {
    icon: "calendar",
    tone: "purple",
    title: "Personal Care Planner",
    text: "Review daily and weekly skincare or haircare steps, recurring schedules, and in-app reminders in one calendar.",
    link: "/planner",
    linkLabel: "Open Planner",
  },
  {
    icon: "bottle",
    tone: "pink",
    title: "My Shelf & Product Tracking",
    text: "Track owned products, patch tests, opening and expiry dates, irritation notes, finished items, and cost per use.",
    link: "/shelf",
    linkLabel: "Manage My Shelf",
  },
  {
    icon: "chart",
    tone: "green",
    title: "Beauty Journal & Progress",
    text: "Record private check-ins, personal goals, product experiences, progress photos, and descriptive monthly summaries.",
    link: "/journal",
    linkLabel: "Open Journal",
  },
  {
    icon: "sun",
    tone: "purple",
    title: "Care Tools",
    text: "Use barrier-reset and concern guides, sunscreen education, UV reminders, active pacing, hair trends, reports, and snapshots.",
    link: "/care-tools",
    linkLabel: "Explore Care Tools",
  },
  {
    icon: "sparkle",
    tone: "pink",
    title: "Three AI Assistants",
    text: "Choose Beauty, Skin, or Hair mode for everyday questions grounded in separate curated knowledge boundaries.",
    link: "/assistant",
    linkLabel: "Ask an Assistant",
  },
  {
    icon: "bulb",
    tone: "green",
    title: "Discover & Learning Hub",
    text: "Read daily tips and guides, then continue into structured academies, lessons, quizzes, and ingredient spotlights.",
    link: "/discover",
    linkLabel: "Start Learning",
  },
  {
    icon: "user",
    tone: "purple",
    title: "Profile, Privacy & Data",
    text: "Manage preferences, reminders, account security, exports, consent settings, and privacy controls from one place.",
    link: "/profile",
    linkLabel: "Open Profile",
  },
];

const platformStats = [
  { value: "318", label: "formulation references", detail: "Skincare, haircare & essentials" },
  { value: "231", label: "curated ingredients", detail: "Cosmetic functions & notes" },
  { value: "60", label: "skin profile combinations", detail: "Tips across types & concerns" },
  { value: "3", label: "specialist assistants", detail: "Beauty, Skin & Hair modes" },
];

const featuredProducts = [
  {
    name: "Gentle Cleanser",
    concern: "Daily care",
    tone: "purple",
    variant: "cleanser",
  },
  {
    name: "Oil-Free Moisturizer",
    concern: "Balanced hydration",
    tone: "pink",
    variant: "moisturizer",
  },
  {
    name: "Broad-Spectrum SPF",
    concern: "Daily sun protection",
    tone: "green",
    variant: "sunscreen",
  },
];

const trustItems = [
  {
    icon: "shield",
    tone: "purple",
    title: "Private by design",
    text: "Photos require explicit consent before AI processing and are not retained by default. Export or delete your data anytime.",
  },
  {
    icon: "bulb",
    tone: "pink",
    title: "Educational, not a diagnosis",
    text: "All insights, ingredient notes, and AI outputs are educational. Consult a licensed dermatologist for persistent concerns.",
  },
  {
    icon: "lock",
    tone: "green",
    title: "No hidden store or ads",
    text: "RadiantSkincare recommends non-branded formulation references — no shopping cart, checkout, or sponsored endorsements.",
  },
];

const faqItems = [
  {
    q: "Do I need skincare or haircare experience to start?",
    a: "Not at all. Every feature explains terms in plain language, and optional onboarding lets you skip anything you are not sure about.",
  },
  {
    q: "Is AI Skin Analysis a medical diagnosis?",
    a: "No. It provides educational, non-diagnostic visual observations to help you learn about your skin. It never replaces a qualified healthcare professional.",
  },
  {
    q: "Does RadiantSkincare sell products or include sponsored picks?",
    a: "No. The Product Library contains non-branded formulation references to help you understand categories and ingredients — there is no checkout or e-commerce.",
  },
  {
    q: "What happens to the photos I upload?",
    a: "We ask for explicit consent before sending any photo for AI screening. By default, photos are processed in memory and not stored afterward.",
  },
  {
    q: "Can I export or delete my account data?",
    a: "Yes. From My Profile → Privacy & Sessions, you can download a JSON copy of your records or permanently delete your account with password confirmation.",
  },
];

const heroHighlights = ["Skincare & haircare", "Educational & non-diagnostic", "Private by design"];

const HeroSection = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    const isLoggedIn =
      localStorage.getItem("isLoggedIn") === "true" &&
      Boolean(localStorage.getItem("token"));
    if (isLoggedIn) {
      navigate("/dashboard");
    } else {
      navigate("/register");
    }
  };

  return (
    <div className="home">
      {/* 1. Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner container">
          <div className="hero-copy">
            <span className="eyebrow">
              <BrandSparkle size={13} /> Glow with AI
            </span>
            <h1 id="hero-title" className="hero-title">
              Care made <span className="hero-accent">simple</span>{" "}
              <BrandSparkle className="hero-title-sparkle" size={30} />
            </h1>
            <p className="hero-subtitle">
              Understand your skin. Care for your hair. Build your beauty routine.
            </p>
            <p className="hero-description">
              A calm, beginner-friendly companion for skincare, haircare, ingredients, and daily
              routines — supported by educational AI skin screening and the AI Beauty Assistant.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-btn btn btn-primary btn-lg"
                onClick={handleGetStarted}
              >
                Get Started <Icon name="arrowRight" size={18} />
              </button>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </div>

            <ul className="hero-trust" aria-label="Platform highlights">
              {heroHighlights.map((item) => (
                <li key={item}>
                  <Icon name="check" size={13} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-stage">
              <div
                className="hero-card"
                aria-label="Illustrative preview of the Skin Analysis flow — not an actual assessment"
              >
                <div className="hero-card-top">
                  <div className="hero-card-identity">
                    <span className="hero-card-icon" aria-hidden="true">
                      <Icon name="scan" size={20} />
                    </span>
                    <div>
                      <p className="hero-card-label">Skin Analysis</p>
                      <p className="hero-card-name">Your skin-care starting point</p>
                    </div>
                  </div>
                </div>

                <ol className="hero-preview-steps">
                  <li>
                    <span className="hero-step-dot" aria-hidden="true">1</span>
                    <span>Upload a clear skin photo</span>
                  </li>
                  <li>
                    <span className="hero-step-dot" aria-hidden="true">2</span>
                    <span>Review available skin signals</span>
                  </li>
                  <li>
                    <span className="hero-step-dot" aria-hidden="true">3</span>
                    <span>Explore personalised educational guidance</span>
                  </li>
                </ol>

                <p className="hero-preview-caption">
                  Illustrative interface preview — not an actual assessment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How It Works */}
      <section className="home-band" aria-labelledby="how-title">
        <div className="container">
          <div className="section-intro">
            <h2 id="how-title">How it works</h2>
            <p>Three simple steps to go from overwhelmed to a calm, manageable routine.</p>
          </div>

          <ol className="steps-grid">
            {howItWorksSteps.map((step) => (
              <li key={step.number} className="step-card">
                <span className="step-number" aria-hidden="true">
                  {step.number}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Complete Platform Overview (All real modules) */}
      <section className="home-section" aria-labelledby="features-title">
        <div className="container">
          <div className="section-intro">
            <h2 id="features-title">Everything you need for skincare &amp; haircare</h2>
            <p>
              Connected spaces for learning, planning, tracking, and personal guidance. Start with
              one feature today and grow at your own pace.
            </p>
          </div>

          <div className="platform-stats" aria-label="RadiantSkincare platform overview">
            {platformStats.map((stat) => (
              <div key={stat.label} className="platform-stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
                <small>{stat.detail}</small>
              </div>
            ))}
          </div>

          <div className="feature-grid">
            {platformModules.map((feature) => (
              <article key={feature.title} className="card card-hover feature-card">
                <div className="feature-card-top">
                  <span className={`icon-badge icon-badge--${feature.tone}`} aria-hidden="true">
                    <Icon name={feature.icon} size={23} />
                  </span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <Link to={feature.link} className="feature-link">
                  {feature.linkLabel} <Icon name="arrowRight" size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Skin Analysis Spotlight */}
      <section className="home-band" aria-labelledby="analysis-title">
        <div className="container">
          <div className="split">
            <div className="split-copy">
              <h2 id="analysis-title">AI-assisted Skin Analysis, made clear</h2>
              <p>
                Instead of confusing medical jargon, you receive calm, educational observations
                along with transparent confidence notes and assessment limitations.
              </p>
              <ul className="split-list">
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>Explicit opt-in consent before any photo is processed</span>
                </li>
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>Clear limitations — educational screening, not a diagnosis</span>
                </li>
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>Save, export (CSV/JSON), or delete your history anytime</span>
                </li>
              </ul>
              <Link to="/ai-consultation" className="btn btn-primary">
                Try Skin Analysis <Icon name="arrowRight" size={17} />
              </Link>
            </div>

            <div className="preview-card" aria-label="Illustrative example of a skin analysis summary">
              <div className="preview-header">
                <div>
                  <p className="preview-title">Skin Analysis summary</p>
                  <span className="badge badge-neutral">Illustrative preview</span>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="scan" size={22} />
                </span>
              </div>

              <div className="preview-rows">
                <div className="preview-row">
                  <span className="preview-label">Step 1</span>
                  <span className="preview-value">Upload photo &amp; share concerns</span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">Step 2</span>
                  <span className="preview-value">Review educational skin signals</span>
                </div>
                <div className="preview-row preview-row--accent">
                  <span className="preview-label">Step 3</span>
                  <span className="preview-value">Explore gentle routine suggestions</span>
                </div>
              </div>

              <p className="preview-note">
                <Icon name="bulb" size={15} />
                <span>
                  Illustrative interface preview — not an actual assessment or medical result.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Skincare & Haircare Highlights */}
      <section className="home-section" aria-labelledby="products-title">
        <div className="container">
          <div className="section-intro">
            <h2 id="products-title">Explore formulations without the guesswork</h2>
            <p>
              Browse non-branded everyday essentials by concern and skin type — no ads, no shopping
              cart, just honest ingredient and usage education.
            </p>
          </div>

          <div className="product-grid">
            {featuredProducts.map((product) => (
              <Link
                key={product.name}
                to="/products"
                className="card card-hover product-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className={`product-thumb product-thumb--${product.tone}`} aria-hidden="true">
                  <ProductGlyph variant={product.variant} tone={product.tone} />
                </div>
                <div className="product-meta">
                  <div>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-brand">{product.concern}</p>
                  </div>
                  <span className="badge badge-purple">Explore</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="section-cta">
            <Link to="/products" className="btn btn-secondary">
              View Product Library <Icon name="arrowRight" size={17} />
            </Link>
            <Link to="/ingredients" className="btn btn-secondary">
              Open Ingredients Guide <Icon name="arrowRight" size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Privacy & Safety */}
      <section className="home-band" aria-labelledby="trust-title">
        <div className="container">
          <div className="trust-panel">
            <div className="section-intro trust-intro">
              <h2 id="trust-title">Privacy, safety &amp; transparent limits</h2>
              <p>
                RadiantSkincare respects your data and clearly distinguishes educational guidance
                from professional medical care.
              </p>
            </div>

            <div className="trust-grid">
              {trustItems.map((item) => (
                <div key={item.title} className="trust-item">
                  <span className={`icon-badge icon-badge--${item.tone}`} aria-hidden="true">
                    <Icon name={item.icon} size={22} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="trust-disclaimer">
              <Icon name="bulb" size={16} />
              <span>
                Educational skincare and haircare guidance only — not a medical diagnosis or a
                substitute for advice from a licensed dermatologist or healthcare professional.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="home-section" aria-labelledby="faq-title">
        <div className="container">
          <div className="section-intro">
            <h2 id="faq-title">Frequently asked questions</h2>
            <p>Quick answers for first-time visitors.</p>
          </div>

          <div className="faq-list">
            {faqItems.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="home-cta">
        <div className="container">
          <div className="cta-inner">
            <span className="cta-ornament cta-ornament--one" aria-hidden="true">
              <BrandSparkle size={56} />
            </span>
            <span className="cta-ornament cta-ornament--two" aria-hidden="true">
              <BrandSparkle size={34} />
            </span>
            <h2>Glow with AI. Care made simple.</h2>
            <p>
              Start your personalized skincare and haircare journey today — completely beginner
              friendly and private by design.
            </p>
            <div className="cta-actions">
              <button type="button" className="btn btn-lg btn-light" onClick={handleGetStarted}>
                Get Started <Icon name="arrowRight" size={18} />
              </button>
              <Link to="/discover" className="btn btn-lg btn-on-brand">
                Start Learning
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroSection;
