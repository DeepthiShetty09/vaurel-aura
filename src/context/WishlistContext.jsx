import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const WishlistContext = createContext(null);
const GUEST_WISHLIST_KEY = 'vaurel_aura_wishlist_v2';

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    let active = true;

    async function syncWishlist() {
      if (user && isSupabaseConfigured) {
        const { data } = await supabase
          .from('wishlists')
          .select('product_id, variant_id')
          .eq('user_id', user.id);
        if (active) setWishlistItems(data || []);
        return;
      }

      try {
        const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
        if (active) setWishlistItems(raw ? JSON.parse(raw) : []);
      } catch {
        if (active) setWishlistItems([]);
      }
    }

    syncWishlist();
    return () => {
      active = false;
    };
  }, [user]);

  const wishlistIds = wishlistItems.map((w) => w.product_id);

  async function toggleWishlist(productId, variantId = null) {
    if (!productId) return;
    const exists = wishlistIds.includes(productId);
    const next = exists
      ? wishlistItems.filter((item) => item.product_id !== productId)
      : [...wishlistItems, { product_id: productId, variant_id: variantId }];

    setWishlistItems(next);

    if (user && isSupabaseConfigured && !String(productId).startsWith('local-')) {
      if (exists) {
        await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
      } else {
        await supabase.from('wishlists').insert({
          user_id: user.id,
          product_id: productId,
          variant_id: variantId && !String(variantId).startsWith('local-') ? variantId : null,
        });
      }
      return;
    }

    try {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistIds,
        isWishlisted: (id) => wishlistIds.includes(id),
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
