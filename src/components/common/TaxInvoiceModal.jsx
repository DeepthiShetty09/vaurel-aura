import { Printer, X } from 'lucide-react';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { formatINR } from '../../utils/formatters';

export default function TaxInvoiceModal({ order, onClose }) {
  const settings = useStoreSettings();
  if (!order) return null;

  const addr = order.shipping_address_snapshot || {};
  const destinationState = addr.state || '';
  const cgst = Number(order.cgst_inr || 0);
  const sgst = Number(order.sgst_inr || 0);
  const igst = Number(order.igst_inr || 0);
  const taxableValue = Number(order.taxable_value_inr || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/75 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-card border border-border-light bg-white p-6 text-ink-primary shadow-floating-bar sm:p-8 print:max-h-none print:border-0 print:shadow-none">
        <div className="mb-6 flex items-center justify-between border-b border-border-light pb-4 print:hidden">
          <div>
            <p className="eyebrow-luxury text-gold-hover">
              Tax Invoice ({order.gst_rate_snapshot || 18}% GST)
            </p>
            <h2 className="font-serif text-2xl font-medium">
              Invoice #{order.order_number}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-gold gap-2 !h-10 !px-5"
            >
              <Printer className="h-4 w-4" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="rounded-btn border border-border-light p-2 hover:bg-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 text-xs">
          <div className="flex flex-col justify-between gap-4 border-b border-border-light pb-5 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="VAUREL AURA"
                className="h-12 w-auto object-contain"
              />
              <div>
                <h1 className="font-serif text-2xl font-semibold tracking-[0.1em]">
                  {settings.brand_name}
                </h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-hover">
                  {settings.tagline}
                </p>
                <p className="mt-1 text-ink-secondary">
                  {settings.city}, {settings.state}, India
                </p>
                <p className="text-ink-secondary">
                  GSTIN: <strong className="font-mono">{settings.gstin}</strong> ·
                  HSN: <strong className="font-mono">{settings.default_hsn_code}</strong>
                </p>
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-sm font-bold uppercase tracking-wider">
                TAX INVOICE
              </p>
              <p>
                Order No: <strong>{order.order_number}</strong>
              </p>
              <p>
                Date:{' '}
                {new Date(order.created_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <p>
                Payment:{' '}
                <strong className="uppercase">{order.payment_method}</strong> (
                {order.payment_status})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-btn border border-border-light bg-ivory p-3.5">
              <p className="font-semibold uppercase tracking-wider text-ink-muted mb-1">
                Billed &amp; Shipped To
              </p>
              <p className="font-semibold text-sm">{addr.full_name}</p>
              <p>{addr.phone}</p>
              <p className="text-ink-secondary">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ''}
                <br />
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
            </div>

            <div className="rounded-btn border border-border-light bg-ivory p-3.5 space-y-1">
              <p className="font-semibold uppercase tracking-wider text-ink-muted mb-1">
                Supply &amp; Tax Jurisdiction
              </p>
              <p>
                Place of Supply:{' '}
                <strong>{destinationState || settings.state}</strong>
              </p>
              <p>
                Tax Regime:{' '}
                <strong>
                  {igst > 0
                    ? 'Inter-State (18% IGST)'
                    : 'Intra-State Karnataka (9% CGST + 9% SGST)'}
                </strong>
              </p>
              {order.free_sample_choice ? (
                <p>Complimentary Sample: {order.free_sample_choice}</p>
              ) : null}
            </div>
          </div>

          <table className="w-full border border-border-light text-left">
            <thead className="bg-obsidian text-ink-on-dark uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5">HSN</th>
                <th className="px-3 py-2.5">Qty</th>
                <th className="px-3 py-2.5 text-right">Rate (Incl. GST)</th>
                <th className="px-3 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {(order.order_items || []).map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold">{item.product_name_snapshot}</p>
                    <p className="text-[11px] text-ink-muted">
                      {item.variant_label_snapshot} · SKU: {item.sku_snapshot}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 font-mono">
                    {item.hsn_code_snapshot || settings.default_hsn_code}
                  </td>
                  <td className="px-3 py-2.5">{item.quantity}</td>
                  <td className="px-3 py-2.5 text-right">
                    {formatINR(item.unit_price_snapshot_inr)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">
                    {formatINR(item.line_total_inr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 rounded-btn border border-border-light bg-ivory p-4">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Taxable Value</span>
                <span>{formatINR(taxableValue)}</span>
              </div>
              {igst > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">IGST (18%)</span>
                  <span>{formatINR(igst)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">CGST (9%)</span>
                    <span>{formatINR(cgst)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">SGST (9%)</span>
                    <span>{formatINR(sgst)}</span>
                  </div>
                </>
              )}
              {Number(order.discount_amount_inr) > 0 ? (
                <div className="flex justify-between text-semantic-success">
                  <span>Discount ({order.coupon_code_snapshot})</span>
                  <span>-{formatINR(order.discount_amount_inr)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-ink-secondary">
                  Shipping ({order.shipping_method})
                </span>
                <span>{formatINR(order.shipping_fee_inr)}</span>
              </div>
              {order.payment_method === 'cod' || Number(order.cod_fee_inr) > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">COD Handling Fee</span>
                  <span>
                    {Number(order.cod_fee_inr) === 0
                      ? 'FREE (₹0)'
                      : formatINR(order.cod_fee_inr)}
                  </span>
                </div>
              ) : null}
              {Number(order.gift_wrap_fee_inr) > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Gold Gift Wrap</span>
                  <span>{formatINR(order.gift_wrap_fee_inr)}</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border-light pt-2 text-sm font-bold">
                <span>Grand Total (INR)</span>
                <span>{formatINR(order.total_amount_inr)}</span>
              </div>
            </div>
          </div>

          <p className="border-t border-border-light pt-3 text-center text-[11px] text-ink-muted">
            All prices include 18% GST. Computer-generated invoice for VAUREL AURA (Demo GSTIN {settings.gstin}).
          </p>
        </div>
      </div>
    </div>
  );
}
