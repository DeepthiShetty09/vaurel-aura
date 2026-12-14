-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — CONSOLIDATED SUPABASE DATABASE SETUP
-- Phase 1: Complete Normalized PostgreSQL Schema, RBAC, RLS, Storage & Seeds
-- Single runnable, idempotent script for Supabase SQL Editor.
-- ============================================================================

-- ============================================================================
-- SECTION 1 — EXTENSIONS & CUSTOM ENUMS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
    CREATE TYPE public.order_status AS ENUM (
      'pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_method') THEN
    CREATE TYPE public.payment_method AS ENUM ('razorpay', 'cod');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
    CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'discount_type') THEN
    CREATE TYPE public.discount_type AS ENUM ('percentage', 'fixed');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_status') THEN
    CREATE TYPE public.product_status AS ENUM ('draft', 'active', 'archived');
  END IF;
END $$;

-- ============================================================================
-- SECTION 2 — ROLES, USER PROFILES & RBAC
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE CHECK (
    key IN ('super_admin', 'store_manager', 'order_staff', 'support_staff', 'customer')
  ),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id)
);

-- ============================================================================
-- SECTION 3 — CATEGORIES, SUBCATEGORIES & OLFACTORY COLLECTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  description TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.scent_families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 4 — SUPPLIERS / FRAGRANCE & PACKAGING VENDORS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  gstin TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 5 — PRODUCTS, MULTIPLE IMAGES & FRAGRANCE VARIANTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  subtitle TEXT,
  description TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  scent_family_id UUID REFERENCES public.scent_families(id) ON DELETE SET NULL,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  fragrance_type TEXT NOT NULL DEFAULT 'EDP' CHECK (
    fragrance_type IN (
      'EDP', 'EDT', 'Parfum', 'Attar', 'Roll-On',
      'Body Mist', 'Hair Mist', 'Body Spray', 'Solid', 'Discovery'
    )
  ),
  top_notes TEXT,
  heart_notes TEXT,
  base_notes TEXT,
  longevity_rating SMALLINT NOT NULL DEFAULT 8 CHECK (longevity_rating BETWEEN 1 AND 10),
  sillage_rating SMALLINT NOT NULL DEFAULT 7 CHECK (sillage_rating BETWEEN 1 AND 10),
  hsn_code TEXT NOT NULL DEFAULT '3303',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  is_limited_edition BOOLEAN NOT NULL DEFAULT FALSE,
  limited_stock_cap INTEGER CHECK (limited_stock_cap IS NULL OR limited_stock_cap >= 0),
  status public.product_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size_label TEXT NOT NULL CHECK (
    size_label IN ('2ml', '5x2ml', '6x2ml', '6ml', '10ml', '12ml', '10g', '15g', '20g', '30ml', '50ml', '100ml', '200ml', '3x10ml', '2x50ml', '5x10ml')
  ),
  format_type TEXT NOT NULL DEFAULT 'Spray' CHECK (
    format_type IN ('Spray', 'Roll-On', 'Mist', 'Solid')
  ),
  sku TEXT NOT NULL UNIQUE,
  mrp_inr NUMERIC(10, 2) NOT NULL CHECK (mrp_inr >= 0),
  selling_price_inr NUMERIC(10, 2) NOT NULL CHECK (selling_price_inr >= 0),
  discount_percent NUMERIC(5, 2) GENERATED ALWAYS AS (
    CASE
      WHEN mrp_inr > 0 AND mrp_inr > selling_price_inr
        THEN ROUND(((mrp_inr - selling_price_inr) / mrp_inr) * 100.0, 2)
      ELSE 0
    END
  ) STORED,
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  change_qty INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  reason TEXT NOT NULL,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 6 — CUSTOMERS, ADDRESSES, WISHLISTS & QUIZ
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.aura_quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  recommended_family TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  comment TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 7 — ORDERS & IMMUTABLE HISTORICAL SNAPSHOTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status public.order_status NOT NULL DEFAULT 'pending',
  payment_method public.payment_method NOT NULL DEFAULT 'razorpay',
  payment_status public.payment_status NOT NULL DEFAULT 'pending',
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  subtotal_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_amount_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  coupon_code_snapshot TEXT,
  shipping_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  cod_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  gift_wrap_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  gift_note TEXT,
  free_sample_choice TEXT,
  gst_rate_snapshot NUMERIC(5, 2) NOT NULL DEFAULT 18,
  taxable_value_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  cgst_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  sgst_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  igst_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_amount_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_address_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  courier_name TEXT,
  tracking_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  variant_label_snapshot TEXT NOT NULL,
  sku_snapshot TEXT,
  hsn_code_snapshot TEXT NOT NULL DEFAULT '3303',
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  mrp_snapshot_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  unit_price_snapshot_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  line_total_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 8 — COUPONS, BANNERS, STORE SETTINGS & NOTIFICATIONS/LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type public.discount_type NOT NULL DEFAULT 'percentage',
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  min_order_value_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  max_discount_inr NUMERIC(10, 2),
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  cta_text TEXT,
  cta_link TEXT,
  placement TEXT NOT NULL DEFAULT 'hero' CHECK (
    placement IN ('hero', 'promo_bento', 'announcement', 'collection')
  ),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'VAUREL AURA',
  tagline TEXT NOT NULL DEFAULT 'WEAR YOUR AURA',
  support_email TEXT NOT NULL DEFAULT 'concierge@vaurelaura.com',
  support_phone TEXT NOT NULL DEFAULT '+91 98450 00000',
  city TEXT NOT NULL DEFAULT 'Udupi',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  gstin TEXT NOT NULL DEFAULT '29ABCVA1234F1Z5',
  default_hsn_code TEXT NOT NULL DEFAULT '3303',
  gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 18,
  gst_inclusive BOOLEAN NOT NULL DEFAULT TRUE,
  free_shipping_threshold NUMERIC(10, 2) NOT NULL DEFAULT 999,
  flat_shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 79,
  express_shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 149,
  cod_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  cod_fee NUMERIC(10, 2) NOT NULL DEFAULT 59,
  cod_free_threshold NUMERIC(10, 2) NOT NULL DEFAULT 1000,
  cod_max_order NUMERIC(10, 2) DEFAULT NULL,
  gift_wrap_fee NUMERIC(10, 2) NOT NULL DEFAULT 99,
  logo_url TEXT DEFAULT '/logo.png',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL DEFAULT 'system',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SECTION 9 — INDEXES & UPDATED-AT / AUTH TRIGGERS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_scent_family ON public.products(scent_family_id);
