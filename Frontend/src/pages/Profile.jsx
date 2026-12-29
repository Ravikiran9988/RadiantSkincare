import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import {
  changePassword as changePasswordApi,
  clearAuthSession,
  deleteMyAccount,
  exportMyData,
  getCurrentUser,
  logout as logoutApi,
  requestEmailChange,
  updatePrivacy,
  updateProfile as updateProfileApi,
  verifyEmailChange,
} from '../services/api.js';
import './Profile.css';

const FOCUS_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'routines', label: 'Routines' },
];

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ username: '', email: '', role: 'user' });
  const [preferences, setPreferences] = useState({
    displayName: '',
    focusAreas: [],
    routineComplexity: 'balanced',
    fragrancePreference: 'no_preference',
    budgetRange: 'any',
    climatePreference: '',
  });
  const [privacy, setPrivacy] = useState({
    aiConsentAcknowledged: false,
    marketingEmails: false,
    productUpdates: false,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [emailChangeForm, setEmailChangeForm] = useState({
    newEmail: '',
    currentPassword: '',
    otp: '',
  });
  const [pendingEmail, setPendingEmail] = useState('');

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const loadUser = useCallback(async () => {
    setLoadingProfile(true);
    setLoadError('');
    try {
      const { data } = await getCurrentUser();
      setProfile({
        username: data.username || '',
        email: data.email || '',
        role: data.role || 'user',
      });
      if (data.preferences) {
        setPreferences({
          displayName: data.preferences.displayName || '',
          focusAreas: Array.isArray(data.preferences.focusAreas)
            ? data.preferences.focusAreas
            : [],
          routineComplexity: data.preferences.routineComplexity || 'balanced',
          fragrancePreference: data.preferences.fragrancePreference || 'no_preference',
          budgetRange: data.preferences.budgetRange || 'any',
          climatePreference: data.preferences.climatePreference || '',
        });
      }
      if (data.privacy) {
        setPrivacy({
          aiConsentAcknowledged: Boolean(data.privacy.aiConsentAcknowledged),
          marketingEmails: Boolean(data.privacy.marketingEmails),
          productUpdates: Boolean(data.privacy.productUpdates),
        });
      }
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load profile information.');
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const toggleFocusArea = (id) => {
    setPreferences((prev) => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(id)
        ? prev.focusAreas.filter((item) => item !== id)
        : [...prev.focusAreas, id],
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanUsername = profile.username.trim();
    if (cleanUsername.length < 2 || cleanUsername.length > 80) {
      toast.error('Username must be between 2 and 80 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await updateProfileApi({
        username: cleanUsername,
        preferences,
      });
      toast.success(data.message || 'Profile updated successfully');
      localStorage.setItem('username', data.username || cleanUsername);
      window.dispatchEvent(new Event('profileUpdated'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Profile update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePrivacy = async (e) => {
    e.preventDefault();
    setSavingPrivacy(true);
    try {
      const { data } = await updatePrivacy(privacy);
      toast.success(data.message || 'Privacy settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update privacy settings');
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error('Please enter your current and new password.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const { data } = await changePasswordApi({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      toast.success(data.message || 'Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    const cleanNew = emailChangeForm.newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNew) || !emailChangeForm.currentPassword) {
      toast.error('Enter a valid new email address and your current password.');
      return;
    }
    setSavingEmail(true);
    try {
      const { data } = await requestEmailChange({
        newEmail: cleanNew,
        currentPassword: emailChangeForm.currentPassword,
      });
      setPendingEmail(data.pendingEmail || cleanNew);
      setEmailChangeForm((prev) => ({ ...prev, currentPassword: '' }));
      toast.success(data.message || 'Verification code sent to your new email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not request email change.');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleVerifyEmailChange = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(emailChangeForm.otp)) {
      toast.error('Enter the 6-digit verification code sent to your new email.');
      return;
    }
    setSavingEmail(true);
    try {
      const { data } = await verifyEmailChange(emailChangeForm.otp);
      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      setProfile((prev) => ({ ...prev, email: data.email || pendingEmail }));
      setPendingEmail('');
      setEmailChangeForm({ newEmail: '', currentPassword: '', otp: '' });
      toast.success(data.message || 'Email address updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not verify new email.');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session regardless
    }
    clearAuthSession();
    toast.info('Signed out from all active sessions.');
    navigate('/login', { replace: true });
  };

  const handleExportData = async () => {
    setExportingData(true);
    try {
      const response = await exportMyData();
      const blob = new Blob([response.data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'radiant-skincare-data-export.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Your account data export has been downloaded.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not export your data.');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Enter your current password to confirm account deletion.');
      return;
    }
    setDeletingAccount(true);
    try {
      await deleteMyAccount(deletePassword);
      clearAuthSession();
      toast.success('Your account and associated data have been permanently deleted.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete your account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="dashboard-page profile-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'My Profile' },
          ]}
          eyebrow="Account & Preferences"
          title="My Profile"
          subtitle="Update your personal details, beauty preferences, privacy settings, and password."
          actions={
            <Link to="/dashboard" className="btn btn-secondary btn-sm">
              <Icon name="arrowLeft" size={15} /> Back to Dashboard
            </Link>
          }
        />

        {loadingProfile ? (
          <div className="card profile-card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading your profile…
          </div>
        ) : loadError ? (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <div>
              <span>{loadError}</span>
              <div style={{ marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={loadUser}>
                  Retry
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="profile-grid">
            {/* 1. Profile & Beauty Preferences */}
            <section className="card profile-card profile-section" aria-labelledby="profile-info-title">
              <div className="card-header">
                <div>
                  <h2 id="profile-info-title" className="card-title">
                    Profile &amp; Preferences
                  </h2>
                  <p className="card-subtitle">
                    Account role: <span className="badge badge-purple">{profile.role}</span>
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="user" size={20} />
                </span>
              </div>

              <form className="profile-form" onSubmit={handleSaveProfile}>
                <div className="form-field">
                  <label className="form-label" htmlFor="profile-username">
                    Username
                  </label>
                  <input
                    id="profile-username"
                    type="text"
                    className="form-input"
                    value={profile.username}
                    minLength={2}
                    maxLength={80}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="profile-email-display">
                    Current email
                  </label>
                  <input
                    id="profile-email-display"
                    type="email"
                    className="form-input"
                    value={profile.email}
                    disabled
                    readOnly
                  />
                  <p className="form-hint">Use the Change Email section below to re-verify a new address.</p>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pref-display-name">
                    Preferred display name
                  </label>
                  <input
                    id="pref-display-name"
                    type="text"
                    className="form-input"
                    maxLength={80}
                    value={preferences.displayName}
                    onChange={(e) =>
                      setPreferences({ ...preferences, displayName: e.target.value })
                    }
                  />
                </div>

                <div className="form-field" role="group" aria-labelledby="pref-focus-label">
                  <span id="pref-focus-label" className="form-label">
                    Focus areas
                  </span>
                  <div className="filter-chips">
                    {FOCUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className="chip"
                        aria-pressed={preferences.focusAreas.includes(opt.id)}
                        onClick={() => toggleFocusArea(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pref-complexity">
                    Routine complexity
                  </label>
                  <select
                    id="pref-complexity"
                    className="form-select"
                    value={preferences.routineComplexity}
                    onChange={(e) =>
                      setPreferences({ ...preferences, routineComplexity: e.target.value })
                    }
                  >
                    <option value="minimal">Minimal (2–3 steps)</option>
                    <option value="balanced">Balanced (3–5 steps)</option>
                    <option value="detailed">Detailed (5+ steps)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pref-fragrance">
                    Fragrance preference
                  </label>
                  <select
                    id="pref-fragrance"
                    className="form-select"
                    value={preferences.fragrancePreference}
                    onChange={(e) =>
                      setPreferences({ ...preferences, fragrancePreference: e.target.value })
                    }
                  >
                    <option value="no_preference">No preference</option>
                    <option value="fragrance_free">Prefer fragrance-free</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pref-budget">
                    Product budget preference
                  </label>
                  <select
                    id="pref-budget"
                    className="form-select"
                    value={preferences.budgetRange}
                    onChange={(e) =>
                      setPreferences({ ...preferences, budgetRange: e.target.value })
                    }
                  >
                    <option value="any">Any budget</option>
                    <option value="budget">Budget-friendly</option>
                    <option value="mid_range">Mid-range</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pref-climate">
                    Typical climate
                  </label>
                  <select
                    id="pref-climate"
                    className="form-select"
                    value={preferences.climatePreference}
                    onChange={(e) =>
                      setPreferences({ ...preferences, climatePreference: e.target.value })
                    }
                  >
                    <option value="">Not specified</option>
                    <option value="humid">Humid</option>
                    <option value="dry">Dry</option>
                    <option value="sunny">Sunny / High UV</option>
                    <option value="cold">Cold</option>
                    <option value="mild">Mild / Balanced</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving…' : 'Save Profile & Preferences'}
                </button>
              </form>
            </section>

            {/* 2. Security: Change Password */}
            <section className="card profile-card password-section" aria-labelledby="password-title">
              <div className="card-header">
                <div>
                  <h2 id="password-title" className="card-title">
                    Change Password
                  </h2>
                  <p className="card-subtitle">
                    Updating your password automatically signs out other devices.
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="lock" size={20} />
                </span>
              </div>

              <form className="profile-form" onSubmit={handleChangePassword}>
                <div className="form-field">
                  <label className="form-label" htmlFor="current-password">
                    Current password
                  </label>
                  <div className="password-field">
                    <input
                      id="current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      className="form-input"
                      autoComplete="current-password"
                      value={passwords.currentPassword}
                      onChange={(e) =>
                        setPasswords({ ...passwords, currentPassword: e.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                      aria-pressed={showCurrentPassword}
                    >
                      {showCurrentPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="new-password">
                    New password
                  </label>
                  <div className="password-field">
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      className="form-input"
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                      minLength={6}
                      value={passwords.newPassword}
                      onChange={(e) =>
                        setPasswords({ ...passwords, newPassword: e.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      aria-pressed={showNewPassword}
                    >
                      {showNewPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="confirm-new-password">
                    Confirm new password
                  </label>
                  <input
                    id="confirm-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    className="form-input"
                    autoComplete="new-password"
                    minLength={6}
                    value={passwords.confirmPassword}
                    onChange={(e) =>
                      setPasswords({ ...passwords, confirmPassword: e.target.value })
                    }
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                  {savingPassword ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            </section>

            {/* 3. Change Email (OTP re-verified) */}
            <section className="card profile-card" aria-labelledby="email-change-title">
              <div className="card-header">
                <div>
                  <h2 id="email-change-title" className="card-title">
                    Change Email Address
                  </h2>
                  <p className="card-subtitle">
                    Requires your current password and a 6-digit code sent to the new address.
                  </p>
                </div>
              </div>

              {!pendingEmail ? (
                <form className="profile-form" onSubmit={handleRequestEmailChange}>
                  <div className="form-field">
                    <label className="form-label" htmlFor="new-email-input">
                      New email address
                    </label>
                    <input
                      id="new-email-input"
                      type="email"
                      className="form-input"
                      placeholder="new@example.com"
                      value={emailChangeForm.newEmail}
                      onChange={(e) =>
                        setEmailChangeForm({ ...emailChangeForm, newEmail: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="email-change-password">
                      Current password
                    </label>
                    <input
                      id="email-change-password"
                      type="password"
                      className="form-input"
                      autoComplete="current-password"
                      value={emailChangeForm.currentPassword}
                      onChange={(e) =>
                        setEmailChangeForm({
                          ...emailChangeForm,
                          currentPassword: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-secondary" disabled={savingEmail}>
                    {savingEmail ? 'Sending code…' : 'Send Verification Code'}
                  </button>
                </form>
              ) : (
                <form className="profile-form" onSubmit={handleVerifyEmailChange}>
                  <p className="form-hint">
                    Enter the 6-digit code sent to <strong>{pendingEmail}</strong>.
                  </p>
                  <div className="form-field">
                    <label className="form-label" htmlFor="email-change-otp">
                      6-digit code
                    </label>
                    <input
                      id="email-change-otp"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      className="form-input"
                      value={emailChangeForm.otp}
                      onChange={(e) =>
                        setEmailChangeForm({
                          ...emailChangeForm,
                          otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={savingEmail}>
                    {savingEmail ? 'Verifying…' : 'Confirm Email Change'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPendingEmail('')}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </section>

            {/* 4. Privacy & Session Controls */}
            <section className="card profile-card" aria-labelledby="privacy-title">
              <div className="card-header">
                <div>
                  <h2 id="privacy-title" className="card-title">
                    Privacy &amp; Sessions
                  </h2>
                  <p className="card-subtitle">
                    Control educational disclosures, email opt-ins, and active sessions.
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="shield" size={20} />
                </span>
              </div>

              <form className="profile-form" onSubmit={handleSavePrivacy}>
                <label className="checkbox-field" htmlFor="priv-ai-consent">
                  <input
                    id="priv-ai-consent"
                    type="checkbox"
                    checked={privacy.aiConsentAcknowledged}
                    onChange={(e) =>
                      setPrivacy({ ...privacy, aiConsentAcknowledged: e.target.checked })
                    }
                  />
                  <span>I acknowledge AI insights are non-diagnostic skincare guidance.</span>
                </label>

                <label className="checkbox-field" htmlFor="priv-product-updates">
                  <input
                    id="priv-product-updates"
                    type="checkbox"
                    checked={privacy.productUpdates}
                    onChange={(e) =>
                      setPrivacy({ ...privacy, productUpdates: e.target.checked })
                    }
                  />
                  <span>Receive optional Radiant Skincare feature updates.</span>
                </label>

                <label className="checkbox-field" htmlFor="priv-marketing">
                  <input
                    id="priv-marketing"
                    type="checkbox"
                    checked={privacy.marketingEmails}
                    onChange={(e) =>
                      setPrivacy({ ...privacy, marketingEmails: e.target.checked })
                    }
                  />
                  <span>Receive optional skincare &amp; haircare educational digests.</span>
                </label>

                <button type="submit" className="btn btn-secondary" disabled={savingPrivacy}>
                  {savingPrivacy ? 'Saving…' : 'Save Privacy Settings'}
                </button>
              </form>

              <hr className="divider" />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleExportData}
                  disabled={exportingData}
                >
                  {exportingData ? 'Preparing Export…' : 'Download My Data (JSON)'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLogoutAllDevices}
                >
                  Sign out from all devices
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setShowDeleteConfirm((prev) => !prev)}
                >
                  Delete My Account
                </button>
              </div>

              {showDeleteConfirm && (
                <form
                  onSubmit={handleDeleteAccount}
                  style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--color-error-border)',
                    background: 'var(--color-error-bg)',
                  }}
                >
                  <p style={{ marginTop: 0, fontSize: '0.9rem', color: 'var(--color-error)' }}>
                    <strong>Permanent action:</strong> Deleting your account removes your profile,
                    screening history, plans, routines, shelf items, journal entries, and assistant
                    conversations. Export your data first if you want a copy.
                  </p>
                  <label htmlFor="delete-account-password" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                    Confirm with your current password
                  </label>
                  <input
                    id="delete-account-password"
                    type="password"
                    className="form-input"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem' }}>
                    <button
                      type="submit"
                      className="btn btn-danger btn-sm"
                      disabled={deletingAccount}
                    >
                      {deletingAccount ? 'Deleting…' : 'Permanently Delete Account'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeletePassword('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
