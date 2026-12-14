-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 3 STAFF PANEL & RBAC SQL
-- Additive, idempotent migration on top of database_setup.sql & phase2_storefront.sql.
-- Run manually in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- ============================================================================
-- SECTION 1 — STAFF PROFILES, PERMISSIONS, ROLE_PERMISSIONS & OVERRIDES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.staff_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_code TEXT UNIQUE,
  department TEXT NOT NULL DEFAULT 'Operations',
  designation TEXT NOT NULL DEFAULT 'Staff Member',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  module TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_permission_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  effect TEXT NOT NULL CHECK (effect IN ('grant', 'deny')),
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.staff_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  due_at TIMESTAMPTZ,
  entity_type TEXT NOT NULL DEFAULT 'general' CHECK (
    entity_type IN ('order', 'product', 'inventory', 'customer', 'general')
  ),
  entity_id TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Additive safe columns on existing tables
ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS cost_price_inr NUMERIC(10, 2);

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS courier_name TEXT;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tracking_number TEXT;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_staff_profiles_status ON public.staff_profiles(status);
CREATE INDEX IF NOT EXISTS idx_user_permission_overrides_user ON public.user_permission_overrides(user_id);
CREATE INDEX IF NOT EXISTS idx_staff_tasks_assigned_to ON public.staff_tasks(assigned_to, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_staff_tasks_status ON public.staff_tasks(status, priority);

-- Updated-at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['staff_profiles', 'user_permission_overrides', 'staff_tasks']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ============================================================================
-- SECTION 2 — SEED PERMISSIONS & ROLE-PERMISSION MATRIX
-- ============================================================================
INSERT INTO public.permissions (key, module, name, description)
VALUES
  ('orders.view', 'Orders', 'View Orders', 'View customer orders, line items, and shipment details.'),
  ('orders.update_status', 'Orders', 'Update Order & Shipment Status', 'Advance fulfillment status and save courier tracking AWB.'),
  ('products.view', 'Catalog', 'View Products', 'View fragrance catalog and variants.'),
  ('products.create', 'Catalog', 'Create Products', 'Create new fragrances and variants.'),
  ('products.update', 'Catalog', 'Update Products', 'Edit fragrance details, notes, images, and variants.'),
  ('products.delete', 'Catalog', 'Delete Products', 'Remove fragrances or variants from catalog.'),
  ('inventory.view', 'Inventory', 'View Inventory', 'View variant stock levels and low-stock alerts.'),
  ('inventory.adjust', 'Inventory', 'Adjust Stock', 'Perform audited stock adjustments and log inventory movements.'),
  ('pricing.view_cost', 'Pricing', 'View Cost & Margin', 'View internal supplier cost prices and procurement notes.'),
  ('customers.view', 'Customers', 'View Customers', 'Search customer profiles, order history, and Aura Quiz results.'),
  ('reviews.view', 'Reviews', 'View Reviews', 'View pending and approved product reviews.'),
  ('reviews.moderate', 'Reviews', 'Moderate Reviews', 'Approve, hide, or delete customer reviews.'),
  ('categories.manage', 'Catalog', 'Manage Categories & Scents', 'Create, update, and delete categories and scent families.'),
  ('suppliers.manage', 'Procurement', 'Manage Suppliers', 'Create, update, and delete fragrance suppliers.'),
  ('coupons.manage', 'Marketing', 'Manage Coupons', 'Create, update, and toggle promotional coupon codes.'),
  ('banners.manage', 'Marketing', 'Manage Banners', 'Create, update, and order homepage promotional banners.'),
  ('staff.view', 'Staff', 'View Staff & Performance', 'View team roster, roles, and staff performance summaries.'),
  ('staff.manage_roles', 'Staff', 'Manage Staff, Roles & Tasks', 'Assign/revoke roles, set permission overrides, suspend staff, and assign tasks.'),
  ('roles.manage', 'Governance', 'Manage Role Matrix', 'Modify role definitions and permission mappings.'),
  ('website_settings.manage', 'Governance', 'Manage Store & GST Settings', 'Modify GSTIN, shipping thresholds, COD limits, and store branding.'),
  ('logs.view', 'Governance', 'View Activity Logs', 'View audit trail and system notifications.')
ON CONFLICT (key) DO UPDATE SET
  module = EXCLUDED.module,
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- Grant ALL permissions to super_admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.key = 'super_admin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant Store Manager permissions (no staff.manage_roles, roles.manage, website_settings.manage)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.key IN (
  'orders.view', 'orders.update_status',
  'products.view', 'products.create', 'products.update', 'products.delete',
  'inventory.view', 'inventory.adjust', 'pricing.view_cost',
  'customers.view', 'reviews.view', 'reviews.moderate',
  'categories.manage', 'suppliers.manage', 'coupons.manage', 'banners.manage',
  'staff.view', 'logs.view'
)
WHERE r.key = 'store_manager'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant Order / Fulfillment Staff permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.key IN (
  'orders.view', 'orders.update_status',
  'products.view', 'inventory.view', 'inventory.adjust'
)
WHERE r.key = 'order_staff'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant Support Staff permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.key IN (
  'orders.view', 'products.view', 'customers.view', 'reviews.view', 'reviews.moderate'
)
WHERE r.key = 'support_staff'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Backfill staff_profiles for existing non-customer role holders
INSERT INTO public.staff_profiles (user_id, employee_code, department, designation, status)
SELECT DISTINCT
  ur.user_id,
  'VA-' || UPPER(SUBSTRING(ur.user_id::TEXT, 1, 6)),
  CASE
    WHEN r.key = 'super_admin' THEN 'Executive'
    WHEN r.key = 'store_manager' THEN 'Store Operations'
    WHEN r.key = 'order_staff' THEN 'Fulfillment & Logistics'
    WHEN r.key = 'support_staff' THEN 'Client Concierge'
    ELSE 'Operations'
  END,
  r.name,
  CASE WHEN p.is_active THEN 'active' ELSE 'inactive' END
