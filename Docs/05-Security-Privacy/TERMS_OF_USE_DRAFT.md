# RadiantSkincare — Terms of Use (Draft)

> **Status:** `DRAFT` — **REQUIRES QUALIFIED LEGAL REVIEW BEFORE PUBLIC LAUNCH**  
> **Last Updated:** 2026-12-20

> **Notice:** This document is a technical engineering draft reflecting RadiantSkincare's current product scope and exclusions. It is **not legal advice** and must be reviewed and finalized by qualified legal counsel before public publication.

## 1. Educational Scope (Not Medical Advice)

RadiantSkincare is a personal educational skincare, haircare, and beauty companion. Content, ingredient guides, product formulation references, routine tools, and AI-assisted outputs are provided for **general informational and cosmetic self-care purposes only**.

- RadiantSkincare does **not** diagnose, treat, cure, or prevent any disease or medical condition.
- AI screening results and AI Beauty Assistant responses are **not** medical diagnoses and do **not** replace consultation with a licensed dermatologist, trichologist, or healthcare professional.
- If you experience severe irritation, blistering, swelling, allergic reactions, or persistent skin/scalp conditions, stop using the suspected product and seek qualified medical care.

## 2. Third-Party Product References (No E-Commerce)

- RadiantSkincare does not manufacture, stock, sell, or ship cosmetics.
- Formulation references and educational product records are provided without retail checkout, cart, or payment processing.
- Always check the actual manufacturer label on any product you purchase for full ingredients, warnings, usage instructions, and expiry information.

## 3. Accounts & Security

- You are responsible for maintaining the confidentiality of your login credentials and email verification codes.
- You must not attempt to bypass authentication, access another user's records, probe administrative endpoints, or abuse AI/API rate limits.
- Administrative and Super-admin access is restricted to authorized operators provisioned by the platform team.

## 4. User Content & Data Controls

- You retain control over your personal profile, screening history, routines, shelf records, journal entries, and assistant conversations.
- You may export your account data or permanently delete your account and associated records from **My Profile → Privacy & Sessions**.
- Photos submitted for AI skin screening require explicit opt-in consent and are processed in memory by default (`SKIN_IMAGE_RETENTION_DAYS=0`).

## 5. Service Availability & Third-Party Providers

- Certain features rely on optional third-party services (MongoDB, Resend/SMTP email, OpenWeatherMap, and Hugging Face Inference Providers).
- RadiantSkincare may gracefully degrade or pause optional integrations during provider outages without fabricating results.
