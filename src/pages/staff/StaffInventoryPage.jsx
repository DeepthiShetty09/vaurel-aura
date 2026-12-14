import { useEffect, useState } from 'react';
import { AlertTriangle, History, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
} from '../../components/admin/AdminUI';

export default function StaffInventoryPage() {
  const { hasPermission } = useAuth();
  const canAdjust = hasPermission('inventory.adjust');
  const canViewCost = hasPermission('pricing.view_cost');

  const [variants, setVariants] = useState([]);
  const [logs, setLogs] = useState([]);
  const [filterLowOnly, setFilterLowOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [adjustTarget, setAdjustTarget] = useState(null);
  const [newStock, setNewStock] = useState(0);
  const [reason, setReason] = useState('Warehouse stock count verified');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    setLoading(true);
    const [varRes, logRes] = await Promise.all([
      supabase
        .from('product_variants')
        .select('*, products(name, fragrance_type)')
        .order('stock_qty', { ascending: true }),
      supabase
        .from('inventory_logs')
        .select('*, product_variants(sku, size_label, products(name)), profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(25),
    ]);

    if (varRes.error) setAlert({ type: 'error', message: varRes.error.message });
    setVariants(varRes.data || []);
    setLogs(logRes.data || []);
    setLoading(false);
  }

  function openAdjustModal(variant) {
    setAdjustTarget(variant);
    setNewStock(variant.stock_qty);
    setReason('Warehouse stock count verified');
  }

  async function handleAdjustSubmit(e) {
    e.preventDefault();
    if (!adjustTarget || !canAdjust) return;
    setSaving(true);

    const { data, error } = await supabase.rpc('adjust_inventory_stock', {
      p_variant_id: adjustTarget.id,
      p_new_stock: Number(newStock),
      p_reason: reason.trim() || 'Staff stock adjustment',
    });

    setSaving(false);

    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    setAdjustTarget(null);
    setAlert({
      type: 'success',
      message: `Updated ${data?.sku || adjustTarget.sku} stock from ${
        data?.previous_stock ?? adjustTarget.stock_qty
      } to ${data?.new_stock ?? newStock}.`,
    });
    fetchInventory();
  }

  const displayed = filterLowOnly
    ? variants.filter(
        (v) => Number(v.stock_qty) <= Number(v.low_stock_threshold || 10)
      )
    : variants;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Stock Control"
        title="Inventory & Variant Stock"
        subtitle="Monitor real-time bottle stock across sizes and record audited stock adjustments."
        actions={
          <button
            type="button"
            onClick={() => setFilterLowOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-btn border px-3.5 py-2 text-xs font-semibold ${
              filterLowOnly
                ? 'border-semantic-warning bg-semantic-warning-bg text-semantic-warning'
                : 'border-border-light bg-ivory-surface text-ink-primary'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            {filterLowOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-4 py-3.5">Fragrance</th>
              <th className="px-4 py-3.5">Variant</th>
              <th className="px-4 py-3.5">Selling Price</th>
              {canViewCost ? <th className="px-4 py-3.5">Cost</th> : null}
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-ink-muted">
                  Loading inventory...
                </td>
              </tr>
            ) : (
              displayed.map((v) => {
                const isLow =
                  Number(v.stock_qty) <= Number(v.low_stock_threshold || 10);
                return (
                  <tr key={v.id} className="hover:bg-ivory/50">
                    <td className="px-5 py-3.5 font-mono text-xs">{v.sku}</td>
                    <td className="px-4 py-3.5 font-semibold">
                      {v.products?.name || 'Fragrance'}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {v.size_label} · {v.format_type}
                    </td>
                    <td className="px-4 py-3.5 font-medium">
                      {formatINR(v.selling_price_inr)}
                    </td>
                    {canViewCost ? (
                      <td className="px-4 py-3.5 text-xs">
                        {v.cost_price_inr != null
                          ? formatINR(v.cost_price_inr)
                          : '—'}
                      </td>
                    ) : null}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-btn px-2 py-0.5 text-xs font-bold ${
                          isLow
                            ? 'bg-semantic-warning-bg text-semantic-warning'
                            : 'bg-semantic-success-bg text-semantic-success'
                        }`}
                      >
                        {v.stock_qty} units
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {canAdjust ? (
                        <button
                          type="button"
                          onClick={() => openAdjustModal(v)}
                          className="inline-flex items-center gap-1.5 rounded-btn border border-border-light bg-ivory px-3 py-1.5 text-xs font-medium hover:border-gold"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" /> Adjust
                        </button>
                      ) : (
                        <span className="text-xs text-ink-muted">Read-only</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Recent Inventory Logs */}
      <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-medium">
          <History className="h-5 w-5 text-gold-hover" /> Recent Stock
          Adjustments
        </h2>
        {logs.length === 0 ? (
          <p className="text-xs text-ink-muted">No stock movements logged yet.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-border-light bg-ivory px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold">
                    {log.product_variants?.products?.name || 'SKU'}{' '}
                    ({log.product_variants?.size_label})
                  </span>{' '}
                  — {log.previous_stock} →{' '}
                  <strong className="text-ink-primary">{log.new_stock}</strong>{' '}
                  <span className="text-ink-muted">({log.reason})</span>
                </div>
                <span className="text-[11px] text-ink-muted">
                  {log.profiles?.full_name || log.profiles?.email || 'Staff'} ·{' '}
                  {new Date(log.created_at).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stock Adjustment Modal */}
      <AdminModal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust Stock — ${adjustTarget?.sku || ''}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4 text-sm">
          <div>
            <p className="text-xs text-ink-secondary">
              {adjustTarget?.products?.name} ({adjustTarget?.size_label}) · Current
              Stock: <strong>{adjustTarget?.stock_qty}</strong>
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              New Stock Quantity
            </label>
            <input
              type="number"
              min={0}
              required
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Adjustment Reason
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAdjustTarget(null)}
              className="btn-outline-gold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary-obsidian text-xs"
            >
              {saving ? 'Updating...' : 'Commit Adjustment'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