FROM public.user_roles ur
JOIN public.roles r ON r.id = ur.role_id
JOIN public.profiles p ON p.id = ur.user_id
WHERE r.key IN ('super_admin', 'store_manager', 'order_staff', 'support_staff')
ON CONFLICT (user_id) DO NOTHING;

-- ============================================================================
-- SECTION 3 — HARDENED RBAC HELPER FUNCTIONS & ACCESS CONTEXT RPC
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_active_staff()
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
    LEFT JOIN public.staff_profiles sp ON sp.user_id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = TRUE
      AND COALESCE(sp.status, 'active') = 'active'
      AND r.key IN ('super_admin', 'store_manager', 'order_staff', 'support_staff')
  );
$$;

-- Keep legacy helpers aligned with active staff_profiles status
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_active_staff();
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
    LEFT JOIN public.staff_profiles sp ON sp.user_id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.is_active = TRUE
      AND COALESCE(sp.status, 'active') = 'active'
      AND r.key IN ('super_admin', 'store_manager')
  );
$$;

-- Precedence:
-- 1. Active staff check
-- 2. super_admin always has full access
-- 3. Explicit user 'deny' override blocks even if role grants it
-- 4. Explicit user 'grant' override grants even if role does not
-- 5. Fallback to role_permissions
CREATE OR REPLACE FUNCTION public.has_permission(p_permission_key TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_override TEXT;
BEGIN
  IF v_uid IS NULL OR NOT public.is_active_staff() THEN
    RETURN FALSE;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = v_uid AND r.key = 'super_admin'
  ) THEN
    RETURN TRUE;
  END IF;

  SELECT upo.effect INTO v_override
  FROM public.user_permission_overrides upo
  JOIN public.permissions perm ON perm.id = upo.permission_id
  WHERE upo.user_id = v_uid
    AND perm.key = p_permission_key
  LIMIT 1;

  IF v_override = 'deny' THEN
    RETURN FALSE;
  ELSIF v_override = 'grant' THEN
    RETURN TRUE;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.role_permissions rp ON rp.role_id = ur.role_id
    JOIN public.permissions perm ON perm.id = rp.permission_id
    WHERE ur.user_id = v_uid
      AND perm.key = p_permission_key
  );
END;
$$;

-- Returns authenticated user's profile, staff_profile, roles, overrides, and effective permissions
CREATE OR REPLACE FUNCTION public.get_my_access_context()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_profile JSONB;
  v_staff_profile JSONB;
  v_roles TEXT[];
  v_is_active_staff BOOLEAN;
  v_is_super_admin BOOLEAN := FALSE;
  v_permissions TEXT[];
  v_overrides JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object(
      'authenticated', FALSE,
      'is_active_staff', FALSE,
      'is_super_admin', FALSE,
      'roles', '[]'::jsonb,
      'permissions', '[]'::jsonb
    );
  END IF;

  SELECT to_jsonb(p.*) INTO v_profile
  FROM public.profiles p WHERE p.id = v_uid;

  SELECT to_jsonb(sp.*) INTO v_staff_profile
  FROM public.staff_profiles sp WHERE sp.user_id = v_uid;

  SELECT COALESCE(ARRAY_AGG(r.key ORDER BY r.key), ARRAY[]::TEXT[]) INTO v_roles
  FROM public.user_roles ur
  JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = v_uid;

  v_is_active_staff := public.is_active_staff();
  v_is_super_admin := 'super_admin' = ANY(v_roles) AND v_is_active_staff;

  IF NOT v_is_active_staff THEN
    v_permissions := ARRAY[]::TEXT[];
  ELSIF v_is_super_admin THEN
    SELECT COALESCE(ARRAY_AGG(p.key ORDER BY p.key), ARRAY[]::TEXT[]) INTO v_permissions
    FROM public.permissions p;
  ELSE
    SELECT COALESCE(ARRAY_AGG(perm.key ORDER BY perm.key), ARRAY[]::TEXT[]) INTO v_permissions
    FROM public.permissions perm
    WHERE public.has_permission(perm.key);
  END IF;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'permission_key', perm.key,
        'effect', upo.effect
      )
    ),
    '[]'::jsonb
  ) INTO v_overrides
  FROM public.user_permission_overrides upo
  JOIN public.permissions perm ON perm.id = upo.permission_id
  WHERE upo.user_id = v_uid;

  RETURN jsonb_build_object(
    'authenticated', TRUE,
    'user_id', v_uid,
    'profile', v_profile,
    'staff_profile', v_staff_profile,
    'is_active_staff', v_is_active_staff,
    'is_super_admin', v_is_super_admin,
    'roles', to_jsonb(COALESCE(v_roles, ARRAY[]::TEXT[])),
    'permissions', to_jsonb(COALESCE(v_permissions, ARRAY[]::TEXT[])),
    'overrides', COALESCE(v_overrides, '[]'::jsonb)
  );
