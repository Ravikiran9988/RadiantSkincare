import React from 'react';

/* ============================================================
   Radiant Skincare — Brand mark, icon family & product glyphs
   One coherent custom SVG language used across every page.
   ============================================================ */

export const BrandSparkle = ({ size = 24, className = '', title }) => (
  <svg
    className={`brand-sparkle ${className}`.trim()}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
    focusable="false"
  >
    {title && <title>{title}</title>}
    <path
      d="M11.2 2.6c.62 5.42 4.38 9.18 9.8 9.8-5.42.62-9.18 4.38-9.8 9.8-.62-5.42-4.38-9.18-9.8-9.8 5.42-.62 9.18-4.38 9.8-9.8Z"
      fill="currentColor"
    />
    <path
      d="M19.3 2.1c.2 1.72 1.38 2.9 3.1 3.1-1.72.2-2.9 1.38-3.1 3.1-.2-1.72-1.38-2.9-3.1-3.1 1.72-.2 2.9-1.38 3.1-3.1Z"
      fill="currentColor"
      opacity="0.62"
    />
  </svg>
);

const ICON_PATHS = {
  sparkle: (
    <>
      <path d="M11 3.5c.6 4.8 3.7 7.9 8.5 8.5-4.8.6-7.9 3.7-8.5 8.5-.6-4.8-3.7-7.9-8.5-8.5 4.8-.6 7.9-3.7 8.5-8.5Z" />
      <path d="M19 2.5v3M17.5 4h3" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16" />
      <path d="M8.2 10.5c1.7-1.7 5.9-1.7 7.6 0M8.2 13.5c1.7 1.7 5.9 1.7 7.6 0M12 8.5v7" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19c-.4-7.6 4.3-13.4 14-14 .6 9.6-5.1 14.4-14 14Z" />
      <path d="M5 19c2.4-4.5 5.7-7.8 10-10.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M21.5 12h-2.2M4.7 12H2.5M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6M18.7 18.7l-1.6-1.6M6.9 6.9 5.3 5.3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5.1c0 4.2 2.8 7.8 7 9.9 4.2-2.1 7-5.7 7-9.9V6l-7-3Z" />
      <path d="m8.8 12.1 2.2 2.2 4.3-4.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10.5" rx="2.6" />
      <path d="M8.2 10V7.5a3.8 3.8 0 0 1 7.6 0V10M12 14.2v2.2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c.5-3.6 3.6-5.8 7.5-5.8s7 2.2 7.5 5.8" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2.6" />
      <path d="M9 4.5V3.8A1.3 1.3 0 0 1 10.3 2.5h3.4A1.3 1.3 0 0 1 15 3.8v.7" />
      <path d="M8.6 9.5h6.8M8.6 13.3h6.8M8.6 17h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.6" />
      <path d="M8 3.5v4M16 3.5v4M3.5 10.2h17" />
      <path d="M8 14h2.2M13.8 14H16M8 17.3h2.2" />
    </>
  ),
  chart: (
    <>
      <path d="M4.5 20V11M12 20V4.5M19.5 20v-6.5M3 20h18" />
    </>
  ),
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.1 12.3 2.6 2.6 5.2-5.4" />
    </>
  ),
  cloudSun: (
    <>
      <path d="M12 2.8v2M5.7 5.3l1.4 1.4M2.8 11.5h2M18.2 5.3l-1.4 1.4" />
      <circle cx="9.2" cy="9.6" r="3.3" />
      <path d="M7.3 20h9.2a3.4 3.4 0 0 0 .4-6.8 4.9 4.9 0 0 0-9.4 1.3A2.8 2.8 0 0 0 7.3 20Z" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.3L3.5 8.2" />
      <path d="M3.5 4v4.2h4.2M12 7.6V12l2.9 1.8" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h8.6M17.4 7H20M4 17h2.6M11.4 17H20M4 12h3.4M12.6 12H20" />
      <circle cx="15" cy="7" r="2.1" />
      <circle cx="9" cy="17" r="2.1" />
      <circle cx="10.3" cy="12" r="2.1" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="7" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.4" />
      <path d="M5.5 15H4.6A1.6 1.6 0 0 1 3 13.4V4.6A1.6 1.6 0 0 1 4.6 3h8.8A1.6 1.6 0 0 1 15 4.6v.9" />
    </>
  ),
  arrowRight: <path d="M4 12h15M13.2 6.2 19 12l-5.8 5.8" />,
  arrowLeft: <path d="M20 12H5M10.8 6.2 5 12l5.8 5.8" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.6" />
      <path d="m4 7.2 8 6 8-6" />
    </>
  ),
  bulb: (
    <>
      <path d="M12 3a6 6 0 0 0-3.7 10.7c.7.6 1.2 1.4 1.2 2.3h5c0-.9.5-1.7 1.2-2.3A6 6 0 0 0 12 3Z" />
      <path d="M9.5 19h5M10.5 21.5h3" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.4" />
      <circle cx="12" cy="16.4" r="0.85" fill="currentColor" stroke="none" />
    </>
  ),
  check: <path d="m5 12.6 4.4 4.4L19 7" />,
  drop: (
    <>
      <path d="M12 3.4c3.2 4 5.8 7.2 5.8 10.5a5.8 5.8 0 0 1-11.6 0c0-3.3 2.6-6.5 5.8-10.5Z" />
      <path d="M9.6 14.2a2.7 2.7 0 0 0 2.4 2.4" />
    </>
  ),
  heart: (
    <>
      <path d="M20.8 5.7a4.9 4.9 0 0 0-7 0L12 7.5l-1.8-1.8a4.9 4.9 0 0 0-7 7L12 21.2l8.8-8.5a4.9 4.9 0 0 0 0-7Z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.2l3.2 1.9" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15.5V4M7.6 8.2 12 3.8l4.4 4.4" />
      <path d="M4.5 15.5v2.8A1.7 1.7 0 0 0 6.2 20h11.6a1.7 1.7 0 0 0 1.7-1.7v-2.8" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.3" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  bottle: (
    <>
      <path d="M9.5 3.5h5M10.5 3.5v3.2l-2.3 2.6a4 4 0 0 0-1 2.7v6.5A2.5 2.5 0 0 0 9.7 21h4.6a2.5 2.5 0 0 0 2.5-2.5V12a4 4 0 0 0-1-2.7l-2.3-2.6V3.5" />
      <path d="M9 14h6" />
    </>
  ),
  facebook: (
    <path
      d="M14.5 8.5h2.2V5.4h-2.4c-2.5 0-4.2 1.7-4.2 4.3v1.8H7.6v3h2.5V21h3.2v-6.5h2.6l.4-3h-3v-1.3c0-1 .4-1.7 1.2-1.7Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  xSocial: (
    <path
      d="M4 4h4.3l4.1 5.6L17.3 4H20l-6.2 7.4L20.5 20h-4.3l-4.4-6-5.3 6H4l6.7-7.7L4 4Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  spinnerLeaf: (
    <>
      <path d="M5 19c-.4-7.6 4.3-13.4 14-14 .6 9.6-5.1 14.4-14 14Z" />
      <path d="M5 19c2.4-4.5 5.7-7.8 10-10.2" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8.5" r="5" />
      <path d="m8.8 12.6-1.2 8 4.4-2.5 4.4 2.5-1.2-8" />
    </>
  ),
  flame: (
    <path d="M12.5 3.2c.6 3.1-1.3 4.8-1.9 6.2-.5 1.1-.1 2.2.8 2.8 1.2.7 2.8-.2 2.9-1.7.1-.7-.2-1.5-.4-2.1 2.4 1.5 4.1 4.2 4.1 7.1 0 3.3-2.7 6-6 6s-6-2.7-6-6c0-4 2.8-6.9 4.5-9.1.7-.9 1.4-2 2-3.2Z" />
  ),
  refresh: (
    <>
      <path d="M4.5 11.5A7.5 7.5 0 0 1 17.7 7l1.8 1.8" />
      <path d="M19.5 4.5v4.3h-4.3" />
      <path d="M19.5 12.5A7.5 7.5 0 0 1 6.3 17l-1.8-1.8" />
      <path d="M4.5 19.5v-4.3h4.3" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8 12 3.5Z" />
      <path d="m3.5 12.2 8.5 4.5 8.5-4.5" />
      <path d="m3.5 16.4 8.5 4.5 8.5-4.5" />
    </>
  ),
};

