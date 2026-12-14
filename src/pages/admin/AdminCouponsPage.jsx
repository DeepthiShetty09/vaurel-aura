import { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import { logActivity } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

const EMPTY_COUPON = {
  id: null,
  code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: 15,
  min_order_value_inr: 499,
  max_discount_inr: '',
  usage_limit: '',
  starts_at: '',
  expires_at: '',
  is_active: true,
};

export default function AdminCouponsPage() {
  const { user, role } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_COUPON);

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    setLoading(true);
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setAlert({ type: 'error', message: error.message });
    setCoupons(data || []);
    setLoading(false);
  }

  function openNew() {
    setForm(EMPTY_COUPON);
    setModalOpen(true);
  }

  function openEdit(c) {
    setForm({
      id: c.id,
      code: c.code,
      description: c.description || '',
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      min_order_value_inr: c.min_order_value_inr ?? 0,
      max_discount_inr: c.max_discount_inr ?? '',
      usage_limit: c.usage_limit ?? '',
      starts_at: c.starts_at ? c.starts_at.slice(0, 16) : '',
      expires_at: c.expires_at ? c.expires_at.slice(0, 16) : '',
      is_active: Boolean(c.is_active),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      min_order_value_inr: Number(form.min_order_value_inr || 0),
      max_discount_inr:
        form.max_discount_inr !== '' ? Number(form.max_discount_inr) : null,
      usage_limit: form.usage_limit !== '' ? Number(form.usage_limit) : null,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      expires_at: form.expires_at
        ? new Date(form.expires_at).toISOString()
        : null,
      is_active: form.is_active,
    };

    const res = form.id
      ? await supabase.from('coupons').update(payload).eq('id', form.id)
      : await supabase.from('coupons').insert(payload);

    if (res.error) {
      setAlert({ type: 'error', message: res.error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: form.id ? 'update_coupon' : 'create_coupon',
      entityType: 'coupon',
      entityId: payload.code,
      details: payload,
    });

    setModalOpen(false);
    setAlert({ type: 'success', message: `Coupon ${payload.code} saved.` });
    fetchCoupons();
  }

  async function handleDelete(c) {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    const { error } = await supabase.from('coupons').delete().eq('id', c.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({ type: 'success', message: `Deleted ${c.code}.` });
    fetchCoupons();
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Promotions"
        title="Coupons & Promotions"
        subtitle="Create percentage or fixed INR discount codes (including AURA15), min spend rules, and validity windows."
        action={
          <button type="button" onClick={openNew} className="btn-gold gap-2">
            <Plus className="h-4 w-4" /> Create Coupon
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Code</th>
              <th className="px-4 py-3.5">Discount</th>
              <th className="px-4 py-3.5">Min Spend / Cap</th>
              <th className="px-4 py-3.5">Usage</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  Loading coupons...
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="hover:bg-ivory/50">
                  <td className="px-5 py-3.5">
                    <p className="font-mono font-bold">{c.code}</p>
                    <p className="text-xs text-ink-muted">{c.description}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-gold-hover">
                    {c.discount_type === 'percentage'
                      ? `${c.discount_value}% OFF`
                      : `${formatINR(c.discount_value)} OFF`}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-secondary">
                    Min {formatINR(c.min_order_value_inr)}
                    {c.max_discount_inr
                      ? ` · Cap ${formatINR(c.max_discount_inr)}`
                      : ''}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {c.used_count} / {c.usage_limit || '∞'}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      status={c.is_active ? 'active' : 'archived'}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-gold"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-semantic-error hover:text-semantic-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit ${form.code}` : 'Create Promo Coupon'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Code *
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Type
              </label>
              <select
                value={form.discount_type}
                onChange={(e) =>
                  setForm({ ...form, discount_type: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Flat INR (₹)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Value *
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.discount_value}
                onChange={(e) =>
                  setForm({ ...form, discount_value: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Min Order (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.min_order_value_inr}
                onChange={(e) =>
                  setForm({ ...form, min_order_value_inr: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Max Discount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.max_discount_inr}
                onChange={(e) =>
                  setForm({ ...form, max_discount_inr: e.target.value })
                }
                placeholder="Optional"
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                value={form.usage_limit}
                onChange={(e) =>
                  setForm({ ...form, usage_limit: e.target.value })
                }
                placeholder="Unlimited"
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Starts At
              </label>
              <input
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Expires At
              </label>
              <input
                type="datetime-local"
                value={form.expires_at}
                onChange={(e) =>
                  setForm({ ...form, expires_at: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Description
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
              className="accent-[#C9A66B]"
            />
            Active Coupon
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-outline-dark"
            >
              Cancel
            </button>
            <button type="submit" className="btn-gold">
              Save Coupon
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