END;
$$;

-- ============================================================================
-- SECTION 4 — STAFF & ADMIN SECURITY DEFINER RPCs
-- ============================================================================

-- 1. Set or remove individual user permission override
CREATE OR REPLACE FUNCTION public.set_user_permission_override(
  p_target_user_id UUID,
  p_permission_key TEXT,
  p_effect TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_perm_id UUID;
  v_clean_effect TEXT := LOWER(TRIM(COALESCE(p_effect, 'inherit')));
BEGIN
  IF NOT public.has_permission('staff.manage_roles') THEN
    RAISE EXCEPTION 'Permission denied: staff.manage_roles required.';
  END IF;

  SELECT id INTO v_perm_id FROM public.permissions WHERE key = p_permission_key LIMIT 1;
  IF v_perm_id IS NULL THEN
    RAISE EXCEPTION 'Unknown permission key: %', p_permission_key;
  END IF;

  IF v_clean_effect IN ('inherit', 'clear', 'none', '') THEN
    DELETE FROM public.user_permission_overrides
    WHERE user_id = p_target_user_id AND permission_id = v_perm_id;
  ELSIF v_clean_effect IN ('grant', 'deny') THEN
    INSERT INTO public.user_permission_overrides (user_id, permission_id, effect, assigned_by)
    VALUES (p_target_user_id, v_perm_id, v_clean_effect, auth.uid())
    ON CONFLICT (user_id, permission_id) DO UPDATE
      SET effect = EXCLUDED.effect,
          assigned_by = auth.uid(),
          updated_at = NOW();
  ELSE
    RAISE EXCEPTION 'Invalid override effect: %. Use grant, deny, or inherit.', p_effect;
  END IF;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(),
    COALESCE((SELECT r.key FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id WHERE ur.user_id = auth.uid() ORDER BY r.key = 'super_admin' DESC LIMIT 1), 'admin'),
    'set_user_permission_override',
    'user_permission_override',
    p_target_user_id::TEXT,
    jsonb_build_object('permission_key', p_permission_key, 'effect', v_clean_effect)
  );

  RETURN jsonb_build_object('success', TRUE, 'permission_key', p_permission_key, 'effect', v_clean_effect);
END;
$$;

-- 2. Assign staff role + upsert staff_profiles
CREATE OR REPLACE FUNCTION public.assign_staff_role(
  p_target_user_id UUID,
  p_role_key TEXT,
  p_department TEXT DEFAULT NULL,
  p_designation TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role RECORD;
BEGIN
  IF NOT public.has_permission('staff.manage_roles') THEN
    RAISE EXCEPTION 'Permission denied: staff.manage_roles required.';
  END IF;

  SELECT id, key, name INTO v_role FROM public.roles WHERE key = p_role_key LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid role key: %', p_role_key;
  END IF;

  INSERT INTO public.user_roles (user_id, role_id, assigned_by)
  VALUES (p_target_user_id, v_role.id, auth.uid())
  ON CONFLICT (user_id, role_id) DO NOTHING;

  IF p_role_key <> 'customer' THEN
    INSERT INTO public.staff_profiles (user_id, employee_code, department, designation, status)
    VALUES (
      p_target_user_id,
      'VA-' || UPPER(SUBSTRING(p_target_user_id::TEXT, 1, 6)),
      COALESCE(NULLIF(TRIM(p_department), ''), CASE
        WHEN p_role_key = 'super_admin' THEN 'Executive'
        WHEN p_role_key = 'store_manager' THEN 'Store Operations'
        WHEN p_role_key = 'order_staff' THEN 'Fulfillment & Logistics'
        ELSE 'Client Concierge'
      END),
      COALESCE(NULLIF(TRIM(p_designation), ''), v_role.name),
      'active'
    )
    ON CONFLICT (user_id) DO UPDATE SET
      department = COALESCE(NULLIF(TRIM(p_department), ''), public.staff_profiles.department),
      designation = COALESCE(NULLIF(TRIM(p_designation), ''), public.staff_profiles.designation),
      status = 'active',
      updated_at = NOW();
  END IF;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), 'super_admin', 'assign_staff_role', 'user_role', p_target_user_id::TEXT,
    jsonb_build_object('role_key', p_role_key, 'department', p_department, 'designation', p_designation)
  );

  RETURN jsonb_build_object('success', TRUE, 'role', p_role_key);
