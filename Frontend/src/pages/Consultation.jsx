import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { scheduleConsultation } from '../services/api';
import './Consultation.css';

const Consultation = () => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const dateTime = `${date}T${time}`;
      const res = await scheduleConsultation({ dateTime });
      const doctor = res.data.doctor;
      toast.success(`Consultation booked with Dr. ${doctor.name}`);
      navigate(`/chat/${doctor.name}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="consultation-booking-page">
      <div className="page-shell">
        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Doctor consultation
          </span>
          <h1>Schedule a Doctor Consultation</h1>
          <p>
            Pick a date and time that suits you. We will connect you with an available doctor for a
            private chat about your skin concerns.
          </p>
        </header>

        <div className="booking-layout">
          <div className="card booking-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Book your appointment</h2>
                <p className="card-subtitle">
                  Choose your preferred date and time. Fields marked as required must be filled.
                </p>
              </div>
              <span className="card-icon" aria-hidden="true">
                <Icon name="calendar" size={22} />
              </span>
            </div>

            {error && (
              <div className="alert alert-error booking-alert" role="alert">
                <span className="alert-icon" aria-hidden="true">
                  <Icon name="alert" size={17} />
                </span>
                <span>{error}</span>
              </div>
            )}

            <form className="booking-form" onSubmit={handleSubmit}>
              <div className="booking-fields">
                <div className="form-field">
                  <label className="form-label" htmlFor="consultation-date">
                    Date
                  </label>
                  <input
                    id="consultation-date"
                    type="date"
                    className="form-input"
                    value={date}
                    min={today}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="consultation-time">
                    Time
                  </label>
                  <input
                    id="consultation-time"
                    type="time"
                    className="form-input"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> Scheduling…
                  </>
                ) : (
                  'Schedule consultation'
                )}
              </button>
            </form>
          </div>

          <aside className="booking-aside" aria-label="What to expect">
            <div className="card booking-aside-card">
              <span className="icon-badge" aria-hidden="true">
                <Icon name="chat" size={22} />
              </span>
              <h2 className="card-title">What to expect</h2>
              <ul className="booking-list">
                <li>A doctor is matched to your booking automatically.</li>
                <li>You will be taken to a private chat room after booking.</li>
                <li>Share your symptoms, photos and questions with the doctor.</li>
              </ul>
            </div>
            <div className="card booking-help">
              <h2 className="card-title">Prefer to explore first?</h2>
              <p className="card-subtitle">
                Try the AI consultation or review your dashboard insights before speaking with a
                doctor.
              </p>
              <div className="booking-links">
                <Link to="/ai-consultation" className="btn btn-secondary btn-sm">
                  AI consultation
                </Link>
                <Link to="/dashboard" className="btn btn-ghost btn-sm">
                  My dashboard
                </Link>
              </div>
            </div>
          </aside>
        </div>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            For urgent medical concerns, please contact your local healthcare provider or emergency
            services directly.
          </span>
        </p>
      </div>
    </div>
  );
};

export default Consultation;