export const Icon = ({
  name,
  size = 20,
  strokeWidth = 1.8,
  className = '',
  title,
}) => {
  const paths = ICON_PATHS[name];
  if (!paths) return null;

  return (
    <svg
      className={`icon icon--${name} ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {paths}
    </svg>
  );
};

/* ---------- Product packaging illustrations ---------- */

const ProductEmblem = ({ type }) => {
  if (type === 'sun') {
    return (
      <>
        <circle cx="60" cy="62" r="4.4" fill="currentColor" />
        <path
          d="M60 52.5v3M60 68.5v3M50.5 62h3M66.5 62h3M53.3 55.3l2.1 2.1M64.6 66.6l2.1 2.1M66.7 55.3l-2.1 2.1M55.4 66.6l-2.1 2.1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (type === 'sparkle') {
    return (
      <path
        d="M60 52.5c.8 5.3 3.4 7.9 8.7 8.7-5.3.8-7.9 3.4-8.7 8.7-.8-5.3-3.4-7.9-8.7-8.7 5.3-.8 7.9-3.4 8.7-8.7Z"
        fill="currentColor"
      />
    );
  }
  if (type === 'leaf') {
    return (
      <>
        <path
          d="M52.8 67.2c-.4-6.4 3.6-10.6 11.4-11.4.5 7.8-3.7 11.8-11.4 11.4Z"
          fill="currentColor"
        />
        <path
          d="M52.8 67.2c2.3-3.4 4.9-6 8-7.9"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (type === 'heart') {
    return (
      <path
        d="M60 69.5s-9.2-5.4-9.2-11.1a5.1 5.1 0 0 1 9.2-2.8 5.1 5.1 0 0 1 9.2 2.8c0 5.7-9.2 11.1-9.2 11.1Z"
        fill="currentColor"
      />
    );
  }
  return (
    <>
      <path
        d="M60 53.2c4 4.5 6.7 8 6.7 11.4a6.7 6.7 0 0 1-13.4 0c0-3.4 2.7-6.9 6.7-11.4Z"
        fill="currentColor"
      />
      <path
        d="M57.8 64.2a2.8 2.8 0 0 0 2.4 2.4"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  );
};

const PRODUCT_VARIANTS = {
  cleanser: { emblem: 'drop' },
  moisturizer: { emblem: 'drop' },
  sunscreen: { emblem: 'sun' },
  mist: { emblem: 'drop' },
  cream: { emblem: 'leaf' },
  lipbalm: { emblem: 'sun' },
  mattifying: { emblem: 'sparkle' },
  daily: { emblem: 'heart' },
};

export const ProductGlyph = ({ variant = 'cleanser', tone = 'purple', className = '' }) => {
  const { emblem } = PRODUCT_VARIANTS[variant] || PRODUCT_VARIANTS.cleanser;

  return (
    <svg
      className={`product-glyph product-glyph--${tone} ${className}`.trim()}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="60" cy="106" rx="31" ry="5.5" fill="currentColor" fillOpacity="0.12" />

      {variant === 'cleanser' && (
        <>
          <rect
            x="43"
            y="35"
            width="34"
            height="66"
            rx="11"
            fill="#fff"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.6"
          />
          <path d="M77 35v-8H58" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <rect x="50" y="28" width="18" height="9" rx="3.5" fill="currentColor" fillOpacity="0.86" />
          <rect x="56" y="17" width="8" height="12" rx="2.5" fill="#fff" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <rect x="47" y="50" width="26" height="36" rx="5" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="drop" />
          <path d="M50 91h20" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {variant === 'moisturizer' && (
        <>
          <rect
            x="41"
            y="45"
            width="38"
            height="56"
            rx="13"
            fill="#fff"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.6"
          />
          <rect x="50" y="32" width="20" height="13" rx="4" fill="currentColor" fillOpacity="0.86" />
          <rect x="55" y="18" width="10" height="15" rx="4" fill="currentColor" fillOpacity="0.42" />
          <rect x="47" y="57" width="26" height="30" rx="5" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="drop" />
          <path d="M49 92h22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {variant === 'sunscreen' && (
        <>
          <rect x="46" y="20" width="28" height="7" rx="2.5" fill="currentColor" fillOpacity="0.32" />
          <path
            d="M47.5 27h25L69 90H51L47.5 27Z"
            fill="#fff"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="49" y="88" width="22" height="14" rx="4" fill="currentColor" fillOpacity="0.88" />
          <circle cx="60" cy="62" r="14" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type={emblem} />
        </>
      )}

      {variant === 'mist' && (
        <>
          <rect x="48" y="42" width="24" height="59" rx="9" fill="#fff" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.6" />
          <rect x="52" y="27" width="16" height="15" rx="4" fill="currentColor" fillOpacity="0.86" />
          <rect x="56" y="17" width="8" height="11" rx="2.5" fill="currentColor" fillOpacity="0.5" />
          <rect x="52" y="53" width="16" height="30" rx="4" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="drop" />
          <circle cx="82" cy="25" r="2.2" fill="currentColor" fillOpacity="0.4" />
          <circle cx="89" cy="32" r="1.6" fill="currentColor" fillOpacity="0.32" />
          <circle cx="84" cy="38" r="1.3" fill="currentColor" fillOpacity="0.25" />
          <path d="M50 92h20" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {variant === 'cream' && (
        <>
          <rect x="31" y="57" width="58" height="44" rx="15" fill="#fff" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.6" />
          <rect x="29" y="43" width="62" height="19" rx="8" fill="currentColor" fillOpacity="0.86" />
          <path d="M39 51.5h42" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <circle cx="60" cy="79" r="15" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="leaf" />
          <path d="M41 94h38" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {variant === 'lipbalm' && (
        <>
          <rect x="48" y="41" width="24" height="60" rx="10" fill="#fff" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.6" />
          <rect x="48" y="19" width="24" height="27" rx="10" fill="currentColor" fillOpacity="0.86" />
          <rect x="52" y="54" width="16" height="28" rx="4" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="sun" />
          <path d="M52 94h16" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {variant === 'mattifying' && (
        <>
          <rect x="46" y="21" width="28" height="7" rx="2.5" fill="currentColor" fillOpacity="0.32" />
          <path
            d="M47.5 28h25l-2.5 64h-20L47.5 28Z"
            fill="#fff"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="50" y="89" width="20" height="14" rx="4" fill="currentColor" fillOpacity="0.88" />
          <circle cx="60" cy="59" r="14" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="sparkle" />
          <circle cx="66" cy="70" r="1.7" fill="currentColor" fillOpacity="0.45" />
          <circle cx="54" cy="73" r="1.3" fill="currentColor" fillOpacity="0.3" />
        </>
      )}

      {variant === 'daily' && (
        <>
          <rect x="41" y="43" width="38" height="58" rx="13" fill="#fff" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.6" />
          <rect x="51" y="30" width="18" height="13" rx="4" fill="currentColor" fillOpacity="0.86" />
          <rect x="56" y="17" width="8" height="14" rx="3" fill="currentColor" fillOpacity="0.45" />
          <rect x="47" y="57" width="26" height="30" rx="5" fill="currentColor" fillOpacity="0.1" />
          <ProductEmblem type="heart" />
          <path d="M50 92h20" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};
