import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckSquare,
  ShoppingCart,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import { AdminPageHeader, StatusBadge } from '../../components/admin/AdminUI';

export default function StaffDashboardPage() {
  const { user, profile, role, hasPermission } = useAuth();
  const canViewOrders = hasPermission('orders.view');
  const canViewInventory = hasPermission('inventory.view');

  const [tasks, setTasks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, [user?.id, canViewOrders, canViewInventory]);

  async function loadDashboard() {
    setLoading(true);
    const queries = [
      supabase
        .from('staff_tasks')
        .select('*')
        .eq('assigned_to', user.id)
        .in('status', ['pending', 'in_progress'])
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('admin_notifications')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false),
      supabase
        .from('activity_logs')
        .select('*')
        .eq('actor_id', user.id)
        .order('created_at', { ascending: false })
        .limit(6),
      canViewOrders
        ? supabase
            .from('orders')
            .select('id, order_number, status, total_amount_inr, created_at, shipping_address_snapshot')
            .in('status', ['pending', 'confirmed', 'packed'])
            .order('created_at', { ascending: false })
            .limit(6)
        : Promise.resolve({ data: [] }),
      canViewInventory
        ? supabase
            .from('product_variants')
            .select('id, sku, size_label, stock_qty, low_stock_threshold, products(name)')
            .order('stock_qty', { ascending: true })
            .limit(20)
        : Promise.resolve({ data: [] }),
    ];

    const [tasksRes, notifRes, actRes, ordRes, invRes] = await Promise.all(queries);

    setTasks(!tasksRes.error ? tasksRes.data || [] : []);
    setUnreadCount(notifRes.count || 0);
    setRecentActivity(!actRes.error ? actRes.data || [] : []);
    setOrders(!ordRes.error ? ordRes.data || [] : []);
    setLowStock(
      (!invRes.error ? invRes.data || [] : []).filter(
        (v) => Number(v.stock_qty) <= Number(v.low_stock_threshold || 10)
      )
    );
    setLoading(false);
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow={`${String(role).replace('_', ' ')} Workspace`}
        title={`Welcome, ${profile?.full_name || 'Team Member'}`}
        subtitle="Your role-scoped VAUREL AURA operations queue, alerts, and personal activity summary."
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/staff/tasks"
          className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card hover:border-gold transition-colors"
        >
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
              My Open Tasks
            </span>
            <CheckSquare className="h-4 w-4 text-gold-hover" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {tasks.length}
          </p>
        </Link>

        {canViewOrders ? (
          <Link
            to="/staff/orders"
            className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card hover:border-gold transition-colors"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Orders To Process
              </span>
              <ShoppingCart className="h-4 w-4 text-gold-hover" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold">
              {orders.length}
            </p>
          </Link>
        ) : null}

        {canViewInventory ? (
          <Link
            to="/staff/inventory"
            className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card hover:border-gold transition-colors"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Low-Stock Variants
              </span>
              <AlertTriangle className="h-4 w-4 text-semantic-warning" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-semantic-warning">
              {lowStock.length}
            </p>
          </Link>
        ) : null}

        <Link
          to="/staff/notifications"
          className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card hover:border-gold transition-colors"
        >
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
              Unread Alerts
            </span>
            <Bell className="h-4 w-4 text-gold-hover" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">{unreadCount}</p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Assigned Tasks */}
        <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium">
              Priority Assigned Tasks
            </h2>
            <Link
              to="/staff/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:underline"
            >
              All Tasks <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="text-xs text-ink-muted">Loading...</p>
          ) : tasks.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">
              No pending tasks assigned to you right now.
            </p>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-btn border border-border-light bg-ivory px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">{t.title}</p>
                    <p className="text-[11px] text-ink-muted capitalize">
                      {t.priority} priority · {t.entity_type}
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders Requiring Action OR Recent Activity */}
        {canViewOrders ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium">
                Orders Requiring Action
              </h2>
              <Link
                to="/staff/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:underline"
              >
                Dispatch Queue <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {orders.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-muted">
                All pending/packed orders are dispatched!
              </p>
            ) : (
              <div className="space-y-2.5">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-btn border border-border-light bg-ivory px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-ink-primary">
                        {o.order_number}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {o.shipping_address_snapshot?.full_name || 'Customer'} ·{' '}
                        {formatINR(o.total_amount_inr)}
                      </p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
                <Activity className="h-4 w-4 text-gold-hover" /> Recent Work History
              </h2>
              <Link
                to="/staff/activity"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:underline"
              >
                Full Log <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-muted">
                Your recorded actions will appear here.
              </p>
            ) : (
              <div className="space-y-2">
                {recentActivity.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-btn border border-border-light bg-ivory px-3.5 py-2 text-xs"
                  >
                    <span className="font-medium">
                      {log.action} ({log.entity_type})
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {new Date(log.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Personal Recent Activity if Orders box took top-right slot */}
      {canViewOrders && recentActivity.length > 0 ? (
        <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
              <Activity className="h-4 w-4 text-gold-hover" /> My Recent Work History
            </h2>
            <Link
              to="/staff/activity"
              className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:underline"
            >
              View Performance <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {recentActivity.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-btn border border-border-light bg-ivory px-3.5 py-2 text-xs"
              >
                <span className="font-medium">
                  {log.action} · {log.entity_type}
                </span>
                <span className="text-[11px] text-ink-muted">
                  {new Date(log.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