CREATE INDEX IF NOT EXISTS idx_products_supplier ON public.products(supplier_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON public.product_variants(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_variant ON public.inventory_logs(variant_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread ON public.admin_notifications(is_read, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'categories', 'scent_families', 'suppliers',
    'products', 'product_variants', 'addresses', 'reviews',
    'orders', 'coupons', 'banners', 'store_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.is_authorized_super_admin_user(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email TEXT;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT LOWER(TRIM(u.email))
    INTO v_email
  FROM auth.users u
  WHERE u.id = p_user_id
  LIMIT 1;

  IF v_email IS NULL THEN
    SELECT LOWER(TRIM(p.email))
      INTO v_email
    FROM public.profiles p
    WHERE p.id = p_user_id
    LIMIT 1;
  END IF;

  RETURN COALESCE(v_email = 'deepthishetty.mca.2025@pim.ac.in', FALSE);
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_super_admin_email_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_role_key TEXT;
BEGIN
  SELECT key INTO v_role_key
  FROM public.roles
  WHERE id = NEW.role_id
  LIMIT 1;

  IF v_role_key = 'super_admin' AND NOT public.is_authorized_super_admin_user(NEW.user_id) THEN
    RAISE EXCEPTION 'Restricted Admin Lock: super_admin role is strictly reserved for deepthishetty.mca.2025@pim.ac.in';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_super_admin_email_lock ON public.user_roles;
CREATE TRIGGER trg_enforce_super_admin_email_lock
  BEFORE INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_super_admin_email_lock();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  customer_role_id UUID;
  super_admin_role_id UUID;
  v_normalized_email TEXT := LOWER(TRIM(NEW.email));
  v_is_locked_admin BOOLEAN := (v_normalized_email = 'deepthishetty.mca.2025@pim.ac.in');
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone)
  VALUES (
    NEW.id,
    v_normalized_email,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(v_normalized_email, '@', 1)),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'phone'), '')
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(TRIM(public.profiles.full_name), ''), EXCLUDED.full_name),
        updated_at = NOW();

  SELECT id INTO customer_role_id FROM public.roles WHERE key = 'customer' LIMIT 1;
  IF customer_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (NEW.id, customer_role_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;
  END IF;

  IF v_is_locked_admin THEN
    SELECT id INTO super_admin_role_id FROM public.roles WHERE key = 'super_admin' LIMIT 1;
    IF super_admin_role_id IS NOT NULL THEN
      INSERT INTO public.user_roles (user_id, role_id, assigned_by)
      VALUES (NEW.id, super_admin_role_id, NEW.id)
      ON CONFLICT (user_id, role_id) DO NOTHING;
    END IF;

    IF to_regclass('public.staff_profiles') IS NOT NULL THEN
      INSERT INTO public.staff_profiles (user_id, department, designation, status)
      VALUES (NEW.id, 'Executive', 'Super Admin', 'active')
      ON CONFLICT (user_id) DO UPDATE SET status = 'active', updated_at = NOW();
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- SECTION 10 — SECURITY HELPER FUNCTIONS & ROW LEVEL SECURITY (RLS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.has_role(role_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = TRUE
      AND r.key = role_key
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = TRUE
      AND r.key IN ('super_admin', 'store_manager')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.profiles p ON p.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = TRUE
      AND r.key IN ('super_admin', 'store_manager', 'order_staff', 'support_staff')
  );
$$;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scent_families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aura_quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- ROLES
DROP POLICY IF EXISTS "roles_select_authenticated" ON public.roles;
CREATE POLICY "roles_select_authenticated" ON public.roles
  FOR SELECT TO authenticated USING (TRUE);

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_staff" ON public.profiles;
CREATE POLICY "profiles_select_own_or_staff" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "profiles_update_own_or_super_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_super_admin" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role('super_admin'))
  WITH CHECK (id = auth.uid() OR public.has_role('super_admin'));

-- USER_ROLES
DROP POLICY IF EXISTS "user_roles_select_own_or_staff" ON public.user_roles;
CREATE POLICY "user_roles_select_own_or_staff" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "user_roles_super_admin_manage" ON public.user_roles;
CREATE POLICY "user_roles_super_admin_manage" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role('super_admin'))
  WITH CHECK (public.has_role('super_admin'));

