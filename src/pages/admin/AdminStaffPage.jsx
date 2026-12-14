import { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  CheckSquare,
  ClipboardList,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  UserCog,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { PERMISSION_CATALOG } from '../../config/constants';
import { logActivity } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

const STAFF_ASSIGNABLE = [
  { key: 'super_admin', label: 'Super Admin' },
  { key: 'store_manager', label: 'Store Manager' },
  { key: 'order_staff', label: 'Order / Fulfillment Staff' },
  { key: 'support_staff', label: 'Support Staff' },
];

const PRIORITY_STYLES = {
  low: 'bg-ivory-sand text-ink-secondary border-border-light',
  medium: 'bg-gold/15 text-gold-hover border-gold/40',
  high: 'bg-semantic-warning/15 text-semantic-warning border-semantic-warning/40',
  urgent: 'bg-semantic-error-bg text-semantic-error border-semantic-error/40',
};

const EMPTY_TASK = {
  title: '',
  description: '',
  assigned_to: '',
  priority: 'medium',
  entity_type: 'general',
  entity_id: '',
  due_at: '',
};

export default function AdminStaffPage() {
  const { user, role, isSuperAdmin, hasPermission } = useAuth();
  const canManageStaff = isSuperAdmin || hasPermission('staff.manage_roles');

  const [activeTab, setActiveTab] = useState('team');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissionsList, setPermissionsList] = useState([]);
  const [overridesMap, setOverridesMap] = useState(new Map());
  const [tasks, setTasks] = useState([]);
  const [performanceRows, setPerformanceRows] = useState([]);
  const [activityRows, setActivityRows] = useState([]);
  const [activityActorFilter, setActivityActorFilter] = useState('all');

  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(true);

  // Override Modal State
  const [overrideTarget, setOverrideTarget] = useState(null);
  const [savingOverrideKey, setSavingOverrideKey] = useState('');

  // Task Modal State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);
  const [savingTask, setSavingTask] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    const [
      profRes,
      rolesRes,
      urRes,
      spRes,
      permRes,
      ovrRes,
      tasksRes,
      perfRes,
      actRes,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, email, phone, is_active, created_at')
        .order('created_at', { ascending: false }),
      supabase.from('roles').select('id, key, name'),
      supabase.from('user_roles').select('id, user_id, role_id, roles(key, name)'),
      supabase.from('staff_profiles').select('*'),
      supabase.from('permissions').select('*').order('module', { ascending: true }),
      supabase
        .from('user_permission_overrides')
        .select('id, user_id, permission_id, effect, permissions(key, name)'),
      supabase
        .from('staff_tasks')
        .select('*, assignee:profiles!staff_tasks_assigned_to_fkey(full_name, email)')
        .order('created_at', { ascending: false }),
      supabase.rpc('get_staff_performance_summary', { p_target_user_id: null }),
      supabase
        .from('activity_logs')
        .select('*, profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(80),
    ]);

    const urByUser = new Map();
    (urRes.data || []).forEach((row) => {
      const list = urByUser.get(row.user_id) || [];
      list.push(row);
      urByUser.set(row.user_id, list);
    });

    const spByUser = new Map();
    if (!spRes.error) {
      (spRes.data || []).forEach((sp) => spByUser.set(sp.user_id, sp));
    }

    const ovrByUser = new Map();
    if (!ovrRes.error) {
      (ovrRes.data || []).forEach((o) => {
        const userMap = ovrByUser.get(o.user_id) || {};
        if (o.permissions?.key) {
          userMap[o.permissions.key] = o.effect;
        }
        ovrByUser.set(o.user_id, userMap);
      });
    }

    setRoles(rolesRes.data || []);
    setPermissionsList(
      !permRes.error && (permRes.data || []).length > 0
        ? permRes.data
        : PERMISSION_CATALOG.map((p) => ({
            key: p.key,
            module: p.module,
            name: p.label,
          }))
    );
    setOverridesMap(ovrByUser);
    setTasks(!tasksRes.error ? tasksRes.data || [] : []);
    setPerformanceRows(!perfRes.error && Array.isArray(perfRes.data) ? perfRes.data : []);
    setActivityRows(!actRes.error ? actRes.data || [] : []);

    setUsers(
      (profRes.data || []).map((p) => ({
        ...p,
        assignedRoles: urByUser.get(p.id) || [],
        staffProfile: spByUser.get(p.id) || null,
      }))
    );
    setLoading(false);
  }

  async function assignRole(targetUser, roleKey) {
    if (!roleKey || !canManageStaff) return;

    const { error: rpcErr } = await supabase.rpc('assign_staff_role', {
      p_target_user_id: targetUser.id,
      p_role_key: roleKey,
    });

    if (rpcErr) {
      // Fallback to direct insert if Phase 3 SQL hasn't been applied yet
      const roleRow = roles.find((r) => r.key === roleKey);
      if (!roleRow) {
        setAlert({ type: 'error', message: rpcErr.message });
        return;
      }
      const { error } = await supabase.from('user_roles').insert({
        user_id: targetUser.id,
        role_id: roleRow.id,
        assigned_by: user?.id,
      });
      if (error) {
        setAlert({ type: 'error', message: error.message });
        return;
      }
      await logActivity({
        actorId: user?.id,
        actorRole: role,
        action: 'assign_staff_role',
        entityType: 'user_role',
        entityId: targetUser.id,
        details: { email: targetUser.email, role: roleKey },
      });
    }

    setAlert({
      type: 'success',
      message: `Assigned ${roleKey.replace('_', ' ')} to ${targetUser.email}.`,
    });
    loadAll();
  }

  async function revokeRole(targetUser, urRow) {
    const roleKey = urRow.roles?.key;
    if (!canManageStaff) return;
    if (targetUser.id === user?.id && roleKey === 'super_admin') {
      setAlert({
        type: 'error',
        message: 'You cannot revoke your own Super Admin role.',
      });
      return;
    }

    const { error: rpcErr } = await supabase.rpc('revoke_staff_role', {
      p_target_user_id: targetUser.id,
      p_role_key: roleKey,
    });

    if (rpcErr) {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('id', urRow.id);
      if (error) {
        setAlert({ type: 'error', message: error.message });
        return;
      }
      await logActivity({
        actorId: user?.id,
        actorRole: role,
        action: 'revoke_staff_role',
        entityType: 'user_role',
        entityId: targetUser.id,
        details: { email: targetUser.email, revoked_role: roleKey },
      });
    }

    setAlert({
      type: 'success',
      message: `Revoked ${urRow.roles?.name || roleKey} from ${targetUser.email}.`,
    });
    loadAll();
  }

  async function handleStatusChange(targetUser, nextStatus) {
    if (!canManageStaff) return;
    if (targetUser.id === user?.id) {
      setAlert({
        type: 'error',
        message: 'You cannot change or deactivate your own account status.',
      });
      return;
    }

    const { error: rpcErr } = await supabase.rpc('set_staff_status', {
      p_target_user_id: targetUser.id,
      p_status: nextStatus,
    });

    if (rpcErr) {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: nextStatus === 'active' })
        .eq('id', targetUser.id);
      if (error) {
        setAlert({ type: 'error', message: error.message });
        return;
      }
    }

    setAlert({
      type: 'success',
      message: `${targetUser.email} status updated to ${nextStatus}.`,
    });
    loadAll();
  }

  async function handleSetOverride(permissionKey, effect) {
    if (!overrideTarget || !canManageStaff) return;
    setSavingOverrideKey(permissionKey);
    const { error } = await supabase.rpc('set_user_permission_override', {
      p_target_user_id: overrideTarget.id,
      p_permission_key: permissionKey,
      p_effect: effect,
    });
    setSavingOverrideKey('');

    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    setOverridesMap((prev) => {
      const next = new Map(prev);
      const userMap = { ...(next.get(overrideTarget.id) || {}) };
      if (effect === 'inherit') {
        delete userMap[permissionKey];
      } else {
        userMap[permissionKey] = effect;
      }
      next.set(overrideTarget.id, userMap);
      return next;
    });
    setAlert({
      type: 'success',
      message: `Updated ${permissionKey} override (${effect}) for ${overrideTarget.email}.`,
    });
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    if (!canManageStaff) return;
    setSavingTask(true);
    const { error } = await supabase.from('staff_tasks').insert({
      title: taskForm.title.trim(),
      description: taskForm.description.trim() || null,
      assigned_to: taskForm.assigned_to,
      assigned_by: user?.id,
      priority: taskForm.priority,
      entity_type: taskForm.entity_type,
      entity_id: taskForm.entity_id.trim() || null,
      due_at: taskForm.due_at ? new Date(taskForm.due_at).toISOString() : null,
      status: 'pending',
    });
    setSavingTask(false);

    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'create_staff_task',
      entityType: 'staff_task',
      details: { title: taskForm.title, assigned_to: taskForm.assigned_to },
    });

    setTaskModalOpen(false);
    setTaskForm(EMPTY_TASK);
    setAlert({ type: 'success', message: 'Staff task assigned successfully.' });
    loadAll();
  }

  async function handleTaskStatusUpdate(taskId, nextStatus) {
    const { error } = await supabase.rpc('update_staff_task_status', {
      p_task_id: taskId,
      p_status: nextStatus,
    });
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    loadAll();
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm('Delete this staff task?')) return;
    const { error } = await supabase.from('staff_tasks').delete().eq('id', taskId);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    loadAll();
  }

  const staffUsers = users.filter((u) =>
    u.assignedRoles.some((ur) =>
      ['super_admin', 'store_manager', 'order_staff', 'support_staff'].includes(
        ur.roles?.key
      )
    )
  );

  const filteredUsers = users.filter(
    (u) =>
      (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const filteredActivity =
    activityActorFilter === 'all'
      ? activityRows
      : activityRows.filter((row) => row.actor_id === activityActorFilter);

  const groupedPermissions = permissionsList.reduce((acc, p) => {
    const mod = p.module || 'General';
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Access Control & Operations (RBAC)"
        title="Staff, Permissions & Task Governance"
        subtitle="Manage staff roles, individual permission overrides, assigned operational tasks, and team performance metrics."
        actions={
          canManageStaff ? (
            <button
              type="button"
              onClick={() => {
                setTaskForm({
                  ...EMPTY_TASK,
                  assigned_to: staffUsers[0]?.id || '',
                });
                setTaskModalOpen(true);
              }}
              className="btn-gold inline-flex items-center gap-1.5 text-xs"
            >
              <Plus className="h-4 w-4" /> Assign Staff Task
            </button>
          ) : null
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border-light pb-3">
        {[
          { key: 'team', label: 'Team, Roles & Overrides', icon: UserCog },
          {
            key: 'tasks',
            label: `Assigned Tasks (${tasks.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length})`,
            icon: CheckSquare,
          },
          { key: 'performance', label: 'Performance & Activity', icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-btn px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                active
                  ? 'bg-obsidian text-gold'
                  : 'border border-border-light bg-ivory-surface text-ink-secondary hover:border-gold'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: TEAM, ROLES & OVERRIDES */}
      {activeTab === 'team' ? (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user email or name..."
              className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm"
            />
          </div>

          <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">User / Staff Code</th>
                  <th className="px-4 py-3.5">Roles</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Overrides</th>
                  <th className="px-5 py-3.5 text-right">Assign Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-ink-muted">
                      Loading staff &amp; users...
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const userOvr = overridesMap.get(u.id) || {};
                    const ovrCount = Object.keys(userOvr).length;
                    const staffStatus =
                      u.staffProfile?.status ||
                      (u.is_active ? 'active' : 'inactive');

                    return (
                      <tr key={u.id} className="hover:bg-ivory/50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold">{u.full_name || 'User'}</p>
                          <p className="text-xs text-ink-muted">{u.email}</p>
                          {u.staffProfile?.employee_code ? (
                            <p className="mt-0.5 text-[10px] font-mono uppercase tracking-[0.08em] text-gold-hover">
                              {u.staffProfile.employee_code} ·{' '}
                              {u.staffProfile.department}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {u.assignedRoles.map((ur) => (
                              <span
                                key={ur.id}
                                className="inline-flex items-center gap-1.5 rounded-btn border border-gold/40 bg-ivory-sand px-2.5 py-0.5 text-xs font-semibold"
                              >
                                <ShieldCheck className="h-3 w-3 text-gold-hover" />
                                {ur.roles?.key}
                                {canManageStaff && ur.roles?.key !== 'customer' ? (
                                  <button
                                    type="button"
                                    onClick={() => revokeRole(u, ur)}
                                    className="text-ink-muted hover:text-semantic-error"
                                    title="Revoke role"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                ) : null}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {canManageStaff && u.id !== user?.id ? (
                            <select
                              value={staffStatus}
                              onChange={(e) =>
                                handleStatusChange(u, e.target.value)
                              }
                              className="h-8 rounded-btn border border-border-light bg-ivory px-2 text-xs font-medium capitalize"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                              <option value="suspended">Suspended</option>
                            </select>
                          ) : (
                            <StatusBadge
                              status={
                                staffStatus === 'active' ? 'active' : 'archived'
                              }
                            />
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {canManageStaff ? (
                            <button
                              type="button"
                              onClick={() => setOverrideTarget(u)}
                              className="inline-flex items-center gap-1.5 rounded-btn border border-border-light bg-ivory px-2.5 py-1 text-xs font-medium hover:border-gold"
                            >
                              <Sliders className="h-3 w-3 text-gold-hover" />
                              {ovrCount > 0 ? `${ovrCount} Overrides` : 'Configure'}
                            </button>
                          ) : (
                            <span className="text-xs text-ink-muted">
                              {ovrCount} overrides
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {canManageStaff ? (
                            <select
                              defaultValue=""
                              onChange={(e) => {
                                assignRole(u, e.target.value);
                                e.target.value = '';
                              }}
                              className="h-9 rounded-btn border border-border-light bg-ivory px-2.5 text-xs"
                            >
                              <option value="">+ Assign Role...</option>
                              {STAFF_ASSIGNABLE.map((r) => (
                                <option key={r.key} value={r.key}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-ink-muted">
                              Restricted
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* TAB 2: STAFF TASKS */}
      {activeTab === 'tasks' ? (
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center">
              <ClipboardList className="mx-auto h-9 w-9 text-gold-hover" />
              <p className="mt-2 font-serif text-xl">No Staff Tasks Assigned</p>
              <p className="mt-1 text-xs text-ink-muted">
                Assign packing, stock audit, or concierge follow-up tasks to your team.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col justify-between rounded-card border border-border-light bg-ivory-surface p-5 shadow-card"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`rounded-btn border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                          PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                        }`}
                      >
                        {task.priority} · {task.entity_type}
                      </span>
                      <StatusBadge status={task.status} />
                    </div>
                    <h3 className="mt-2.5 font-serif text-lg font-medium text-ink-primary">
                      {task.title}
                    </h3>
                    {task.description ? (
                      <p className="mt-1 text-xs text-ink-secondary">
                        {task.description}
                      </p>
                    ) : null}
                    <p className="mt-2 text-[11px] text-ink-muted">
                      Assigned to:{' '}
                      <span className="font-semibold text-ink-primary">
                        {task.assignee?.full_name || task.assignee?.email}
                      </span>
                      {task.due_at
                        ? ` · Due ${new Date(task.due_at).toLocaleDateString('en-IN')}`
                        : ''}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border-light pt-3">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleTaskStatusUpdate(task.id, e.target.value)
                      }
                      className="h-8 rounded-btn border border-border-light bg-ivory px-2 text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {canManageStaff ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        className="inline-flex items-center gap-1 text-xs text-semantic-error hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: PERFORMANCE & ACTIVITY */}
      {activeTab === 'performance' ? (
        <div className="space-y-6">
          <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Staff Member</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Orders Updated</th>
                  <th className="px-4 py-3.5">Stock Adjustments</th>
                  <th className="px-4 py-3.5">Tasks (Done / Open)</th>
                  <th className="px-5 py-3.5 text-right">7d / Total Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {performanceRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-ink-muted">
                      Run <code>supabase/phase3_staff_panel.sql</code> to populate live staff performance metrics.
                    </td>
                  </tr>
                ) : (
                  performanceRows.map((row) => (
                    <tr key={row.user_id} className="hover:bg-ivory/50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {row.full_name || row.email}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {row.employee_code || 'Staff'} · {row.department || 'Ops'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={row.status === 'active' ? 'active' : 'archived'}
                        />
                      </td>
                      <td className="px-4 py-3.5 font-semibold">
                        {row.orders_updated}
                      </td>
                      <td className="px-4 py-3.5 font-semibold">
                        {row.stock_adjustments}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-semantic-success">
                          {row.tasks_completed}
                        </span>{' '}
                        / <span className="text-ink-muted">{row.tasks_pending}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold">
                        {row.recent_activity_count_7d} / {row.total_activity_count}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
                <Activity className="h-5 w-5 text-gold-hover" /> Staff Activity Log Feed
              </h2>
              <select
                value={activityActorFilter}
                onChange={(e) => setActivityActorFilter(e.target.value)}
                className="h-9 rounded-btn border border-border-light bg-ivory px-3 text-xs"
              >
                <option value="all">All Staff Actors</option>
                {staffUsers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name || s.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredActivity.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-muted">
                  No matching activity logs found.
                </p>
              ) : (
                filteredActivity.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-border-light bg-ivory px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-ink-primary">
                        {log.profiles?.full_name || log.profiles?.email || 'Staff'}
                      </span>{' '}
                      <span className="text-gold-hover font-mono">
                        [{log.actor_role}]
                      </span>{' '}
                      — <span className="font-medium">{log.action}</span>{' '}
                      <span className="text-ink-muted">
                        ({log.entity_type})
                      </span>
                    </div>
                    <span className="text-[11px] text-ink-muted">
                      {new Date(log.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* PERMISSION OVERRIDES MODAL */}
      <AdminModal
        open={Boolean(overrideTarget)}
        onClose={() => setOverrideTarget(null)}
        title={`Permission Overrides — ${overrideTarget?.full_name || overrideTarget?.email || ''}`}
      >
        {overrideTarget ? (
          <div className="space-y-5">
            <p className="text-xs text-ink-secondary">
              Explicit <strong>Deny</strong> blocks a permission even if granted by
              the staff member&apos;s role. Explicit <strong>Grant</strong> adds a
              permission beyond their base role.
            </p>
            {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
              <div key={moduleName} className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                  {moduleName}
                </p>
                <div className="space-y-1.5">
                  {perms.map((perm) => {
                    const currentEffect =
                      (overridesMap.get(overrideTarget.id) || {})[perm.key] ||
                      'inherit';
                    return (
                      <div
                        key={perm.key}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-border-light bg-ivory px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-ink-primary">
                            {perm.name}
                          </p>
                          <p className="font-mono text-[10px] text-ink-muted">
                            {perm.key}
                          </p>
                        </div>
                        <div className="flex rounded-btn border border-border-light bg-ivory-surface p-0.5">
                          {['inherit', 'grant', 'deny'].map((eff) => {
                            const selected = currentEffect === eff;
                            let activeClass = 'text-ink-muted hover:text-ink-primary';
                            if (selected && eff === 'inherit') {
                              activeClass = 'bg-obsidian text-ivory';
                            } else if (selected && eff === 'grant') {
                              activeClass = 'bg-semantic-success text-white';
                            } else if (selected && eff === 'deny') {
                              activeClass = 'bg-semantic-error text-white';
                            }
                            return (
                              <button
                                key={eff}
                                type="button"
                                disabled={savingOverrideKey === perm.key}
                                onClick={() => handleSetOverride(perm.key, eff)}
                                className={`rounded-btn px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors ${activeClass}`}
                              >
                                {eff}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </AdminModal>

      {/* ASSIGN STAFF TASK MODAL */}
      <AdminModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Assign Staff Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
              Task Title
            </label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) =>
                setTaskForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="e.g., Pack priority Karnataka express orders"
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
                Assign To
              </label>
              <select
                required
                value={taskForm.assigned_to}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, assigned_to: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              >
                <option value="">Select staff member...</option>
                {staffUsers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name || s.email} ({s.assignedRoles.map((r) => r.roles?.key).join(', ')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
                Priority
              </label>
              <select
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
                Category
              </label>
              <select
                value={taskForm.entity_type}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, entity_type: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              >
                <option value="general">General</option>
                <option value="order">Order Fulfillment</option>
                <option value="inventory">Inventory Audit</option>
                <option value="product">Product Catalog</option>
                <option value="customer">Customer Concierge</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
                Due Date
              </label>
              <input
                type="date"
                value={taskForm.due_at}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, due_at: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
              Instructions / Notes
            </label>
            <textarea
              rows={3}
              value={taskForm.description}
              onChange={(e) =>
                setTaskForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Include order numbers, SKU codes, or customer references..."
              className="w-full rounded-btn border border-border-light bg-ivory p-3"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="btn-outline-gold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTask}
              className="btn-primary-obsidian text-xs"
            >
              {savingTask ? 'Assigning...' : 'Assign Task'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
