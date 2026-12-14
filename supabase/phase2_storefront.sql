-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 2 STOREFRONT SQL
-- Additive, idempotent migration on top of database_setup.sql & seed_products.sql.
-- Contains: additive columns/tables, public/customer RLS, and trusted RPCs.
-- Run manually in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- ============================================================================
-- SECTION 1 — ADDITIVE NON-DESTRUCTIVE COLUMNS & TABLES
-- ============================================================================
ALTER TABLE public.wishlists
  ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL;

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.addresses
  ADD COLUMN IF NOT EXISTS is_billing BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipping_method TEXT NOT NULL DEFAULT 'standard'
  CHECK (shipping_method IN ('standard', 'express'));

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS cod_free_threshold NUMERIC(10, 2) NOT NULL DEFAULT 1000;

ALTER TABLE public.store_settings
  ALTER COLUMN cod_max_order DROP NOT NULL;

UPDATE public.store_settings
SET
  cod_enabled = TRUE,
  cod_fee = CASE WHEN cod_fee BETWEEN 50 AND 99 THEN cod_fee ELSE 59 END,
  cod_free_threshold = COALESCE(cod_free_threshold, 1000),
  cod_max_order = NULL
WHERE id = 1;

CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status public.order_status NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order
  ON public.order_status_history(order_id, created_at ASC);

-- Automatically record status changes into order_status_history
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_status_history (order_id, status, note, changed_by)
    VALUES (NEW.id, NEW.status, 'Order placed', NEW.user_id);
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_status_history (order_id, status, note, changed_by)
    VALUES (NEW.id, NEW.status, COALESCE(NEW.notes, 'Status updated to ' || NEW.status::TEXT), auth.uid());
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_status_history ON public.orders;
CREATE TRIGGER trg_orders_status_history
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.log_order_status_change();

-- ============================================================================
-- SECTION 2 — STOREFRONT PUBLIC READ & CUSTOMER SELF-SERVICE RLS
-- ============================================================================
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- Ensure public & authenticated shoppers can read active catalog & settings
DROP POLICY IF EXISTS "categories_read" ON public.categories;
CREATE POLICY "categories_read" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "scent_families_read" ON public.scent_families;
CREATE POLICY "scent_families_read" ON public.scent_families
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "products_read" ON public.products;
CREATE POLICY "products_read" ON public.products
  FOR SELECT USING (status = 'active' OR public.is_staff());

DROP POLICY IF EXISTS "product_images_read" ON public.product_images;
CREATE POLICY "product_images_read" ON public.product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND (p.status = 'active' OR public.is_staff())
    )
  );

DROP POLICY IF EXISTS "product_variants_read" ON public.product_variants;
CREATE POLICY "product_variants_read" ON public.product_variants
  FOR SELECT USING (
    (
      is_active = TRUE
      AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = product_variants.product_id AND p.status = 'active'
      )
    )
    OR public.is_staff()
  );

DROP POLICY IF EXISTS "banners_read" ON public.banners;
CREATE POLICY "banners_read" ON public.banners
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "coupons_read" ON public.coupons;
CREATE POLICY "coupons_read" ON public.coupons
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "store_settings_public_read" ON public.store_settings;
CREATE POLICY "store_settings_public_read" ON public.store_settings
  FOR SELECT USING (TRUE);

-- Customer self-service RLS (addresses, wishlists, reviews, quiz, newsletter)
DROP POLICY IF EXISTS "addresses_own_or_staff" ON public.addresses;
CREATE POLICY "addresses_own_or_staff" ON public.addresses
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_staff())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "wishlists_own" ON public.wishlists;
CREATE POLICY "wishlists_own" ON public.wishlists
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "reviews_read" ON public.reviews;
CREATE POLICY "reviews_read" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;
CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "quiz_insert_public" ON public.aura_quiz_results;
CREATE POLICY "quiz_insert_public" ON public.aura_quiz_results
  FOR INSERT WITH CHECK (user_id IS NULL OR user_id = auth.uid());

DROP POLICY IF EXISTS "quiz_select_own_or_staff" ON public.aura_quiz_results;
CREATE POLICY "quiz_select_own_or_staff" ON public.aura_quiz_results
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "newsletter_insert_public" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_insert_public" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "order_status_history_select_own_or_staff" ON public.order_status_history;
CREATE POLICY "order_status_history_select_own_or_staff" ON public.order_status_history
  FOR SELECT TO authenticated
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_status_history.order_id AND o.user_id = auth.uid()
    )
  );

