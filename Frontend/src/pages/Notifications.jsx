import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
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
  const [updatingId, setUpdatingId] = useState(null);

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
    if (updatingId) return;
    setUpdatingId(String(id));
    try {
      await updateNotificationStatus(id, status);
      setItems((prev) => prev.map((n) => (String(n._id || n.id) === String(id) ? { ...n, status } : n)));
      toast.success(status === 'read' ? 'Notification marked as read.' : 'Notification dismissed.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update notification.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="dashboard-page rh-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Notifications' },
          ]}
          eyebrow="In-App Notifications"
          title="Notifications & Reminders"
          subtitle="Review due routine, wash-day, and product expiry reminders saved in your account."
          actions={
            <>
              <button type="button" className="btn btn-primary btn-sm" disabled={syncing} onClick={handleSync}>
                {syncing ? 'Syncing…' : 'Check Due Reminders'}
              </button>
              <Link to="/planner" className="btn btn-secondary btn-sm">
                Open Planner
              </Link>
              <Link to="/routines?tab=reminders" className="btn btn-secondary btn-sm">
                Reminder Preferences
              </Link>
            </>
          }
        />

        {loading && (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" /> Loading notifications…
          </div>
        )}
        {error && <div className="card" role="alert">{error}</div>}

        {!loading && !error && items.length === 0 && (
          <div className="rh-empty">
            <h2>No notifications right now</h2>
            <p>
              Schedule a routine in Routine Studio or configure in-app reminders in Personal Care Planner to stay on
              track.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.6rem' }}>
              <Link to="/routines" className="btn btn-primary btn-sm">Routine Studio</Link>
              <Link to="/planner" className="btn btn-secondary btn-sm">Personal Care Planner</Link>
            </div>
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
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={updatingId === String(id)}
                        onClick={() => handleUpdate(id, 'read')}
                      >
                        <Icon name="checkCircle" size={14} /> {updatingId === String(id) ? 'Updating…' : 'Mark Read'}
                      </button>
                    )}
                    {n.status !== 'dismissed' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={updatingId === String(id)}
                        onClick={() => handleUpdate(id, 'dismissed')}
                      >
                        {updatingId === String(id) ? 'Updating…' : 'Dismiss'}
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
