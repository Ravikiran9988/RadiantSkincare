import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import {
  listNotifications,
  syncRemindersNow,
  updateNotificationStatus,
} from '../services/api.js';
import './RoutineHub.css';

function Notifications() {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await listNotifications();
      setItems(Array.isArray(data?.items) ? data.items : Array.isArray(data?.notifications) ? data.notifications : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncRemindersNow();
      toast.success('Synced due in-app reminders.');
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not sync reminders.');
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdate = async (id, status) => {
    try {
      await updateNotificationStatus(id, status);
      setItems((prev) => prev.map((n) => (String(n._id || n.id) === String(id) ? { ...n, status } : n)));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update notification.');
    }
  };

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/dashboard' },
              { label: 'Notifications' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.65rem' }}>
            <BrandSparkle size={14} /> In-App Notifications
          </div>
          <h1>Notifications &amp; Reminders</h1>
          <p>
            Review due routine, wash-day, and expiry reminders persisted in your account. External email, SMS, and push
            notifications are not currently enabled.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.85rem' }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={syncing} onClick={handleSync}>
              {syncing ? 'Syncing…' : 'Check Due Reminders'}
            </button>
            <Link to="/planner" className="btn btn-secondary btn-sm">
              Open Planner
            </Link>
            <Link to="/routines?tab=reminders" className="btn btn-secondary btn-sm">
              Reminder Preferences
            </Link>
          </div>
        </div>
      </header>

      <div className="rh-shell" style={{ paddingBottom: '3.5rem' }}>
        {loading && <div className="rh-card">Loading notifications…</div>}
        {error && <div className="rh-card" role="alert">{error}</div>}

        {!loading && !error && items.length === 0 && (
          <div className="rh-card" style={{ display: 'grid', gap: '0.5rem' }}>
            <strong>No notifications right now</strong>
            <p className="rh-muted" style={{ margin: 0 }}>
              Schedule a routine in <Link to="/routines">Routine Studio</Link> or configure in-app reminders in{' '}
              <Link to="/planner">Personal Care Planner</Link>.
            </p>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {items.map((n) => {
              const id = n._id || n.id;
              return (
                <article key={id} className="rh-card" style={{ display: 'grid', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <strong>{n.title || 'Reminder'}</strong>
                    <span className="rh-badge">{n.status || 'pending'}</span>
                  </div>
                  {n.message && <p className="rh-muted" style={{ margin: 0 }}>{n.message}</p>}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {n.status !== 'read' && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleUpdate(id, 'read')}>
                        <Icon name="checkCircle" size={14} /> Mark Read
                      </button>
                    )}
                    {n.status !== 'dismissed' && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleUpdate(id, 'dismissed')}>
                        Dismiss
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