-- ============================================================================
-- SECTION 3 — TRUSTED SERVER-SIDE COUPON VALIDATION RPC
-- ============================================================================
CREATE OR REPLACE FUNCTION public.validate_coupon_code(
  p_code TEXT,
  p_subtotal NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon public.coupons%ROWTYPE;
  v_clean_code TEXT := UPPER(TRIM(COALESCE(p_code, '')));
  v_discount NUMERIC := 0;
BEGIN
  IF v_clean_code = '' THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'Please enter a promo code.');
  END IF;

  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE code = v_clean_code
    AND is_active = TRUE
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'Coupon code is invalid or inactive.');
  END IF;

  IF v_coupon.starts_at IS NOT NULL AND v_coupon.starts_at > NOW() THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'This promotion has not started yet.');
  END IF;

  IF v_coupon.expires_at IS NOT NULL AND v_coupon.expires_at < NOW() THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'This coupon has expired.');
  END IF;

  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'Coupon redemption limit reached.');
  END IF;

  IF COALESCE(p_subtotal, 0) < COALESCE(v_coupon.min_order_value_inr, 0) THEN
    RETURN jsonb_build_object(
      'valid', FALSE,
      'error', 'Minimum order of ₹' || v_coupon.min_order_value_inr || ' required for ' || v_coupon.code || '.'
    );
  END IF;

  IF v_coupon.discount_type = 'percentage' THEN
    v_discount := ROUND((p_subtotal * v_coupon.discount_value) / 100.0, 2);
  ELSE
    v_discount := LEAST(p_subtotal, v_coupon.discount_value);
  END IF;

  IF v_coupon.max_discount_inr IS NOT NULL AND v_discount > v_coupon.max_discount_inr THEN
    v_discount := v_coupon.max_discount_inr;
  END IF;

  RETURN jsonb_build_object(
    'valid', TRUE,
    'code', v_coupon.code,
    'discount_type', v_coupon.discount_type,
    'discount_value', v_coupon.discount_value,
    'discount_amount', ROUND(v_discount, 0),
    'min_order_value_inr', v_coupon.min_order_value_inr,
    'description', COALESCE(v_coupon.description, v_coupon.code || ' applied')
  );
END;
$$;

