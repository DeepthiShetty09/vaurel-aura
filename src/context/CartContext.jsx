import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useStoreSettings } from './StoreSettingsContext';
import {
  SAMPLE_VIALS,
  getImageForVariant,
} from '../services/storefrontService';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'vaurel_aura_cart_v2';

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function CartProvider({ children }) {
  const settings = useStoreSettings();
  const persisted = useMemo(() => loadInitialCart(), []);

  const [items, setItems] = useState(persisted?.items || []);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [freeSampleChoice, setFreeSampleChoice] = useState(
    persisted?.freeSampleChoice || SAMPLE_VIALS[0]
  );
  const [giftWrap, setGiftWrap] = useState(Boolean(persisted?.giftWrap));
  const [giftNote, setGiftNote] = useState(persisted?.giftNote || '');
  const [appliedCoupon, setAppliedCoupon] = useState(
    persisted?.appliedCoupon || null
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          items,
          freeSampleChoice,
          giftWrap,
          giftNote,
          appliedCoupon,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [items, freeSampleChoice, giftWrap, giftNote, appliedCoupon]);

  function addItem({ product, variant, quantity = 1 }) {
    if (!product || !variant) return;
    const stock = Number(variant.stock_qty ?? 0);
    if (stock <= 0) return;

    const imageUrl = getImageForVariant(product, variant.size_label);
    const price = Number(variant.selling_price_inr ?? variant.price_inr ?? 0);

    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.variantId === variant.id);
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                maxStock: stock,
                quantity: Math.min(stock, item.quantity + quantity),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          slug: product.slug,
          name: product.name,
          format: product.fragrance_type || product.format || 'EDP',
          sizeLabel: variant.size_label,
          formatType: variant.format_type,
          sku: variant.sku,
          price,
          mrp: Number(variant.mrp_inr || price),
          maxStock: stock,
          image: imageUrl,
          quantity: Math.min(stock, quantity),
        },
      ];
    });
    setIsDrawerOpen(true);
  }

  function updateQuantity(variantId, nextQty) {
    if (nextQty <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(item.maxStock || 99, nextQty) }
          : item
      )
    );
  }

  function removeItem(variantId) {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }

  function clearCart() {
    setItems([]);
    setAppliedCoupon(null);
    setGiftWrap(false);
    setGiftNote('');
  }

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    const minReq = Number(appliedCoupon.min_order_value_inr || 0);
    if (subtotal < minReq) return 0;
    if (appliedCoupon.discount_type === 'percentage') {
      return Math.round((subtotal * Number(appliedCoupon.discount_value)) / 100);
    }
    return Math.min(subtotal, Number(appliedCoupon.discount_value || 0));
  }, [appliedCoupon, subtotal]);

  const freeShippingThreshold = Number(settings.free_shipping_threshold || 999);
  const bonusSampleThreshold = Number(settings.bonus_sample_threshold || 1499);
  const giftWrapFee = giftWrap ? Number(settings.gift_wrap_fee || 99) : 0;

  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const amountToBonusVial = Math.max(0, bonusSampleThreshold - subtotal);
  const bonusSampleUnlocked = subtotal >= bonusSampleThreshold;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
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
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
