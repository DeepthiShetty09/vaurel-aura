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
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { formatINR } from '../../utils/formatters';
import {
  SAMPLE_VIALS,
  validateCouponViaRpc,
} from '../../services/storefrontService';
import ProductImage from '../common/ProductImage';

export default function CartDrawer() {
  const { user } = useAuth();
  const {
    items,
    isDrawerOpen,
    closeDrawer,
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
    freeShippingThreshold,
    bonusSampleThreshold,
    appliedCoupon,
    setAppliedCoupon,
  } = useCart();
  const settings = useStoreSettings();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100)
  );

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponError('');
    setValidatingCoupon(true);
    try {
      const valid = await validateCouponViaRpc(couponInput, subtotal);
      setAppliedCoupon(valid);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setValidatingCoupon(false);
    }
  }

  function goToCheckout() {
    closeDrawer();
    if (!user) {
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  }

  const estimatedTotal = Math.max(0, subtotal - discountAmount + giftWrapFee);

  return (
    <AnimatePresence>
      {isDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-obsidian/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-ivory text-ink-primary shadow-floating-bar"
            aria-label="Shopping Bag Drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-light bg-obsidian px-5 py-4 text-ink-on-dark">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-gold" strokeWidth={1.6} />
                <h2 className="font-serif text-xl font-medium">
                  Your Aura Bag ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag"
                className="rounded-btn p-1 text-ink-on-dark-muted hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping & Bonus Vial Progress */}
            <div className="border-b border-border-light bg-ivory-sand px-5 py-3 text-xs space-y-2">
              <div>
                <p className="font-medium text-ink-primary">
                  {amountToFreeShipping === 0
                    ? 'Free Pan-India Standard Shipping unlocked!'
                    : `${formatINR(amountToFreeShipping)} away from Free Shipping`}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border-light">
                  <div
                    className="h-full bg-gold transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-ink-secondary">
                <Sparkles className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                {bonusSampleUnlocked
                  ? `Bonus 2ml Vial unlocked (orders ≥ ${formatINR(bonusSampleThreshold)})!`
                  : `Add ${formatINR(amountToBonusVial)} more for a Bonus 2ml Vial`}
              </p>
            </div>

            {/* Items & Perks */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="py-14 text-center space-y-4">
                  <ShoppingBag
                    className="mx-auto h-10 w-10 text-ink-muted"
                    strokeWidth={1.2}
                  />
                  <p className="font-serif text-2xl">Your bag is empty</p>
                  <p className="text-xs text-ink-secondary">
                    Explore our EDP, Extrait, Attars, Roll-Ons, and Discovery Sets.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeDrawer}
                    className="btn-obsidian"
                  >
                    Explore Fragrances
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.variantId}
                        className="flex gap-3.5 rounded-card border border-border-light bg-ivory-surface p-3"
                      >
                        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-btn border border-border-light bg-ivory">
                          <ProductImage
                            src={item.image}
                            productName={item.name}
                            sizeLabel={item.sizeLabel}
                            disableScaling
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${item.slug}`}
                                onClick={closeDrawer}
                                className="block truncate font-serif text-base font-semibold hover:text-gold-hover"
                              >
                                {item.name}
                              </Link>
                              <p className="text-xs text-ink-secondary">
                                {item.sizeLabel} · {item.formatType}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              aria-label="Remove item"
                              className="text-ink-muted hover:text-semantic-error"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <div className="inline-flex items-center rounded-btn border border-border-light bg-ivory">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity - 1
                                  )
                                }
                                className="px-2 py-1 text-ink-secondary hover:text-ink-primary"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2.5 text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity + 1
                                  )
                                }
                                className="px-2 py-1 text-ink-secondary hover:text-ink-primary"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-bold">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Complimentary 2ml Sample Selector */}
                  <div className="rounded-card border border-border-light bg-ivory-surface p-3.5 space-y-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-primary">
                      <Sparkles className="h-3.5 w-3.5 text-gold-hover" />
                      Complimentary 2ml Sample (Free)
                    </label>
                    <select
                      value={freeSampleChoice}
                      onChange={(e) => setFreeSampleChoice(e.target.value)}
                      className="h-9 w-full rounded-btn border border-border-light bg-ivory px-2.5 text-xs focus:border-gold focus:outline-none"
                    >
                      {SAMPLE_VIALS.map((vial) => (
                        <option key={vial} value={vial}>
                          {vial}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Luxury Gift Wrapping (+₹99) */}
                  <div className="rounded-card border border-border-light bg-ivory-surface p-3.5 space-y-2.5">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-2 text-xs font-semibold">
                        <Gift className="h-4 w-4 text-gold-hover" />
                        Luxury Gold Gift Box (+{formatINR(settings.gift_wrap_fee)})
                      </span>
                      <input
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        className="h-4 w-4 accent-[#C9A66B]"
                      />
                    </label>
                    {giftWrap ? (
                      <textarea
                        rows={2}
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="Write your personalized gift message..."
                        className="w-full rounded-btn border border-border-light bg-ivory p-2.5 text-xs focus:border-gold focus:outline-none"
                      />
                    ) : null}
                  </div>

                  {/* Coupon Box */}
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-ink-secondary">
                      <span>Available offer:</span>
                      <button
                        type="button"
                        onClick={() => setCouponInput('AURA15')}
                        className="font-mono font-semibold text-gold-hover underline"
                      >
                        Tap to use AURA15 (15% OFF)
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) =>
                            setCouponInput(e.target.value.toUpperCase())
                          }
                          placeholder="Promo code (AURA15)"
                          className="h-9 w-full rounded-btn border border-border-light bg-ivory-surface pl-8 pr-2 text-xs uppercase focus:border-gold focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={validatingCoupon || !couponInput.trim()}
                        className="btn-obsidian !h-9 !px-4 !text-[11px] disabled:opacity-50"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError ? (
                      <p className="text-[11px] text-semantic-error">
                        {couponError}
                      </p>
                    ) : null}
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between rounded-btn bg-semantic-success-bg px-2.5 py-1.5 text-[11px] text-semantic-success">
                        <span>
                          <strong>{appliedCoupon.code}</strong> applied (-
                          {formatINR(discountAmount)})
                        </span>
                        <button
                          type="button"
                          onClick={() => setAppliedCoupon(null)}
                          className="underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                  </form>
                </>
              )}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-border-light bg-ivory-surface p-5 space-y-3">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Subtotal (18% GST Incl.)</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 ? (
                    <div className="flex justify-between text-semantic-success">
                      <span>Discount</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  ) : null}
                  {giftWrapFee > 0 ? (
                    <div className="flex justify-between text-ink-secondary">
                      <span>Gold Gift Wrap</span>
                      <span>{formatINR(giftWrapFee)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between pt-1.5 text-base font-bold">
                    <span>Estimated Total</span>
                    <span>{formatINR(estimatedTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={goToCheckout}
                  className="btn-gold w-full gap-2"
                >
                  {user ? 'Proceed to Checkout' : 'Sign In & Proceed to Checkout'}{' '}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="block text-center text-xs font-medium text-ink-secondary hover:text-ink-primary underline"
                >
                  View Full Bag
                </Link>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
