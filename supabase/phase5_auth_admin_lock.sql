-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — PHASE 5: AUTH & RESTRICTED ADMIN LOCK
-- Additive, idempotent script for Supabase SQL Editor.
-- Enforces restricted super_admin onboarding strictly for:
--   deepthishetty.mca.2025@pim.ac.in
-- ============================================================================

-- 1. Helper: check whether a user UUID corresponds to the authorized admin email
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

-- 2. Trigger guard: prevent assigning 'super_admin' to any other email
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

-- 3. Update handle_new_user() to grant 'customer' for regular signups and
--    auto-onboard deepthishetty.mca.2025@pim.ac.in as active super_admin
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

-- 4. Idempotent backfill: if deepthishetty.mca.2025@pim.ac.in already signed up,
--    ensure her profile, staff_profiles record, and super_admin role are active.
DO $$
DECLARE
  v_admin_user RECORD;
  v_super_admin_role_id UUID;
BEGIN
  SELECT id, LOWER(TRIM(email)) AS email, raw_user_meta_data
    INTO v_admin_user
  FROM auth.users
  WHERE LOWER(TRIM(email)) = 'deepthishetty.mca.2025@pim.ac.in'
  LIMIT 1;

  IF v_admin_user.id IS NOT NULL THEN
    INSERT INTO public.profiles (id, email, full_name, is_active)
    VALUES (
      v_admin_user.id,
      v_admin_user.email,
      COALESCE(NULLIF(TRIM(v_admin_user.raw_user_meta_data->>'full_name'), ''), 'VAUREL AURA Super Admin'),
      TRUE
    )
    ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      is_active = TRUE,
      updated_at = NOW();

    IF to_regclass('public.staff_profiles') IS NOT NULL THEN
      INSERT INTO public.staff_profiles (user_id, department, designation, status)
      VALUES (v_admin_user.id, 'Executive', 'Super Admin', 'active')
      ON CONFLICT (user_id) DO UPDATE SET
        status = 'active',
        updated_at = NOW();
    END IF;

    SELECT id INTO v_super_admin_role_id FROM public.roles WHERE key = 'super_admin' LIMIT 1;
    IF v_super_admin_role_id IS NOT NULL THEN
      INSERT INTO public.user_roles (user_id, role_id, assigned_by)
      VALUES (v_admin_user.id, v_super_admin_role_id, v_admin_user.id)
      ON CONFLICT (user_id, role_id) DO NOTHING;
    END IF;
  END IF;
END $$;
