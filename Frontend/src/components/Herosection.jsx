import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandSparkle, Icon, ProductGlyph } from "./GlowIcon.jsx";
import "./HeroSection.css";

const features = [
  {
    icon: "scan",
    tone: "purple",
    title: "AI Skin Analysis",
    text: "Upload a photo and describe your concerns. Receive a clear, easy-to-read skin insight in moments.",
    link: "/dashboard",
    linkLabel: "Open your dashboard",
  },
  {
    icon: "leaf",
    tone: "pink",
    title: "Smart Product Picks",
    text: "Discover products matched to your skin type and concerns, with ingredients and how-to-use guidance.",
    link: "/products",
    linkLabel: "Browse products",
  },
  {
    icon: "sun",
    tone: "green",
    title: "Weather-Aware Routines",
    text: "Daily tips and a simple checklist that adapt to your local climate — sunny, humid, rainy or cold.",
    link: "/ai-consultation",
    linkLabel: "Try AI consultation",
  },
];

const steps = [
  {
    number: "01",
    title: "Share your skin story",
    text: "Tell us your skin concerns and upload a clear photo from your personal dashboard.",
  },
  {
    number: "02",
    title: "Get personalized insight",
    text: "Our AI reviews your input and highlights likely concerns with gentle next steps.",
  },
  {
    number: "03",
    title: "Build your glow routine",
    text: "Follow your daily checklist, discover matching products and track progress over time.",
  },
];

const featuredProducts = [
  {
    name: "Gentle Cleanser",
    brand: "PureGlow",
    concern: "Daily care",
    tone: "purple",
    variant: "cleanser",
  },
  {
    name: "Oil-Free Moisturizer",
    brand: "NeutroCare",
    concern: "Oily & acne-prone",
    tone: "pink",
    variant: "moisturizer",
  },
  {
    name: "SPF 50 Sunscreen",
    brand: "SunSafe",
    concern: "Sun protection",
    tone: "green",
    variant: "sunscreen",
  },
];

const trustItems = [
  {
    icon: "shield",
    tone: "purple",
    title: "Private by design",
    text: "Your photos and skin details are used only to generate your personal insights and history.",
  },
  {
    icon: "bulb",
    tone: "pink",
    title: "Guidance, not a diagnosis",
    text: "AI insights are educational. For persistent or severe concerns, always speak with a qualified professional.",
  },
  {
    icon: "history",
    tone: "green",
    title: "Progress you can follow",
    text: "Your skin analysis history and daily routine progress stay saved in your personal dashboard.",
  },
];

const heroTrust = ["Personalized insights", "Private by design", "Routine tracking"];

