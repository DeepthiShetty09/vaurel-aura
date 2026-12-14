import { useEffect, useState } from 'react';
import { Eye, Gift, Search, Sparkles, Truck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { ORDER_STATUSES } from '../../config/constants';
import { formatINR } from '../../utils/formatters';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function StaffOrdersPage() {
  const { hasPermission } = useAuth();
  const canUpdateOrders = hasPermission('orders.update_status');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  }

  function openInspector(order) {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setCourierName(order.courier_name || '');
    setTrackingNumber(order.tracking_number || '');
    setOrderNote(order.notes || '');
  }

  async function handleSaveOrder(e) {
    e.preventDefault();
    if (!selectedOrder || !canUpdateOrders) return;
    setSaving(true);

    try {
      if (editStatus !== selectedOrder.status) {
        const { error: statusErr } = await supabase.rpc('update_order_status', {
          p_order_id: selectedOrder.id,
          p_new_status: editStatus,
          p_note: orderNote.trim() || null,
        });
        if (statusErr) throw statusErr;
      }

      const courierChanged =
        (courierName.trim() || null) !== (selectedOrder.courier_name || null) ||
        (trackingNumber.trim() || null) !==
          (selectedOrder.tracking_number || null);

      if (courierChanged) {
        const { error: shipErr } = await supabase.rpc('update_order_shipment', {
          p_order_id: selectedOrder.id,
          p_courier_name: courierName.trim() || null,
          p_tracking_number: trackingNumber.trim() || null,
          p_note: orderNote.trim() || null,
        });
        if (shipErr) throw shipErr;
      }

      setAlert({
        type: 'success',
        message: `Order ${selectedOrder.order_number} updated.`,
      });
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.order_number.toLowerCase().includes(q) ||
      (o.shipping_address_snapshot?.full_name || '').toLowerCase().includes(q) ||
      (o.tracking_number || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Fulfillment Desk"
        title="Orders & Dispatch Queue"
        subtitle="Inspect perfume orders, gift notes, and free 2ml samples; update fulfillment stages and courier AWB numbers."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-btn px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                statusFilter === st
                  ? 'bg-obsidian text-gold'
                  : 'border border-border-light bg-ivory-surface text-ink-secondary hover:border-gold'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Order #, customer, or AWB..."
            className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Order</th>
              <th className="px-4 py-3.5">Customer &amp; State</th>
              <th className="px-4 py-3.5">Payment</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Courier / AWB</th>
              <th className="px-4 py-3.5 text-right">Total</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-ink-muted">
                  Loading orders...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-ink-muted">
                  No orders match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id} className="hover:bg-ivory/50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{order.order_number}</p>
                    <p className="text-[11px] text-ink-muted">
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium">
                      {order.shipping_address_snapshot?.full_name || 'Guest'}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {order.shipping_address_snapshot?.city},{' '}
                      {order.shipping_address_snapshot?.state}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 uppercase text-xs font-semibold">
                    {order.payment_method}
                    <span className="ml-1 text-[10px] text-ink-muted">
                      ({order.payment_status})
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {order.courier_name ? (
                      <>
                        <p className="font-semibold">{order.courier_name}</p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {order.tracking_number || 'Pending AWB'}
                        </p>
                      </>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold">
                    {formatINR(order.total_amount_inr)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openInspector(order)}
                      className="inline-flex items-center gap-1.5 rounded-btn border border-border-light bg-ivory px-3 py-1.5 text-xs font-medium hover:border-gold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {canUpdateOrders ? 'Process' : 'View'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Inspector & Fulfillment Modal */}
      <AdminModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.order_number || ''}`}
      >
        {selectedOrder ? (
          <div className="space-y-5 text-sm">
            {/* Address & Special Requests */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-btn border border-border-light bg-ivory p-4 text-xs space-y-1">
                <p className="font-semibold uppercase tracking-[0.1em] text-gold-hover">
                  Shipping Address
                </p>
                <p className="font-semibold text-ink-primary">
                  {selectedOrder.shipping_address_snapshot?.full_name}
                </p>
                <p>{selectedOrder.shipping_address_snapshot?.line1}</p>
                {selectedOrder.shipping_address_snapshot?.line2 ? (
                  <p>{selectedOrder.shipping_address_snapshot.line2}</p>
                ) : null}
                <p>
                  {selectedOrder.shipping_address_snapshot?.city},{' '}
                  {selectedOrder.shipping_address_snapshot?.state} —{' '}
                  {selectedOrder.shipping_address_snapshot?.pincode}
                </p>
                <p className="text-ink-muted">
                  Phone: {selectedOrder.shipping_address_snapshot?.phone}
                </p>
              </div>

              <div className="rounded-btn border border-border-light bg-ivory p-4 text-xs space-y-2">
                <p className="font-semibold uppercase tracking-[0.1em] text-gold-hover">
                  Packing Checklist
                </p>
                <p className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-gold-hover" />
                  Free 2ml Sample:{' '}
                  <strong>
                    {selectedOrder.free_sample_choice || 'Chef Choice Vial'}
                  </strong>
                </p>
                <p className="flex items-center gap-1.5">
                  <Gift className="h-3.5 w-3.5 text-gold-hover" />
                  Gift Wrap:{' '}
                  <strong>
                    {Number(selectedOrder.gift_wrap_fee_inr) > 0
                      ? 'YES (+₹99 Signature Box)'
                      : 'Standard Packaging'}
                  </strong>
                </p>
                {selectedOrder.gift_note ? (
                  <p className="rounded bg-ivory-sand p-2 italic text-ink-primary">
                    &ldquo;{selectedOrder.gift_note}&rdquo;
                  </p>
                ) : null}
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-btn border border-border-light overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-ivory text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                  <tr>
                    <th className="px-3 py-2">Fragrance</th>
                    <th className="px-3 py-2">Variant / SKU</th>
                    <th className="px-3 py-2 text-center">Qty</th>
                    <th className="px-3 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {(selectedOrder.order_items || []).map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 font-semibold">
                        {item.product_name_snapshot}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">
                        {item.variant_label_snapshot} · {item.sku_snapshot}
                      </td>
                      <td className="px-3 py-2 text-center font-semibold">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold">
                        {formatINR(item.line_total_inr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Update Fulfillment Form */}
            {canUpdateOrders ? (
              <form
                onSubmit={handleSaveOrder}
                className="space-y-4 rounded-card border border-gold/40 bg-ivory-sand p-4"
              >
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-primary">
                  <Truck className="h-4 w-4 text-gold-hover" /> Update
                  Fulfillment &amp; Courier AWB
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase">
                      Order Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="h-9 w-full rounded-btn border border-border-light bg-ivory px-2.5 text-xs capitalize"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase">
                      Courier Name
                    </label>
                    <input
                      type="text"
                      value={courierName}
                      onChange={(e) => setCourierName(e.target.value)}
                      placeholder="e.g., BlueDart, Delhivery"
                      className="h-9 w-full rounded-btn border border-border-light bg-ivory px-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase">
                      Tracking AWB
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="AWB123456789"
                      className="h-9 w-full rounded-btn border border-border-light bg-ivory px-2.5 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase">
                    Internal Dispatch Note
                  </label>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="e.g., Packed with Velvet signature box & dispatched from Udupi hub"
                    className="h-9 w-full rounded-btn border border-border-light bg-ivory px-2.5 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="btn-outline-gold text-xs"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary-obsidian text-xs"
                  >
                    {saving ? 'Saving...' : 'Save Fulfillment Update'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-btn border border-border-light bg-ivory p-3 text-xs text-ink-muted">
                Read-only view (<code>orders.update_status</code> permission required to update shipment).
              </div>
            )}
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