END;
$$;

-- 3. Revoke staff role safely
CREATE OR REPLACE FUNCTION public.revoke_staff_role(
  p_target_user_id UUID,
  p_role_key TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role_id UUID;
BEGIN
  IF NOT public.has_permission('staff.manage_roles') THEN
    RAISE EXCEPTION 'Permission denied: staff.manage_roles required.';
  END IF;

  IF p_target_user_id = auth.uid() AND p_role_key = 'super_admin' THEN
    RAISE EXCEPTION 'You cannot revoke your own Super Admin role.';
  END IF;

  SELECT id INTO v_role_id FROM public.roles WHERE key = p_role_key LIMIT 1;
  IF v_role_id IS NULL THEN
    RAISE EXCEPTION 'Role not found.';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_target_user_id AND role_id = v_role_id;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), 'super_admin', 'revoke_staff_role', 'user_role', p_target_user_id::TEXT,
    jsonb_build_object('revoked_role', p_role_key)
  );

  RETURN jsonb_build_object('success', TRUE, 'revoked_role', p_role_key);
END;
$$;

-- 4. Toggle staff account status (active / inactive / suspended)
CREATE OR REPLACE FUNCTION public.set_staff_status(
  p_target_user_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_status TEXT := LOWER(TRIM(COALESCE(p_status, '')));
BEGIN
  IF NOT public.has_permission('staff.manage_roles') THEN
    RAISE EXCEPTION 'Permission denied: staff.manage_roles required.';
  END IF;

  IF p_target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot deactivate or suspend your own account.';
  END IF;

  IF v_clean_status NOT IN ('active', 'inactive', 'suspended') THEN
    RAISE EXCEPTION 'Invalid status: %. Must be active, inactive, or suspended.', p_status;
  END IF;

  INSERT INTO public.staff_profiles (user_id, employee_code, status)
  VALUES (
    p_target_user_id,
    'VA-' || UPPER(SUBSTRING(p_target_user_id::TEXT, 1, 6)),
    v_clean_status
  )
  ON CONFLICT (user_id) DO UPDATE SET status = v_clean_status, updated_at = NOW();

  UPDATE public.profiles
  SET is_active = (v_clean_status = 'active'), updated_at = NOW()
  WHERE id = p_target_user_id;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), 'super_admin', 'set_staff_status', 'staff_profile', p_target_user_id::TEXT,
    jsonb_build_object('status', v_clean_status)
  );

  RETURN jsonb_build_object('success', TRUE, 'status', v_clean_status);
END;
$$;

-- 4b. Staff Task Status Update RPC + Guard Trigger (prevents non-admins from modifying task definitions)
CREATE OR REPLACE FUNCTION public.enforce_staff_task_update_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status <> 'completed' THEN
    NEW.completed_at := NOW();
  ELSIF NEW.status <> 'completed' THEN
    NEW.completed_at := NULL;
  END IF;

  IF NOT public.has_permission('staff.manage_roles') THEN
    IF NEW.title IS DISTINCT FROM OLD.title
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to
       OR NEW.priority IS DISTINCT FROM OLD.priority
       OR NEW.due_at IS DISTINCT FROM OLD.due_at
       OR NEW.entity_type IS DISTINCT FROM OLD.entity_type
       OR NEW.entity_id IS DISTINCT FROM OLD.entity_id THEN
      RAISE EXCEPTION 'Only staff managers may edit task details; staff members may only update task status.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_staff_tasks_guard ON public.staff_tasks;
CREATE TRIGGER trg_staff_tasks_guard
  BEFORE UPDATE ON public.staff_tasks
  FOR EACH ROW EXECUTE FUNCTION public.enforce_staff_task_update_rules();