const HeroSection = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    const isLoggedIn =
      localStorage.getItem("isLoggedIn") === "true" &&
      Boolean(localStorage.getItem("token"));
    if (isLoggedIn) {
      navigate("/dashboard");
    } else {
      navigate("/login", { state: { from: "/dashboard" } });
    }
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner container">
          <div className="hero-copy">
            <span className="eyebrow">
              <BrandSparkle size={13} /> AI-powered skincare
            </span>
            <h1 id="hero-title" className="hero-title">
              Glow with <span className="hero-accent">AI</span>{" "}
              <BrandSparkle className="hero-title-sparkle" size={30} />
            </h1>
            <p className="hero-subtitle">Personalized skincare insights at your fingertips</p>
            <p className="hero-description">
              Understand your skin with a friendly AI consultation, find products that suit your skin
              type, and follow a simple routine that adapts to your day.
            </p>

            <div className="hero-actions">
              <button type="button" className="hero-btn btn btn-primary btn-lg" onClick={handleClick}>
                Start Your Consultation <Icon name="arrowRight" size={18} />
              </button>
              <Link to="/products" className="btn btn-secondary btn-lg">
                Explore Products
              </Link>
            </div>

            <ul className="hero-trust" aria-label="Why choose Radiant Skincare">
              {heroTrust.map((item) => (
                <li key={item}>
                  <Icon name="check" size={13} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-stage">
              <div className="hero-card">
                <div className="hero-card-top">
                  <div className="hero-card-identity">
                    <span className="hero-card-icon">
                      <BrandSparkle size={20} />
                    </span>
                    <div>
                      <p className="hero-card-label">Skin profile</p>
                      <p className="hero-card-name">Your glow plan</p>
                    </div>
                  </div>
                  <span className="hero-card-pill">AI ready</span>
                </div>

                <div className="hero-metrics">
                  <div className="hero-metric">
                    <span>Hydration</span>
                    <span className="hero-bar">
                      <span style={{ width: "78%" }} />
                    </span>
                    <span>78%</span>
                  </div>
                  <div className="hero-metric">
                    <span>Balance</span>
                    <span className="hero-bar">
                      <span style={{ width: "64%" }} />
                    </span>
                    <span>64%</span>
                  </div>
                  <div className="hero-metric">
                    <span>Glow</span>
                    <span className="hero-bar">
                      <span style={{ width: "86%" }} />
                    </span>
                    <span>86%</span>
                  </div>
                </div>

                <div className="hero-card-tags">
                  <span>
                    <Icon name="leaf" size={13} /> Gentle cleanse
                  </span>
                  <span>
                    <Icon name="drop" size={13} /> Hydrate
                  </span>
                  <span>
                    <Icon name="sun" size={13} /> SPF
                  </span>
                </div>
              </div>

              <div className="hero-floating hero-floating--top">
                <Icon name="cloudSun" size={16} /> Sunny-day SPF reminder
              </div>
              <div className="hero-floating hero-floating--bottom">
                <span className="hero-floating-check">
                  <Icon name="check" size={12} strokeWidth={2.4} />
                </span>
                Routine 4 of 5 done
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature section */}
      <section className="home-section" aria-labelledby="features-title">
        <div className="container">
          <div className="section-intro">
            <span className="eyebrow">
              <BrandSparkle size={13} /> What you get
            </span>
            <h2 id="features-title">Everything your skin needs, in one glow</h2>
            <p>
              Thoughtful tools that turn skin concerns into clear, manageable steps — all in one
              calming place.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature, index) => (
              <article key={feature.title} className="card card-hover feature-card">
                <div className="feature-card-top">
                  <span className={`icon-badge icon-badge--${feature.tone}`} aria-hidden="true">
                    <Icon name={feature.icon} size={23} />
                  </span>
                  <span className="feature-index" aria-hidden="true">
                    0{index + 1}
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

      {/* How it works */}
      <section className="home-band" aria-labelledby="how-title">
        <div className="container">
          <div className="section-intro">
            <span className="eyebrow">
              <BrandSparkle size={13} /> How it works
            </span>
            <h2 id="how-title">Three simple steps to healthier-looking skin</h2>
            <p>No complicated routines. Just clear guidance you can follow at your own pace.</p>
          </div>

          <ol className="steps-grid">
            {steps.map((step) => (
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

      {/* Skin analysis presentation */}
      <section className="home-section" aria-labelledby="analysis-title">
        <div className="container">
          <div className="split">
            <div className="split-copy">
              <span className="eyebrow">
                <BrandSparkle size={13} /> AI skin analysis
              </span>
              <h2 id="analysis-title">Your analysis, made clear</h2>
              <p>
                Instead of confusing jargon, you get a calm summary of what your skin may need and
                what to focus on next.
              </p>
              <ul className="split-list">
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>Simple insights based on your photo and reported concerns</span>
                </li>
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>A handy copy-ready summary for your records</span>
                </li>
                <li>
                  <Icon name="check" size={12} className="split-list-icon" />
                  <span>History saved to your dashboard so you can track changes</span>
                </li>
              </ul>
              <Link to="/ai-consultation" className="btn btn-primary">
                Try the AI consultation <Icon name="arrowRight" size={17} />
              </Link>
            </div>

            <div className="preview-card" aria-label="Illustrative example of an analysis result">
              <div className="preview-header">
                <div>
                  <p className="preview-title">Skin insight preview</p>
                  <span className="badge badge-neutral">Illustrative example</span>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="scan" size={22} />
                </span>
              </div>

              <div className="preview-rows">
                <div className="preview-row">
                  <span className="preview-label">Reported concern</span>
                  <span className="preview-value">Redness &amp; dryness</span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">AI observation</span>
                  <span className="preview-value">Skin barrier looks stressed</span>
                </div>
                <div className="preview-row preview-row--accent">
                  <span className="preview-label">Suggested focus</span>
                  <span className="preview-value">Gentle hydration &amp; soothing care</span>
                </div>
              </div>

              <p className="preview-note">
                <Icon name="bulb" size={15} />
                <span>
                  Results are educational and may vary from person to person.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product discovery */}
      <section className="home-band" aria-labelledby="products-title">
        <div className="container">
          <div className="section-intro">
            <span className="eyebrow">
              <BrandSparkle size={13} /> Product discovery
            </span>
            <h2 id="products-title">Find products that fit your skin</h2>
            <p>
              Explore gentle, everyday essentials by skin concern and skin type — then get
              personalized picks inside your dashboard.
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
              View all products <Icon name="arrowRight" size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & safety */}
      <section className="home-section" aria-labelledby="trust-title">
        <div className="container">
          <div className="trust-panel">
            <div className="section-intro trust-intro">
              <span className="eyebrow">
                <BrandSparkle size={13} /> Trust &amp; safety
              </span>
              <h2 id="trust-title">Thoughtful AI, with your privacy in mind</h2>
              <p>
                Radiant Skincare is here to support your skin journey with care, clarity and
                respect for your data.
              </p>
            </div>

            <div className="trust-grid">
              {trustItems.map((item) => (
                <div key={item.title} className="trust-item">
                  <span
                    className={`icon-badge icon-badge--${item.tone}`}
                    aria-hidden="true"
                  >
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
                AI-generated insights are for general skincare education and do not replace advice
                from a licensed dermatologist or doctor.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="home-cta">
        <div className="container">
          <div className="cta-inner">
            <span className="cta-ornament cta-ornament--one" aria-hidden="true">
              <BrandSparkle size={56} />
            </span>
            <span className="cta-ornament cta-ornament--two" aria-hidden="true">
              <BrandSparkle size={34} />
            </span>
            <h2>Ready to glow with confidence?</h2>
            <p>
              Start your personalized skincare journey today — it only takes a few moments to begin.
            </p>
            <div className="cta-actions">
              <button type="button" className="btn btn-lg btn-light" onClick={handleClick}>
                Start Your Consultation <Icon name="arrowRight" size={18} />
              </button>
              <Link to="/products" className="btn btn-lg btn-on-brand">
                Explore products
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroSection;
