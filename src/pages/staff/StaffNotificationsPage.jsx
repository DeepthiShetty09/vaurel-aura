import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminAlert, AdminPageHeader } from '../../components/admin/AdminUI';

export default function StaffNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    setLoading(true);
    const { data, error } = await supabase
      .from('admin_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(60);
    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setNotifications(data || []);
    }
    setLoading(false);
  }

  async function markRead(id = null) {
    const { error } = await supabase.rpc('mark_notification_read', {
      p_notification_id: id,
    });
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({
      type: 'success',
      message: id ? 'Alert marked as read.' : 'All alerts marked as read.',
    });
    loadNotifications();
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Operations Feed"
        title="Notifications & Stock Alerts"
        subtitle="Real-time low-stock triggers, order escalations, and operational system alerts."
        actions={
          notifications.some((n) => !n.is_read) ? (
            <button
              type="button"
              onClick={() => markRead(null)}
              className="btn-outline-gold inline-flex items-center gap-1.5 text-xs"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </button>
          ) : null
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
        {loading ? (
          <p className="text-sm text-ink-muted">Loading alerts...</p>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center">
            <Bell className="mx-auto h-9 w-9 text-gold-hover" />
            <p className="mt-2 font-serif text-xl">No Notifications Yet</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-btn border px-4 py-3 text-xs ${
                  n.is_read
                    ? 'border-border-light bg-ivory text-ink-muted'
                    : 'border-gold/50 bg-ivory-sand text-ink-primary'
                }`}
              >
                <div>
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-0.5">{n.message}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.08em]">
                    {n.type} · {new Date(n.created_at).toLocaleString('en-IN')}
                  </p>
                </div>
                {!n.is_read ? (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="rounded-btn border border-gold/50 bg-ivory-surface px-3 py-1.5 text-[11px] font-semibold text-gold-hover hover:bg-gold hover:text-obsidian transition-colors"
                  >
                    Mark Read
                  </button>
                ) : (
                  <span className="text-[11px]">Read</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