CREATE OR REPLACE FUNCTION public.update_staff_task_status(
  p_task_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_task public.staff_tasks%ROWTYPE;
  v_clean TEXT := LOWER(TRIM(COALESCE(p_status, '')));
BEGIN
  IF NOT public.is_active_staff() THEN
    RAISE EXCEPTION 'Active staff account required.';
  END IF;

  IF v_clean NOT IN ('pending', 'in_progress', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid task status: %', p_status;
  END IF;

  SELECT * INTO v_task FROM public.staff_tasks WHERE id = p_task_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Task not found.';
  END IF;

  IF v_task.assigned_to <> auth.uid() AND NOT public.has_permission('staff.manage_roles') THEN
    RAISE EXCEPTION 'Permission denied: you can only update your own assigned tasks.';
  END IF;

  UPDATE public.staff_tasks
  SET status = v_clean,
      completed_at = CASE WHEN v_clean = 'completed' THEN NOW() ELSE NULL END,
      updated_at = NOW()
  WHERE id = p_task_id;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(),
    COALESCE((SELECT r.key FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id WHERE ur.user_id = auth.uid() ORDER BY r.key = 'super_admin' DESC LIMIT 1), 'staff'),
    'update_task_status',
    'staff_task',
    p_task_id::TEXT,
    jsonb_build_object('title', v_task.title, 'from_status', v_task.status, 'to_status', v_clean)
  );

  RETURN jsonb_build_object('success', TRUE, 'status', v_clean);
END;
$$;

-- 5. Update Order Status RPC (gated by orders.update_status)
CREATE OR REPLACE FUNCTION public.update_order_status(
  p_order_id UUID,
  p_new_status public.order_status,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_actor_role TEXT;
BEGIN
  IF NOT public.has_permission('orders.update_status') THEN
    RAISE EXCEPTION 'Permission denied: orders.update_status required.';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  UPDATE public.orders
  SET status = p_new_status,
      notes = COALESCE(NULLIF(TRIM(p_note), ''), notes),
      updated_at = NOW()
  WHERE id = p_order_id;

  -- If status didn't change but a manual note was added, ensure history records it
  IF v_order.status = p_new_status AND NULLIF(TRIM(p_note), '') IS NOT NULL THEN
    INSERT INTO public.order_status_history (order_id, status, note, changed_by)
    VALUES (p_order_id, p_new_status, TRIM(p_note), auth.uid());
  END IF;

  SELECT r.key INTO v_actor_role
  FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = auth.uid()
  ORDER BY (r.key = 'super_admin') DESC LIMIT 1;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), COALESCE(v_actor_role, 'staff'), 'update_order_status', 'order', p_order_id::TEXT,
    jsonb_build_object('order_number', v_order.order_number, 'from_status', v_order.status, 'to_status', p_new_status, 'note', p_note)
  );

  RETURN jsonb_build_object('success', TRUE, 'order_number', v_order.order_number, 'status', p_new_status);
END;
$$;

-- 6. Update Order Shipment / Courier AWB RPC (gated by orders.update_status)
CREATE OR REPLACE FUNCTION public.update_order_shipment(
  p_order_id UUID,
  p_courier_name TEXT,
  p_tracking_number TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_actor_role TEXT;
BEGIN
  IF NOT public.has_permission('orders.update_status') THEN
    RAISE EXCEPTION 'Permission denied: orders.update_status required.';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  UPDATE public.orders
  SET courier_name = NULLIF(TRIM(p_courier_name), ''),
      tracking_number = NULLIF(TRIM(p_tracking_number), ''),
      notes = COALESCE(NULLIF(TRIM(p_note), ''), notes),
      updated_at = NOW()
  WHERE id = p_order_id;

  INSERT INTO public.order_status_history (order_id, status, note, changed_by)
  VALUES (
    p_order_id,
    v_order.status,
    COALESCE(
      NULLIF(TRIM(p_note), ''),
      'Shipment updated: ' || COALESCE(NULLIF(TRIM(p_courier_name), ''), 'Courier') ||
      CASE WHEN NULLIF(TRIM(p_tracking_number), '') IS NOT NULL THEN ' · AWB ' || TRIM(p_tracking_number) ELSE '' END
    ),
    auth.uid()
  );

  SELECT r.key INTO v_actor_role
  FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = auth.uid()
  ORDER BY (r.key = 'super_admin') DESC LIMIT 1;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), COALESCE(v_actor_role, 'staff'), 'update_order_shipment', 'order', p_order_id::TEXT,
    jsonb_build_object(
      'order_number', v_order.order_number,
      'courier_name', NULLIF(TRIM(p_courier_name), ''),
      'tracking_number', NULLIF(TRIM(p_tracking_number), '')
    )
  );

  RETURN jsonb_build_object('success', TRUE, 'order_number', v_order.order_number);
END;
$$;

