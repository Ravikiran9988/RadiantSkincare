import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './Profile.css';

function Profile() {
  const token = localStorage.getItem('token');

  const [profile, setProfile] = useState({ username: '', email: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setLoadingProfile(false);
        return;
      }

      try {
        const res = await fetch('http://localhost:5000/api/user/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (res.ok) {
          setProfile({
            username: data.username || '',
            email: data.email || '',
          });
        } else {
          toast.error(data.message || 'Failed to fetch profile');
        }
      } catch (err) {
        console.error('Fetch error:', err.message);
        toast.error('Error fetching profile');
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    if (!profile.username.trim() || !profile.email.trim()) {
      toast.error('Please fill in both username and email.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch('http://localhost:5000/api/user/update-profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Profile updated successfully');
        window.dispatchEvent(new Event('profileUpdated'));
      } else {
        toast.error(data.message || 'Profile update failed');
      }
    } catch (err) {
      console.error('Update error:', err.message);
      toast.error('Error updating profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error('Please enter your current and new password.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('http://localhost:5000/api/user/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(passwords),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Password changed successfully');
        setPasswords({ currentPassword: '', newPassword: '' });
      } else {
        toast.error(data.message || 'Password change failed');
      }
    } catch (err) {
      console.error('Password error:', err.message);
      toast.error('Error changing password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <header className="profile-header">
          <Link to="/dashboard" className="back-link">
            <Icon name="arrowLeft" size={16} /> Back to Dashboard
          </Link>
          <span className="eyebrow">
            <BrandSparkle size={13} /> Account
          </span>
          <h1>My Profile</h1>
          <p>Update your personal details and keep your account secure.</p>
        </header>

        {loadingProfile ? (
          <div className="card profile-card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading your profile…
          </div>
        ) : (
          <div className="profile-grid">
            <section className="card profile-card profile-section" aria-labelledby="profile-info-title">
              <div className="card-header">
                <div>
                  <h2 id="profile-info-title" className="card-title">
                    Update Information
                  </h2>
                  <p className="card-subtitle">Your name and email used across Radiant Skincare.</p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="user" size={22} />
                </span>
              </div>

              <form className="profile-form" onSubmit={updateProfile}>
                <div className="form-field">
                  <label className="form-label" htmlFor="profile-username">
                    Username
                  </label>
                  <input
                    id="profile-username"
                    type="text"
                    name="username"
                    className="form-input"
                    value={profile.username}
                    onChange={handleProfileChange}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="profile-email">
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    className="form-input"
                    value={profile.email}
                    onChange={handleProfileChange}
                    autoComplete="email"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Saving…
                    </>
                  ) : (
                    'Update Profile'
                  )}
                </button>
              </form>
            </section>

            <section
              className="card profile-card password-section"
              aria-labelledby="profile-password-title"
            >
              <div className="card-header">
                <div>
                  <h2 id="profile-password-title" className="card-title">
                    Change Password
                  </h2>
                  <p className="card-subtitle">Choose a strong password you do not use elsewhere.</p>
                </div>
                <span className="card-icon card-icon--pink" aria-hidden="true">
                  <Icon name="lock" size={22} />
                </span>
              </div>

              <form className="profile-form" onSubmit={changePassword}>
                <div className="form-field">
                  <label className="form-label" htmlFor="current-password">
                    Current password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    name="currentPassword"
                    className="form-input"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="new-password">
                    New password
                  </label>
                  <div className="password-field">
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      name="newPassword"
                      className="form-input"
                      value={passwords.newPassword}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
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

                <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                  {savingPassword ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Updating…
                    </>
                  ) : (
                    'Change Password'
                  )}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
