import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminPageHeader } from '../../components/admin/AdminUI';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    const [logsRes, notifRes] = await Promise.all([
      supabase
        .from('activity_logs')
        .select('*, profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('admin_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);
    setLogs(logsRes.data || []);
    setNotifications(notifRes.data || []);
    setLoading(false);
  }

  async function markAllRead() {
    await supabase
      .from('admin_notifications')
      .update({ is_read: true })
      .eq('is_read', false);
    loadAll();
  }

  const filteredLogs = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.action.toLowerCase().includes(q) ||
      l.entity_type.toLowerCase().includes(q) ||
      (l.profiles?.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Governance & Audit"
        title="Notifications & Activity Logs"
        subtitle="System low-stock alerts and searchable audit trail of every admin mutation."
      />

      {/* Notifications Box */}
      <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-medium">
            <Bell className="h-5 w-5 text-gold-hover" /> Admin Notifications
          </h2>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-hover hover:underline"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <p className="text-sm text-ink-muted">No notifications yet.</p>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`flex items-center justify-between rounded-btn border px-4 py-2.5 text-xs ${
                  n.is_read
                    ? 'border-border-light bg-ivory text-ink-muted'
                    : 'border-gold/40 bg-ivory-sand text-ink-primary'
                }`}
              >
                <div>
                  <p className="font-semibold">{n.title}</p>
                  <p>{n.message}</p>
                </div>
                <span className="shrink-0 text-[11px]">
                  {new Date(n.created_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Logs Table */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-2xl font-medium">Activity Logs</h2>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action, entity, or actor..."
              className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-light bg-ivory uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-muted">
                    Loading logs...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-muted">
                    No matching activity logs.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-ivory/50">
                    <td className="px-4 py-3 whitespace-nowrap text-ink-muted">
                      {new Date(log.created_at).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">
                        {log.profiles?.full_name || log.profiles?.email || 'Admin'}
                      </p>
                      <p className="text-[10px] uppercase text-gold-hover">
                        {log.actor_role}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {log.action}
                    </td>
                    <td className="px-4 py-3">{log.entity_type}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-secondary max-w-xs truncate">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
