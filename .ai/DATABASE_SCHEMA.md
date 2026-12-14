# DATABASE_SCHEMA.md — VAUREL AURA

> **Status:** Consolidated 13-Section Script (`database_setup.sql`) Ready for Manual Execution in Supabase SQL Editor.

## Section 1 — Custom Enums
- `public.order_status`: `'pending'`, `'confirmed'`, `'packed'`, `'shipped'`, `'delivered'`, `'cancelled'`
- `public.payment_method`: `'razorpay'`, `'cod'`
- `public.payment_status`: `'pending'`, `'paid'`, `'failed'`, `'refunded'`
- `public.discount_type`: `'percentage'`, `'fixed'`
- `public.product_status`: `'draft'`, `'active'`, `'archived'`

## Section 2 — RBAC & Profiles
- `roles` (`id`, `key`, `name`, `description`, `created_at`) — seeded with `super_admin`, `store_manager`, `order_staff`, `support_staff`, `customer`.
- `profiles` (`id` PK FK `auth.users`, `full_name`, `email`, `phone`, `avatar_url`, `is_active`, `created_at`, `updated_at`) — auto-created via `handle_new_user()` trigger.
- `user_roles` (`id`, `user_id`, `role_id`, `assigned_by`, `created_at`, `UNIQUE(user_id, role_id)`).

## Sections 3–5 — Catalog, Suppliers, Images, Variants & Inventory
- `categories` (`id`, `name`, `slug`, `parent_id` self-FK for subcategories, `description`, `image_url`, `display_order`, `is_active`).
- `scent_families` (`id`, `name`, `slug`, `description`, `image_url`, `display_order`, `is_active`) — 9 families (`Aura` through `Luxe`).
- `suppliers` (`id`, `name`, `contact_person`, `email`, `phone`, `gstin`, `address`, `city`, `state`, `notes`, `is_active`).
- `products` (`id`, `name`, `slug`, `subtitle`, `description`, `category_id`, `subcategory_id`, `scent_family_id`, `supplier_id`, `fragrance_type`, `top_notes`, `heart_notes`, `base_notes`, `longevity_rating`, `sillage_rating`, `hsn_code` default `'3303'`, `is_featured`, `is_bestseller`, `is_limited_edition`, `limited_stock_cap`, `status`).
- `product_images` (`id`, `product_id`, `image_url`, `alt_text`, `is_primary`, `display_order`).
- `product_variants` (`id`, `product_id`, `size_label`, `format_type`, `sku` UNIQUE, `mrp_inr`, `selling_price_inr`, `discount_percent` GENERATED, `stock_qty`, `low_stock_threshold`, `is_default`, `is_active`).
- `inventory_logs` (`id`, `variant_id`, `change_qty`, `previous_stock`, `new_stock`, `reason`, `actor_id`, `created_at`).

## Sections 6–8 — Customers, Orders, Marketing, Settings & Logs
- `addresses`, `wishlists`, `aura_quiz_results`, `newsletter_subscribers`, `reviews` (`is_approved`).
- `orders` (immutable snapshots: `subtotal_inr`, `discount_amount_inr`, `coupon_code_snapshot`, `shipping_fee_inr`, `cod_fee_inr`, `gift_wrap_fee_inr`, `gst_rate_snapshot`, `taxable_value_inr`, `cgst_inr`, `sgst_inr`, `igst_inr`, `total_amount_inr`, `shipping_address_snapshot` JSONB, `courier_name`, `tracking_number`, `notes`).
- `order_items` (`product_name_snapshot`, `variant_label_snapshot`, `sku_snapshot`, `hsn_code_snapshot`, `quantity`, `mrp_snapshot_inr`, `unit_price_snapshot_inr`, `line_total_inr`).
- `coupons`, `banners`, `store_settings` (singleton `id=1` with VAUREL AURA defaults), `admin_notifications`, `activity_logs`.

## Sections 10–13 — Security, Storage & Seeds
- Security helpers: `has_role(role_key)`, `is_admin()`, `is_staff()`.
- Storage buckets: `product-images` and `banners` (public read, admin write).
- Verification queries + commented `-- SUPER ADMIN BOOTSTRAP` block.

## Phase 2 Additions (`supabase/phase2_storefront.sql`)
- Additive columns: `wishlists.variant_id`, `reviews.is_verified_purchase`, `addresses.is_billing`, `orders.shipping_method`.
- New table: `order_status_history` (`id`, `order_id`, `status`, `note`, `changed_by`, `created_at`) + `log_order_status_change()` trigger on `orders`.
- Trusted `SECURITY DEFINER` RPCs: `validate_coupon_code(p_code, p_subtotal)` and `place_customer_order(...)` (server-side stock lock, price/coupon/shipping/COD/18% GST split, atomic stock decrement, `inventory_logs`, and low-stock `admin_notifications`).

## Phase 3 Additions (`supabase/phase3_staff_panel.sql`)
- New tables: `staff_profiles`, `permissions` (21 keys), `role_permissions`, `user_permission_overrides` (`grant` / `deny`), `staff_tasks` (`pending` / `in_progress` / `completed` / `cancelled`).
- Additive safe columns: `product_variants.cost_price_inr`, `orders.courier_name`, `orders.tracking_number`.
- RBAC functions & RPCs: `is_active_staff()`, `has_permission(p_permission_key)`, `get_my_access_context()`, `set_user_permission_override()`, `assign_staff_role()`, `revoke_staff_role()`, `set_staff_status()`, `update_staff_task_status()`, `update_order_status()`, `update_order_shipment()`, `adjust_inventory_stock()`, `mark_notification_read()`, `get_staff_performance_summary()`.
- Tightened `has_permission(...)` RLS policies on orders, products, variants, inventory logs, categories, scent families, suppliers, coupons, banners, reviews, store settings, staff tasks, and activity logs.

## Phase 4 Additions (`supabase/phase4_razorpay_and_audit.sql`)
- Additive column: `orders.razorpay_signature` + partial index `idx_orders_razorpay_order_id`.
- Trusted `SECURITY DEFINER` RPC: `cancel_pending_razorpay_order(p_order_id)` (restores `product_variants.stock_qty`, records `inventory_logs`, decrements redeemed `coupons.used_count`, marks unpaid Razorpay order failed/cancelled).
