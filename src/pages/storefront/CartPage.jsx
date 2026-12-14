import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { formatINR } from '../../utils/formatters';
import {
  SAMPLE_VIALS,
  validateCouponViaRpc,
} from '../../services/storefrontService';
import ProductImage from '../../components/common/ProductImage';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    discountAmount,
    giftWrap,
    setGiftWrap,
    giftWrapFee,
    giftNote,
    setGiftNote,
    freeSampleChoice,
    setFreeSampleChoice,
    bonusSampleUnlocked,
    amountToFreeShipping,
    amountToBonusVial,
    bonusSampleThreshold,
    appliedCoupon,
    setAppliedCoupon,
  } = useCart();
  const settings = useStoreSettings();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  async function handleCoupon(e) {
    e.preventDefault();
    setCouponMsg('');
    try {
      const valid = await validateCouponViaRpc(couponInput, subtotal);
      setAppliedCoupon(valid);
      setCouponInput('');
    } catch (err) {
      setCouponMsg(err.message);
    }
  }

  const estimatedTotal = Math.max(0, subtotal - discountAmount + giftWrapFee);

  return (
    <div className="bg-ivory py-12 md:py-16">
      <div className="container-luxury">
        <div className="mb-8 border-b border-border-light pb-5">
          <p className="eyebrow-luxury text-gold-hover">Shopping Bag</p>
          <h1 className="mt-1 font-serif text-4xl font-medium">
            Your Curated <span className="italic text-gold-hover">Aura</span>
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-14 text-center space-y-4">
            <ShoppingBag className="mx-auto h-12 w-12 text-ink-muted" strokeWidth={1.2} />
            <h2 className="font-serif text-3xl">Your bag is currently empty</h2>
            <p className="text-sm text-ink-secondary">
              Explore our EDP, Extrait, Attars, Roll-Ons, and Discovery Sets.
            </p>
            <Link to="/shop" className="btn-gold">
              Discover Fragrances
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              <div className="rounded-card border border-border-light bg-ivory-sand p-4 text-xs space-y-1">
                <p className="font-semibold">
                  {amountToFreeShipping === 0
                    ? '✓ Free Pan-India Standard Shipping Unlocked!'
                    : `Add ${formatINR(amountToFreeShipping)} more for Free Pan-India Shipping`}
                </p>
                <p className="text-ink-secondary">
                  {bonusSampleUnlocked
                    ? `✓ Bonus 2ml Sample Vial Unlocked (orders ≥ ${formatINR(bonusSampleThreshold)})`
                    : `Add ${formatINR(amountToBonusVial)} more to unlock a Bonus 2ml Sample Vial`}
                </p>
              </div>

              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-4 rounded-card border border-border-light bg-ivory-surface p-4 shadow-card"
                >
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-btn border border-border-light bg-ivory">
                    <ProductImage
                      src={item.image}
                      productName={item.name}
                      sizeLabel={item.sizeLabel}
                      disableScaling
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-serif text-xl font-medium hover:text-gold-hover"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-ink-secondary">
                          {item.sizeLabel} · {item.formatType} · SKU {item.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="text-ink-muted hover:text-semantic-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-btn border border-border-light bg-ivory">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="px-3 py-1.5"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="px-3 py-1.5"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-bold">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-5">
                <h2 className="font-serif text-2xl font-medium">
                  Order Summary
                </h2>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-gold-hover" /> Free 2ml Sample
                  </label>
                  <select
                    value={freeSampleChoice}
                    onChange={(e) => setFreeSampleChoice(e.target.value)}
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-xs"
                  >
                    {SAMPLE_VIALS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-btn border border-border-light bg-ivory p-3 space-y-2">
                  <label className="flex items-center justify-between text-xs font-semibold cursor-pointer">
                    <span className="flex items-center gap-2">
                      <Gift className="h-4 w-4 text-gold-hover" />
                      Gold Gift Wrap (+{formatINR(settings.gift_wrap_fee)})
                    </span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="accent-[#C9A66B]"
                    />
                  </label>
                  {giftWrap ? (
                    <textarea
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Personalized gift message..."
                      className="w-full rounded-btn border border-border-light bg-white p-2 text-xs"
                    />
                  ) : null}
                </div>

                <form onSubmit={handleCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        placeholder="Coupon (AURA15)"
                        className="h-10 w-full rounded-btn border border-border-light bg-ivory pl-9 pr-2 text-xs uppercase"
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn-obsidian !h-10 !px-4 !text-[11px]"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg ? (
                    <p className="text-xs text-semantic-error">{couponMsg}</p>
                  ) : null}
                  {appliedCoupon ? (
                    <p className="text-xs text-semantic-success">
                      Applied <strong>{appliedCoupon.code}</strong> (-
                      {formatINR(discountAmount)})
                    </p>
                  ) : null}
                </form>

                <div className="space-y-2 border-t border-border-light pt-4 text-sm">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Subtotal (Incl. 18% GST)</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 ? (
                    <div className="flex justify-between text-semantic-success">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  ) : null}
                  {giftWrapFee > 0 ? (
                    <div className="flex justify-between text-ink-secondary">
                      <span>Gold Gift Wrap</span>
                      <span>{formatINR(giftWrapFee)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t border-border-light pt-2 text-base font-bold">
                    <span>Estimated Total</span>
                    <span>{formatINR(estimatedTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="btn-gold w-full gap-2"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
