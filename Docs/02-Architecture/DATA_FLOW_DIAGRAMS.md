# Data Flow Diagrams

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## 1. Registration & OTP Verification Flow

```mermaid
sequenceDiagram
  actor U as User
  participant FE as React SPA
  participant BE as Express /api
  participant DB as MongoDB
  participant EM as Resend / SMTP

  U->>FE: Submit username, email, password
  FE->>BE: POST /api/register
  BE->>BE: Validate email regex + pwd >= 6
  BE->>BE: bcrypt hash password & crypto.randomInt OTP
  BE->>DB: Upsert unverified User1 + TTL Otp (300s)
  BE->>EM: Send HTML + text OTP email
  alt Email fails
    BE->>DB: Delete Otp (+ new User1)
    BE-->>FE: 503 Email error
  else Email succeeds
    BE-->>FE: 201 OTP sent
    FE->>FE: sessionStorage.pendingVerifyEmail = email
    FE->>U: Navigate /verify-otp (refresh-safe)
    U->>FE: Enter 6-digit OTP
    FE->>BE: POST /api/verify-otp
    BE->>DB: Fetch latest Otp, check attempts < 5, bcrypt.compare
    BE->>DB: Set User1.isVerified = true, delete Otp
    BE-->>FE: 200 Verified
    FE->>U: Clear sessionStorage, navigate /login
  end
```

## 2. AI Skin Screening & Product Handoff Flow

```mermaid
sequenceDiagram
  actor U as Authenticated User
  participant FE as AIConsultation / Dashboard
  participant BE as Express /api/ai
  participant HF as HF Router API
  participant DB as MongoDB (User1)
  participant PR as /products

  U->>FE: Select image (JPEG/PNG/WebP ≤5MB) + analysisType
  FE->>BE: POST /api/ai/analyze-skin (Bearer JWT, multipart)
  BE->>BE: Multer temp save + magic-byte verify
  BE->>HF: Parallel POST (SkinSight / vit-skin-disease / glowlytics)
  HF-->>BE: Model predictions (or error)
  BE->>BE: finally: unlink temp file
  BE-->>FE: 200 { skinType, screeningConcerns, skinSignals, disclaimer }
  FE->>FE: Run getRecommendations() + getSkincareTips() locally
  FE->>BE: POST /api/ai/explain-results (Bearer JWT)
  BE->>HF: LLM completion (or deterministic safe fallback)
  HF-->>BE: Explanation text
  BE-->>FE: 200 { explanation }
  FE->>BE: POST /api/dashboard/add-history (Bearer JWT)
  BE->>DB: unshift to User1.analysisHistory (cap 50)
  U->>FE: Click "View Matched Products"
  FE->>PR: navigate('/products', { state: { skinType, concern } })
```

## 3. Product-to-Routine & Checklist Persistence Flow

```mermaid
flowchart LR
  User["Authenticated User"] -->|"Click + Add to Routine"| Prod["Products.jsx / Dashboard.jsx"]
  Prod -->|"POST /api/dashboard/checklist/item"| BE["dashboardRoutes.js"]
  BE -->|"Deduplicate & push"| DB["User1.routineChecklist"]
  DB -->|"Updated array"| Prod
  User -->|"Toggle / Remove step"| Dash["Dashboard.jsx"]
  Dash -->|"Optimistic UI update"| UI["AM/PM List"]
  Dash -->|"POST /api/dashboard/update-checklist"| BE
  BE -->|"On error"| Rollback["Rollback UI + toast.error"]
```

## 4. Climate-Aware Weather Proxy Flow

```mermaid
flowchart LR
  Dash["Dashboard.jsx"] -->|"Geolocation lat/lon or City"| API["GET /api/weather (auth)"]
  API --> Cache{"10-min Map Cache Hit?"}
  Cache -->|"Yes"| Resp["Return cached guidance"]
  Cache -->|"No"| OWM["OpenWeatherMap API<br/>(OPENWEATHER_API_KEY)"]
  OWM --> Rules["buildClimateGuidance()"]
  Rules --> Store["Store in weatherCache"] --> Resp
  Dash -.->|"Denied / Unavailable"| Manual["Client manual climate selector<br/>(sunny / humid / cold / mild)"]
```
