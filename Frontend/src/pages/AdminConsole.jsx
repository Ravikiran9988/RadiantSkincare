import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import ActionDialogModal from '../components/ui/ActionDialogModal.jsx';
import CmsManagementPanel from '../components/admin/CmsManagementPanel.jsx';
import {
  getAdminDashboard,
  getMyAdminPermissions,
  listAdminUsers,
  reactivateOrdinaryUser,
  suspendOrdinaryUser,
} from '../services/api.js';
import './RoutineHub.css';

const TABS = [
  { id: 'dashboard', label: 'Admin Dashboard', icon: 'chart' },
  { id: 'users', label: 'User Management', icon: 'user' },
  { id: 'content', label: 'CMS Content', icon: 'clipboard', perm: 'admin.content.view' },
  { id: 'products', label: 'Products', icon: 'bottle', perm: 'admin.products.view' },
  { id: 'ingredients', label: 'Ingredients', icon: 'leaf', perm: 'admin.ingredients.view' },
  { id: 'analytics', label: 'Analytics', icon: 'chart', perm: 'admin.analytics.view' },
  { id: 'profile', label: 'My Admin Profile', icon: 'shield' },
];

function AdminConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authError, setAuthError] = useState('');
  const [account, setAccount] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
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

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await listAdminUsers({ q: search.trim() || undefined, status: statusFilter });
      setUsers(data?.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users.');
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadIdentity();
  }, [loadIdentity]);

  useEffect(() => {
    if (authError || !account) return;
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'users') loadUsers();
  }, [activeTab, authError, account, loadDashboard, loadUsers]);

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
      }
      setActionDialog(null);
      loadUsers();
      loadDashboard();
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
                <div className="rh-stat-label">Ordinary Users</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.activeUsers ?? 0}</div>
                <div className="rh-stat-label">Active Users</div>
              </div>
              <div className="rh-stat">
                <div className="rh-stat-val">{dashboard.summary?.suspendedUsers ?? 0}</div>
                <div className="rh-stat-label">Suspended Users</div>
              </div>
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="form-select rh-filter-select"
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

        {['content', 'products', 'ingredients', 'analytics'].includes(activeTab) && (
          <CmsManagementPanel mode={activeTab} isSuperAdmin={account?.role === 'super_admin'} />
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
        mode={actionDialog?.type === 'suspend' ? 'prompt' : 'confirm'}
        title={actionDialog?.type === 'suspend' ? 'Suspend user account' : 'Reactivate user account'}
        message={
          actionDialog?.type === 'suspend'
            ? `Suspending ${actionDialog?.user?.displayName || actionDialog?.user?.username || 'this user'} revokes their active sessions.`
            : `Restore active access for ${actionDialog?.user?.displayName || actionDialog?.user?.username || 'this user'}?`
        }
        inputLabel="Required suspension reason"
        inputPlaceholder="Provide a clear operational reason..."
        required={actionDialog?.type === 'suspend'}
        requiredMessage="A suspension reason is required for audit logging."
        confirmLabel={actionDialog?.type === 'suspend' ? 'Suspend User' : 'Reactivate User'}
        variant={actionDialog?.type === 'suspend' ? 'danger' : 'primary'}
        busy={actionBusy}
      />
    </div>
  );
}

export default AdminConsole;
