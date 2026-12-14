import { useEffect, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/formatters';
import { AdminAlert, AdminPageHeader } from '../../components/admin/AdminUI';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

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
      supabase.from('orders').select('user_id, total_amount_inr, status'),
      supabase
        .from('aura_quiz_results')
        .select('user_id, recommended_family, created_at')
        .order('created_at', { ascending: false }),
    ]);

    if (profilesRes.error) {
      setError(profilesRes.error.message);
      setLoading(false);
      return;
    }

    const orderStats = new Map();
    (ordersRes.data || []).forEach((o) => {
      if (!o.user_id) return;
      const cur = orderStats.get(o.user_id) || { count: 0, spend: 0 };
      cur.count += 1;
      if (o.status !== 'cancelled') {
        cur.spend += Number(o.total_amount_inr || 0);
      }
      orderStats.set(o.user_id, cur);
    });

    const latestQuiz = new Map();
    (quizRes.data || []).forEach((q) => {
      if (q.user_id && !latestQuiz.has(q.user_id)) {
        latestQuiz.set(q.user_id, q.recommended_family);
      }
    });

    const merged = (profilesRes.data || []).map((p) => ({
      ...p,
      orderCount: orderStats.get(p.id)?.count || 0,
      totalSpend: orderStats.get(p.id)?.spend || 0,
      auraFamily: latestQuiz.get(p.id) || null,
    }));

    setCustomers(merged);
    setLoading(false);
  }

  const filtered = customers.filter(
    (c) =>
      (c.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Clientele"
        title="Customer Management"
        subtitle="Registered customers, contact details, order count, lifetime spend, and Aura Quiz matches."
      />

      <AdminAlert type="error" message={error} onClose={() => setError('')} />

      <div className="mb-5 max-w-sm relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search customer name or email..."
          className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm"
        />
      </div>

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Phone</th>
              <th className="px-4 py-3.5">Orders</th>
              <th className="px-4 py-3.5">Total Spend</th>
              <th className="px-4 py-3.5">Aura Quiz</th>
              <th className="px-5 py-3.5">Joined</th>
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
                    <p className="font-semibold">{c.full_name || 'User'}</p>
                    <p className="text-xs text-ink-muted">{c.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-ink-secondary">
                    {c.phone || '—'}
                  </td>
                  <td className="px-4 py-3.5 font-medium">{c.orderCount}</td>
                  <td className="px-4 py-3.5 font-semibold">
                    {formatINR(c.totalSpend)}
                  </td>
                  <td className="px-4 py-3.5">
                    {c.auraFamily ? (
                      <span className="inline-flex items-center gap-1 rounded-btn border border-gold/40 bg-ivory-sand px-2.5 py-0.5 text-xs font-semibold">
                        <Sparkles className="h-3 w-3 text-gold-hover" />
                        {c.auraFamily}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">Not taken</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">
                    {new Date(c.created_at).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
