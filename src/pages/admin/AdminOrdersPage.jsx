import { useEffect, useState } from 'react';
import { Eye, Search, Truck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { ORDER_STATUSES } from '../../config/constants';
import { formatINR } from '../../utils/formatters';
import { logActivity } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function AdminOrdersPage() {
  const { user, role } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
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
    setOrderNotes(order.notes || '');
  }

  async function handleUpdateOrder(e) {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);

    const { error } = await supabase
      .from('orders')
      .update({
        status: editStatus,
        courier_name: courierName.trim() || null,
        tracking_number: trackingNumber.trim() || null,
        notes: orderNotes.trim() || null,
      })
      .eq('id', selectedOrder.id);

    setSaving(false);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'update_order_fulfillment',
      entityType: 'order',
      entityId: selectedOrder.id,
      details: {
        order_number: selectedOrder.order_number,
        new_status: editStatus,
        courier_name: courierName.trim() || null,
        tracking_number: trackingNumber.trim() || null,
      },
    });

    setAlert({
      type: 'success',
      message: `Order ${selectedOrder.order_number} updated to ${editStatus}.`,
    });
    setSelectedOrder(null);
    fetchOrders();
  }

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchesPayment =
      paymentFilter === 'all' || o.payment_method === paymentFilter;
    const matchesSearch =
      o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.shipping_address_snapshot?.full_name || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    return matchesStatus && matchesPayment && matchesSearch;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Fulfillment"
        title="Orders Management"
        subtitle="Filter orders by status or payment method, inspect GST/item snapshots, and update courier tracking."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-btn px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] ${
                statusFilter === st
                  ? 'bg-obsidian text-gold'
                  : 'border border-border-light bg-ivory-surface text-ink-secondary hover:border-gold'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="h-9 rounded-btn border border-border-light bg-ivory-surface px-3 text-xs font-semibold uppercase"
          >
            <option value="all">All Payments</option>
            <option value="razorpay">Razorpay</option>
            <option value="cod">COD</option>
          </select>

          <div className="relative w-56">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Order # or customer..."
              className="h-9 w-full rounded-btn border border-border-light bg-ivory-surface pl-9 pr-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Customer &amp; State</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-ink-muted">
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-ink-muted">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-ivory/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{order.order_number}</p>
                      <p className="text-xs text-ink-muted">
                        {new Date(order.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">
                        {order.shipping_address_snapshot?.full_name || 'Customer'}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {order.shipping_address_snapshot?.city},{' '}
                        {order.shipping_address_snapshot?.state}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold uppercase">
                        {order.payment_method}
                      </p>
                      <StatusBadge status={order.payment_status} />
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {formatINR(order.total_amount_inr)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openInspector(order)}
                        className="inline-flex items-center gap-1.5 rounded-btn border border-border-light px-3 py-1.5 text-xs font-semibold hover:border-gold"
                      >
                        <Eye className="h-3.5 w-3.5" /> Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.order_number}` : ''}
        subtitle={
          selectedOrder
            ? `Placed ${new Date(selectedOrder.created_at).toLocaleString('en-IN')}`
            : ''
        }
      >
        {selectedOrder ? (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-card border border-border-light bg-ivory p-4">
                <p className="eyebrow-luxury text-gold-hover mb-2">
                  Shipping Address Snapshot
                </p>
                <p className="font-semibold">
                  {selectedOrder.shipping_address_snapshot?.full_name}
                </p>
                <p>{selectedOrder.shipping_address_snapshot?.phone}</p>
                <p className="text-ink-secondary mt-1">
                  {selectedOrder.shipping_address_snapshot?.line1}
                  <br />
                  {selectedOrder.shipping_address_snapshot?.city},{' '}
                  {selectedOrder.shipping_address_snapshot?.state} —{' '}
                  {selectedOrder.shipping_address_snapshot?.pincode}
                </p>
              </div>
              <div className="rounded-card border border-border-light bg-ivory p-4 space-y-1.5">
                <p className="eyebrow-luxury text-gold-hover mb-2">
                  Personalization &amp; Samples
                </p>
                <p>
                  <span className="text-ink-muted">Free Sample:</span>{' '}
                  <strong>{selectedOrder.free_sample_choice || 'None'}</strong>
                </p>
                <p>
                  <span className="text-ink-muted">Gift Wrap Fee:</span>{' '}
                  <strong>{formatINR(selectedOrder.gift_wrap_fee_inr)}</strong>
                </p>
                <p>
                  <span className="text-ink-muted">Gift Note:</span>{' '}
                  <span className="italic">
                    {selectedOrder.gift_note || 'None'}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-card border border-border-light overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-ivory text-ink-muted uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Item Snapshot</th>
                    <th className="px-4 py-2.5">HSN / SKU</th>
                    <th className="px-4 py-2.5">Qty</th>
                    <th className="px-4 py-2.5 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {(selectedOrder.order_items || []).map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5 font-medium">
                        {item.product_name_snapshot}{' '}
                        <span className="text-ink-muted">
                          ({item.variant_label_snapshot})
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-ink-muted">
                        {item.hsn_code_snapshot} · {item.sku_snapshot}
                      </td>
                      <td className="px-4 py-2.5">{item.quantity}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">
                        {formatINR(item.line_total_inr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-card border border-border-light bg-ivory p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotal_inr)}</span>
              </div>
              {Number(selectedOrder.discount_amount_inr) > 0 ? (
                <div className="flex justify-between text-semantic-success">
                  <span>Discount ({selectedOrder.coupon_code_snapshot})</span>
                  <span>-{formatINR(selectedOrder.discount_amount_inr)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span>Shipping + COD + Gift Wrap</span>
                <span>
                  {formatINR(
                    Number(selectedOrder.shipping_fee_inr || 0) +
                      Number(selectedOrder.cod_fee_inr || 0) +
                      Number(selectedOrder.gift_wrap_fee_inr || 0)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-light pt-2 text-ink-muted">
                <span>
                  GST ({selectedOrder.gst_rate_snapshot}% · Taxable{' '}
                  {formatINR(selectedOrder.taxable_value_inr)})
                </span>
                <span>
                  {Number(selectedOrder.igst_inr) > 0
                    ? `IGST: ${formatINR(selectedOrder.igst_inr)}`
                    : `CGST: ${formatINR(selectedOrder.cgst_inr)} + SGST: ${formatINR(selectedOrder.sgst_inr)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-light pt-2 text-base font-bold text-ink-primary">
                <span>Grand Total</span>
                <span>{formatINR(selectedOrder.total_amount_inr)}</span>
              </div>
            </div>

            <form
              onSubmit={handleUpdateOrder}
              className="rounded-card border border-gold/40 bg-ivory-surface p-4 space-y-3"
            >
              <div className="flex items-center gap-2 font-serif text-xl font-medium">
                <Truck className="h-5 w-5 text-gold-hover" />
                Update Status &amp; Tracking
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm uppercase"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="Courier Partner"
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Tracking AWB"
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Internal fulfillment notes..."
                className="h-9 w-full rounded-btn border border-border-light bg-ivory px-3 text-xs"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="btn-outline-dark"
                >
                  Close
                </button>
                <button type="submit" disabled={saving} className="btn-gold">
                  {saving ? 'Saving...' : 'Update Order'}
                </button>
              </div>
            </form>
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