-- 7. Atomic Inventory Stock Adjustment RPC (gated by inventory.adjust)
CREATE OR REPLACE FUNCTION public.adjust_inventory_stock(
  p_variant_id UUID,
  p_new_stock INTEGER,
  p_reason TEXT DEFAULT 'Staff stock adjustment'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_variant RECORD;
  v_delta INTEGER;
  v_actor_role TEXT;
BEGIN
  IF NOT public.has_permission('inventory.adjust') THEN
    RAISE EXCEPTION 'Permission denied: inventory.adjust required.';
  END IF;

  IF p_new_stock IS NULL OR p_new_stock < 0 THEN
    RAISE EXCEPTION 'Stock quantity must be 0 or greater.';
  END IF;

  SELECT pv.*, p.name AS product_name
  INTO v_variant
  FROM public.product_variants pv
  JOIN public.products p ON p.id = pv.product_id
  WHERE pv.id = p_variant_id
  FOR UPDATE OF pv;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Variant not found.';
  END IF;

  v_delta := p_new_stock - v_variant.stock_qty;

  UPDATE public.product_variants
  SET stock_qty = p_new_stock,
      updated_at = NOW()
  WHERE id = p_variant_id;

  INSERT INTO public.inventory_logs (variant_id, change_qty, previous_stock, new_stock, reason, actor_id)
  VALUES (
    p_variant_id,
    v_delta,
    v_variant.stock_qty,
    p_new_stock,
    COALESCE(NULLIF(TRIM(p_reason), ''), 'Staff stock adjustment'),
    auth.uid()
  );

  IF p_new_stock <= COALESCE(v_variant.low_stock_threshold, 10) THEN
    INSERT INTO public.admin_notifications (type, title, message, entity_type, entity_id)
    VALUES (
      'low_stock',
      'Low Stock: ' || v_variant.product_name,
      'SKU ' || v_variant.sku || ' (' || v_variant.size_label || ') is at ' || p_new_stock || ' units.',
      'product_variant',
      p_variant_id::TEXT
    );
  END IF;

  SELECT r.key INTO v_actor_role
  FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = auth.uid()
  ORDER BY (r.key = 'super_admin') DESC LIMIT 1;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(), COALESCE(v_actor_role, 'staff'), 'adjust_inventory', 'product_variant', p_variant_id::TEXT,
    jsonb_build_object(
      'sku', v_variant.sku,
      'previous_stock', v_variant.stock_qty,
      'new_stock', p_new_stock,
      'delta', v_delta,
      'reason', p_reason
    )
  );

  RETURN jsonb_build_object(
    'success', TRUE,
    'sku', v_variant.sku,
    'previous_stock', v_variant.stock_qty,
    'new_stock', p_new_stock
  );
END;
$$;

-- 8. Mark Notification Read RPC
CREATE OR REPLACE FUNCTION public.mark_notification_read(
  p_notification_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_active_staff() THEN
    RAISE EXCEPTION 'Active staff account required.';
  END IF;

  IF p_notification_id IS NULL THEN
    UPDATE public.admin_notifications SET is_read = TRUE WHERE is_read = FALSE;
  ELSE
    UPDATE public.admin_notifications SET is_read = TRUE WHERE id = p_notification_id;
  END IF;

  RETURN jsonb_build_object('success', TRUE);
END;
$$;

-- 9. Staff Performance Summary RPC
CREATE OR REPLACE FUNCTION public.get_staff_performance_summary(
  p_target_user_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_can_view_all BOOLEAN := FALSE;
  v_result JSONB;
BEGIN
  IF NOT public.is_active_staff() THEN
    RAISE EXCEPTION 'Active staff access required.';
  END IF;

  v_can_view_all := public.has_permission('staff.view');

  -- Non-managers can only inspect their own metrics
  IF p_target_user_id IS NOT NULL AND p_target_user_id <> v_uid AND NOT v_can_view_all THEN
    RAISE EXCEPTION 'Permission denied: staff.view required to inspect other team members.';
  END IF;

  WITH staff_users AS (
    SELECT DISTINCT
      p.id AS user_id,
      p.full_name,
      p.email,
      sp.employee_code,
      sp.department,
      sp.designation,
      COALESCE(sp.status, CASE WHEN p.is_active THEN 'active' ELSE 'inactive' END) AS staff_status
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    LEFT JOIN public.staff_profiles sp ON sp.user_id = p.id
    WHERE r.key IN ('super_admin', 'store_manager', 'order_staff', 'support_staff')
      AND (
        (p_target_user_id IS NOT NULL AND p.id = p_target_user_id)
        OR (p_target_user_id IS NULL AND v_can_view_all)
        OR (p_target_user_id IS NULL AND NOT v_can_view_all AND p.id = v_uid)
      )
  )
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'user_id', su.user_id,
      'full_name', su.full_name,
      'email', su.email,
      'employee_code', su.employee_code,
      'department', su.department,
      'designation', su.designation,
      'status', su.staff_status,
      'orders_updated', (
        SELECT COUNT(*) FROM public.order_status_history osh WHERE osh.changed_by = su.user_id
      ),
      'stock_adjustments', (
        SELECT COUNT(*) FROM public.inventory_logs il WHERE il.actor_id = su.user_id
      ),
      'tasks_completed', (
        SELECT COUNT(*) FROM public.staff_tasks st WHERE st.assigned_to = su.user_id AND st.status = 'completed'
      ),
      'tasks_pending', (
        SELECT COUNT(*) FROM public.staff_tasks st WHERE st.assigned_to = su.user_id AND st.status IN ('pending', 'in_progress')
      ),
      'recent_activity_count_7d', (
        SELECT COUNT(*) FROM public.activity_logs al
        WHERE al.actor_id = su.user_id AND al.created_at >= NOW() - INTERVAL '7 days'
      ),
      'total_activity_count', (
        SELECT COUNT(*) FROM public.activity_logs al WHERE al.actor_id = su.user_id
      )
    )
    ORDER BY su.full_name ASC
  ), '[]'::jsonb)
  INTO v_result
  FROM staff_users su;

  RETURN v_result;