-- ============================================================================
-- SECTION 4 — TRUSTED SERVER-SIDE ATOMIC ORDER PLACEMENT RPC
-- Never trusts client prices, discounts, GST, or stock.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.place_customer_order(
  p_items JSONB,
  p_shipping_address_id UUID,
  p_shipping_method TEXT DEFAULT 'standard',
  p_payment_method TEXT DEFAULT 'cod',
  p_coupon_code TEXT DEFAULT NULL,
  p_gift_wrap BOOLEAN DEFAULT FALSE,
  p_gift_note TEXT DEFAULT NULL,
  p_free_sample TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_settings public.store_settings%ROWTYPE;
  v_address public.addresses%ROWTYPE;
  v_item JSONB;
  v_variant RECORD;
  v_qty INTEGER;
  v_subtotal NUMERIC(10, 2) := 0;
  v_discount NUMERIC(10, 2) := 0;
  v_coupon_res JSONB;
  v_coupon_code TEXT := NULL;
  v_shipping_fee NUMERIC(10, 2) := 0;
  v_gift_wrap_fee NUMERIC(10, 2) := 0;
  v_cod_fee NUMERIC(10, 2) := 0;
  v_pre_cod_total NUMERIC(10, 2) := 0;
  v_grand_total NUMERIC(10, 2) := 0;
  v_net_merchandise NUMERIC(10, 2) := 0;
  v_taxable_value NUMERIC(10, 2) := 0;
  v_total_gst NUMERIC(10, 2) := 0;
  v_cgst NUMERIC(10, 2) := 0;
  v_sgst NUMERIC(10, 2) := 0;
  v_igst NUMERIC(10, 2) := 0;
  v_is_karnataka BOOLEAN := FALSE;
  v_order_id UUID;
  v_order_number TEXT;
  v_new_stock INTEGER;
  v_pm public.payment_method;
  v_ship_method TEXT := LOWER(TRIM(COALESCE(p_shipping_method, 'standard')));
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart is empty.';
  END IF;

  SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Store settings are not initialized.';
  END IF;

  SELECT * INTO v_address
  FROM public.addresses
  WHERE id = p_shipping_address_id AND user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or unauthorized shipping address.';
  END IF;

  -- 1. Lock variants, verify stock, and compute authoritative subtotal from DB
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::INTEGER, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid item quantity.';
    END IF;

    SELECT
      pv.id, pv.product_id, pv.size_label, pv.format_type, pv.sku,
      pv.mrp_inr, pv.selling_price_inr, pv.stock_qty, pv.low_stock_threshold,
      pv.is_active, p.name AS product_name, p.hsn_code, p.status AS product_status
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = (v_item ->> 'variant_id')::UUID
    FOR UPDATE OF pv;

    IF NOT FOUND OR v_variant.is_active = FALSE OR v_variant.product_status <> 'active' THEN
      RAISE EXCEPTION 'One or more fragrance variants are no longer available.';
    END IF;

    IF v_variant.stock_qty < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for % (%). Only % left.',
        v_variant.product_name, v_variant.size_label, v_variant.stock_qty;
    END IF;

    v_subtotal := v_subtotal + (v_variant.selling_price_inr * v_qty);
  END LOOP;

  -- 2. Server-side coupon validation
  IF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    v_coupon_res := public.validate_coupon_code(p_coupon_code, v_subtotal);
    IF (v_coupon_res ->> 'valid')::BOOLEAN IS TRUE THEN
      v_discount := COALESCE((v_coupon_res ->> 'discount_amount')::NUMERIC, 0);
      v_coupon_code := v_coupon_res ->> 'code';
    ELSE
      RAISE EXCEPTION '%', (v_coupon_res ->> 'error');
    END IF;
  END IF;

  v_net_merchandise := GREATEST(0, v_subtotal - v_discount);

  -- 3. Shipping rules
  v_is_karnataka := LOWER(TRIM(v_address.state)) = LOWER(TRIM(v_settings.state));
  IF v_ship_method = 'express' THEN
    IF NOT v_is_karnataka THEN
      RAISE EXCEPTION 'Express delivery is currently available within Karnataka only.';
    END IF;
    v_shipping_fee := v_settings.express_shipping_fee;
  ELSE
    v_ship_method := 'standard';
    IF v_subtotal >= v_settings.free_shipping_threshold THEN
      v_shipping_fee := 0;
    ELSE
      v_shipping_fee := v_settings.flat_shipping_fee;
    END IF;
  END IF;

  -- 4. Gift wrap
  IF p_gift_wrap THEN
    v_gift_wrap_fee := v_settings.gift_wrap_fee;
  END IF;

  -- 5. Payment & COD rules (COD available for any order amount; Free above ₹1,000)
  v_pre_cod_total := v_net_merchandise + v_shipping_fee + v_gift_wrap_fee;
  IF LOWER(TRIM(COALESCE(p_payment_method, 'cod'))) = 'cod' THEN
    IF NOT v_settings.cod_enabled THEN
      RAISE EXCEPTION 'Cash on Delivery is currently disabled.';
    END IF;
    v_pm := 'cod';
    IF v_pre_cod_total > COALESCE(v_settings.cod_free_threshold, 1000) THEN
      v_cod_fee := 0;
    ELSIF COALESCE(v_settings.cod_fee, 59) BETWEEN 50 AND 99 THEN
      v_cod_fee := v_settings.cod_fee;
    ELSE
      v_cod_fee := 59;
    END IF;
  ELSE
    v_pm := 'razorpay';
    v_cod_fee := 0;
  END IF;

  v_grand_total := v_pre_cod_total + v_cod_fee;

  -- 6. 18% GST-inclusive split on merchandise
  v_taxable_value := ROUND(v_net_merchandise / (1.0 + (v_settings.gst_rate / 100.0)), 2);
  v_total_gst := ROUND(v_net_merchandise - v_taxable_value, 2);
  IF v_is_karnataka THEN
    v_cgst := ROUND(v_total_gst / 2.0, 2);
    v_sgst := ROUND(v_total_gst - v_cgst, 2);
    v_igst := 0;
  ELSE
    v_cgst := 0;
    v_sgst := 0;
    v_igst := v_total_gst;
  END IF;

  v_order_number := 'VA-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD((FLOOR(RANDOM() * 900000) + 100000)::TEXT, 6, '0');

  -- 7. Insert order snapshot
  INSERT INTO public.orders (
    order_number, user_id, status, payment_method, payment_status,
    subtotal_inr, discount_amount_inr, coupon_code_snapshot,
    shipping_method, shipping_fee_inr, cod_fee_inr, gift_wrap_fee_inr,
    gift_note, free_sample_choice, gst_rate_snapshot, taxable_value_inr,
    cgst_inr, sgst_inr, igst_inr, total_amount_inr, shipping_address_snapshot
  )
  VALUES (
    v_order_number,
    v_user_id,
    CASE WHEN v_pm = 'cod' THEN 'confirmed'::public.order_status ELSE 'pending'::public.order_status END,
    v_pm,
    'pending'::public.payment_status,
    v_subtotal,
    v_discount,
    v_coupon_code,
    v_ship_method,
    v_shipping_fee,
    v_cod_fee,
    v_gift_wrap_fee,
    CASE WHEN p_gift_wrap THEN NULLIF(TRIM(p_gift_note), '') ELSE NULL END,
    NULLIF(TRIM(p_free_sample), ''),
    v_settings.gst_rate,
    v_taxable_value,
    v_cgst,
    v_sgst,
    v_igst,
    v_grand_total,
    jsonb_build_object(
      'label', v_address.label,
      'full_name', v_address.full_name,
      'phone', v_address.phone,
      'line1', v_address.line1,
      'line2', v_address.line2,
      'city', v_address.city,
      'state', v_address.state,
      'pincode', v_address.pincode
    )
  )
  RETURNING id INTO v_order_id;

  -- 8. Insert immutable order_items, decrement stock & log inventory_logs
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item ->> 'quantity')::INTEGER;
    SELECT
      pv.id, pv.product_id, pv.size_label, pv.format_type, pv.sku,
      pv.mrp_inr, pv.selling_price_inr, pv.stock_qty, pv.low_stock_threshold,
      p.name AS product_name, p.hsn_code
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = (v_item ->> 'variant_id')::UUID;

    INSERT INTO public.order_items (
      order_id, product_id, variant_id,
      product_name_snapshot, variant_label_snapshot, sku_snapshot, hsn_code_snapshot,
      quantity, mrp_snapshot_inr, unit_price_snapshot_inr, line_total_inr
    )
    VALUES (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_variant.product_name,
      v_variant.size_label || ' · ' || v_variant.format_type,
      v_variant.sku,
      COALESCE(v_variant.hsn_code, '3303'),
      v_qty,
      v_variant.mrp_inr,
      v_variant.selling_price_inr,
      v_variant.selling_price_inr * v_qty
    );

    v_new_stock := v_variant.stock_qty - v_qty;
    UPDATE public.product_variants
    SET stock_qty = v_new_stock
    WHERE id = v_variant.id;

    INSERT INTO public.inventory_logs (
      variant_id, change_qty, previous_stock, new_stock, reason, actor_id
    )
    VALUES (
      v_variant.id,
      -v_qty,
      v_variant.stock_qty,
      v_new_stock,
      'Customer order ' || v_order_number,
      v_user_id
    );

    IF v_new_stock <= v_variant.low_stock_threshold THEN
      INSERT INTO public.admin_notifications (type, title, message, entity_type, entity_id)
      VALUES (
        'low_stock',
        'Low Stock: ' || v_variant.product_name,
        'SKU ' || v_variant.sku || ' (' || v_variant.size_label || ') dropped to ' || v_new_stock || ' units.',
        'product_variant',
        v_variant.id::TEXT
      );
    END IF;
  END LOOP;

  -- 9. Increment coupon usage if applied
  IF v_coupon_code IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE code = v_coupon_code;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount_inr', v_grand_total,
    'cod_fee_inr', v_cod_fee,
    'status', CASE WHEN v_pm = 'cod' THEN 'confirmed' ELSE 'pending' END
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_coupon_code(TEXT, NUMERIC) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_customer_order(JSONB, UUID, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT) TO authenticated;
