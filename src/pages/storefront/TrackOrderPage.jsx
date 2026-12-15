import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Package, Search, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/formatters';
import TaxInvoiceModal from '../../components/common/TaxInvoiceModal';

const MILESTONES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const initialQueryOrder = (searchParams.get('order') || '').trim().toUpperCase();
  const isPaidRedirect =
    searchParams.get('paid') === '1' || Boolean(location.state?.paymentCompleted);

  const [orderNumber, setOrderNumber] = useState(initialQueryOrder);
  const [recentOrders, setRecentOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  async function fetchOrderByNumber(rawNumber) {
    const clean = String(rawNumber || '').trim().toUpperCase();
    setError('');
    setOrder(null);
    setHistory([]);
    if (!clean) return;
    if (!isSupabaseConfigured) {
      setError('Configure Supabase in .env to track live orders.');
      return;
    }
    if (!user) {
      setError('Please sign in to your VAUREL AURA account to view order tracking details.');
      return;
    }

    setSearching(true);
    const { data, error: dbErr } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', clean)
      .maybeSingle();

    if (dbErr || !data) {
      setSearching(false);
      setError('No matching order found for your account.');
      return;
    }

    const { data: histData } = await supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', data.id)
      .order('created_at', { ascending: true });

    setSearching(false);
    setOrder(data);
    setHistory(histData || []);
  }

  useEffect(() => {
    if (authLoading || !user || !isSupabaseConfigured) return;

    supabase
      .from('orders')
      .select('id, order_number, status, total_amount_inr, payment_method, payment_status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => {
        setRecentOrders(data || []);
      });
  }, [user, authLoading]);

  useEffect(() => {
    const qOrder = (searchParams.get('order') || '').trim().toUpperCase();
    if (qOrder) {
      setOrderNumber(qOrder);
      if (!authLoading && user) {
        fetchOrderByNumber(qOrder);
      }
    }
  }, [searchParams, user, authLoading]);

  function handleLookup(e) {
    e.preventDefault();
    const clean = orderNumber.trim().toUpperCase();
    if (!clean) return;
    setSearchParams({ order: clean });
    fetchOrderByNumber(clean);
  }

  const currentStepIdx = order ? MILESTONES.indexOf(order.status) : -1;

  return (
    <div className="bg-ivory py-14 md:py-20">
      <div className="container-luxury max-w-3xl space-y-8">
        <div className="space-y-2 text-center">
          <p className="eyebrow-luxury text-gold-hover">Udupi Fulfillment · WEAR YOUR AURA</p>
          <h1 className="font-serif text-4xl font-medium md:text-5xl">
            Track Your <span className="italic text-gold-hover">Parcel</span>
          </h1>
          <p className="text-sm text-ink-secondary">
            Enter your VAUREL AURA order number or select an order below to view live milestones, courier tracking, and your 18% GST invoice.
          </p>
        </div>

        {isPaidRedirect && order ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-semantic-success/35 bg-semantic-success-bg p-4 text-sm text-semantic-success">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  Paid Successfully · Payment Completed — Order Placed
                </p>
                <p className="text-xs opacity-90">
                  Order <strong>{order.order_number}</strong> is confirmed and queued at our Udupi atelier.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="btn-gold !h-9 !px-4 !text-[11px] gap-1.5"
            >
              <FileText className="h-3.5 w-3.5" /> 18% GST Invoice
            </button>
          </div>
        ) : null}

        <form onSubmit={handleLookup} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="Enter order number (e.g. VA-2026-...)"
              className="h-11 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="btn-gold shrink-0"
          >
            {searching ? 'Checking...' : 'Track'}
          </button>
        </form>

        {recentOrders.length > 0 ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-hover">
              Your Recent Orders (Click to Track)
            </p>
            <div className="flex flex-wrap gap-2">
              {recentOrders.map((ro) => {
                const isActive = order?.order_number === ro.order_number;
                return (
                  <button
                    key={ro.id}
                    type="button"
                    onClick={() => {
                      setOrderNumber(ro.order_number);
                      setSearchParams({ order: ro.order_number });
                    }}
                    className={`cursor-pointer rounded-btn border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-gold bg-obsidian text-white'
                        : 'border-border-light bg-ivory text-ink-primary hover:border-gold'
                    }`}
                  >
                    {ro.order_number} ·{' '}
                    <span className={isActive ? 'text-gold uppercase' : 'uppercase text-gold-hover'}>
                      {ro.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-card border border-semantic-error/30 bg-semantic-error-bg p-4 text-sm text-semantic-error">
            {error}
          </div>
        ) : null}

        {order ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-light pb-4">
              <div>
                <p className="text-xs text-ink-muted">Order Number</p>
                <p className="font-serif text-2xl font-semibold">
                  {order.order_number}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Payment:{' '}
                  <span className="uppercase font-medium text-ink-primary">
                    {order.payment_method}
                  </span>{' '}
                  ·{' '}
                  {order.payment_status === 'paid' ? (
                    <span className="font-semibold text-semantic-success">
                      Paid Successfully
                    </span>
                  ) : (
                    <span>({order.payment_status})</span>
                  )}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-muted">Order Total (Incl. 18% GST)</p>
                <p className="text-base font-bold">
                  {formatINR(order.total_amount_inr)}
                </p>
              </div>
            </div>

            {order.status === 'cancelled' ? (
              <div className="rounded-btn bg-semantic-error-bg p-4 text-sm font-medium text-semantic-error">
                This order has been cancelled.
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2">
                {MILESTONES.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div key={step} className="space-y-2 text-center">
                      <div
                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border ${
                          completed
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
                      <p
                        className={`text-[10px] font-semibold uppercase sm:text-[11px] ${
                          completed ? 'text-ink-primary' : 'text-ink-muted'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {Array.isArray(order.order_items) && order.order_items.length > 0 ? (
              <div className="rounded-btn border border-border-light bg-ivory p-4 space-y-1.5 text-xs">
                <p className="font-semibold uppercase tracking-wider text-gold-hover">
                  Items in Parcel
                </p>
                {order.order_items.map((it) => (
                  <div key={it.id} className="flex justify-between gap-2 text-ink-secondary">
                    <span>
                      {it.quantity} × {it.product_name_snapshot} ({it.variant_label_snapshot})
                    </span>
                    <span className="shrink-0 font-semibold text-ink-primary">
                      {formatINR(it.line_total_inr)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="space-y-2 rounded-btn border border-border-light bg-ivory p-4 text-xs">
              <p>
                <strong>Courier:</strong> {order.courier_name || 'Awaiting dispatch from Udupi'}
              </p>
              <p>
                <strong>Tracking AWB:</strong>{' '}
                {order.tracking_number || 'Will appear once shipped'}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(true)}
                  className="inline-flex items-center gap-1.5 font-semibold text-gold-hover underline"
                >
                  <FileText className="h-3.5 w-3.5" /> View / Print 18% GST Invoice
                </button>
                <Link
                  to={`/account/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-ink-primary underline hover:text-gold-hover"
                >
                  Full Order Details →
                </Link>
              </div>
            </div>

            {history.length > 0 ? (
              <ul className="space-y-1.5 border-t border-border-light pt-3 text-xs">
                {history.map((h) => (
                  <li key={h.id} className="flex flex-wrap justify-between gap-2 text-ink-secondary">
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
        ) : null}
      </div>

      {invoiceOpen && order ? (
        <TaxInvoiceModal order={order} onClose={() => setInvoiceOpen(false)} />
      ) : null}
    </div>
  );
}