END;
$$;

-- ============================================================================
-- SECTION 5 — PERMISSION-BASED RLS POLICIES (ENFORCED AT POSTGRES LEVEL)
-- ============================================================================
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permission_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_tasks ENABLE ROW LEVEL SECURITY;

-- STAFF PROFILES
DROP POLICY IF EXISTS "staff_profiles_select" ON public.staff_profiles;
CREATE POLICY "staff_profiles_select" ON public.staff_profiles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('staff.view'));

DROP POLICY IF EXISTS "staff_profiles_manage" ON public.staff_profiles;
CREATE POLICY "staff_profiles_manage" ON public.staff_profiles
  FOR ALL TO authenticated
  USING (public.has_permission('staff.manage_roles'))
  WITH CHECK (public.has_permission('staff.manage_roles'));

-- PERMISSIONS & ROLE_PERMISSIONS
DROP POLICY IF EXISTS "permissions_select_staff" ON public.permissions;
CREATE POLICY "permissions_select_staff" ON public.permissions
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "permissions_manage" ON public.permissions;
CREATE POLICY "permissions_manage" ON public.permissions
  FOR ALL TO authenticated
  USING (public.has_permission('roles.manage'))
  WITH CHECK (public.has_permission('roles.manage'));

DROP POLICY IF EXISTS "role_permissions_select_staff" ON public.role_permissions;
CREATE POLICY "role_permissions_select_staff" ON public.role_permissions
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "role_permissions_manage" ON public.role_permissions;
CREATE POLICY "role_permissions_manage" ON public.role_permissions
  FOR ALL TO authenticated
  USING (public.has_permission('roles.manage'))
  WITH CHECK (public.has_permission('roles.manage'));

-- USER PERMISSION OVERRIDES
DROP POLICY IF EXISTS "user_permission_overrides_select" ON public.user_permission_overrides;
CREATE POLICY "user_permission_overrides_select" ON public.user_permission_overrides
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('staff.view'));

DROP POLICY IF EXISTS "user_permission_overrides_manage" ON public.user_permission_overrides;
CREATE POLICY "user_permission_overrides_manage" ON public.user_permission_overrides
  FOR ALL TO authenticated
  USING (public.has_permission('staff.manage_roles'))
  WITH CHECK (public.has_permission('staff.manage_roles'));

-- STAFF TASKS
DROP POLICY IF EXISTS "staff_tasks_select" ON public.staff_tasks;
CREATE POLICY "staff_tasks_select" ON public.staff_tasks
  FOR SELECT TO authenticated
  USING (
    (assigned_to = auth.uid() AND public.is_active_staff())
    OR public.has_permission('staff.manage_roles')
    OR public.has_permission('staff.view')
  );

DROP POLICY IF EXISTS "staff_tasks_update_own_or_admin" ON public.staff_tasks;
CREATE POLICY "staff_tasks_update_own_or_admin" ON public.staff_tasks
  FOR UPDATE TO authenticated
  USING (
    (assigned_to = auth.uid() AND public.is_active_staff())
    OR public.has_permission('staff.manage_roles')
  )
  WITH CHECK (
    (assigned_to = auth.uid() AND public.is_active_staff())
    OR public.has_permission('staff.manage_roles')
  );

DROP POLICY IF EXISTS "staff_tasks_admin_insert" ON public.staff_tasks;
CREATE POLICY "staff_tasks_admin_insert" ON public.staff_tasks
  FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('staff.manage_roles'));

DROP POLICY IF EXISTS "staff_tasks_admin_delete" ON public.staff_tasks;
CREATE POLICY "staff_tasks_admin_delete" ON public.staff_tasks
  FOR DELETE TO authenticated
  USING (public.has_permission('staff.manage_roles'));

