-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 4 RAZORPAY & SECURITY AUDIT SQL
-- Additive, idempotent migration on top of database_setup.sql, phase2_storefront.sql,
-- and phase3_staff_panel.sql.
-- Run manually in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Ensure Razorpay signature verification column exists on orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS razorpay_signature TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id
  ON public.orders(razorpay_order_id)
  WHERE razorpay_order_id IS NOT NULL;

-- 2. Trusted RPC to cancel an abandoned/failed unpaid Razorpay order & restore stock/coupon atomically
CREATE OR REPLACE FUNCTION public.cancel_pending_razorpay_order(
  p_order_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_order public.orders%ROWTYPE;
  v_item RECORD;
  v_cur_stock INTEGER;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.user_id <> v_uid AND NOT public.has_permission('orders.update_status') THEN
    RAISE EXCEPTION 'Unauthorized order cancellation attempt.';
  END IF;

  IF v_order.payment_method <> 'razorpay' OR v_order.payment_status <> 'pending' THEN
    RETURN jsonb_build_object(
      'cancelled', FALSE,
      'reason', 'Order is already finalized or not a pending Razorpay order.'
    );
  END IF;

  IF v_order.status = 'cancelled' THEN
    RETURN jsonb_build_object('cancelled', TRUE, 'already_cancelled', TRUE);
  END IF;

  -- Restore variant stock quantities and record audit trail
  FOR v_item IN
    SELECT variant_id, quantity
    FROM public.order_items
    WHERE order_id = p_order_id AND variant_id IS NOT NULL
  LOOP
    SELECT stock_qty INTO v_cur_stock
    FROM public.product_variants
    WHERE id = v_item.variant_id
    FOR UPDATE;

    IF FOUND THEN
      UPDATE public.product_variants
      SET stock_qty = v_cur_stock + v_item.quantity
      WHERE id = v_item.variant_id;

      INSERT INTO public.inventory_logs (
        variant_id, change_qty, previous_stock, new_stock, reason, actor_id
      )
      VALUES (
        v_item.variant_id,
        v_item.quantity,
        v_cur_stock,
        v_cur_stock + v_item.quantity,
        'Razorpay checkout abandoned/failed (' || v_order.order_number || ')',
        v_uid
      );
    END IF;
  END LOOP;

  -- Restore coupon usage count if a promo code was redeemed
  IF v_order.coupon_code_snapshot IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = GREATEST(0, used_count - 1)
    WHERE code = v_order.coupon_code_snapshot;
  END IF;

  UPDATE public.orders
  SET status = 'cancelled'::public.order_status,
      payment_status = 'failed'::public.payment_status,
      notes = 'Razorpay payment cancelled or failed before verification',
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'cancelled', TRUE,
    'order_id', p_order_id,
    'order_number', v_order.order_number
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_pending_razorpay_order(UUID) TO authenticated;
