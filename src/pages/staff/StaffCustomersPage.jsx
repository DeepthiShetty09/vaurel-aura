import { useEffect, useState } from 'react';
import { Eye, Search, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/formatters';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function StaffCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    setLoading(true);
    const [profilesRes, ordersRes, quizRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, email, phone, is_active, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('id, order_number, user_id, total_amount_inr, status, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('aura_quiz_results')
        .select('user_id, recommended_family, answers, created_at')
        .order('created_at', { ascending: false }),
    ]);

    if (profilesRes.error) {
      setError(profilesRes.error.message);
      setLoading(false);
      return;
    }

    const orderList = ordersRes.data || [];
    setOrders(orderList);

    const orderStats = new Map();
    orderList.forEach((o) => {
      if (!o.user_id) return;
      const cur = orderStats.get(o.user_id) || { count: 0, spend: 0 };
      cur.count += 1;
      if (o.status !== 'cancelled') cur.spend += Number(o.total_amount_inr || 0);
      orderStats.set(o.user_id, cur);
    });

    const latestQuiz = new Map();
    (quizRes.data || []).forEach((q) => {
      if (q.user_id && !latestQuiz.has(q.user_id)) {
        latestQuiz.set(q.user_id, q);
      }
    });

    setCustomers(
      (profilesRes.data || []).map((p) => ({
        ...p,
        orderCount: orderStats.get(p.id)?.count || 0,
        totalSpend: orderStats.get(p.id)?.spend || 0,
        quiz: latestQuiz.get(p.id) || null,
      }))
    );
    setLoading(false);
  }

  const filtered = customers.filter(
    (c) =>
      (c.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedOrders = selectedCustomer
    ? orders.filter((o) => o.user_id === selectedCustomer.id)
    : [];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Client Concierge"
        title="Customer Directory & Quiz Profiles"
        subtitle="Look up customer profiles, lifetime order history, and Aura Quiz scent matches for personalized support."
      />

      <AdminAlert type="error" message={error} onClose={() => setError('')} />

      <div className="mb-5 relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search name, email, or phone..."
          className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Phone</th>
              <th className="px-4 py-3.5">Orders</th>
              <th className="px-4 py-3.5">Total Spend</th>
              <th className="px-4 py-3.5">Aura Match</th>
              <th className="px-5 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  Loading customers...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  No customers found.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="hover:bg-ivory/50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{c.full_name || 'Customer'}</p>
                    <p className="text-xs text-ink-muted">{c.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs">{c.phone || '—'}</td>
                  <td className="px-4 py-3.5 font-semibold">{c.orderCount}</td>
                  <td className="px-4 py-3.5 font-semibold">
                    {formatINR(c.totalSpend)}
                  </td>
                  <td className="px-4 py-3.5">
                    {c.quiz ? (
                      <span className="inline-flex items-center gap-1 rounded-btn border border-gold/40 bg-ivory-sand px-2.5 py-0.5 text-xs font-semibold text-gold-hover">
                        <Sparkles className="h-3 w-3" /> {c.quiz.recommended_family}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">Not taken</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(c)}
                      className="inline-flex items-center gap-1.5 rounded-btn border border-border-light bg-ivory px-3 py-1.5 text-xs font-medium hover:border-gold"
                    >
                      <Eye className="h-3.5 w-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={`Client Profile — ${selectedCustomer?.full_name || selectedCustomer?.email || ''}`}
      >
        {selectedCustomer ? (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 rounded-btn border border-border-light bg-ivory p-4 text-xs">
              <div>
                <p className="text-ink-muted">Email</p>
                <p className="font-semibold">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="text-ink-muted">Phone</p>
                <p className="font-semibold">{selectedCustomer.phone || '—'}</p>
              </div>
              <div>
                <p className="text-ink-muted">Aura Quiz Recommendation</p>
                <p className="font-semibold text-gold-hover">
                  {selectedCustomer.quiz?.recommended_family || 'Not taken'}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Joined</p>
                <p className="font-semibold">
                  {new Date(selectedCustomer.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-serif text-lg font-medium">
                Order History ({selectedOrders.length})
              </h3>
              {selectedOrders.length === 0 ? (
                <p className="text-xs text-ink-muted">No orders placed yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between rounded-btn border border-border-light bg-ivory px-3.5 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold">{ord.order_number}</p>
                        <p className="text-ink-muted">
                          {new Date(ord.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={ord.status} />
                        <span className="font-semibold">
                          {formatINR(ord.total_amount_inr)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
