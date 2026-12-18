import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import './DoctorDashboard.css';

const DoctorDashboard = () => {
  const [doctor, setDoctor] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('doctorToken');
    if (!token) {
      navigate('/doctor-login');
      return undefined;
    }

    let cancelled = false;

    const fetchDoctorData = async () => {
      const res = await fetch('http://localhost:5000/api/doctor/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch doctor profile');
      return res.json();
    };

    const fetchConsultations = async () => {
      const res = await fetch('http://localhost:5000/api/doctor/consultations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch consultations');
      return res.json();
    };

    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [doctorData, consultationData] = await Promise.all([
          fetchDoctorData(),
          fetchConsultations(),
        ]);
        if (cancelled) return;
        setDoctor(doctorData);
        setConsultations(Array.isArray(consultationData) ? consultationData : []);
      } catch (err) {
        console.error('Error loading doctor dashboard:', err);
        if (!cancelled) {
          setError('We could not load your dashboard right now. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [navigate, reloadKey]);

  const doctorName = doctor?.name || localStorage.getItem('doctorName') || 'Doctor';
  const initial = doctorName.charAt(0).toUpperCase();
  const languages = Array.isArray(doctor?.languages) ? doctor.languages : [];

  return (
    <div className="doctor-dashboard-page">
      <div className="doctor-dashboard-container">
        <header className="doctor-hero">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Doctor workspace
            </span>
            <h1>Welcome to Your Dashboard, Dr. {doctorName}</h1>
            <p>Review your profile and connect with patients in upcoming consultations.</p>
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            <Icon name="arrowLeft" size={15} /> Back to home
          </Link>
        </header>

        {error && (
          <div className="alert alert-error doctor-alert" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={17} />
            </span>
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading your dashboard…
          </div>
        ) : (
          <>
            {doctor && (
              <section className="card doctor-profile" aria-labelledby="doctor-profile-title">
                <div className="doctor-avatar-container">
                  {doctor.avatar ? (
                    <img src={doctor.avatar} alt="" className="doctor-avatar" />
                  ) : (
                    <span className="doctor-avatar doctor-avatar--fallback" aria-hidden="true">
                      {initial}
                    </span>
                  )}
                </div>

                <div className="doctor-details">
                  <span className="eyebrow">
                    <BrandSparkle size={12} /> Your profile
                  </span>
                  <h2 id="doctor-profile-title">{doctor.name}</h2>

                  <div className="doctor-meta">
                    <span className="badge badge-purple">
                      {doctor.specialization || doctor.specialty || 'Dermatology'}
                    </span>
                    {doctor.experience && (
                      <span className="badge badge-pink">{doctor.experience} years experience</span>
                    )}
                  </div>

                  <dl className="doctor-info-grid">
                    <div>
                      <dt>Email</dt>
                      <dd>{doctor.email || '—'}</dd>
                    </div>
                    <div>
                      <dt>Experience</dt>
                      <dd>{doctor.experience ? `${doctor.experience} years` : '—'}</dd>
                    </div>
                    <div>
                      <dt>Languages</dt>
                      <dd>{languages.length ? languages.join(', ') : '—'}</dd>
                    </div>
                  </dl>
                </div>
              </section>
            )}

            <section className="card consultations-section" aria-labelledby="consultations-title">
              <div className="card-header">
                <div>
                  <h2 id="consultations-title" className="card-title">
                    Upcoming Consultations
                  </h2>
                  <p className="card-subtitle">
                    {consultations.length
                      ? `${consultations.length} consultation${
                          consultations.length === 1 ? '' : 's'
                        } scheduled`
                      : 'Your patient chats will appear here.'}
                  </p>
                </div>
                <span className="card-icon" aria-hidden="true">
                  <Icon name="chat" size={22} />
                </span>
              </div>

              {consultations.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Icon name="calendar" size={20} />
                  </span>
                  <span>
                    <strong>No consultations scheduled at the moment.</strong> When a patient books
                    a consultation with you, it will show up here.
                  </span>
                </div>
              ) : (
                <ul className="consultation-list">
                  {consultations.map((c) => {
                    const patientName =
                      c.userName || c.userId?.name || c.userId?.email || 'Patient';
                    const concern = c.concern || 'General skin consultation';
                    const parsedDate = c.date ? new Date(c.date) : null;
                    const dateLabel =
                      parsedDate && !Number.isNaN(parsedDate.getTime())
                        ? parsedDate.toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : 'Date to be confirmed';

                    return (
                      <li key={c._id} className="consultation-item">
                        <span className="consultation-avatar" aria-hidden="true">
                          {patientName.charAt(0).toUpperCase()}
                        </span>
                        <div className="consultation-info">
                          <p className="consultation-patient">{patientName}</p>
                          <p className="consultation-concern">{concern}</p>
                          <p className="consultation-date">
                            <Icon name="calendar" size={13} /> {dateLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/chat/${c._id}`)}
                          className="btn btn-primary btn-sm chat-btn"
                        >
                          Start Chat <Icon name="arrowRight" size={15} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
