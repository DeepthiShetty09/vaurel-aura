-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 6: UNLIMITED COD & TIERED COD FEE
-- Additive, idempotent script for Supabase SQL Editor.
-- Rules:
--   * COD is available for ANY order amount (removes cod_max_order cap).
--   * Order amount <= ₹1,000: ₹59 COD handling fee (₹50–₹99 band).
--   * Order amount >  ₹1,000: ₹0 COD handling fee (FREE COD).
-- ============================================================================

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS cod_free_threshold NUMERIC(10, 2) NOT NULL DEFAULT 1000;

ALTER TABLE public.store_settings
  ALTER COLUMN cod_max_order DROP NOT NULL;

UPDATE public.store_settings
SET
  cod_enabled = TRUE,
  cod_fee = CASE WHEN cod_fee BETWEEN 50 AND 99 THEN cod_fee ELSE 59 END,
  cod_free_threshold = 1000,
  cod_max_order = NULL,
  updated_at = NOW()
WHERE id = 1;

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

GRANT EXECUTE ON FUNCTION public.place_customer_order(JSONB, UUID, TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT) TO authenticated;