-- CATEGORIES & SCENT FAMILIES
DROP POLICY IF EXISTS "categories_read" ON public.categories;
CREATE POLICY "categories_read" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "scent_families_read" ON public.scent_families;
CREATE POLICY "scent_families_read" ON public.scent_families
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "scent_families_admin_write" ON public.scent_families;
CREATE POLICY "scent_families_admin_write" ON public.scent_families
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- SUPPLIERS
DROP POLICY IF EXISTS "suppliers_admin_all" ON public.suppliers;
CREATE POLICY "suppliers_admin_all" ON public.suppliers
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PRODUCTS, IMAGES, VARIANTS & INVENTORY LOGS
DROP POLICY IF EXISTS "products_read" ON public.products;
CREATE POLICY "products_read" ON public.products
  FOR SELECT USING (status = 'active' OR public.is_staff());

DROP POLICY IF EXISTS "products_admin_write" ON public.products;
CREATE POLICY "products_admin_write" ON public.products
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "product_images_read" ON public.product_images;
CREATE POLICY "product_images_read" ON public.product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND (p.status = 'active' OR public.is_staff())
    )
  );

DROP POLICY IF EXISTS "product_images_admin_write" ON public.product_images;
CREATE POLICY "product_images_admin_write" ON public.product_images
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "product_variants_read" ON public.product_variants;
CREATE POLICY "product_variants_read" ON public.product_variants
  FOR SELECT USING (
    is_active = TRUE OR public.is_staff()
  );

DROP POLICY IF EXISTS "product_variants_admin_insert" ON public.product_variants;
CREATE POLICY "product_variants_admin_insert" ON public.product_variants
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "product_variants_admin_delete" ON public.product_variants;
CREATE POLICY "product_variants_admin_delete" ON public.product_variants
  FOR DELETE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "product_variants_staff_update" ON public.product_variants;
CREATE POLICY "product_variants_staff_update" ON public.product_variants
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.has_role('order_staff'))
  WITH CHECK (public.is_admin() OR public.has_role('order_staff'));

DROP POLICY IF EXISTS "inventory_logs_staff_read" ON public.inventory_logs;
CREATE POLICY "inventory_logs_staff_read" ON public.inventory_logs
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "inventory_logs_staff_insert" ON public.inventory_logs;
CREATE POLICY "inventory_logs_staff_insert" ON public.inventory_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin() OR public.has_role('order_staff'));

-- ADDRESSES, WISHLISTS, QUIZ, NEWSLETTER, REVIEWS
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

