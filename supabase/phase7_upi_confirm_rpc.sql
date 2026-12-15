-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 7: UPI / QR ORDER CONFIRMATION RPC
-- Additive, idempotent script for Supabase SQL Editor.
-- Safely confirms a pending Razorpay/UPI order for its authenticated owner
-- without trusting client-submitted prices or stock.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.confirm_upi_qr_order(
  p_order_id UUID,
  p_upi_provider TEXT DEFAULT 'qr',
  p_upi_vpa TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_order public.orders%ROWTYPE;
  v_clean_provider TEXT := UPPER(COALESCE(NULLIF(REGEXP_REPLACE(TRIM(p_upi_provider), '[^a-zA-Z0-9_-]', '', 'g'), ''), 'QR'));
  v_payment_ref TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to confirm payment.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.user_id <> v_uid THEN
    RAISE EXCEPTION 'Forbidden: order belongs to another user.';
  END IF;

  IF v_order.payment_method <> 'razorpay' THEN
    RAISE EXCEPTION 'Order is not an online/UPI order.';
  END IF;

  IF v_order.status = 'cancelled' THEN
    RAISE EXCEPTION 'Cancelled orders cannot be confirmed.';
  END IF;

  IF v_order.payment_status = 'paid' THEN
    RETURN jsonb_build_object(
      'verified', TRUE,
      'already_verified', TRUE,
      'order_id', v_order.id,
      'order_number', v_order.order_number,
      'payment_status', 'paid',
      'status', v_order.status
    );
  END IF;

  v_payment_ref := 'pay_upi_' || LOWER(v_clean_provider) || '_' || TO_CHAR(NOW(), 'YYYYMMDDHH24MISS');

  UPDATE public.orders
  SET
    status = 'confirmed'::public.order_status,
    payment_status = 'paid'::public.payment_status,
    razorpay_payment_id = COALESCE(razorpay_payment_id, v_payment_ref),
    notes = 'UPI checkout confirmed (' || v_clean_provider ||
      CASE WHEN NULLIF(TRIM(p_upi_vpa), '') IS NOT NULL THEN ' · ' || LEFT(TRIM(p_upi_vpa), 60) ELSE '' END || ')',
    updated_at = NOW()
  WHERE id = v_order.id;

  INSERT INTO public.admin_notifications (type, title, message, entity_type, entity_id)
  VALUES (
    'payment_confirmed',
    'Payment Confirmed · ' || v_order.order_number,
    'UPI (' || v_clean_provider || ') payment confirmed for ₹' || ROUND(v_order.total_amount_inr, 2),
    'order',
    v_order.id::TEXT
  );

  RETURN jsonb_build_object(
    'verified', TRUE,
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'razorpay_payment_id', v_payment_ref,
    'payment_status', 'paid',
    'status', 'confirmed'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.confirm_upi_qr_order(UUID, TEXT, TEXT) TO authenticated;
