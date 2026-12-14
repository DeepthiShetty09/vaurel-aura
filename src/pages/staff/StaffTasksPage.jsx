import { useEffect, useState } from 'react';
import { CheckSquare, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import {
  AdminAlert,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

const PRIORITY_STYLES = {
  low: 'bg-ivory-sand text-ink-secondary border-border-light',
  medium: 'bg-gold/15 text-gold-hover border-gold/40',
  high: 'bg-semantic-warning/15 text-semantic-warning border-semantic-warning/40',
  urgent: 'bg-semantic-error-bg text-semantic-error border-semantic-error/40',
};

export default function StaffTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    loadTasks();
  }, [user?.id]);

  async function loadTasks() {
    setLoading(true);
    const { data, error } = await supabase
      .from('staff_tasks')
      .select('*, assigner:profiles!staff_tasks_assigned_by_fkey(full_name, email)')
      .eq('assigned_to', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setTasks(data || []);
    }
    setLoading(false);
  }

  async function updateStatus(taskId, nextStatus) {
    const { error } = await supabase.rpc('update_staff_task_status', {
      p_task_id: taskId,
      p_status: nextStatus,
    });
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({
      type: 'success',
      message: `Task marked as ${nextStatus.replace('_', ' ')}.`,
    });
    loadTasks();
  }

  const filtered = tasks.filter((t) =>
    filter === 'all' ? true : t.status === filter
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Assignments"
        title="My Assigned Tasks"
        subtitle="Track operational tasks assigned by Executive Admin and update progress from Pending to Completed."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {['all', 'pending', 'in_progress', 'completed'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-btn px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${
              filter === st
                ? 'bg-obsidian text-gold'
                : 'border border-border-light bg-ivory-surface text-ink-secondary hover:border-gold'
            }`}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading tasks...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center">
          <CheckSquare className="mx-auto h-9 w-9 text-gold-hover" />
          <p className="mt-2 font-serif text-xl">No Tasks in This View</p>
          <p className="mt-1 text-xs text-ink-muted">
            When Super Admin assigns packing, stock, or support tasks to you,
            they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((task) => (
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

                <h3 className="mt-3 font-serif text-lg font-medium">
                  {task.title}
                </h3>
                {task.description ? (
                  <p className="mt-1 text-xs text-ink-secondary">
                    {task.description}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
                  <span>
                    Assigned by{' '}
                    {task.assigner?.full_name || task.assigner?.email || 'Admin'}
                  </span>
                  {task.due_at ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Due{' '}
                      {new Date(task.due_at).toLocaleDateString('en-IN')}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-light pt-3">
                <span className="text-[11px] text-ink-muted">Update Progress:</span>
                <div className="flex gap-1.5">
                  {['pending', 'in_progress', 'completed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={task.status === st}
                      onClick={() => updateStatus(task.id, st)}
                      className={`rounded-btn px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                        task.status === st
                          ? 'bg-obsidian text-gold'
                          : 'border border-border-light bg-ivory text-ink-secondary hover:border-gold'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
