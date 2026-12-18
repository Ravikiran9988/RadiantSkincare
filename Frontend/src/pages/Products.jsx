import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import './ContentPages.css';

const products = [
  {
    name: 'Gentle Cleanser',
    brand: 'PureGlow',
    concerns: ['Daily care', 'Sensitivity'],
    skinTypes: ['Dry', 'Normal', 'Sensitive'],
    description: 'A soft, low-foam cleanser that removes daily buildup without stripping your skin barrier.',
    variant: 'cleanser',
    tone: 'purple',
  },
  {
    name: 'Oil-Free Moisturizer',
    brand: 'NeutroCare',
    concerns: ['Acne', 'Oiliness'],
    skinTypes: ['Oily', 'Combination', 'Acne-prone'],
    description: 'Lightweight hydration that keeps skin comfortable without a heavy or greasy finish.',
    variant: 'moisturizer',
    tone: 'pink',
  },
  {
    name: 'SPF 50 Sunscreen',
    brand: 'SunSafe',
    concerns: ['Sun protection', 'Dark spots'],
    skinTypes: ['All skin types'],
    description: 'Broad-spectrum daily protection with a smooth, non-greasy finish.',
    variant: 'sunscreen',
    tone: 'green',
  },
  {
    name: 'Hydrating Mist',
    brand: 'AquaDerm',
    concerns: ['Dryness', 'Dullness'],
    skinTypes: ['Dry', 'Normal', 'Sensitive'],
    description: 'A refreshing mist for quick hydration at home or on the go.',
    variant: 'mist',
    tone: 'purple',
  },
  {
    name: 'Deep Nourish Cream',
    brand: 'DermaCozy',
    concerns: ['Dryness', 'Barrier care'],
    skinTypes: ['Dry', 'Normal'],
    description: 'A rich, comforting cream made for dry skin and cold-weather days.',
    variant: 'cream',
    tone: 'pink',
  },
  {
    name: 'SPF Lip Balm',
    brand: 'GlowFix',
    concerns: ['Sun protection', 'Dryness'],
    skinTypes: ['All skin types'],
    description: 'A nourishing balm with SPF to keep lips soft, soothed and protected.',
    variant: 'lipbalm',
    tone: 'green',
  },
  {
    name: 'Mattifying Sunscreen',
    brand: 'ClearSkin',
    concerns: ['Oiliness', 'Sun protection'],
    skinTypes: ['Oily', 'Combination'],
    description: 'A mattifying daily sunscreen designed for shine-prone skin.',
    variant: 'mattifying',
    tone: 'purple',
  },
  {
    name: 'Daily Moisturizer',
    brand: 'DermaBalance',
    concerns: ['Daily care', 'Dryness', 'Sensitivity'],
    skinTypes: ['Normal', 'Dry', 'Combination'],
    description: 'A balanced everyday moisturizer for soft, calm and comfortable skin.',
    variant: 'daily',
    tone: 'pink',
  },
];

const concernOptions = [
  'All',
  'Daily care',
  'Dryness',
  'Acne',
  'Oiliness',
  'Sensitivity',
  'Sun protection',
  'Dullness',
  'Barrier care',
  'Dark spots',
];

const skinTypeOptions = ['All', 'Dry', 'Oily', 'Combination', 'Normal', 'Sensitive', 'Acne-prone'];

function Products() {
  const [activeConcern, setActiveConcern] = useState('All');
  const [activeSkinType, setActiveSkinType] = useState('All');

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesConcern =
          activeConcern === 'All' || product.concerns.includes(activeConcern);
        const matchesSkinType =
          activeSkinType === 'All' ||
          product.skinTypes.includes('All skin types') ||
          product.skinTypes.includes(activeSkinType);
        return matchesConcern && matchesSkinType;
      }),
    [activeConcern, activeSkinType]
  );

  const clearFilters = () => {
    setActiveConcern('All');
    setActiveSkinType('All');
  };

  const hasActiveFilters = activeConcern !== 'All' || activeSkinType !== 'All';

  return (
    <div className="content-page">
      <div className="page-shell">
        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Product discovery
          </span>
          <h1>Our Products</h1>
          <p>
            Explore a curated collection of skincare products recommended by our AI based on your
            unique skin needs. Filter by concern or skin type to find a gentle place to start.
          </p>
        </header>

        <section className="card products-filters" aria-label="Filter products">
          <div className="filter-group" role="group" aria-labelledby="concern-filter-label">
            <h2 id="concern-filter-label" className="filter-label">
              Skin concern
            </h2>
            <div className="filter-chips">
              {concernOptions.map((concern) => (
                <button
                  key={concern}
                  type="button"
                  className="chip"
                  aria-pressed={activeConcern === concern}
                  onClick={() => setActiveConcern(concern)}
                >
                  {concern}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group" role="group" aria-labelledby="skin-type-filter-label">
            <h2 id="skin-type-filter-label" className="filter-label">
              Skin type
            </h2>
            <div className="filter-chips">
              {skinTypeOptions.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="chip"
                  aria-pressed={activeSkinType === type}
                  onClick={() => setActiveSkinType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="results-bar">
          <p aria-live="polite">
            Showing <strong>{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
            {hasActiveFilters ? ' for your selected filters' : ''}
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state catalog-empty">
            <span className="empty-state-icon" aria-hidden="true">
              <Icon name="search" size={20} />
            </span>
            <span>
              <strong>No products match those filters.</strong> Try a different concern or skin
              type, or clear your filters to see everything.
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredProducts.map((product) => (
              <article key={product.name} className="card card-hover catalog-card">
                <div className={`catalog-thumb catalog-thumb--${product.tone}`} aria-hidden="true">
                  <ProductGlyph variant={product.variant} tone={product.tone} />
                </div>
                <div className="catalog-body">
                  <div className="catalog-heading">
                    <div>
                      <h2 className="catalog-name">{product.name}</h2>
                      <p className="catalog-brand">by {product.brand}</p>
                    </div>
                  </div>
                  <p className="catalog-description">{product.description}</p>
                  <div className="catalog-tags" aria-label="Skin concerns">
                    {product.concerns.map((concern) => (
                      <span key={concern} className="badge badge-purple">
                        {concern}
                      </span>
                    ))}
                  </div>
                  <div className="catalog-skin">
                    <span className="catalog-skin-label">Skin types</span>
                    <span>{product.skinTypes.join(' · ')}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <section className="page-cta" aria-labelledby="products-cta-title">
          <span className="page-cta-ornament" aria-hidden="true">
            <BrandSparkle size={52} />
          </span>
          <div className="page-cta-copy">
            <h2 id="products-cta-title">Want picks tailored to you?</h2>
            <p>
              Use the product recommendation tool in your dashboard for matches based on your exact
              skin concern and skin type.
            </p>
          </div>
          <div className="page-cta-actions">
            <Link to="/dashboard" className="btn btn-light">
              Get personalized picks <Icon name="arrowRight" size={17} />
            </Link>
            <Link to="/ai-consultation" className="btn btn-on-brand">
              Try AI consultation
            </Link>
          </div>
        </section>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            Product suggestions are for general skincare education. Always patch test new products
            and consult a professional for persistent skin concerns.
          </span>
        </p>
      </div>
    </div>
  );
}

export default Products;
