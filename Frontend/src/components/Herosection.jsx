import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandSparkle, Icon, ProductGlyph } from "./GlowIcon.jsx";
import "./HeroSection.css";

const features = [
  {
    icon: "scan",
    tone: "purple",
    title: "AI Skin Screening",
    text: "Upload a photo with explicit consent for educational, non-diagnostic skin observations and gentle next steps.",
    link: "/ai-consultation",
    linkLabel: "Try skin screening",
  },
  {
    icon: "leaf",
    tone: "pink",
    title: "Skincare & Haircare Plans",
    text: "Explore personalized AM/PM skincare suggestions and flexible hair wash-day guidance built around your profile.",
    link: "/haircare",
    linkLabel: "Explore haircare",
  },
  {
    icon: "shield",
    tone: "green",
    title: "Ingredient Intelligence",
    text: "Decode product labels, compare formulations side by side, and check ingredient compatibility in plain language.",
    link: "/intelligence",
    linkLabel: "Open ingredients guide",
  },
  {
    icon: "clipboard",
    tone: "purple",
    title: "Routine & Product Shelf",
    text: "Build daily routines, track completion, record patch tests, and monitor product opening and expiry dates.",
    link: "/routines",
    linkLabel: "Open my routine",
  },
  {
    icon: "chart",
    tone: "pink",
    title: "Beauty Journal & Learning",
    text: "Log check-ins, track personal goals, read beginner guides, and export your own records anytime.",
    link: "/discover",
    linkLabel: "Start learning",
  },
  {
    icon: "sparkle",
    tone: "green",
    title: "AI Beauty Assistant",
    text: "Ask everyday skincare and haircare questions grounded in our curated ingredient and routine knowledge base.",
    link: "/assistant",
    linkLabel: "Ask the assistant",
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
    concern: "Daily care",
    tone: "purple",
    variant: "cleanser",
  },
  {
    name: "Oil-Free Moisturizer",
    concern: "Oily & acne-prone",
    tone: "pink",
    variant: "moisturizer",
  },
  {
    name: "SPF 50 Sunscreen",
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
              <BrandSparkle size={13} /> Personal skincare &amp; haircare companion
            </span>
            <h1 id="hero-title" className="hero-title">
              Care made <span className="hero-accent">simple</span>{" "}
              <BrandSparkle className="hero-title-sparkle" size={30} />
            </h1>
            <p className="hero-subtitle">Understand your skin. Care for your hair. Build your beauty routine.</p>
            <p className="hero-description">
              A calm, beginner-friendly guide to skincare, haircare, ingredients, and daily routines —
              with educational AI assistance and full control over your private data.
            </p>

            <div className="hero-actions">
              <button type="button" className="hero-btn btn btn-primary btn-lg" onClick={handleClick}>
                Get Started <Icon name="arrowRight" size={18} />
              </button>
              <Link to="/discover" className="btn btn-secondary btn-lg">
                Start Learning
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
                  <span>A clear summary of observations and assessment limitations</span>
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
