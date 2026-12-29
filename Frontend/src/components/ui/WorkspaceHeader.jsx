import React from 'react';
import { BrandSparkle } from '../GlowIcon.jsx';
import Breadcrumbs from './Breadcrumbs.jsx';

/**
 * Shared workspace header matching the RadiantSkincare reference dashboards
 * (/dashboard, /skin/dashboard, /haircare/dashboard).
 */
function WorkspaceHeader({
  breadcrumbs = [],
  eyebrow,
  title,
  subtitle,
  variant = 'lavender',
  meta = null,
  actions = null,
  headingId,
}) {
  const safeVariant = ['lavender', 'skin', 'hair', 'admin'].includes(variant)
    ? variant
    : 'lavender';

  return (
    <>
      {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
        <Breadcrumbs items={breadcrumbs} />
      )}
      <header className={`workspace-hero-card workspace-hero-card--${safeVariant}`}>
        <div className="workspace-hero-body">
          {eyebrow && (
            <span className="eyebrow">
              <BrandSparkle size={13} /> {eyebrow}
            </span>
          )}
          <h1 id={headingId} className="workspace-hero-title">
            {title}
          </h1>
          {subtitle && <p className="workspace-hero-subtitle">{subtitle}</p>}
          {meta && <div className="workspace-hero-meta">{meta}</div>}
        </div>
        {actions && <div className="dashboard-header-actions">{actions}</div>}
      </header>
    </>
  );
}

export default WorkspaceHeader;
