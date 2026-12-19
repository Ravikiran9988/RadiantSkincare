import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  getReminderPreferences,
  getRoutineHistory,
  listNotifications,
  saveReminderPreferences,
  syncRemindersNow,
  updateNotificationStatus,
} from '../../services/api.js';

const CATEGORY_LABELS = {
  morning_skincare: 'Morning Skincare',
  evening_skincare: 'Evening Skincare',
  hair_wash: 'Hair Wash',
  hair_treatment: 'Hair Treatment / Mask',
  product_application: 'Product Application',
  patch_test: 'Patch-Test Follow-up',
  product_expiry: 'Product Expiry / PAO',
  custom: 'Custom Reminders',
};

function RemindersHistoryTab() {
  const [prefs, setPrefs] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [history, setHistory] = useState(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [prefRes, notifRes, histRes] = await Promise.all([
        getReminderPreferences(),
        listNotifications(),
        getRoutineHistory(),
      ]);
      setPrefs(prefRes.data?.preferences || null);
      setNotifications(notifRes.data?.items || []);
      setHistory(histRes.data || null);
    } catch {
      toast.error('Unable to load reminders and history.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    if (!prefs) return;
    setSaving(true);
    try {
      const { data } = await saveReminderPreferences({
        timezone: prefs.timezone,
        globalPaused: prefs.globalPaused,
        expiryLeadDays: Number(prefs.expiryLeadDays),
        categorySettings: prefs.categorySettings,
      });
      setPrefs(data?.preferences || prefs);
      toast.success('Reminder preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await syncRemindersNow();
      toast.info(`Synced reminders (${data?.createdCount ?? 0} new notification(s)).`);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to sync reminders.');
    } finally {
      setSyncing(false);
    }
  };

  const handleNotif = async (id, status) => {
    try {
      await updateNotificationStatus(id, status, status === 'snoozed' ? 60 : undefined);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update notification.');
    }
  };

  return (
    <div>
      {prefs && (
        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ marginTop: 0 }}>Reminder Preferences &amp; Timezone</h2>
              <p>In-app notifications work reliably without external providers. Email delivery is disabled until a provider is confirmed.</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" disabled={syncing} onClick={handleSync}>
              {syncing ? 'Syncing…' : 'Sync Due Reminders'}
            </button>
          </div>

          <form onSubmit={handleSavePrefs}>
            <div className="rh-form-grid">
              <div className="rh-field">
                <label htmlFor="rem-tz">IANA Timezone</label>
                <input
                  id="rem-tz"
                  type="text"
                  className="form-input"
                  value={prefs.timezone || 'UTC'}
                  onChange={(e) => setPrefs((p) => ({ ...p, timezone: e.target.value }))}
                  placeholder="e.g., Asia/Kolkata, America/New_York"
                />
              </div>
              <div className="rh-field">
                <label htmlFor="rem-lead">Expiry Lead Days (1–180)</label>
                <input
                  id="rem-lead"
                  type="number"
                  min={1}
                  max={180}
                  className="form-input"
                  value={prefs.expiryLeadDays ?? 30}
                  onChange={(e) => setPrefs((p) => ({ ...p, expiryLeadDays: e.target.value }))}
                />
              </div>
              <div className="rh-field" style={{ justifyContent: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs.globalPaused)}
                    onChange={(e) => setPrefs((p) => ({ ...p, globalPaused: e.target.checked }))}
                  />
                  Pause all reminders
                </label>
              </div>
            </div>

            <div className="rh-days-row" style={{ marginBottom: '1rem' }}>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <label key={key} className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={prefs.categorySettings?.[key] !== false}
                    onChange={(e) =>
                      setPrefs((p) => ({
                        ...p,
                        categorySettings: { ...(p.categorySettings || {}), [key]: e.target.checked },
                      }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>

            <button type="submit" className="btn btn-secondary btn-sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Preferences'}
            </button>
          </form>
        </section>
      )}

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>In-App Notifications ({notifications.length})</h2>
        {notifications.length === 0 ? (
          <p className="rh-muted">No notifications right now. Click &ldquo;Sync Due Reminders&rdquo; to check active schedules, expiring items, and patch tests.</p>
        ) : (
          <div className="rh-stack">
            {notifications.map((n) => (
              <div key={n.id} className="rh-step-row">
                <div>
                  <div style={{ fontWeight: 600 }}>{n.title}</div>
                  <div className="rh-muted">{n.message}</div>
                </div>
                <div className="rh-actions">
                  <span className={`rh-badge ${n.status === 'unread' ? 'rh-badge--purple' : 'rh-badge--muted'}`}>
                    {n.status}
                  </span>
                  {n.status !== 'read' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNotif(n.id, 'read')}>Read</button>
                  )}
                  {n.status !== 'snoozed' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNotif(n.id, 'snoozed')}>Snooze 1h</button>
                  )}
                  {n.status !== 'dismissed' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNotif(n.id, 'dismissed')}>Dismiss</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {history && (
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>Routine History (Last 30 Days)</h2>
          <p className="rh-muted">{history.summary?.note}</p>
          <div className="rh-stats">
            <div className="rh-stat">
              <div className="rh-stat-val">{history.summary?.last7Days?.completed ?? 0}</div>
              <div className="rh-stat-label">Completed (7d)</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{history.summary?.last7Days?.skipped ?? 0}</div>
              <div className="rh-stat-label">Skipped (7d)</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{history.summary?.last30Days?.completed ?? 0}</div>
              <div className="rh-stat-label">Completed (30d)</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{history.summary?.last30Days?.skipped ?? 0}</div>
              <div className="rh-stat-label">Skipped (30d)</div>
            </div>
          </div>
          {history.items?.length > 0 && (
            <div className="rh-stack">
              {history.items.slice(0, 15).map((item) => (
                <div key={item.id} className="rh-step-row">
                  <div>
                    <strong>{item.routineName}</strong> · <span className="rh-muted">{item.dateKey}</span>
                    {item.reason && <div className="rh-muted">Reason: {item.reason}</div>}
                  </div>
                  <span className={`rh-badge ${item.status === 'completed' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default RemindersHistoryTab;
