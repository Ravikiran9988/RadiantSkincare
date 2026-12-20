import React, { useEffect, useRef, useState } from 'react';
import './BeginnerUI.css';

const GLOSSARY_TERMS = {
  sebum: {
    term: 'Sebum',
    definition: 'Natural oil produced by your skin to help keep it hydrated and protected.',
  },
  'skin-barrier': {
    term: 'Skin barrier',
    definition: 'Your skin’s protective outer layer that locks in moisture and keeps irritants out.',
  },
  comedogenic: {
    term: 'Comedogenic',
    definition: 'Ingredients or heavy textures that may contribute to clogged pores for some skin types.',
  },
  exfoliation: {
    term: 'Exfoliation',
    definition: 'Gently removing dead skin cells from the skin’s surface to improve texture and brightness.',
  },
  niacinamide: {
    term: 'Niacinamide',
    definition: 'A form of vitamin B3 widely used to support barrier comfort, uneven tone, and oil balance.',
  },
  retinol: {
    term: 'Retinol',
    definition: 'A vitamin A cosmetic ingredient often introduced slowly in evening routines.',
  },
  'hair-porosity': {
    term: 'Hair porosity',
    definition: 'How easily your hair absorbs and holds onto moisture and haircare products.',
  },
  inci: {
    term: 'INCI',
    definition: 'International Nomenclature of Cosmetic Ingredients — standardized names printed on product labels.',
  },
  pao: {
    term: 'PAO (Period After Opening)',
    definition: 'Estimated months a product remains suitable after first opening (shown as an open-jar symbol like 12M).',
  },
};

function HelpTooltip({ termKey, label, definition }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const entry = termKey ? GLOSSARY_TERMS[termKey] : null;
  const displayTitle = label || entry?.term || 'Info';
  const displayDef = definition || entry?.definition || '';

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  if (!displayDef) return null;

  return (
    <span className="help-tooltip-wrap" ref={wrapRef}>
      <button
        type="button"
        className="help-tooltip-trigger"
        aria-label={`What does ${displayTitle} mean?`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        ?
      </button>
      {open && (
        <span className="help-tooltip-popover" role="tooltip">
          <strong>{displayTitle}</strong>
          {displayDef}
        </span>
      )}
    </span>
  );
}

export default HelpTooltip;
