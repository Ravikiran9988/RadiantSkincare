# Performance Testing & Budgets

> **Status:** `CURRENT` (bundle baseline) / `PLANNED` (load & CWV testing) | **Last Verified:** 2026-12-19

## Verified Frontend Build Baseline (`Frontend/vite.config.js` `manualChunks`)

| Chunk | Size (Uncompressed) | Gzip | Notes |
|---|---:|---:|---|
| `dist/index.html` | `1.21 kB` | `0.57 kB` | Entry HTML |
| `dist/assets/index-*.css` | `86.57 kB` | `14.55 kB` | Global + page styles (includes ~40 unused `Dashboard.css` selectors) |
| `dist/assets/react-vendor-*.js` | `46.69 kB` | `16.74 kB` | React, ReactDOM, React Router |
| `dist/assets/skincare-catalog-*.js` | `115.22 kB` | `22.20 kB` | 132 products + recommender |
| `dist/assets/charts-vendor-*.js` | `149.12 kB` | `52.43 kB` | Chart.js + `react-chartjs-2` |
| `dist/assets/index-*.js` | `363.32 kB` | `111.26 kB` | App shell + pages |

> *Build result:* Zero Vite `> 500 kB` warnings. Adding `React.lazy()` route splitting will reduce initial landing-page JS further.

## Planned Load & Core Web Vitals Targets (`PLANNED`)

- **Core Web Vitals (Mobile 4G):** LCP < 2.5s, CLS < 0.1, INP < 200ms.
- **API Load Targets (k6 / autocannon):** 50 concurrent users on `/health`, `/api/dashboard/data`, `/api/weather` (cached) — p95 < 300ms, 0% 5xx.
- **Memory Stability:** Confirm bounded `weatherCache` LRU stays flat under 10,000 unique city queries.
- **Image Upload Stress:** Confirm concurrent 5 MB uploads stay bounded in RAM/disk with zero leaked files.
