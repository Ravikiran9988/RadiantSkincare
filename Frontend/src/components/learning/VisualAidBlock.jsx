import React from 'react';
import { Icon } from '../GlowIcon.jsx';

function SkinBarrierSvg({ altText }) {
  return (
    <svg
      className="lh-diagram-svg"
      viewBox="0 0 640 210"
      role="img"
      aria-label={altText}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Skin Barrier Brick-and-Mortar Model</title>
      <desc>{altText}</desc>
      <rect x="0" y="0" width="640" height="210" rx="16" fill="#FBF9FF" />
      {/* Surface film */}
      <rect x="24" y="18" width="592" height="28" rx="10" fill="#FDE2E4" stroke="#EC4899" strokeOpacity="0.4" />
      <text x="320" y="37" textAnchor="middle" fill="#9D2C6B" fontSize="13" fontWeight="600">
        Surface Hydro-Lipid Film (Sweat + Sebum + Moisturizer)
      </text>
      {/* Lipid mortar background */}
      <rect x="24" y="54" width="592" height="104" rx="12" fill="#EDE9FE" stroke="#6B46C1" strokeOpacity="0.35" />
      {/* Bricks row 1 */}
      {[40, 185, 330, 475].map((x) => (
        <rect key={`r1-${x}`} x={x} y="66" width="128" height="32" rx="8" fill="#FFFFFF" stroke="#6B46C1" strokeWidth="1.5" />
      ))}
      <text x="104" y="87" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">Corneocyte</text>
      <text x="249" y="87" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">Corneocyte</text>
      <text x="394" y="87" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">Corneocyte</text>
      <text x="539" y="87" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">Corneocyte</text>
      {/* Bricks row 2 */}
      {[95, 240, 385].map((x) => (
        <rect key={`r2-${x}`} x={x} y="114" width="132" height="32" rx="8" fill="#FFFFFF" stroke="#A63B8F" strokeWidth="1.5" />
      ))}
      <text x="161" y="135" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">NMF + Keratin</text>
      <text x="306" y="135" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">NMF + Keratin</text>
      <text x="451" y="135" textAnchor="middle" fill="#2D3748" fontSize="11.5" fontWeight="600">NMF + Keratin</text>
      {/* Mortar label */}
      <rect x="24" y="168" width="592" height="28" rx="10" fill="#FFFFFF" stroke="#CBD5E0" />
      <text x="320" y="187" textAnchor="middle" fill="#4A5568" fontSize="12.5" fontWeight="500">
        Lipid Mortar Between Bricks: Ceramides · Cholesterol · Free Fatty Acids
      </text>
    </svg>
  );
}

