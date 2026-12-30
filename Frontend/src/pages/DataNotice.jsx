import React from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { hasValidAuthSession } from '../utils/navbarUi.js';
import '../pages/ContentPages.css';

// Named DataNotice.jsx (rather than PrivacyPolicy.jsx) so browser privacy/ad-blocker filters
// do not block the ES module on Vite dev while keeping the canonical /privacy route intact.
function DataNotice() {
  const isAuthenticated = hasValidAuthSession(localStorage);

  return (
    <div className="content-page">
      <div className="container" style={{ display: 'grid', gap: '1.35rem', paddingBlock: '1.5rem 3rem' }}>
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Privacy Policy' },
          ]}
          eyebrow="Privacy & Transparency"
          title="Privacy Policy & Data Handling"
          subtitle="Clear, accurate documentation of how RadiantSkincare collects, processes, retains, exports, and deletes personal data."
        />

        <div className="content-stack" style={{ display: 'grid', gap: '1.15rem' }}>
          <section className="card" aria-labelledby="privacy-collected-heading">
            <h2 id="privacy-collected-heading" className="card-title">
              1. Information Stored Under Your Account
            </h2>
            <p>
              RadiantSkincare stores only the personal information needed to run your chosen companion workspaces:
            </p>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li><strong>Account identity:</strong> name/username, email address, verification status, and salted bcrypt password hash.</li>
              <li><strong>Personal profiles &amp; preferences:</strong> optional skin profile, hair profile, sensitivities, ingredient exclusions, and climate or fragrance preferences.</li>
              <li><strong>Wellness &amp; routine records:</strong> saved skincare/haircare plans, tracked routines, completion logs, product shelf inventory, journal notes, check-ins, goals, saved products, and AI Beauty Assistant conversations.</li>
              <li><strong>Browser session tokens:</strong> authentication token and display name stored in browser storage until sign-out or token expiration.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="privacy-photos-heading">
            <h2 id="privacy-photos-heading" className="card-title">
              2. Uploaded Skin Photos &amp; Explicit AI Consent
            </h2>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li><strong>Opt-in consent required:</strong> Skin photos are never sent to AI models without an explicit consent checkbox confirming third-party processing for non-diagnostic cosmetic observations.</li>
              <li><strong>Immediate discard by default:</strong> With the default setting (<code>SKIN_IMAGE_RETENTION_DAYS=0</code>), uploaded photos are kept in memory solely during screening and discarded immediately afterward without saving image files.</li>
              <li><strong>Owner-scoped retention only when explicitly enabled:</strong> If an operator enables non-zero retention, images are stored in access-controlled private PostgreSQL/server storage scoped to your account ID, excluded from unauthenticated serving, and purged upon expiration or account deletion.</li>
              <li><strong>No training on your photos:</strong> RadiantSkincare never uses uploaded personal skin images for advertising or unconsented model training.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="privacy-processors-heading">
            <h2 id="privacy-processors-heading" className="card-title">
              3. Third-Party Service Processors
            </h2>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li><strong>Hugging Face Inference Providers:</strong> receives consented skin images or sanitized skincare summaries strictly to compute non-diagnostic visual observations or educational text explanations when configured.</li>
              <li><strong>Resend / SMTP Email Service:</strong> receives your email address strictly for optional email verification codes, password resets, and email-change confirmations.</li>
              <li><strong>OpenWeatherMap API:</strong> receives your entered city name or browser-approved coordinates only when you actively request seasonal guidance.</li>
              <li><strong>Neon PostgreSQL:</strong> encrypted TLS database hosting for persistent user, profile, routine, catalog, and journal records.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="privacy-controls-heading">
            <h2 id="privacy-controls-heading" className="card-title">
              4. Your Data Controls (Export &amp; Permanent Deletion)
            </h2>
            <p>
              Signed-in users have self-service privacy controls inside{' '}
              <Link to="/profile">Account &amp; Privacy Settings</Link>:
            </p>
            <ul style={{ margin: '0.4rem 0 0 1.25rem', lineHeight: 1.75 }}>
              <li>Export a redacted JSON bundle of your full account data (never includes password hashes or secret OTP digests).</li>
              <li>Export or clear screening history and beauty journal data in JSON or formula-safe CSV formats.</li>
              <li>Permanently delete your account (password-confirmed), cascading deletion across your profiles, assessments, routines, shelf items, journal entries, assistant chats, and any retained photos.</li>
            </ul>
          </section>

          <p className="content-disclaimer" style={{ marginTop: 0 }}>
            <Icon name="info" size={16} />
            <span>
              Transparency notice: this policy accurately describes RadiantSkincare&apos;s technical data flows and user privacy controls. It should be reviewed alongside your organization&apos;s formal legal notice before opening broad public commercial service. Also review our{' '}
              <Link to="/terms">Terms of Use</Link>.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default DataNotice;
