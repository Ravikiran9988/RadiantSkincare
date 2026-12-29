import React from 'react';
import { Icon } from './GlowIcon.jsx';

function BeginnerEducationAccordion({
  modules = [],
  title = 'Beginner-Friendly Skincare Basics',
  subtitle = 'Short, approachable explanations—expand any card to learn more without technical jargon.',
}) {
  if (!Array.isArray(modules) || modules.length === 0) return null;

  return (
    <section className="card" aria-labelledby="beginner-edu-title">
      <div className="card-header">
        <div>
          <h2 id="beginner-edu-title" className="card-title">
            {title}
          </h2>
          <p className="card-subtitle">
            {subtitle}
          </p>
        </div>
        <span className="card-icon" aria-hidden="true">
          <Icon name="bulb" size={20} />
        </span>
      </div>

      <div className="plan-edu-grid">
        {modules.map((mod) => (
          <details key={mod.id} className="plan-edu-card">
            <summary>
              <strong>{mod.title}</strong>
              <span>{mod.summary}</span>
            </summary>
            <p>{mod.details}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default BeginnerEducationAccordion;