function HairShaftSvg({ altText }) {
  return (
    <svg
      className="lh-diagram-svg"
      viewBox="0 0 640 205"
      role="img"
      aria-label={altText}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Hair Shaft Layers and Porosity Comparison</title>
      <desc>{altText}</desc>
      <rect x="0" y="0" width="640" height="205" rx="16" fill="#FBF9FF" />
      {[
        { x: 32, title: 'Low Porosity', desc: 'Tight flat scales', gap: 2, color: '#6B46C1', bg: '#F3EFFC' },
        { x: 232, title: 'Medium Porosity', desc: 'Balanced scales', gap: 5, color: '#A63B8F', bg: '#FDF2F8' },
        { x: 432, title: 'High Porosity', desc: 'Raised open scales', gap: 9, color: '#EC4899', bg: '#FFF1F2' },
      ].map((p) => (
        <g key={p.title}>
          <rect x={p.x} y="20" width="176" height="162" rx="14" fill={p.bg} stroke={p.color} strokeOpacity="0.35" />
          <text x={p.x + 88} y="44" textAnchor="middle" fill="#2D3748" fontSize="13.5" fontWeight="700">
            {p.title}
          </text>
          {/* Cortex core */}
          <rect x={p.x + 48} y="62" width="80" height="78" rx="14" fill="#FFFFFF" stroke={p.color} strokeWidth="1.5" />
          <text x={p.x + 88} y="105" textAnchor="middle" fill="#4A5568" fontSize="11.5" fontWeight="600">
            Cortex
          </text>
          {/* Cuticle shingles left & right */}
          {[68, 86, 104, 122].map((y) => (
            <React.Fragment key={y}>
              <line x1={p.x + 46} y1={y} x2={p.x + 42 - p.gap} y2={y + 12} stroke={p.color} strokeWidth="3.5" strokeLinecap="round" />
              <line x1={p.x + 130} y1={y} x2={p.x + 134 + p.gap} y2={y + 12} stroke={p.color} strokeWidth="3.5" strokeLinecap="round" />
            </React.Fragment>
          ))}
          <text x={p.x + 88} y="164" textAnchor="middle" fill="#4A5568" fontSize="11.5">
            {p.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

function VisualAidBlock({ visualAid }) {
  if (!visualAid || typeof visualAid !== 'object') return null;

  return (
    <section className="lh-visual-card" aria-label={visualAid.title || 'Visual Learning Guide'}>
      <div className="lh-visual-head">
        <span className="rh-badge rh-badge--purple">
          <Icon name="layers" size={13} /> Visual Learning Guide
        </span>
        <h3 style={{ margin: '0.35rem 0 0' }}>{visualAid.title}</h3>
      </div>

      {visualAid.type === 'diagram' && (
        <div>
          {visualAid.templateId === 'hair-shaft-layers' ? (
            <HairShaftSvg altText={visualAid.altText || visualAid.title} />
          ) : (
            <SkinBarrierSvg altText={visualAid.altText || visualAid.title} />
          )}
          {visualAid.caption && <p className="rh-muted lh-visual-caption">{visualAid.caption}</p>}
          {Array.isArray(visualAid.callouts) && visualAid.callouts.length > 0 && (
            <div className="lh-callout-grid">
              {visualAid.callouts.map((c) => (
                <div key={c.label} className="lh-visual-callout">
                  <strong>{c.label}</strong>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem' }}>{c.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {visualAid.type === 'routine_flow' && Array.isArray(visualAid.steps) && (
        <ol className="lh-flow-list" aria-label={visualAid.altText || visualAid.title}>
          {visualAid.steps.map((st) => (
            <li key={st.order} className="lh-flow-step">
              <span className="lh-flow-num" aria-hidden="true">{st.order}</span>
              <div>
                <strong>{st.title}</strong>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.84rem', color: 'var(--color-body)' }}>
                  {st.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {visualAid.type === 'comparison_table' && Array.isArray(visualAid.columns) && (
        <div className="lh-table-wrap">
          <table className="lh-compare-table">
            <caption className="lh-sr-only">{visualAid.altText || visualAid.title}</caption>
            <thead>
              <tr>
                {visualAid.columns.map((col) => (
                  <th key={col} scope="col">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(visualAid.rows || []).map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cIdx === 0 ? <strong>{cell}</strong> : cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visualAid.type === 'myth_vs_fact' && Array.isArray(visualAid.items) && (
        <div className="lh-myth-grid">
          {visualAid.items.map((item, idx) => (
            <article key={idx} className="lh-myth-card">
              <div className="lh-myth-part">
                <span className="rh-badge rh-badge--warning">Myth</span>
                <p>{item.myth}</p>
              </div>
              <div className="lh-fact-part">
                <span className="rh-badge rh-badge--success">Evidence-Aware Fact</span>
                <p>{item.fact}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {visualAid.type === 'scenario' && (
        <div className="lh-scenario-box">
          <p className="lh-scenario-prompt">{visualAid.prompt}</p>
          {Array.isArray(visualAid.decisionSteps) && (
            <ol style={{ margin: '0.6rem 0 0', paddingLeft: '1.25rem' }}>
              {visualAid.decisionSteps.map((st, idx) => (
                <li key={idx} style={{ marginBottom: '0.35rem' }}>{st}</li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}

export default VisualAidBlock;
