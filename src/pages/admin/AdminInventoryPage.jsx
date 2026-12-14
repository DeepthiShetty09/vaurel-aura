import { useEffect, useState } from 'react';
import { AlertTriangle, History, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import {
  createAdminNotification,
  logActivity,
} from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
} from '../../components/admin/AdminUI';

export default function AdminInventoryPage() {
  const { user, role } = useAuth();
  const [variants, setVariants] = useState([]);
  const [logs, setLogs] = useState([]);
  const [filterLowOnly, setFilterLowOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [adjustTarget, setAdjustTarget] = useState(null);
  const [newStock, setNewStock] = useState(0);
  const [reason, setReason] = useState('Restock batch received');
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
    setReason('Manual stock adjustment');
  }

  async function handleAdjustSubmit(e) {
    e.preventDefault();
    if (!adjustTarget) return;
    setSaving(true);

    const prevQty = Number(adjustTarget.stock_qty);
    const nextQty = Number(newStock);
    const delta = nextQty - prevQty;

    try {
      const { error: updErr } = await supabase
        .from('product_variants')
        .update({ stock_qty: nextQty })
        .eq('id', adjustTarget.id);
      if (updErr) throw updErr;

      const { error: logErr } = await supabase.from('inventory_logs').insert({
        variant_id: adjustTarget.id,
        change_qty: delta,
        previous_stock: prevQty,
        new_stock: nextQty,
        reason: reason.trim() || 'Stock adjustment',
        actor_id: user?.id,
      });
      if (logErr) throw logErr;

      if (nextQty <= Number(adjustTarget.low_stock_threshold || 10)) {
        await createAdminNotification({
          type: 'low_stock',
          title: `Low Stock: ${adjustTarget.products?.name || adjustTarget.sku}`,
          message: `SKU ${adjustTarget.sku} (${adjustTarget.size_label}) is at ${nextQty} units.`,
          entityType: 'product_variant',
          entityId: adjustTarget.id,
        });
      }

      await logActivity({
        actorId: user?.id,
        actorRole: role,
        action: 'adjust_inventory',
        entityType: 'product_variant',
        entityId: adjustTarget.id,
        details: { sku: adjustTarget.sku, previous: prevQty, next: nextQty, reason },
      });

      setAdjustTarget(null);
      setAlert({
        type: 'success',
        message: `Updated ${adjustTarget.sku} stock from ${prevQty} to ${nextQty}.`,
      });
      fetchInventory();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  const displayed = filterLowOnly
    ? variants.filter(
        (v) => Number(v.stock_qty) <= Number(v.low_stock_threshold || 10)
      )
    : variants;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Stock Control"
        title="Inventory & Stock Management"
        subtitle="Monitor low-stock fragrance variants and record every stock adjustment into inventory_logs."
        action={
          <button
            type="button"
            onClick={() => setFilterLowOnly((v) => !v)}
            className={filterLowOnly ? 'btn-gold' : 'btn-outline-dark'}
          >
            {filterLowOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-8 overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Fragrance &amp; SKU</th>
                <th className="px-4 py-3.5">Variant</th>
                <th className="px-4 py-3.5">Stock Qty</th>
                <th className="px-4 py-3.5">Low-Stock Cap</th>
                <th className="px-5 py-3.5 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-muted">
                    Loading variants...
                  </td>
                </tr>
              ) : displayed.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-muted">
                    No variants matching filter.
                  </td>
                </tr>
              ) : (
                displayed.map((v) => {
                  const isLow =
                    Number(v.stock_qty) <= Number(v.low_stock_threshold || 10);
                  return (
                    <tr
                      key={v.id}
                      className={isLow ? 'bg-semantic-warning-bg/40' : 'hover:bg-ivory/50'}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {v.products?.name || 'Fragrance'}
                        </p>
                        <p className="font-mono text-xs text-ink-muted">{v.sku}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {v.size_label} · {v.format_type}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isLow ? 'text-semantic-error' : 'text-semantic-success'
                          }`}
                        >
                          {isLow ? <AlertTriangle className="h-3.5 w-3.5" /> : null}
                          {v.stock_qty}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary">
                        ≤ {v.low_stock_threshold}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openAdjustModal(v)}
                          className="btn-obsidian !h-8 !px-3.5 !text-[11px] gap-1.5"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" /> Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Inventory Logs */}
      <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-2xl font-medium">
          <History className="h-5 w-5 text-gold-hover" /> Recent Inventory Logs
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No stock adjustments recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-light text-ink-muted uppercase">
                <tr>
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5">Product / SKU</th>
                  <th className="pb-2.5">Change</th>
                  <th className="pb-2.5">Reason</th>
                  <th className="pb-2.5">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 text-ink-muted">
                      {new Date(l.created_at).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 font-medium">
                      {l.product_variants?.products?.name} ({l.product_variants?.sku})
                    </td>
                    <td className="py-2.5 font-semibold">
                      {l.previous_stock} → {l.new_stock} (
                      {l.change_qty >= 0 ? `+${l.change_qty}` : l.change_qty})
                    </td>
                    <td className="py-2.5 text-ink-secondary">{l.reason}</td>
                    <td className="py-2.5 text-ink-muted">
                      {l.profiles?.full_name || l.profiles?.email || 'Admin'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        isOpen={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={
          adjustTarget
            ? `Adjust Stock: ${adjustTarget.products?.name} (${adjustTarget.size_label})`
            : ''
        }
        maxWidth="max-w-md"
      >
        {adjustTarget ? (
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <p className="text-xs text-ink-secondary">
              SKU: <strong className="font-mono">{adjustTarget.sku}</strong> ·
              Current Stock: <strong>{adjustTarget.stock_qty}</strong>
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                New Stock Quantity *
              </label>
              <input
                type="number"
                min={0}
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Audit Reason *
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="btn-outline-dark"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-gold">
                {saving ? 'Updating...' : 'Save Stock'}
              </button>
            </div>
          </form>
        ) : null}
      </AdminModal>
    </div>
  );
}
