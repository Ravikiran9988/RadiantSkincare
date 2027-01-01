import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import ActionDialogModal from '../components/ui/ActionDialogModal.jsx';
import CmsManagementPanel from '../components/admin/CmsManagementPanel.jsx';
import {
  getAdminDashboard,
  getAdminGovernanceDashboard,
  getMyAdminPermissions,
  getRolesAndPermissions,
  listAdminUsers,
  listAdmins,
  listAuditLogs,
  provisionAdminAccount,
  reactivateAdminAccount,
  reactivateOrdinaryUser,
  suspendAdminAccount,
  suspendOrdinaryUser,
  updateAdminPermissions,
} from '../services/api.js';
import './RoutineHub.css';

const TABS = [
  { id: 'dashboard', label: 'Admin Dashboard', icon: 'chart' },
  { id: 'users', label: 'User Management', icon: 'user', perm: 'admin.users.view' },
  { id: 'admins', label: 'Admin Accounts', icon: 'user', perm: 'admin.admins.manage' },
  { id: 'roles', label: 'Roles & Permissions', icon: 'shield', perm: 'admin.roles.view' },
  { id: 'content', label: 'CMS Content', icon: 'clipboard', perm: 'admin.content.view' },
  { id: 'collections', label: 'Collections', icon: 'copy', perm: 'admin.content.view' },
  { id: 'learning', label: 'Learning Hub', icon: 'bulb', perm: 'admin.content.view' },
  { id: 'products', label: 'Products', icon: 'bottle', perm: 'admin.products.view' },
  { id: 'ingredients', label: 'Ingredients', icon: 'leaf', perm: 'admin.ingredients.view' },
  { id: 'challenges', label: 'Challenges', icon: 'checkCircle', perm: 'admin.challenges.manage' },
  { id: 'achievements', label: 'Achievements', icon: 'sparkle', perm: 'admin.content.view' },
  { id: 'analytics', label: 'Analytics & Ops', icon: 'chart', perm: 'admin.analytics.view' },
  { id: 'audit', label: 'Audit Explorer', icon: 'history', perm: 'admin.audit.view' },
  { id: 'settings', label: 'Platform Settings', icon: 'settings', perm: 'admin.settings.manage' },
  { id: 'profile', label: 'My Admin Profile', icon: 'shield' },
];

function AdminConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authError, setAuthError] = useState('');
  const [account, setAccount] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [govDashboard, setGovDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [rolesData, setRolesData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newAdmin, setNewAdmin] = useState({ username: '', email: '' });
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [actionDialog, setActionDialog] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadIdentity = useCallback(async () => {
    try {
      const { data } = await getMyAdminPermissions();
      setAccount(data?.account || null);
      setPermissions(data?.effectivePermissions || []);
      setAuthError('');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Access denied: Admin privileges required.');
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const { data } = await getAdminDashboard();
      setDashboard(data || null);
    } catch (err) {
      if (err.response?.status === 403) setAuthError(err.response?.data?.message || 'Forbidden');
    }
  }, []);

  const loadGovernanceSummary = useCallback(async () => {
    if (!permissions.includes('admin.admins.manage')) return;
    try {
      const { data } = await getAdminGovernanceDashboard();
      setGovDashboard(data || null);
    } catch {
      setGovDashboard(null);
    }
  }, [permissions]);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await listAdminUsers({ q: search.trim() || undefined, status: statusFilter });
      setUsers(data?.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users.');
    }
  }, [search, statusFilter]);

  const loadAdminsAndRoles = useCallback(async () => {
    try {
      const requests = [];
      if (permissions.includes('admin.admins.manage')) requests.push(listAdmins());
      else requests.push(Promise.resolve({ data: { items: [] } }));
      if (permissions.includes('admin.roles.view')) requests.push(getRolesAndPermissions());
      else requests.push(Promise.resolve({ data: null }));
      const [aRes, rRes] = await Promise.all(requests);
      setAdmins(aRes.data?.items || []);
      setRolesData(rRes.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load administrator accounts.');
    }
  }, [permissions]);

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
    if (activeTab === 'dashboard') {
      loadDashboard();
      loadGovernanceSummary();
    }
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'admins' || activeTab === 'roles') loadAdminsAndRoles();
    if (activeTab === 'audit') loadAudit();
  }, [activeTab, authError, account, loadDashboard, loadGovernanceSummary, loadUsers, loadAdminsAndRoles, loadAudit]);

  const handleProvisionAdmin = async (e) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      const { data } = await provisionAdminAccount(newAdmin);
      toast.success(`Admin provisioned (${data?.inviteEmailStatus}).`);
      setNewAdmin({ username: '', email: '' });
      loadAdminsAndRoles();
      loadGovernanceSummary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to provision admin.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const toggleAdminPerm = async (adminObj, perm) => {
    const current = adminObj.adminPermissions || [];
    const next = current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm];
    try {
      await updateAdminPermissions(adminObj.id, next);
      toast.success('Permissions updated and audited.');
      loadAdminsAndRoles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update permissions.');
    }
  };

  const executeUserAction = async (reasonInput) => {
    if (!actionDialog) return;
    setActionBusy(true);
    try {
      if (actionDialog.type === 'suspend') {
        await suspendOrdinaryUser(actionDialog.user.id, reasonInput);
        toast.info('User suspended and active sessions revoked.');
      } else if (actionDialog.type === 'reactivate') {
        await reactivateOrdinaryUser(actionDialog.user.id, 'Reactivated via Admin console');
        toast.success('User reactivated.');
      } else if (actionDialog.type === 'suspend-admin') {
        await suspendAdminAccount(actionDialog.user.id, reasonInput);
        toast.info('Admin suspended and sessions revoked.');
      }
      setActionDialog(null);
      loadUsers();
      loadDashboard();
      if (permissions.includes('admin.admins.manage')) {
        loadAdminsAndRoles();
        loadGovernanceSummary();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action could not be completed.');
    } finally {
      setActionBusy(false);
    }
  };

  if (authError) {
    return (
      <div className="dashboard-page rh-page">
        <div className="dashboard-container">
          <section className="card">
            <h1 style={{ marginTop: 0 }}>Admin Access Restricted</h1>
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
            { label: 'Admin Console' },
          ]}
          eyebrow="Admin Workspace"
          title="Operational Admin Console"
          subtitle="Manage ordinary user accounts, curated catalog items, and educational content strictly within your delegated permissions."
        />

        <div className="rh-tabs" role="tablist" aria-label="Admin sections">
          {TABS.filter((t) => !t.perm || permissions.includes(t.perm)).map((t) => (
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
            <h2 style={{ marginTop: 0 }}>Operational Overview</h2>
            <div className="rh-stats">
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.totalUsers ?? 0}</div>
                <div className="rh-stat-label">Registered Users</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.activeUsers ?? 0}</div>
                <div className="rh-stat-label">Active Users</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.suspendedUsers ?? 0}</div>
                <div className="rh-stat-label">Suspended Users</div>
              </div>
              {govDashboard?.summary && (
                <div className="rh-stat">
                  <div className="rh-stat-val">{govDashboard.summary.adminCount ?? 0}</div>
                  <div className="rh-stat-label">Admin Accounts</div>
                </div>
              )}
            </div>
            <h3>Recently Registered Users</h3>
            <div className="rh-stack">
              {(dashboard.recentUsers || []).map((u) => (
                <div key={u.id} className="rh-step-row">
                  <div>
                    <strong>{u.displayName || u.username}</strong> ({u.email})
                    <div className="rh-muted">Joined: {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</div>
                  </div>
                  <span className={`rh-badge ${u.isSuspended ? 'rh-badge--error' : 'rh-badge--success'}`}>
                    {u.isSuspended ? 'Suspended' : 'Active'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'users' && (
          <section className="rh-panel">
            <div className="rh-header">
              <h2 style={{ margin: 0 }}>User Management ({users.length})</h2>
              <div className="rh-actions">
                <input
                  type="search"
                  className="form-input rh-filter-input"
                  placeholder="Search name or email..."
                  aria-label="Search users by name or email"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="form-select rh-filter-select"
                  aria-label="Filter users by account status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            {users.length === 0 ? (
              <p className="rh-muted">No ordinary users match your filter.</p>
            ) : (
              <div className="rh-stack">
                {users.map((u) => (
                  <div key={u.id} className="rh-step-row">
                    <div>
                      <strong>{u.displayName || u.username}</strong> · <span className="rh-muted">{u.email}</span>
                      <div className="rh-muted">
                        Role: {u.role} · Joined: {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        {u.suspensionReason ? ` · Reason: ${u.suspensionReason}` : ''}
                      </div>
                    </div>
                    <div className="rh-actions">
                      <span className={`rh-badge ${u.isSuspended ? 'rh-badge--error' : 'rh-badge--success'}`}>
                        {u.isSuspended ? 'Suspended' : 'Active'}
                      </span>
                      {u.isSuspended ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setActionDialog({ type: 'reactivate', user: u })}
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setActionDialog({ type: 'suspend', user: u })}
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'admins' && permissions.includes('admin.admins.manage') && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Provision New Admin Account</h2>
              <p className="rh-muted">Creates an Admin with an unguessable temporary password hash and sends a password-reset OTP so they set their own credentials securely.</p>
              <form onSubmit={handleProvisionAdmin} className="rh-form-grid">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Admin username"
                  aria-label="Admin username"
                  required
                  value={newAdmin.username}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, username: e.target.value }))}
                />
                <input
                  type="email"
                  className="form-input"
                  placeholder="admin@example.com"
                  aria-label="Admin email address"
                  required
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={creatingAdmin}>
                  {creatingAdmin ? 'Provisioning…' : 'Provision Admin'}
                </button>
              </form>
            </section>

            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Administrative Accounts ({admins.length})</h2>
              <div className="rh-stack">
                {admins.map((a) => {
                  const isGov = (a.adminPermissions || []).includes('admin.admins.manage');
                  return (
                    <div key={a.id} className="rh-card">
                      <div className="rh-card-head">
                        <div>
                          <strong>{a.displayName || a.username}</strong> · <span className="rh-muted">{a.email}</span>
                          <div className="rh-muted">Role: {a.role}{isGov ? ' · Governance permissions' : ''}</div>
                        </div>
                        <div className="rh-actions">
                          <span className={`rh-badge ${a.isSuspended ? 'rh-badge--error' : 'rh-badge--success'}`}>
                            {a.isSuspended ? 'Suspended' : 'Active'}
                          </span>
                          {!isGov && (
                            a.isSuspended ? (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={async () => { await reactivateAdminAccount(a.id); loadAdminsAndRoles(); }}
                              >
                                Reactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setActionDialog({ type: 'suspend-admin', user: a })}
                              >
                                Suspend
                              </button>
                            )
                          )}
                        </div>
                      </div>
                      {!isGov && permissions.includes('admin.permissions.manage') && rolesData?.assignableAdminPermissions && (
                        <div className="rh-days-row">
                          {rolesData.assignableAdminPermissions.map((perm) => (
                            <button
                              key={perm}
                              type="button"
                              className="chip"
                              aria-pressed={(a.adminPermissions || []).includes(perm)}
                              onClick={() => toggleAdminPerm(a, perm)}
                            >
                              {perm}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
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

        {['content', 'collections', 'learning', 'products', 'ingredients', 'challenges', 'achievements', 'analytics', 'settings'].includes(activeTab) && (
          <CmsManagementPanel mode={activeTab} canManageSettings={permissions.includes('admin.settings.manage')} />
        )}

        {activeTab === 'audit' && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>Administrative Activity ({auditLogs.length})</h2>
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
            <h2 style={{ marginTop: 0 }}>My Admin Profile</h2>
            <p><strong>Name:</strong> {account.displayName || account.username}</p>
            <p><strong>Email:</strong> {account.email}</p>
            <p><strong>Role:</strong> <span className="rh-badge rh-badge--purple">{account.role}</span></p>
            <h3>Effective Permissions</h3>
            <div className="rh-days-row">
              {permissions.map((perm) => (
                <span key={perm} className="rh-badge rh-badge--info">{perm}</span>
              ))}
            </div>
          </section>
        )}
      </div>

      <ActionDialogModal
        isOpen={Boolean(actionDialog)}
        onClose={() => setActionDialog(null)}
        onConfirm={executeUserAction}
        mode={actionDialog?.type === 'suspend' || actionDialog?.type === 'suspend-admin' ? 'prompt' : 'confirm'}
        title={
          actionDialog?.type === 'suspend-admin'
            ? 'Suspend admin account'
            : actionDialog?.type === 'suspend'
              ? 'Suspend user account'
              : 'Reactivate user account'
        }
        message={
          actionDialog?.type === 'suspend' || actionDialog?.type === 'suspend-admin'
            ? `Suspending ${actionDialog?.user?.displayName || actionDialog?.user?.username || 'this account'} revokes their active sessions.`
            : `Restore active access for ${actionDialog?.user?.displayName || actionDialog?.user?.username || 'this user'}?`
        }
        inputLabel="Required suspension reason"
        inputPlaceholder="Provide a clear operational reason..."
        required={actionDialog?.type === 'suspend' || actionDialog?.type === 'suspend-admin'}
        requiredMessage="A suspension reason is required for audit logging."
        confirmLabel={
          actionDialog?.type === 'suspend-admin'
            ? 'Suspend Admin'
            : actionDialog?.type === 'suspend'
              ? 'Suspend User'
              : 'Reactivate User'
        }
        variant={actionDialog?.type === 'suspend' || actionDialog?.type === 'suspend-admin' ? 'danger' : 'primary'}
        busy={actionBusy}
      />
    </div>
  );
}

export default AdminConsole;
