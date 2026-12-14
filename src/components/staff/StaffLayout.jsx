import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Boxes,
  CheckCheck,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  ShoppingCart,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { BRAND } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const STAFF_NAV = [
  { label: 'Dashboard', to: '/staff', icon: LayoutDashboard, end: true, permissions: [] },
  { label: 'My Tasks', to: '/staff/tasks', icon: CheckSquare, permissions: [] },
  { label: 'Orders & Dispatch', to: '/staff/orders', icon: ShoppingCart, permissions: ['orders.view'] },
  { label: 'Products Catalog', to: '/staff/products', icon: Package, permissions: ['products.view'] },
  { label: 'Inventory & Stock', to: '/staff/inventory', icon: Boxes, permissions: ['inventory.view'] },
  { label: 'Customers & Quiz', to: '/staff/customers', icon: Users, permissions: ['customers.view'] },
  { label: 'Reviews Moderation', to: '/staff/reviews', icon: MessageSquareQuote, permissions: ['reviews.view', 'reviews.moderate', 'customers.view'] },
  { label: 'Notifications', to: '/staff/notifications', icon: Bell, permissions: [] },
  { label: 'Work History', to: '/staff/activity', icon: Activity, permissions: [] },
  { label: 'My Profile & Access', to: '/staff/profile', icon: UserCircle, permissions: [] },
];

export default function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const {
    profile,
    staffProfile,
    role,
    isAdmin,
    isSuperAdmin,
    hasAnyPermission,
    signOut,
  } = useAuth();
  const navigate = useNavigate();

  const visibleNav = STAFF_NAV.filter(
    (item) =>
      isSuperAdmin ||
      !item.permissions?.length ||
      hasAnyPermission(item.permissions)
  );

  useEffect(() => {
    fetchUnreadNotifications();
  }, []);

  async function fetchUnreadNotifications() {
    const { data } = await supabase
      .from('admin_notifications')
      .select('*')
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(10);
    setNotifications(data || []);
  }

  async function markNotificationRead(id) {
    const { error } = await supabase.rpc('mark_notification_read', {
      p_notification_id: id,
    });
    if (error) {
      await supabase
        .from('admin_notifications')
        .update({ is_read: true })
        .eq('id', id);
    }
    fetchUnreadNotifications();
  }

  async function markAllRead() {
    const { error } = await supabase.rpc('mark_notification_read', {
      p_notification_id: null,
    });
    if (error) {
      await supabase
        .from('admin_notifications')
        .update({ is_read: true })
        .eq('is_read', false);
    }
    setNotifications([]);
    setNotifOpen(false);
  }

  async function handleSignOut() {
    await signOut();
    navigate('/staff/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-obsidian-deep text-ink-on-dark">
      <div className="flex items-center justify-between border-b border-border-dark px-5 py-4">
        <Link to="/staff" className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt={BRAND.name}
            className="h-9 w-auto object-contain"
          />
          <div>
            <span className="block font-serif text-base font-semibold tracking-[0.12em] text-ink-on-dark">
              {BRAND.name}
            </span>
            <span className="block text-[9px] uppercase tracking-[0.22em] text-gold-brand">
              Staff Operations
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-ink-on-dark-muted hover:text-gold lg:hidden"
          aria-label="Close staff sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-btn px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-gold-brand/15 text-gold-brand border-l-2 border-gold-brand'
                    : 'text-ink-on-dark-muted hover:bg-obsidian-elevated hover:text-ink-on-dark'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border-dark p-4 space-y-3">
        <div className="rounded-card border border-border-dark bg-obsidian-elevated px-3.5 py-2.5">
          <p className="truncate text-xs font-medium text-ink-on-dark">
            {profile?.full_name || profile?.email || 'Staff Member'}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-brand">
            {String(role).replace('_', ' ')}
            {staffProfile?.employee_code ? ` · ${staffProfile.employee_code}` : ''}
          </p>
        </div>

        <div className="flex gap-2">
          {isAdmin ? (
            <Link
              to="/admin"
              className="flex flex-1 items-center justify-center rounded-btn border border-border-dark py-2 text-[11px] font-medium text-gold-brand hover:border-gold transition-colors"
            >
              Admin
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-btn border border-border-dark py-2 text-[11px] text-ink-on-dark-muted hover:border-semantic-error hover:text-semantic-error transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-ink-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border-dark lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-obsidian/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 shrink-0">{sidebarContent}</aside>
        </div>
      ) : null}

      {/* Main Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-light bg-ivory/95 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open staff menu"
              className="rounded-btn p-1.5 text-ink-primary hover:bg-ivory-sand lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-serif text-lg font-semibold tracking-[0.08em] lg:hidden">
              {BRAND.name}
            </span>
            <span className="hidden text-xs font-medium uppercase tracking-[0.14em] text-ink-muted lg:inline">
              {BRAND.name} · Staff Operations Desk ·{' '}
              {staffProfile?.department || 'Operations'}
            </span>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Staff Notifications"
              className="relative rounded-btn border border-border-light bg-ivory-surface p-2 text-ink-primary hover:border-gold"
            >
              <Bell className="h-4 w-4" />
              {notifications.length > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-semantic-error px-1 text-[10px] font-bold text-white">
                  {notifications.length}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="absolute right-0 top-12 z-40 w-80 rounded-card border border-border-light bg-ivory-surface p-4 shadow-floating-bar">
                <div className="mb-3 flex items-center justify-between border-b border-border-light pb-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                    Alerts ({notifications.length})
                  </span>
                  {notifications.length > 0 ? (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-hover hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  ) : null}
                </div>

                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-ink-muted">
                    All caught up!
                  </p>
                ) : (
                  <ul className="max-h-64 space-y-2 overflow-y-auto text-xs">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-btn border border-border-light bg-ivory p-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-ink-primary">
                            {n.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="text-[10px] text-gold-hover hover:underline shrink-0"
                          >
                            Dismiss
                          </button>
                        </div>
                        <p className="mt-0.5 text-ink-secondary">{n.message}</p>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  to="/staff/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="mt-3 block text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-gold-hover hover:underline"
                >
                  Open Notifications Center →
                </Link>
              </div>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 lg:p-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