-- TIGHTEN EXISTING MODULE TABLES TO USE has_permission()
DROP POLICY IF EXISTS "user_roles_super_admin_manage" ON public.user_roles;
CREATE POLICY "user_roles_super_admin_manage" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_permission('staff.manage_roles'))
  WITH CHECK (public.has_permission('staff.manage_roles'));

DROP POLICY IF EXISTS "store_settings_admin_write" ON public.store_settings;
CREATE POLICY "store_settings_admin_write" ON public.store_settings
  FOR ALL TO authenticated
  USING (public.has_permission('website_settings.manage'))
  WITH CHECK (public.has_permission('website_settings.manage'));

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL TO authenticated
  USING (public.has_permission('categories.manage'))
  WITH CHECK (public.has_permission('categories.manage'));

DROP POLICY IF EXISTS "scent_families_admin_write" ON public.scent_families;
CREATE POLICY "scent_families_admin_write" ON public.scent_families
  FOR ALL TO authenticated
  USING (public.has_permission('categories.manage'))
  WITH CHECK (public.has_permission('categories.manage'));

DROP POLICY IF EXISTS "suppliers_admin_all" ON public.suppliers;
CREATE POLICY "suppliers_admin_all" ON public.suppliers
  FOR ALL TO authenticated
  USING (public.has_permission('suppliers.manage') OR public.has_permission('pricing.view_cost'))
  WITH CHECK (public.has_permission('suppliers.manage'));

DROP POLICY IF EXISTS "coupons_admin_write" ON public.coupons;
CREATE POLICY "coupons_admin_write" ON public.coupons
  FOR ALL TO authenticated
  USING (public.has_permission('coupons.manage'))
  WITH CHECK (public.has_permission('coupons.manage'));

DROP POLICY IF EXISTS "banners_admin_write" ON public.banners;
CREATE POLICY "banners_admin_write" ON public.banners
  FOR ALL TO authenticated
  USING (public.has_permission('banners.manage'))
  WITH CHECK (public.has_permission('banners.manage'));

DROP POLICY IF EXISTS "products_admin_write" ON public.products;
CREATE POLICY "products_admin_write" ON public.products
  FOR ALL TO authenticated
  USING (
    public.has_permission('products.create')
    OR public.has_permission('products.update')
    OR public.has_permission('products.delete')
  )
  WITH CHECK (
    public.has_permission('products.create')
    OR public.has_permission('products.update')
  );

DROP POLICY IF EXISTS "product_variants_staff_update" ON public.product_variants;
CREATE POLICY "product_variants_staff_update" ON public.product_variants
  FOR UPDATE TO authenticated
  USING (public.has_permission('products.update') OR public.has_permission('inventory.adjust'))
  WITH CHECK (public.has_permission('products.update') OR public.has_permission('inventory.adjust'));

DROP POLICY IF EXISTS "inventory_logs_staff_read" ON public.inventory_logs;
CREATE POLICY "inventory_logs_staff_read" ON public.inventory_logs
  FOR SELECT TO authenticated
  USING (public.has_permission('inventory.view') OR public.has_permission('logs.view'));

DROP POLICY IF EXISTS "inventory_logs_staff_insert" ON public.inventory_logs;
CREATE POLICY "inventory_logs_staff_insert" ON public.inventory_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('inventory.adjust'));

DROP POLICY IF EXISTS "orders_select_own_or_staff" ON public.orders;
CREATE POLICY "orders_select_own_or_staff" ON public.orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('orders.view'));

DROP POLICY IF EXISTS "orders_update_staff" ON public.orders;
CREATE POLICY "orders_update_staff" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_permission('orders.update_status'))
  WITH CHECK (public.has_permission('orders.update_status'));

DROP POLICY IF EXISTS "order_items_select_own_or_staff" ON public.order_items;
CREATE POLICY "order_items_select_own_or_staff" ON public.order_items
  FOR SELECT TO authenticated
  USING (
    public.has_permission('orders.view')
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "reviews_moderate_staff" ON public.reviews;
CREATE POLICY "reviews_moderate_staff" ON public.reviews
  FOR UPDATE TO authenticated
  USING (public.has_permission('reviews.moderate'))
  WITH CHECK (public.has_permission('reviews.moderate'));

DROP POLICY IF EXISTS "reviews_delete_staff_or_own" ON public.reviews;
CREATE POLICY "reviews_delete_staff_or_own" ON public.reviews
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('reviews.moderate'));

DROP POLICY IF EXISTS "activity_logs_staff_read" ON public.activity_logs;
CREATE POLICY "activity_logs_staff_read" ON public.activity_logs
  FOR SELECT TO authenticated
  USING (actor_id = auth.uid() OR public.has_permission('logs.view') OR public.has_permission('staff.view'));
