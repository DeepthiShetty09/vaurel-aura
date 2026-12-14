import { createContext, useContext, useEffect, useState } from 'react';
import { BRAND, COMMERCE_RULES } from '../config/constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const DEFAULT_SETTINGS = {
  brand_name: BRAND.name,
  tagline: BRAND.tagline,
  support_email: 'concierge@vaurelaura.com',
  support_phone: '+91 98450 00000',
  city: BRAND.city,
  state: BRAND.state,
  gstin: BRAND.gstin,
  default_hsn_code: BRAND.hsnCode,
  gst_rate: BRAND.gstRatePercent,
  gst_inclusive: true,
  free_shipping_threshold: COMMERCE_RULES.freeShippingThreshold,
  flat_shipping_fee: COMMERCE_RULES.standardShippingFee,
  express_shipping_fee: COMMERCE_RULES.karnatakaExpressFee,
  cod_enabled: true,
  cod_fee: COMMERCE_RULES.codHandlingFee,
  cod_free_threshold: COMMERCE_RULES.codFreeThreshold,
  cod_max_order: null,
  gift_wrap_fee: COMMERCE_RULES.giftWrapFee,
  bonus_sample_threshold: 1499,
  logo_url: '/logo.png',
};

const StoreSettingsContext = createContext(DEFAULT_SETTINGS);

export function StoreSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          const parsedFee = Number(data.cod_fee);
          const safeCodFee =
            parsedFee >= 50 && parsedFee <= 99
              ? parsedFee
              : COMMERCE_RULES.codHandlingFee;
          const parsedThreshold = Number(data.cod_free_threshold);
          const safeCodThreshold =
            parsedThreshold > 0
              ? parsedThreshold
              : COMMERCE_RULES.codFreeThreshold;

          setSettings((prev) => ({
            ...prev,
            ...data,
            cod_fee: safeCodFee,
            cod_free_threshold: safeCodThreshold,
            cod_max_order: null,
          }));
        }
      });
  }, []);

  return (
    <StoreSettingsContext.Provider value={settings}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}
