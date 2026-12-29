import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import ActionDialogModal from '../components/ui/ActionDialogModal.jsx';
import CmsManagementPanel from '../components/admin/CmsManagementPanel.jsx';
import {
  getMyAdminPermissions,
  getRolesAndPermissions,
  getSuperAdminDashboard,
  listAuditLogs,
  listSuperAdmins,
  provisionAdminAccount,
  reactivateAdminAccount,
  suspendAdminAccount,
  updateAdminPermissions,
} from '../services/api.js';
import './RoutineHub.css';

const TABS = [
  { id: 'dashboard', label: 'Super-admin Dashboard', icon: 'chart' },
  { id: 'admins', label: 'Admin Management', icon: 'user' },
  { id: 'roles', label: 'Roles & Permissions', icon: 'shield' },
  { id: 'content', label: 'CMS Content', icon: 'clipboard' },
  { id: 'products', label: 'Products', icon: 'bottle' },
  { id: 'ingredients', label: 'Ingredients', icon: 'leaf' },
  { id: 'achievements', label: 'Achievements', icon: 'sparkle' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'audit', label: 'Audit Explorer', icon: 'history' },
  { id: 'settings', label: 'Platform Settings', icon: 'settings' },
  { id: 'profile', label: 'My Profile', icon: 'lock' },
];

function SuperAdminConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authError, setAuthError] = useState('');
  const [account, setAccount] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [rolesData, setRolesData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [newAdmin, setNewAdmin] = useState({ username: '', email: '' });
  const [creating, setCreating] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspending, setSuspending] = useState(false);

  const loadIdentity = useCallback(async () => {
    try {
      const { data } = await getMyAdminPermissions();
      if (data?.account?.role !== 'super_admin') {
        setAuthError('Forbidden: Super-admin control plane requires the super_admin role.');
        return;
      }
      setAccount(data.account);
      setAuthError('');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Access denied: Super-admin privileges required.');
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const { data } = await getSuperAdminDashboard();
      setDashboard(data || null);
    } catch (err) {
      if (err.response?.status === 403) setAuthError(err.response?.data?.message || 'Forbidden');
    }
  }, []);

  const loadAdmins = useCallback(async () => {
    try {
      const [aRes, rRes] = await Promise.all([listSuperAdmins(), getRolesAndPermissions()]);
      setAdmins(aRes.data?.items || []);
      setRolesData(rRes.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load administrative accounts.');
    }
  }, []);

  const loadAudit = useCallback(async () => {
    try {
      const { data } = await listAuditLogs({ limit: 40 });
      setAuditLogs(data?.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load audit logs.');
    }
  }, []);

  useEffect(() => {
    loadIdentity();
  }, [loadIdentity]);

  useEffect(() => {
    if (authError || !account) return;
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'admins' || activeTab === 'roles') loadAdmins();
    if (activeTab === 'audit') loadAudit();
  }, [activeTab, authError, account, loadDashboard, loadAdmins, loadAudit]);

  const handleProvisionAdmin = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await provisionAdminAccount(newAdmin);
      toast.success(`Admin provisioned (${data?.inviteEmailStatus}).`);
      setNewAdmin({ username: '', email: '' });
      loadAdmins();
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to provision admin.');
    } finally {
      setCreating(false);
    }
  };

  const togglePerm = async (adminObj, perm) => {
    const current = adminObj.adminPermissions || [];
    const next = current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm];
    try {
      await updateAdminPermissions(adminObj.id, next);
      toast.success('Permissions updated and audited.');
      loadAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update permissions.');
    }
  };

  if (authError) {
    return (
      <div className="dashboard-page rh-page">
        <div className="dashboard-container">
          <section className="card">
            <div className="rh-notice rh-notice--error" role="alert">
              <Icon name="lock" size={20} />
              <span>{authError}</span>
            </div>
            <div>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">Return to Dashboard</Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page rh-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="admin"
          breadcrumbs={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Super-admin Console' },
          ]}
          eyebrow="Super-admin Control Plane"
          title="Super-admin Governance, RBAC & Audit Console"
          subtitle="Manage Admin provisioning, delegated permissions, account suspensions, platform settings, and immutable audit events."
        />

        <div className="rh-tabs" role="tablist" aria-label="Super-admin sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`rh-tab-btn${activeTab === t.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && dashboard && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>Platform Overview</h2>
            <div className="rh-stats">
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.totalUsers ?? 0}</div>
                <div className="rh-stat-label">Ordinary Users</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.adminCount ?? 0}</div>
                <div className="rh-stat-label">Admin Accounts</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.superAdminCount ?? 0}</div>
                <div className="rh-stat-label">Super-admins</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.suspendedAdmins ?? 0}</div>
                <div className="rh-stat-label">Suspended Admins</div>
              </div>
            </div>
            <h3>Recent Privileged Activity</h3>
            {(dashboard.recentAudit || []).length === 0 ? (
              <p className="rh-muted">No privileged audit events recorded yet.</p>
            ) : (
              <div className="rh-stack">
                {dashboard.recentAudit.map((ev) => (
                  <div key={ev._id || ev.id} className="rh-step-row">
                    <div>
                      <strong>{ev.eventType}</strong> ({ev.result})
                      <div className="rh-muted">Actor role: {ev.actorRole} · {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : ''}</div>
                    </div>
                    <span className="rh-badge rh-badge--muted">{ev.targetResourceType}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'admins' && (
          <div>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Provision New Admin Account</h2>
              <p className="rh-muted">Creates an Admin with an unguessable temporary password hash and sends a password-reset OTP so they choose their own credentials securely.</p>
              <form onSubmit={handleProvisionAdmin} className="rh-form-grid">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Admin username"
                  required
                  value={newAdmin.username}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, username: e.target.value }))}
                />
                <input
                  type="email"
                  className="form-input"
                  placeholder="admin@example.com"
                  required
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={creating}>
                  {creating ? 'Provisioning…' : 'Provision Admin'}
                </button>
              </form>
            </section>

            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Administrative Accounts ({admins.length})</h2>
              <div className="rh-stack">
                {admins.map((a) => (
                  <div key={a.id} className="rh-card">
                    <div className="rh-card-head">
                      <div>
                        <strong>{a.displayName || a.username}</strong> · <span className="rh-muted">{a.email}</span>
                        <div className="rh-muted">Role: {a.role}</div>
                      </div>
                      <div className="rh-actions">
                        <span className={`rh-badge ${a.isSuspended ? 'rh-badge--error' : 'rh-badge--success'}`}>
                          {a.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                        {a.role === 'admin' && (
                          a.isSuspended ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={async () => { await reactivateAdminAccount(a.id); loadAdmins(); }}
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSuspendTarget(a)}
                            >
                              Suspend
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    {a.role === 'admin' && rolesData?.assignableAdminPermissions && (
                      <div className="rh-days-row">
                        {rolesData.assignableAdminPermissions.map((perm) => (
                          <button
                            key={perm}
                            type="button"
                            className="chip"
                            aria-pressed={(a.adminPermissions || []).includes(perm)}
                            onClick={() => togglePerm(a, perm)}
                          >
                            {perm}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'roles' && rolesData && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>Role &amp; Permission Registry</h2>
            <div className="rh-grid">
              {rolesData.roles.map((r) => (
                <article key={r.role} className="rh-card">
                  <h3 style={{ margin: 0 }}>{r.label} ({r.role})</h3>
                  <p className="rh-muted" style={{ margin: 0 }}>{r.description}</p>
                  <div className="rh-days-row">
                    {r.permissions.length === 0 ? (
                      <span className="rh-muted">No privileged permissions</span>
                    ) : (
                      r.permissions.map((p) => (
                        <span key={p} className="rh-badge rh-badge--info">{p}</span>
                      ))
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {['content', 'products', 'ingredients', 'achievements', 'analytics', 'settings'].includes(activeTab) && (
          <CmsManagementPanel mode={activeTab} isSuperAdmin={true} />
        )}

        {activeTab === 'audit' && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>Immutable Administrative Activity ({auditLogs.length})</h2>
            {auditLogs.length === 0 ? (
              <p className="rh-muted">No audit events recorded yet.</p>
            ) : (
              <div className="rh-stack">
                {auditLogs.map((ev) => (
                  <div key={ev._id || ev.id} className="rh-step-row">
                    <div>
                      <strong>{ev.eventType}</strong> · <span className="rh-badge rh-badge--muted">{ev.result}</span>
                      <div className="rh-muted">
                        Actor role: {ev.actorRole} · Target: {ev.targetResourceType} {ev.targetResourceId || ''}
                        {ev.reason ? ` · Reason: ${ev.reason}` : ''}
                      </div>
                    </div>
                    <span className="rh-muted">{ev.createdAt ? new Date(ev.createdAt).toLocaleString() : ''}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'profile' && account && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>My Super-admin Profile</h2>
            <p><strong>Name:</strong> {account.displayName || account.username}</p>
            <p><strong>Email:</strong> {account.email}</p>
            <p><strong>Role:</strong> <span className="rh-badge rh-badge--purple">{account.role}</span></p>
          </section>
        )}
      </div>

      <ActionDialogModal
        isOpen={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        mode="prompt"
        title="Suspend admin account"
        message={
          suspendTarget
            ? `Suspending Admin ${suspendTarget.displayName || suspendTarget.username} removes administrative access immediately.`
            : ''
        }
        inputLabel="Required suspension reason"
        inputPlaceholder="Enter audit reason..."
        required
        requiredMessage="Please enter a reason for suspending this Admin."
        confirmLabel="Suspend Admin"
        variant="danger"
        busy={suspending}
        onConfirm={async (reason) => {
          if (!suspendTarget) return;
          setSuspending(true);
          try {
            await suspendAdminAccount(suspendTarget.id, reason);
            toast.info('Admin suspended.');
            setSuspendTarget(null);
            loadAdmins();
          } catch (err) {
            toast.error(err.response?.data?.message || 'Could not suspend Admin.');
          } finally {
            setSuspending(false);
          }
        }}
      />
    </div>
  );
}

export default SuperAdminConsole;