DROP POLICY IF EXISTS "newsletter_select_staff" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_select_staff" ON public.newsletter_subscribers
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "reviews_read" ON public.reviews;
CREATE POLICY "reviews_read" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;
CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "reviews_moderate_staff" ON public.reviews;
CREATE POLICY "reviews_moderate_staff" ON public.reviews
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.has_role('support_staff'))
  WITH CHECK (public.is_admin() OR public.has_role('support_staff'));

DROP POLICY IF EXISTS "reviews_delete_staff_or_own" ON public.reviews;
CREATE POLICY "reviews_delete_staff_or_own" ON public.reviews
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin() OR public.has_role('support_staff'));

-- ORDERS & ORDER ITEMS
DROP POLICY IF EXISTS "orders_select_own_or_staff" ON public.orders;
CREATE POLICY "orders_select_own_or_staff" ON public.orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "orders_insert_own" ON public.orders;
CREATE POLICY "orders_insert_own" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_staff());

DROP POLICY IF EXISTS "orders_update_staff" ON public.orders;
CREATE POLICY "orders_update_staff" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.has_role('order_staff'))
  WITH CHECK (public.is_admin() OR public.has_role('order_staff'));

DROP POLICY IF EXISTS "order_items_select_own_or_staff" ON public.order_items;
CREATE POLICY "order_items_select_own_or_staff" ON public.order_items
  FOR SELECT TO authenticated
  USING (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_items_insert_own" ON public.order_items;
CREATE POLICY "order_items_insert_own" ON public.order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_staff()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

-- COUPONS, BANNERS, STORE SETTINGS, NOTIFICATIONS & ACTIVITY LOGS
DROP POLICY IF EXISTS "coupons_read" ON public.coupons;
CREATE POLICY "coupons_read" ON public.coupons
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "coupons_admin_write" ON public.coupons;
CREATE POLICY "coupons_admin_write" ON public.coupons
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "banners_read" ON public.banners;
CREATE POLICY "banners_read" ON public.banners
  FOR SELECT USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "banners_admin_write" ON public.banners;
CREATE POLICY "banners_admin_write" ON public.banners
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "store_settings_public_read" ON public.store_settings;
CREATE POLICY "store_settings_public_read" ON public.store_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "store_settings_admin_write" ON public.store_settings;
CREATE POLICY "store_settings_admin_write" ON public.store_settings
  FOR ALL TO authenticated
  USING (public.has_role('super_admin'))
  WITH CHECK (public.has_role('super_admin'));

DROP POLICY IF EXISTS "admin_notifications_staff_all" ON public.admin_notifications;
CREATE POLICY "admin_notifications_staff_all" ON public.admin_notifications
  FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "activity_logs_staff_read" ON public.activity_logs;
CREATE POLICY "activity_logs_staff_read" ON public.activity_logs
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "activity_logs_staff_insert" ON public.activity_logs;
CREATE POLICY "activity_logs_staff_insert" ON public.activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff() AND actor_id = auth.uid());

