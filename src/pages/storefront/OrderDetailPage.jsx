import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  FileText,
  Package,
  Truck,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/formatters';
import TaxInvoiceModal from '../../components/common/TaxInvoiceModal';

const MILESTONES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justConfirmed = searchParams.get('confirmed') === '1';

  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', id)
        .maybeSingle(),
      supabase
        .from('order_status_history')
        .select('*')
        .eq('order_id', id)
        .order('created_at', { ascending: true }),
    ]).then(([ordRes, histRes]) => {
      setOrder(ordRes.data || null);
      setHistory(histRes.data || []);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="container-luxury py-16">
        <div className="h-64 animate-pulse rounded-card bg-ivory-sand" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-luxury py-20 text-center space-y-4">
        <h1 className="font-serif text-4xl">Order Not Found</h1>
        <Link to="/account" className="btn-obsidian">
          Back to Account
        </Link>
      </div>
    );
  }

  const currentIdx = MILESTONES.indexOf(order.status);
  const addr = order.shipping_address_snapshot || {};

  return (
    <div className="bg-ivory py-12">
      <div className="container-luxury max-w-4xl space-y-6">
        {justConfirmed ? (
          <div className="rounded-card border border-semantic-success/30 bg-semantic-success-bg p-6 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-9 w-9 text-semantic-success" />
            <h2 className="font-serif text-3xl text-ink-primary">
              Order {order.order_number} Confirmed!
            </h2>
            <p className="text-xs text-ink-secondary">
              Thank you for choosing VAUREL AURA. Your parcel is queued at our Udupi atelier.
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-light pb-5">
          <div>
            <p className="eyebrow-luxury text-gold-hover">Order Record</p>
            <h1 className="mt-1 font-serif text-3xl font-medium md:text-4xl">
              {order.order_number}
            </h1>
            <p className="text-xs text-ink-muted">
              Placed on {new Date(order.created_at).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/track-order?order=${encodeURIComponent(order.order_number)}`}
              className="btn-obsidian gap-2 !h-10 !px-4"
            >
              <Truck className="h-4 w-4" /> Track Order
            </Link>
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="btn-gold gap-2 !h-10 !px-5"
            >
              <FileText className="h-4 w-4" /> GST Tax Invoice
            </button>
            <Link to="/account" className="btn-outline-dark !h-10 !px-4">
              All Orders
            </Link>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-5">
          <h2 className="font-serif text-2xl font-medium">Live Fulfillment Timeline</h2>
          {order.status === 'cancelled' ? (
            <p className="rounded-btn bg-semantic-error-bg p-4 text-sm font-medium text-semantic-error">
              This order was cancelled.
            </p>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {MILESTONES.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step} className="text-center space-y-2">
                    <div
                      className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border ${
                        done
                          ? 'border-gold bg-obsidian text-gold'
                          : 'border-border-light bg-ivory text-ink-muted'
                      }`}
                    >
                      {step === 'shipped' ? (
                        <Truck className="h-4 w-4" />
                      ) : step === 'delivered' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Package className="h-4 w-4" />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold uppercase">{step}</p>
                  </div>
                );
              })}
            </div>
          )}

          {history.length > 0 ? (
            <ul className="border-t border-border-light pt-4 space-y-2 text-xs">
              {history.map((h) => (
                <li key={h.id} className="flex justify-between text-ink-secondary">
                  <span>
                    <strong className="uppercase text-ink-primary">{h.status}</strong> —{' '}
                    {h.note}
                  </span>
                  <span className="text-ink-muted">
                    {new Date(h.created_at).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Shipping & Items */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-card border border-border-light bg-ivory-surface p-5 text-sm space-y-1">
            <p className="eyebrow-luxury text-gold-hover mb-2">Delivery Address</p>
            <p className="font-semibold">{addr.full_name}</p>
            <p className="text-xs text-ink-secondary">
              {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
            </p>
            <p className="text-xs text-ink-muted">{addr.phone}</p>
            {order.courier_name || order.tracking_number ? (
              <p className="pt-2 text-xs font-semibold text-gold-hover">
                Courier: {order.courier_name} · AWB: {order.tracking_number}
              </p>
            ) : null}
          </div>

          <div className="rounded-card border border-border-light bg-ivory-surface p-5 text-sm space-y-1.5">
            <p className="eyebrow-luxury text-gold-hover mb-2">Payment &amp; Tax</p>
            <div className="flex justify-between text-xs">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal_inr)}</span>
            </div>
            {Number(order.discount_amount_inr) > 0 ? (
              <div className="flex justify-between text-xs text-semantic-success">
                <span>Discount ({order.coupon_code_snapshot})</span>
                <span>-{formatINR(order.discount_amount_inr)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-xs">
              <span>Shipping + COD + Gift Wrap</span>
              <span>
                {formatINR(
                  Number(order.shipping_fee_inr || 0) +
                    Number(order.cod_fee_inr || 0) +
                    Number(order.gift_wrap_fee_inr || 0)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-border-light pt-2 font-bold">
              <span>Grand Total</span>
              <span>{formatINR(order.total_amount_inr)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-card border border-border-light bg-ivory-surface overflow-hidden shadow-card">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-ink-muted uppercase">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {(order.order_items || []).map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium">
                    {item.product_name_snapshot} ({item.variant_label_snapshot})
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-muted">
                    {item.sku_snapshot}
                  </td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatINR(item.line_total_inr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <TaxInvoiceModal
        order={invoiceOpen ? order : null}
        onClose={() => setInvoiceOpen(false)}
      />
    </div>
  );
}
