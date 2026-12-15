import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileText,
  Info,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import {
  COMMERCE_RULES,
  getAppOrigin,
  INDIAN_STATES,
} from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { calculateGstBreakdown, formatINR } from '../../utils/formatters';
import ProductImage from '../../components/common/ProductImage';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById('razorpay-checkout-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const IN_APP_UPI_PLATFORMS = [
  { id: 'qr', label: 'In-App QR', desc: 'Confirm QR directly here' },
  { id: 'gpay', label: 'Google Pay', desc: 'Test GPay simulation' },
  { id: 'phonepe', label: 'PhonePe', desc: 'Test PhonePe simulation' },
  { id: 'paytm', label: 'Paytm', desc: 'Test Paytm simulation' },
  { id: 'bhim', label: 'BHIM UPI', desc: 'Test BHIM simulation' },
  { id: 'vpa', label: 'UPI ID', desc: 'Test VPA (success@razorpay)' },
];

export default function CheckoutPage() {
  const { user, profile } = useAuth();
  const {
    items,
    subtotal,
    discountAmount,
    appliedCoupon,
    giftWrap,
    giftWrapFee,
    giftNote,
    freeSampleChoice,
    clearCart,
  } = useCart();
  const settings = useStoreSettings();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
  });

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [rzpChannel, setRzpChannel] = useState('upi'); // 'upi' | 'card'
  const [upiPlatform, setUpiPlatform] = useState('qr');
  const [upiVpaInput, setUpiVpaInput] = useState('');
  const [inAppUpiSession, setInAppUpiSession] = useState(null);
  const [verifyingInApp, setVerifyingInApp] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedTestUpi, setCopiedTestUpi] = useState(false);

  function copyTestVpa() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText('success@razorpay');
    setCopiedTestUpi(true);
    setTimeout(() => setCopiedTestUpi(false), 2000);
  }

  async function confirmInAppTestUpi() {
    if (!inAppUpiSession) return;
    setVerifyingInApp(true);
    setErrorMsg('');

    try {
      const { data: verifyRes, error: verifyErr } =
        await supabase.functions.invoke('verify-razorpay-payment', {
          body: {
            mode: 'in_app_test_upi',
            order_id: inAppUpiSession.order_id,
            razorpay_order_id: inAppUpiSession.razorpay_order_id,
            upi_provider: inAppUpiSession.platformId,
            upi_vpa: inAppUpiSession.upiVpa || 'success@razorpay',
          },
        });

      if (verifyErr || !verifyRes?.verified) {
        throw new Error(
          verifyErr?.message ||
            verifyRes?.error ||
            'Unable to verify in-app test payment.'
        );
      }

      clearCart();
      setConfirmedOrder({
        id: inAppUpiSession.order_id,
        order_number: inAppUpiSession.order_number,
        total_amount_inr: inAppUpiSession.amount_inr,
        payment_method: `${inAppUpiSession.platformLabel} (In-App Test Mode)`,
        payment_status: 'paid',
        status: 'confirmed',
        isTestMode: true,
      });
      setInAppUpiSession(null);
    } catch (err) {
      setErrorMsg(err.message || 'In-app test UPI verification failed.');
    } finally {
      setVerifyingInApp(false);
    }
  }

  async function cancelInAppTestUpi() {
    if (!inAppUpiSession) return;
    setVerifyingInApp(true);
    await supabase
      .rpc('cancel_pending_razorpay_order', {
        p_order_id: inAppUpiSession.order_id,
      })
      .catch(() => {});
    setInAppUpiSession(null);
    setVerifyingInApp(false);
    setErrorMsg('In-app UPI test checkout cancelled. Your bag items have been preserved.');
  }

  useEffect(() => {
    if (user && isSupabaseConfigured) {
      loadAddresses();
    }
  }, [user]);

  async function loadAddresses() {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    const list = data || [];
    setAddresses(list);
    if (list[0]) {
      setSelectedAddressId(list[0].id);
      setShowNewAddress(false);
    } else {
      setShowNewAddress(true);
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    setErrorMsg('');
    const { data, error } = await supabase
      .from('addresses')
      .insert({
        ...newAddress,
        user_id: user.id,
        is_default: addresses.length === 0,
      })
      .select('*')
      .single();

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setAddresses((prev) => [data, ...prev]);
    setSelectedAddressId(data.id);
    setShowNewAddress(false);
  }

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || null;
  const activeState = activeAddress?.state || newAddress.state || 'Karnataka';
  const isKarnataka =
    activeState.trim().toLowerCase() ===
    String(settings.state || 'Karnataka').toLowerCase();

  useEffect(() => {
    if (!isKarnataka && shippingMethod === 'express') {
      setShippingMethod('standard');
    }
  }, [isKarnataka, shippingMethod]);

  const freeThreshold = Number(settings.free_shipping_threshold || 999);
  const standardFee =
    subtotal >= freeThreshold ? 0 : Number(settings.flat_shipping_fee || 79);
  const expressFee = Number(settings.express_shipping_fee || 149);
  const shippingFee =
    shippingMethod === 'express' && isKarnataka ? expressFee : standardFee;

  const netMerchandise = Math.max(0, subtotal - discountAmount);
  const preCodTotal = netMerchandise + shippingFee + giftWrapFee;
  const codFreeThreshold = Number(
    settings.cod_free_threshold ?? COMMERCE_RULES.codFreeThreshold
  );
  const rawCodFee = Number(settings.cod_fee ?? COMMERCE_RULES.codHandlingFee);
  const codBaseFee =
    rawCodFee >= 50 && rawCodFee <= 99
      ? rawCodFee
      : COMMERCE_RULES.codHandlingFee;
  const codAllowed = Boolean(settings.cod_enabled ?? true);
  const isFreeCod = preCodTotal > codFreeThreshold;
  const codFeeForCurrentTotal = isFreeCod ? 0 : codBaseFee;
  const codFee = paymentMethod === 'cod' && codAllowed ? codFeeForCurrentTotal : 0;
  const grandTotal = preCodTotal + codFee;

  useEffect(() => {
    if (!codAllowed && paymentMethod === 'cod') {
      setPaymentMethod('razorpay');
    }
  }, [codAllowed, paymentMethod]);

  const gst = calculateGstBreakdown(netMerchandise, activeState);

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Configure Supabase in .env and run database_setup.sql + seed_products.sql + phase2_storefront.sql to place live orders.'
      );
      return;
    }

    if (!user) {
      setErrorMsg('Please sign in to place your order.');
      return;
    }

    if (!selectedAddressId) {
      setErrorMsg('Please select or save a shipping address first.');
      return;
    }

    const hasDemoIds = items.some((i) => String(i.variantId).startsWith('local-'));
    if (hasDemoIds) {
      setErrorMsg(
        'Your bag contains preview items from before seed_products.sql was run. Run supabase/seed_products.sql, clear your bag, and add live catalog products.'
      );
      return;
    }

    setPlacing(true);
    let createdOrderId = null;

    try {
      const rpcItems = items.map((item) => ({
        variant_id: item.variantId,
        quantity: item.quantity,
      }));

      const { data, error } = await supabase.rpc('place_customer_order', {
        p_items: rpcItems,
        p_shipping_address_id: selectedAddressId,
        p_shipping_method: shippingMethod,
        p_payment_method: paymentMethod,
        p_coupon_code: appliedCoupon?.code || null,
        p_gift_wrap: giftWrap,
        p_gift_note: giftWrap ? giftNote : null,
        p_free_sample: freeSampleChoice,
      });

      if (error) throw error;
      createdOrderId = data.order_id;

      if (paymentMethod === 'cod') {
        clearCart();
        setConfirmedOrder({
          id: data.order_id,
          order_number: data.order_number,
          total_amount_inr: data.total_amount_inr ?? grandTotal,
          cod_fee_inr: codFee,
          payment_method: 'Cash on Delivery (COD)',
          payment_status: 'pending',
          status: 'confirmed',
        });
        setPlacing(false);
        return;
      }

      // Razorpay Test Mode: In-app QR / Mobile UPI confirmation (NO external app launch, NO real bank debit)
      if (rzpChannel === 'upi') {
        const { data: rzpOrder, error: fnErr } = await supabase.functions.invoke(
          'create-razorpay-order',
          { body: { order_id: data.order_id } }
        );

        if (fnErr || !rzpOrder?.razorpay_order_id) {
          await supabase.rpc('cancel_pending_razorpay_order', {
            p_order_id: data.order_id,
          });
          throw new Error(
            fnErr?.message ||
              rzpOrder?.error ||
              'Razorpay Test Mode order creation failed. Ensure Edge Functions & Secrets are deployed.'
          );
        }

        const chosenPlatform =
          IN_APP_UPI_PLATFORMS.find((p) => p.id === upiPlatform) ||
          IN_APP_UPI_PLATFORMS[0];
        setInAppUpiSession({
          order_id: data.order_id,
          order_number: data.order_number,
          razorpay_order_id: rzpOrder.razorpay_order_id,
          amount_inr: data.total_amount_inr ?? grandTotal,
          platformId: chosenPlatform.id,
          platformLabel: chosenPlatform.label,
          upiVpa: upiVpaInput.trim() || 'success@razorpay',
        });
        setPlacing(false);
        return;
      }

      // Razorpay Test Mode Card / NetBanking Modal flow via Supabase Edge Functions
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        await supabase.rpc('cancel_pending_razorpay_order', {
          p_order_id: data.order_id,
        });
        throw new Error(
          'Unable to load Razorpay Checkout script. Please check your internet connection or try COD.'
        );
      }

      const { data: rzpOrder, error: fnErr } = await supabase.functions.invoke(
        'create-razorpay-order',
        { body: { order_id: data.order_id } }
      );

      if (fnErr || !rzpOrder?.razorpay_order_id) {
        await supabase.rpc('cancel_pending_razorpay_order', {
          p_order_id: data.order_id,
        });
        throw new Error(
          fnErr?.message ||
            rzpOrder?.error ||
            'Razorpay order creation failed. Ensure Edge Functions & Secrets are deployed in Supabase.'
        );
      }

      const rzpKey =
        rzpOrder.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID || '';
      if (!rzpKey) {
        await supabase.rpc('cancel_pending_razorpay_order', {
          p_order_id: data.order_id,
        });
        throw new Error('Missing VITE_RAZORPAY_KEY_ID configuration.');
      }

      const options = {
        key: rzpKey,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency || 'INR',
        name: 'VAUREL AURA',
        description: `Order ${data.order_number} · Luxury Fragrances`,
        image: `${getAppOrigin()}/logo.png`,
        order_id: rzpOrder.razorpay_order_id,
        prefill: {
          name: activeAddress?.full_name || profile?.full_name || '',
          email: user.email || '',
          contact: activeAddress?.phone || profile?.phone || '',
          ...(rzpChannel === 'upi' ? { method: 'upi' } : {}),
        },
        ...(rzpChannel === 'upi'
          ? {
              config: {
                display: {
                  blocks: {
                    upi: {
                      name: 'Pay via UPI (Test Mode)',
                      instruments: [{ method: 'upi' }],
                    },
                  },
                  sequence: ['block.upi'],
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        notes: {
          order_id: data.order_id,
          order_number: data.order_number,
          preferred_channel: rzpChannel,
        },
        theme: { color: '#C9A86A' },
        handler: async (response) => {
          try {
            const { data: verifyRes, error: verifyErr } =
              await supabase.functions.invoke('verify-razorpay-payment', {
                body: {
                  order_id: data.order_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });

            if (verifyErr || !verifyRes?.verified) {
              throw new Error(
                verifyErr?.message ||
                  verifyRes?.error ||
                  'Payment signature verification failed.'
              );
            }

            clearCart();
            setConfirmedOrder({
              id: data.order_id,
              order_number: data.order_number,
              total_amount_inr: data.total_amount_inr ?? grandTotal,
              payment_method:
                rzpChannel === 'upi'
                  ? 'Razorpay UPI (Test Mode)'
                  : 'Razorpay Online (Test Mode)',
              payment_status: 'paid',
              status: 'confirmed',
              isTestMode: true,
            });
            setPlacing(false);
          } catch (verErr) {
            setErrorMsg(verErr.message || 'Payment verification failed.');
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await supabase.rpc('cancel_pending_razorpay_order', {
              p_order_id: data.order_id,
            });
            setErrorMsg(
              'Razorpay checkout dismissed. Your bag items have been preserved.'
            );
            setPlacing(false);
          },
        },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.on('payment.failed', async (failResp) => {
        await supabase.rpc('cancel_pending_razorpay_order', {
          p_order_id: data.order_id,
        });
        setErrorMsg(
          failResp?.error?.description ||
            'Razorpay payment failed. Please try another method.'
        );
        setPlacing(false);
      });
      rzpInstance.open();
    } catch (err) {
      if (createdOrderId && paymentMethod === 'razorpay') {
        await supabase
          .rpc('cancel_pending_razorpay_order', { p_order_id: createdOrderId })
          .catch(() => {});
      }
      setErrorMsg(err.message || 'Order placement failed.');
      setPlacing(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="bg-ivory py-16 md:py-24">
        <div className="container-luxury max-w-2xl">
          <div className="rounded-2xl border border-gold/40 bg-ivory-surface p-8 text-center shadow-card space-y-6">
            <CheckCircle2 className="mx-auto h-12 w-12 text-semantic-success" />
            <div>
              <p className="eyebrow-luxury text-gold-hover">
                VAUREL AURA · WEAR YOUR AURA
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium sm:text-4xl">
                {confirmedOrder.payment_status === 'paid'
                  ? 'Payment Completed — Order Placed'
                  : 'Order Confirmed'}
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Order <strong>{confirmedOrder.order_number}</strong> is queued at our
                Udupi atelier for preparation and dispatch.
              </p>
              {confirmedOrder.isTestMode ? (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-ivory px-3 py-1 text-[11px] font-medium text-gold-hover">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Razorpay Test Mode — ₹0 real money deducted from your bank
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-card border border-border-light bg-ivory p-4 text-left text-xs sm:grid-cols-3">
              <div>
                <p className="text-ink-muted">Order Number</p>
                <p className="mt-0.5 font-semibold text-ink-primary">
                  {confirmedOrder.order_number}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Payment Method</p>
                <p className="mt-0.5 font-semibold text-ink-primary">
                  {confirmedOrder.payment_method}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Order Total (Incl. GST)</p>
                <p className="mt-0.5 font-semibold text-ink-primary">
                  {formatINR(confirmedOrder.total_amount_inr)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to={`/track-order?order=${encodeURIComponent(confirmedOrder.order_number)}`}
                className="btn-gold gap-2"
              >
                <Truck className="h-4 w-4" /> Track Order
              </Link>
              <Link
                to={`/account/orders/${confirmedOrder.id}?confirmed=1`}
                className="btn-outline-dark gap-2"
              >
                <FileText className="h-4 w-4" /> View Details &amp; GST Invoice
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-ivory py-20 text-center space-y-4">
        <h1 className="font-serif text-4xl">Your Bag Is Empty</h1>
        <Link to="/shop" className="btn-gold">
          Explore Fragrances
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-ivory py-12">
      <div className="container-luxury">
        <div className="mb-8 border-b border-border-light pb-5">
          <p className="eyebrow-luxury text-gold-hover">Secure Checkout</p>
          <h1 className="mt-1 font-serif text-4xl font-medium">
            Complete <span className="italic text-gold-hover">Your Order</span>
          </h1>
        </div>

        {!user ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-gold/40 bg-ivory-sand p-4 text-sm">
            <span>
              Sign in or register to select a delivery address and place your order.
            </span>
            <Link to="/login" className="btn-obsidian !h-9 !px-4">
              Sign In / Register
            </Link>
          </div>
        ) : null}

        {errorMsg ? (
          <div className="mb-6 rounded-card border border-semantic-error/30 bg-semantic-error-bg p-4 text-sm text-semantic-error">
            {errorMsg}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Checkout Steps */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Shipping Address */}
            <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-medium">
                  <MapPin className="h-5 w-5 text-gold-hover" /> 1. Shipping Address
                </h2>
                {user && !showNewAddress ? (
                  <button
                    type="button"
                    onClick={() => setShowNewAddress(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add New
                  </button>
                ) : null}
              </div>

              {addresses.length > 0 && !showNewAddress ? (
                <div className="space-y-2.5">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-btn border p-3.5 text-sm ${
                        selectedAddressId === addr.id
                          ? 'border-gold bg-ivory'
                          : 'border-border-light bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-[#C9A66B]"
                      />
                      <div>
                        <p className="font-semibold">
                          {addr.full_name}{' '}
                          <span className="ml-1 text-[10px] uppercase text-gold-hover">
                            ({addr.label})
                          </span>
                        </p>
                        <p className="text-xs text-ink-secondary">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city},{' '}
                          {addr.state} — {addr.pincode}
                        </p>
                        <p className="text-xs text-ink-muted">{addr.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : null}

              {user && showNewAddress ? (
                <form
                  onSubmit={handleAddAddress}
                  className="space-y-3 rounded-btn border border-border-light bg-ivory p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={newAddress.full_name}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, full_name: e.target.value })
                      }
                      className="h-10 rounded-btn border border-border-light bg-white px-3 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number *"
                      value={newAddress.phone}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, phone: e.target.value })
                      }
                      className="h-10 rounded-btn border border-border-light bg-white px-3 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Street Address / Apartment *"
                    value={newAddress.line1}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, line1: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-white px-3 text-sm"
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, city: e.target.value })
                      }
                      className="h-10 rounded-btn border border-border-light bg-white px-3 text-sm"
                    />
                    <select
                      value={newAddress.state}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, state: e.target.value })
                      }
                      className="h-10 rounded-btn border border-border-light bg-white px-3 text-sm"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      pattern="[0-9]{6}"
                      placeholder="6-Digit PIN *"
                      value={newAddress.pincode}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, pincode: e.target.value })
                      }
                      className="h-10 rounded-btn border border-border-light bg-white px-3 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    {addresses.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setShowNewAddress(false)}
                        className="btn-outline-dark !h-9 !px-4"
                      >
                        Cancel
                      </button>
                    ) : null}
                    <button type="submit" className="btn-gold !h-9 !px-5">
                      Save &amp; Use Address
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            {/* Step 2: Shipping Method */}
            <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-3">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-medium">
                <Truck className="h-5 w-5 text-gold-hover" /> 2. Shipping Method
              </h2>

              <label className="flex cursor-pointer items-center justify-between rounded-btn border border-border-light bg-ivory p-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="accent-[#C9A66B]"
                  />
                  <div>
                    <p className="font-semibold">
                      Pan-India Standard Shipping (3–5 business days)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Free on orders ≥ {formatINR(freeThreshold)}
                    </p>
                  </div>
                </div>
                <span className="font-bold">
                  {standardFee === 0 ? 'FREE' : formatINR(standardFee)}
                </span>
              </label>

              <label
                className={`flex items-center justify-between rounded-btn border p-3.5 text-sm ${
                  isKarnataka
                    ? 'cursor-pointer border-border-light bg-ivory'
                    : 'cursor-not-allowed border-border-light bg-ivory-sand/50 opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    disabled={!isKarnataka}
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="accent-[#C9A66B]"
                  />
                  <div>
                    <p className="font-semibold">
                      Karnataka Express Delivery (1–2 business days)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Dispatched from Udupi · Available within Karnataka only
                    </p>
                  </div>
                </div>
                <span className="font-bold">{formatINR(expressFee)}</span>
              </label>
            </div>

            {/* Step 3: Payment Method */}
            <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-3">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-medium">
                <CreditCard className="h-5 w-5 text-gold-hover" /> 3. Payment Method
              </h2>

              <label
                className={`flex cursor-pointer items-center justify-between rounded-btn border p-3.5 text-sm ${
                  paymentMethod === 'razorpay' && rzpChannel === 'upi'
                    ? 'border-gold bg-ivory'
                    : 'border-border-light bg-ivory'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay' && rzpChannel === 'upi'}
                    onChange={() => {
                      setPaymentMethod('razorpay');
                      setRzpChannel('upi');
                    }}
                    className="accent-[#C9A66B]"
                  />
                  <div>
                    <p className="font-semibold">
                      In-App UPI / QR via Razorpay (Test Mode)
                    </p>
                    <p className="text-xs text-ink-muted">
                      GPay, PhonePe, Paytm, BHIM or QR — completes right here in-app (no external redirect)
                    </p>
                  </div>
                </div>
                <Smartphone className="h-4 w-4 shrink-0 text-gold-hover" />
              </label>

              {paymentMethod === 'razorpay' && rzpChannel === 'upi' ? (
                <div className="rounded-card border border-gold/40 bg-ivory p-4 text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-gold-hover">
                      <QrCode className="h-3.5 w-3.5 shrink-0" />
                      Select In-App UPI / QR Platform (Zero Bank Deduction)
                    </span>
                    <span className="rounded-full border border-semantic-success/30 bg-semantic-success-bg px-2.5 py-0.5 text-[10px] font-semibold text-semantic-success">
                      No External App Launch
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {IN_APP_UPI_PLATFORMS.map((plat) => (
                      <button
                        key={plat.id}
                        type="button"
                        onClick={() => setUpiPlatform(plat.id)}
                        className={`min-h-[44px] rounded-btn border px-2.5 py-2 text-left transition-colors ${
                          upiPlatform === plat.id
                            ? 'border-gold bg-obsidian text-white'
                            : 'border-border-light bg-ivory-surface text-ink-primary hover:border-gold'
                        }`}
                      >
                        <span className="block text-[11px] font-semibold">
                          {plat.label}
                        </span>
                        <span
                          className={`block text-[10px] ${
                            upiPlatform === plat.id
                              ? 'text-gold-soft'
                              : 'text-ink-muted'
                          }`}
                        >
                          {plat.desc}
                        </span>
                      </button>
                    ))}
                  </div>

                  {upiPlatform === 'vpa' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={upiVpaInput}
                        onChange={(e) => setUpiVpaInput(e.target.value)}
                        placeholder="Enter test UPI ID (e.g. success@razorpay)"
                        className="h-10 min-w-0 flex-1 rounded-btn border border-border-light bg-ivory-surface px-3 text-xs text-ink-primary"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setUpiVpaInput('success@razorpay');
                          copyTestVpa();
                        }}
                        className="inline-flex h-10 items-center gap-1 rounded-btn border border-gold/50 bg-ivory-surface px-3 text-[11px] font-semibold text-ink-primary hover:border-gold"
                      >
                        <Copy className="h-3 w-3 text-gold-hover" />
                        {copiedTestUpi ? 'Filled' : 'Use success@razorpay'}
                      </button>
                    </div>
                  ) : null}

                  <p className="text-[11px] leading-relaxed text-ink-secondary">
                    Clicking <strong>Place Order</strong> opens VAUREL AURA&apos;s in-app Test UPI
                    confirmation panel—never triggering <code>upi://</code> external apps and
                    never charging any real bank account.
                  </p>
                </div>
              ) : null}

              <label
                className={`flex cursor-pointer items-center justify-between rounded-btn border p-3.5 text-sm ${
                  paymentMethod === 'razorpay' && rzpChannel === 'card'
                    ? 'border-gold bg-ivory'
                    : 'border-border-light bg-ivory'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay' && rzpChannel === 'card'}
                    onChange={() => {
                      setPaymentMethod('razorpay');
                      setRzpChannel('card');
                    }}
                    className="accent-[#C9A66B]"
                  />
                  <div>
                    <p className="font-semibold">
                      Cards / NetBanking / Wallets (Razorpay Test Mode)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Test Mode checkout · HMAC-SHA256 verified via Supabase Edge Function
                    </p>
                  </div>
                </div>
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-hover" />
              </label>

              {paymentMethod === 'razorpay' ? (
                <div className="rounded-btn border border-gold/40 bg-ivory p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-gold-hover">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      Razorpay Test Mode — Zero real money is deducted from your bank
                    </span>
                    <button
                      type="button"
                      onClick={copyTestVpa}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-btn border border-gold/50 bg-ivory-surface px-2.5 py-1 text-[11px] font-semibold text-ink-primary hover:border-gold"
                    >
                      {copiedTestUpi ? (
                        <>
                          <Check className="h-3 w-3 text-semantic-success" />
                          Copied success@razorpay
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-gold-hover" />
                          Copy Test UPI: success@razorpay
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-ink-secondary">
                    Note: Live phone apps (Google Pay / PhonePe) reject sandbox test QRs. To test
                    UPI in Razorpay&apos;s modal, enter <strong>success@razorpay</strong> (or{' '}
                    <strong>failure@razorpay</strong> to test failed-order rollback) in the UPI ID
                    field, or choose NetBanking / Cards Test Mode.
                  </p>
                </div>
              ) : null}

              <label
                className={`flex items-center justify-between rounded-btn border p-3.5 text-sm ${
                  !codAllowed
                    ? 'cursor-not-allowed border-border-light bg-ivory-sand/50 opacity-55'
                    : paymentMethod === 'cod'
                      ? 'cursor-pointer border-gold bg-ivory'
                      : 'cursor-pointer border-border-light bg-ivory'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    disabled={!codAllowed}
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-[#C9A66B]"
                  />
                  <div>
                    <p className="font-semibold">Cash on Delivery (COD)</p>
                    <p className="text-xs text-ink-muted">
                      {!codAllowed
                        ? 'Cash on Delivery is currently disabled in store settings.'
                        : isFreeCod
                          ? `Available for all order totals · Free COD above ${formatINR(codFreeThreshold)}`
                          : `Available for all order totals · ${formatINR(codBaseFee)} fee up to ${formatINR(codFreeThreshold)} (FREE above ${formatINR(codFreeThreshold)})`}
                    </p>
                  </div>
                </div>
                {codAllowed ? (
                  isFreeCod ? (
                    <span className="rounded bg-semantic-success-bg px-2 py-0.5 text-xs font-bold text-semantic-success">
                      FREE
                    </span>
                  ) : (
                    <span className="font-bold">+{formatINR(codBaseFee)}</span>
                  )
                ) : null}
              </label>
            </div>
          </div>

          {/* Right Order & GST Summary */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handlePlaceOrder}
              className="sticky top-24 rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-4"
            >
              <h2 className="font-serif text-2xl font-medium">
                Order &amp; 18% GST Summary
              </h2>

              <ul className="divide-y divide-border-light text-xs">
                {items.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-12 w-10 shrink-0 overflow-hidden rounded-btn border border-border-light bg-ivory">
                        <ProductImage
                          src={item.image}
                          productName={item.name}
                          sizeLabel={item.sizeLabel}
                          disableScaling
                        />
                      </div>
                      <span className="truncate">
                        {item.quantity} × <strong>{item.name}</strong> (
                        {item.sizeLabel})
                      </span>
                    </div>
                    <span className="font-semibold shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1.5 border-t border-border-light pt-3 text-sm">
                <div className="flex justify-between text-ink-secondary">
                  <span>Subtotal (Incl. 18% GST)</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 ? (
                  <div className="flex justify-between text-semantic-success">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-ink-secondary">
                  <span>Shipping ({shippingMethod})</span>
                  <span>
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                {giftWrapFee > 0 ? (
                  <div className="flex justify-between text-ink-secondary">
                    <span>Gold Gift Wrap</span>
                    <span>{formatINR(giftWrapFee)}</span>
                  </div>
                ) : null}
                {paymentMethod === 'cod' ? (
                  <div className="flex justify-between text-ink-secondary">
                    <span>COD Handling Fee</span>
                    {codFee === 0 ? (
                      <span className="font-semibold text-semantic-success">
                        FREE (₹0)
                      </span>
                    ) : (
                      <span>{formatINR(codFee)}</span>
                    )}
                  </div>
                ) : null}

                <div className="rounded-btn bg-ivory p-3 text-xs text-ink-secondary space-y-1">
                  <p className="font-semibold text-ink-primary">
                    18% GST Breakdown (HSN {settings.default_hsn_code})
                  </p>
                  <p>Taxable Value: {formatINR(gst.taxableValue)}</p>
                  {gst.isIntraState ? (
                    <p>
                      Intra-State (Karnataka): CGST 9% ({formatINR(gst.cgst)}) +
                      SGST 9% ({formatINR(gst.sgst)})
                    </p>
                  ) : (
                    <p>Inter-State ({activeState}): IGST 18% ({formatINR(gst.igst)})</p>
                  )}
                </div>

                <div className="flex justify-between border-t border-border-light pt-3 text-lg font-bold">
                  <span>Grand Total</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing || !user}
                className="btn-gold w-full gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {placing
                  ? 'Confirming Order...'
                  : `Place Order (${formatINR(grandTotal)})`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-semantic-success" />
                Totals &amp; stock verified server-side via PostgreSQL RPC
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* In-App Test UPI & QR Verification Modal (No external app redirect, ₹0 bank deduction) */}
      {inAppUpiSession ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="In-App Test UPI Payment Confirmation"
        >
          <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-card border border-gold/50 bg-ivory-surface p-6 text-ink-primary shadow-2xl space-y-5">
            <button
              type="button"
              disabled={verifyingInApp}
              onClick={cancelInAppTestUpi}
              aria-label="Cancel payment"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border-light bg-ivory text-ink-muted hover:border-gold hover:text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-1">
              <p className="eyebrow-luxury text-gold-hover">
                VAUREL AURA · RAZORPAY TEST MODE
              </p>
              <h3 className="font-serif text-2xl font-medium">
                {inAppUpiSession.platformLabel} In-App Confirmation
              </h3>
              <p className="text-xs text-ink-secondary">
                Order <strong>{inAppUpiSession.order_number}</strong> · Amount{' '}
                <strong>{formatINR(inAppUpiSession.amount_inr)}</strong>
              </p>
            </div>

            <div className="flex flex-col items-center rounded-card border border-border-light bg-ivory p-4 text-center space-y-3">
              {/* Crisp deterministic Test Mode SVG QR badge */}
              <div className="rounded-xl border border-gold/40 bg-white p-3 shadow-sm">
                <svg
                  viewBox="0 0 120 120"
                  className="h-32 w-32 text-obsidian"
                  aria-label="Razorpay Test Mode QR"
                >
                  <rect width="120" height="120" fill="#FFFFFF" />
                  <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="17" y="17" width="14" height="14" fill="currentColor" />
                  <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="89" y="17" width="14" height="14" fill="currentColor" />
                  <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="17" y="89" width="14" height="14" fill="currentColor" />
                  <rect x="48" y="12" width="8" height="8" fill="currentColor" />
                  <rect x="64" y="16" width="8" height="14" fill="currentColor" />
                  <rect x="48" y="34" width="22" height="8" fill="currentColor" />
                  <rect x="12" y="50" width="16" height="8" fill="currentColor" />
                  <rect x="36" y="48" width="12" height="16" fill="#C9A86A" />
                  <rect x="54" y="50" width="14" height="14" fill="currentColor" />
                  <rect x="76" y="48" width="12" height="8" fill="currentColor" />
                  <rect x="96" y="50" width="16" height="12" fill="currentColor" />
                  <rect x="48" y="72" width="10" height="12" fill="currentColor" />
                  <rect x="66" y="72" width="18" height="8" fill="currentColor" />
                  <rect x="92" y="72" width="18" height="16" fill="currentColor" />
                  <rect x="50" y="94" width="18" height="14" fill="currentColor" />
                  <rect x="76" y="90" width="10" height="18" fill="currentColor" />
                  <rect x="94" y="96" width="16" height="12" fill="currentColor" />
                </svg>
              </div>
              <div className="space-y-1 text-[11px] text-ink-secondary">
                <p className="inline-flex items-center gap-1.5 font-semibold text-semantic-success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  No external GPay / PhonePe app launched · ₹0 deducted from bank
                </p>
                <p>
                  Razorpay Order Ref:{' '}
                  <span className="font-mono text-[10px]">
                    {inAppUpiSession.razorpay_order_id}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={verifyingInApp}
                onClick={confirmInAppTestUpi}
                className="btn-gold w-full gap-2 disabled:opacity-60"
              >
                {verifyingInApp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying Payment...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm In-App Test Payment ({formatINR(inAppUpiSession.amount_inr)})
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={verifyingInApp}
                onClick={cancelInAppTestUpi}
                className="btn-outline-dark w-full !h-10 !text-xs disabled:opacity-60"
              >
                Cancel &amp; Restore Bag
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