-- ============================================================================
-- SECTION 11 — SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', TRUE),
  ('banners', 'banners', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "vaurel_storage_public_select" ON storage.objects;
CREATE POLICY "vaurel_storage_public_select" ON storage.objects
  FOR SELECT USING (bucket_id IN ('product-images', 'banners'));

DROP POLICY IF EXISTS "vaurel_storage_admin_insert" ON storage.objects;
CREATE POLICY "vaurel_storage_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('product-images', 'banners') AND public.is_admin());

DROP POLICY IF EXISTS "vaurel_storage_admin_update" ON storage.objects;
CREATE POLICY "vaurel_storage_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id IN ('product-images', 'banners') AND public.is_admin())
  WITH CHECK (bucket_id IN ('product-images', 'banners') AND public.is_admin());

DROP POLICY IF EXISTS "vaurel_storage_admin_delete" ON storage.objects;
CREATE POLICY "vaurel_storage_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id IN ('product-images', 'banners') AND public.is_admin());

-- ============================================================================
-- SECTION 12 — ESSENTIAL SEED DATA
-- ============================================================================
INSERT INTO public.roles (key, name, description)
VALUES
  ('super_admin', 'Super Admin', 'Full unrestricted access to catalog, orders, settings, and staff role assignments.'),
  ('store_manager', 'Store Manager', 'Manage products, variants, categories, suppliers, coupons, and banners.'),
  ('order_staff', 'Order / Fulfillment Staff', 'View orders, update packing/shipping statuses, tracking numbers, and variant stock.'),
  ('support_staff', 'Support Staff', 'Handle customer inquiries, view order status, and moderate product reviews.'),
  ('customer', 'Customer', 'Standard storefront shopper account.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (name, slug, description, display_order)
VALUES
  ('Women', 'women', 'Radiant florals, velvety ambers, and luminous musks.', 1),
  ('Men', 'men', 'Smoky woods, spiced oud, and crisp aromatic blends.', 2),
  ('Unisex', 'unisex', 'Signature genderless creations crafted to wear your aura.', 3),
  ('Gift Sets', 'gift-sets', 'Curated luxury gift boxes for unforgettable occasions.', 4),
  ('Discovery / Miniatures', 'discovery-miniatures', '2ml vials and 10ml travel sprays to explore the collection.', 5),
  ('Best Sellers', 'best-sellers', 'Our most coveted fragrances across India.', 6),
  ('New Launches', 'new-launches', 'Limited drops and newest olfactory compositions.', 7)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.scent_families (name, slug, description, display_order)
VALUES
  ('Aura', 'aura', 'Luminous · Skin-scent · Ethereal — signature white musk, iris, and warm ambergris.', 1),
  ('Noir', 'noir', 'Dark · Mysterious · Magnetic — black cardamom, smoked plum, and midnight patchouli.', 2),
  ('Gold', 'gold', 'Opulent · Warm · Radiant — saffron threads, Madagascar vanilla, and golden benzoin.', 3),
  ('Bloom', 'bloom', 'Soft · Romantic · Delicate — Damask rose, pink peony, and sunlit jasmine.', 4),
  ('Fresh', 'fresh', 'Crisp · Invigorating · Coastal — Calabrian bergamot, coastal neroli, and sea salt.', 5),
  ('Oud', 'oud', 'Rich · Deep · Regal — aged Assam agarwood, smoked leather, and labdanum.', 6),
  ('Velvet', 'velvet', 'Plush · Sensual · Cashmere — tonka bean, cashmere wood, and spiced sandalwood.', 7),
  ('Musk', 'musk', 'Intimate · Pure · Long-wearing — clean ambrette seed, white suede, and cedar.', 8),
  ('Luxe', 'luxe', 'Bold · Extrait · Statement — high-concentration extrait blends crafted for evenings.', 9)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_value_inr, is_active)
VALUES (
  'AURA15',
  '15% OFF on your first VAUREL AURA luxury fragrance order.',
  'percentage',
  15,
  499,
  TRUE
)
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- SECTION 13 — VERIFICATION QUERIES & COMMENTED SUPER ADMIN BOOTSTRAP
-- ============================================================================
-- Read-only verification queries (safe to run immediately after setup):
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT key, name FROM public.roles ORDER BY key;
SELECT id, name, public FROM storage.buckets WHERE id IN ('product-images', 'banners');
SELECT brand_name, tagline, gstin, default_hsn_code, gst_rate FROM public.store_settings;
SELECT name, slug FROM public.categories ORDER BY display_order;
SELECT name, slug FROM public.scent_families ORDER BY display_order;
SELECT code, discount_type, discount_value, is_active FROM public.coupons;

-- ============================================================================
-- SUPER ADMIN BOOTSTRAP & BACKFILL
-- Note: Signing up with deepthishetty.mca.2025@pim.ac.in via /admin/login
--       (Admin Register) or Auth automatically grants super_admin via
--       handle_new_user() above. If the account was created before running this
--       script, run the idempotent backfill below in Supabase SQL Editor.
-- ============================================================================
/*
INSERT INTO public.profiles (id, email, full_name, is_active)
SELECT id, LOWER(TRIM(email)), COALESCE(NULLIF(TRIM(raw_user_meta_data->>'full_name'), ''), 'VAUREL AURA Super Admin'), TRUE
FROM auth.users
WHERE LOWER(TRIM(email)) = 'deepthishetty.mca.2025@pim.ac.in'
ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      is_active = TRUE,
      updated_at = NOW();

INSERT INTO public.user_roles (user_id, role_id, assigned_by)
SELECT u.id, r.id, u.id
FROM auth.users u
CROSS JOIN public.roles r
WHERE LOWER(TRIM(u.email)) = 'deepthishetty.mca.2025@pim.ac.in'
  AND r.key = 'super_admin'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Verify Super Admin assignment:
SELECT p.id, p.email, p.full_name, p.is_active, r.key AS role_key
FROM public.profiles p
JOIN public.user_roles ur ON ur.user_id = p.id
JOIN public.roles r ON r.id = ur.role_id
WHERE LOWER(TRIM(p.email)) = 'deepthishetty.mca.2025@pim.ac.in';
*/
