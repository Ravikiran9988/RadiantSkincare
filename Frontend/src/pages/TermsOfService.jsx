import React from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { hasValidAuthSession } from '../utils/navbarUi.js';
import '../pages/ContentPages.css';

function TermsOfService() {
  const isAuthenticated = hasValidAuthSession(localStorage);

  return (
    <div className="content-page">
      <div className="container" style={{ display: 'grid', gap: '1.35rem', paddingBlock: '1.5rem 3rem' }}>
        <WorkspaceHeader
          variant="pink"
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Terms of Use' },
          ]}
          eyebrow="Terms & Boundaries"
          title="Terms of Use & Educational Scope"
          subtitle="Understand what RadiantSkincare is built for — and the strict medical and commercial boundaries that govern every tool on the platform."
        />

        <div className="content-stack" style={{ display: 'grid', gap: '1.15rem' }}>
          <section className="card" aria-labelledby="terms-medical-heading">
            <h2 id="terms-medical-heading" className="card-title">
              1. Not Medical Advice or Clinical Diagnosis
            </h2>
            <p>
              RadiantSkincare is an educational personal-care companion for skincare and haircare organization. By using any tool on this platform, you acknowledge that:
            </p>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li>RadiantSkincare does <strong>not</strong> diagnose skin diseases, skin cancer, hair loss/alopecia, scalp infections, dermatitis, eczema, psoriasis, or any medical condition.</li>
              <li>Nothing provided by AI assessments, questionnaires, recommendations, plans, or the AI Beauty Assistant constitutes medical advice, clinical screening, prescribing, or a substitute for a qualified dermatologist or healthcare clinician.</li>
              <li>Persistent, painful, bleeding, rapidly changing, or severe skin or scalp symptoms require evaluation by a licensed medical professional.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="terms-commerce-heading">
            <h2 id="terms-commerce-heading" className="card-title">
              2. Non-Branded Reference Catalogue (Never a Store)
            </h2>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li>Formulation entries inside Product Explorer and Hair Care guidance represent educational, non-branded cosmetic categories unless an explicit verified source is shown.</li>
              <li>RadiantSkincare does not sell cosmetics, process payments or shopping carts, or manufacture skincare or haircare products.</li>
              <li>Always inspect actual third-party retail labels (full INCI list, warnings, and expiration dates) and patch test new products before regular use.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="terms-ai-heading">
            <h2 id="terms-ai-heading" className="card-title">
              3. AI Screening &amp; Recommendation Limitations
            </h2>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li>Automated visual analysis depends on external model availability, camera lighting, and image clarity, and may return an explicit unavailable notice instead of a prediction.</li>
              <li>When AI skin concern models are unconfigured or unserved, RadiantSkincare does not fabricate confidence percentages or predictions; users may record personal observations through guided manual assessments instead.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="terms-accounts-heading">
            <h2 id="terms-accounts-heading" className="card-title">
              4. Accounts &amp; Acceptable Use
            </h2>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li>You are responsible for keeping your password private and uploading only your own consented personal care data or non-harmful cosmetic photos.</li>
              <li>Automated abuse, unauthorized probing, prompt injection attempts targeting system secrets, or interference with other accounts may result in session revocation or account suspension.</li>
              <li>See our <Link to="/privacy">Privacy Policy</Link> for full details on third-party processors, export tools, and permanent account deletion.</li>
            </ul>
          </section>

          <p className="content-disclaimer" style={{ marginTop: 0 }}>
            <Icon name="bulb" size={16} />
            <span>
              RadiantSkincare reserves only educational wellness guidance rights and should be paired with formal legal terms prior to public commercial deployment.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default TermsOfService;
