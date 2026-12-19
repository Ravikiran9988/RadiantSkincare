# Project Overview

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## At a Glance

| Dimension | Actual Verified State (`CURRENT`) |
|---|---|
| **Product Name** | RadiantSkincare |
| **Positioning** | Personal Skincare & Beauty Companion (`PLANNED` full scope; currently skincare-focused) |
| **Architecture** | Monorepo with separate `Frontend/` (SPA) and `Backend/` (REST API) packages |
| **Frontend Stack** | React `^19.0.0`, Vite `^6.2.0`, React Router `^7.5.0`, Axios `^1.8.4`, Chart.js `^4.4.8`, `react-chartjs-2 ^5.3.0`, `react-toastify ^11.0.5`, plain CSS + CSS Custom Properties (`tokens.css`) |
| **Backend Stack** | Node.js (audited on `v22.12.0`), Express `^5.1.0` (CommonJS), Mongoose `^8.13.2`, Multer `^2.0.2`, Helmet `^8.1.0`, `express-rate-limit ^7.5.0`, `bcryptjs ^3.0.2`, `jsonwebtoken ^9.0.2`, Axios `^1.13.2`, Nodemailer `^6.10.0` |
| **Database** | MongoDB via Mongoose (`User1`, `Otp`, `Routine`, `UserSubmission`, unused `DashboardData`) |
| **External Providers** | Hugging Face Router Inference API (3 vision + 1 LLM), Resend API (primary email) / Gmail SMTP (fallback), OpenWeatherMap API (backend proxy), Google Fonts (`Poppins`) |
| **Product Data** | 132 non-branded skincare formulations (`PROD001`–`PROD132`), 8 `everydayEssentials`, 8 `beginnerTips`, 29 `skincareTips` profile keys + 5 defaults, 5 core `ingredientIntelligence` entries |
| **Mounted Routes** | Frontend: 9 routes + catch-all (`/` public, `/ai-consultation`, `/dashboard`, `/profile` protected) | Backend: `/`, `/health`, 17 API routes under `/api` |
| **Testing & CI** | `Backend/tests/api.test.js` (12 subtests via `node --test`), `Frontend/scripts/validateProducts.js`, `Frontend/scripts/testRecommender.js`, ESLint (`0` errors). **No CI/CD, no E2E, no MongoDB integration tests.** |
| **Deployment Config** | None committed (`Dockerfile`, `vercel.json`, `render.yaml`, `.github/workflows/` absent) |

## Repository Structure (`CURRENT`)

```text
Radiant Skincare/
├── .gitignore
├── AGENTS.md                       # Root AI-agent entry file (created in Task 00)
├── README.md                       # Project README (currently stale — references deleted model1/model2)
├── Backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── config/db.js
│   ├── controllers/                # Empty directory (legacy remnant)
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── DashboardData.js        # Unused legacy model
│   │   ├── otp.js
│   │   ├── Routine.js              # Mounted API, unused by UI
│   │   ├── submission.js
│   │   └── User1.js
│   ├── routes/
│   │   ├── ai.js
│   │   ├── auth.js
│   │   ├── dashboardRoutes.js
│   │   ├── routine.js
│   │   ├── submission.js
│   │   └── weather.js
│   ├── services/
│   │   ├── hfService.js
│   │   └── ai/
│   │       ├── llmService.js
│   │       ├── orchestrator.js
│   │       ├── skinConcernService.js
│   │       ├── skinSignalsService.js
│   │       └── skinTypeService.js
│   ├── tests/api.test.js
│   ├── uploads/.gitkeep
│   └── utils/sendEmail.js
├── Docs/                           # Permanent documentation ecosystem
└── Frontend/
    ├── .env.example
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── public/favicon.svg
    ├── scripts/
    │   ├── testRecommender.js
    │   └── validateProducts.js
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── styles.css
    │   ├── styles/tokens.css
    │   ├── Routes/PrivateRoute.jsx
    │   ├── services/api.js
    │   ├── components/             # AIConsultation(.jsx/.css), Footer, GlowIcon, Herosection/HeroSection.css, Modal, Navbar, OTPVerification
    │   ├── data/                   # beginnerTips, everydayEssentials, ingredientIntelligence, products, skincareRecommender, skincareTips
    │   └── pages/                  # About, ContentPages.css, Dashboard(.jsx/.css), Home (unused), Login(.jsx/.css), Products, Profile(.jsx/.css), RegisterWithOTP, VerifyOTP
    └── vite.config.js
```

## Documentation Links

- Full index: [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md)
- Detailed audit: [`../09-Audit-Reports/REPOSITORY_AUDIT.md`](../09-Audit-Reports/REPOSITORY_AUDIT.md)
- Roadmap: [`../06-Development/IMPLEMENTATION_ROADMAP.md`](../06-Development/IMPLEMENTATION_ROADMAP.md)
