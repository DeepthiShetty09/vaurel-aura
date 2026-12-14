import { useEffect, useState } from 'react';
import { Activity, Award, Boxes, CheckSquare, ShoppingBag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { AdminAlert, AdminPageHeader } from '../../components/admin/AdminUI';

export default function StaffActivityPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadActivity();
  }, [user?.id]);

  async function loadActivity() {
    setLoading(true);
    const [perfRes, logsRes] = await Promise.all([
      supabase.rpc('get_staff_performance_summary', {
        p_target_user_id: user.id,
      }),
      supabase
        .from('activity_logs')
        .select('*')
        .eq('actor_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (perfRes.error && perfRes.error.code !== '42883') {
      setError(perfRes.error.message);
    } else if (Array.isArray(perfRes.data) && perfRes.data.length > 0) {
      setSummary(perfRes.data[0]);
    }

    setLogs(logsRes.data || []);
    setLoading(false);
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Personal Telemetry"
        title="Work History & Performance"
        subtitle="Your audited fulfillment actions, inventory updates, and task completion summary."
      />

      <AdminAlert type="error" message={error} onClose={() => setError('')} />

      {/* Personal Performance KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
              Orders Updated
            </span>
            <ShoppingBag className="h-4 w-4 text-gold-hover" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {summary?.orders_updated ?? 0}
          </p>
        </div>

        <div className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
              Stock Adjustments
            </span>
            <Boxes className="h-4 w-4 text-gold-hover" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {summary?.stock_adjustments ?? 0}
          </p>
        </div>

        <div className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
              Tasks Completed
            </span>
            <CheckSquare className="h-4 w-4 text-semantic-success" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-semantic-success">
            {summary?.tasks_completed ?? 0}
          </p>
        </div>

        <div className="rounded-card border border-border-light bg-ivory-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
              7-Day / Total Actions
            </span>
            <Award className="h-4 w-4 text-gold-hover" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold">
            {summary?.recent_activity_count_7d ?? logs.length} /{' '}
            {summary?.total_activity_count ?? logs.length}
          </p>
        </div>
      </div>

      {/* Personal Activity Log */}
      <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-medium">
          <Activity className="h-5 w-5 text-gold-hover" /> Personal Audit Trail
        </h2>

        {loading ? (
          <p className="text-sm text-ink-muted">Loading work history...</p>
        ) : logs.length === 0 ? (
          <p className="py-8 text-center text-xs text-ink-muted">
            No personal actions recorded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-border-light bg-ivory px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-ink-primary">
                    {log.action}
                  </span>{' '}
                  <span className="text-ink-muted">on {log.entity_type}</span>
                  {log.entity_id ? (
                    <span className="ml-1 font-mono text-[11px] text-gold-hover">
                      ({log.entity_id.slice(0, 8)}…)
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] text-ink-muted">
                  {new Date(log.created_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
