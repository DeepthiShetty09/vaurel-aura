import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  IndianRupee,
  PackagePlus,
  ShoppingBag,
  Tag,
  Users,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/formatters';
import {
  AdminAlert,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStockCount: 0,
    totalCustomers: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockVariants, setLowStockVariants] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [ordersRes, variantsRes, customersRes] = await Promise.all([
        supabase
          .from('orders')
          .select(
            'id, order_number, status, total_amount_inr, payment_method, shipping_address_snapshot, created_at'
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('product_variants')
          .select(
            'id, size_label, format_type, sku, stock_qty, low_stock_threshold, products(name)'
          )
          .order('stock_qty', { ascending: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
      ]);

      if (ordersRes.error) throw ordersRes.error;
      if (variantsRes.error) throw variantsRes.error;

      const orders = ordersRes.data || [];
      const validOrders = orders.filter((o) => o.status !== 'cancelled');
      const totalRevenue = validOrders.reduce(
        (sum, o) => sum + Number(o.total_amount_inr || 0),
        0
      );
      const pendingOrders = orders.filter((o) => o.status === 'pending').length;

      const variants = variantsRes.data || [];
      const lowStock = variants.filter(
        (v) => Number(v.stock_qty) <= Number(v.low_stock_threshold || 10)
      );

      setStats({
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders,
        lowStockCount: lowStock.length,
        totalCustomers: customersRes.count || 0,
      });
      setRecentOrders(orders.slice(0, 6));
      setLowStockVariants(lowStock.slice(0, 6));
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue),
      icon: IndianRupee,
      accent: 'text-gold-hover',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      accent: 'text-ink-primary',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      accent: 'text-semantic-warning',
    },
    {
      label: 'Low-Stock Variants',
      value: stats.lowStockCount,
      icon: AlertTriangle,
      accent: 'text-semantic-error',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      accent: 'text-ink-primary',
    },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Executive Overview"
        title="Atelier Dashboard"
        subtitle="Live VAUREL AURA revenue, orders pipeline, low-stock variants, and quick management shortcuts."
        action={
          <Link to="/admin/products" className="btn-gold gap-2">
            Manage Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <AdminAlert type="error" message={error} onClose={() => setError('')} />

      {/* KPI Grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} strokeWidth={1.6} />
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-ink-primary">
                {loading ? '—' : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          to="/admin/products"
          className="flex items-center justify-between rounded-card border border-border-light bg-ivory-surface px-5 py-4 hover:border-gold transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <PackagePlus className="h-4 w-4 text-gold-hover" /> Add New Perfume
          </span>
          <ArrowRight className="h-4 w-4 text-ink-muted" />
        </Link>
        <Link
          to="/admin/inventory"
          className="flex items-center justify-between rounded-card border border-border-light bg-ivory-surface px-5 py-4 hover:border-gold transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <AlertTriangle className="h-4 w-4 text-semantic-warning" /> Adjust Variant Stock
          </span>
          <ArrowRight className="h-4 w-4 text-ink-muted" />
        </Link>
        <Link
          to="/admin/coupons"
          className="flex items-center justify-between rounded-card border border-border-light bg-ivory-surface px-5 py-4 hover:border-gold transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <Tag className="h-4 w-4 text-gold-hover" /> Manage Promo Coupons
          </span>
          <ArrowRight className="h-4 w-4 text-ink-muted" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="lg:col-span-2 rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-gold-hover hover:underline"
            >
              View All →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              {loading ? 'Loading recent orders...' : 'No orders recorded yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-light text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                    <th className="pb-3 font-semibold">Order</th>
                    <th className="pb-3 font-semibold">Customer</th>
                    <th className="pb-3 font-semibold">Total</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-ivory/60">
                      <td className="py-3 font-medium text-ink-primary">
                        {order.order_number}
                      </td>
                      <td className="py-3 text-ink-secondary">
                        {order.shipping_address_snapshot?.full_name || 'Customer'}
                      </td>
                      <td className="py-3 font-semibold">
                        {formatINR(order.total_amount_inr)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alert Widget */}
        <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium">
              Low-Stock Alerts
            </h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-semibold uppercase text-gold-hover hover:underline"
            >
              Inventory →
            </Link>
          </div>
          {lowStockVariants.length === 0 ? (
            <p className="text-sm text-ink-muted">
              All fragrance variants are adequately stocked.
            </p>
          ) : (
            <ul className="space-y-2.5 text-sm">
              {lowStockVariants.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between rounded-btn border border-semantic-warning/20 bg-semantic-warning-bg px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium text-ink-primary">
                      {v.products?.name || 'Variant'}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {v.size_label} · {v.sku}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-semantic-error">
                    {v.stock_qty} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
