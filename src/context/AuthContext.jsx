import { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ROLE_DEFAULT_PERMISSIONS,
  ROLE_PRIORITY,
  STAFF_ROLES,
} from '../config/constants';

const AuthContext = createContext(null);

function computeFallbackPermissions(roles) {
  const set = new Set();
  (roles || []).forEach((roleKey) => {
    (ROLE_DEFAULT_PERMISSIONS[roleKey] || []).forEach((perm) => set.add(perm));
  });
  return Array.from(set);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [staffProfile, setStaffProfile] = useState(null);
  const [roleKeys, setRoleKeys] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [rpcActiveStaff, setRpcActiveStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchProfileAndRoles(userId) {
    if (!isSupabaseConfigured || !userId) {
      setProfile(null);
      setStaffProfile(null);
      setRoleKeys([]);
      setPermissions([]);
      setOverrides([]);
      setRpcActiveStaff(null);
      return { profile: null, roles: [], permissions: [] };
    }

    // Attempt trusted Phase 3 RPC first
    try {
      const { data: ctxData, error: rpcError } = await supabase.rpc(
        'get_my_access_context'
      );

      if (!rpcError && ctxData && ctxData.authenticated) {
        const fetchedProfile = ctxData.profile || null;
        const fetchedStaffProfile = ctxData.staff_profile || null;
        const fetchedRoles = Array.isArray(ctxData.roles) ? ctxData.roles : [];
        const fetchedPerms = Array.isArray(ctxData.permissions)
          ? ctxData.permissions
          : [];
        const fetchedOverrides = Array.isArray(ctxData.overrides)
          ? ctxData.overrides
          : [];

        setProfile(fetchedProfile);
        setStaffProfile(fetchedStaffProfile);
        setRoleKeys(fetchedRoles);
        setPermissions(fetchedPerms);
        setOverrides(fetchedOverrides);
        setRpcActiveStaff(Boolean(ctxData.is_active_staff));

        return {
          profile: fetchedProfile,
          staffProfile: fetchedStaffProfile,
          roles: fetchedRoles,
          permissions: fetchedPerms,
        };
      }
    } catch {
      // Fallback safely if Phase 3 SQL migration has not yet been executed
    }

    const [profileRes, rolesRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase
        .from('user_roles')
        .select('role_id, roles(key, name)')
        .eq('user_id', userId),
    ]);

    if (profileRes.error) {
      console.error('[VAUREL AURA] Profile fetch error:', profileRes.error.message);
    }
    if (rolesRes.error) {
      console.error('[VAUREL AURA] Roles fetch error:', rolesRes.error.message);
    }

    const fetchedProfile = profileRes.data || null;
    const fetchedRoles = (rolesRes.data || [])
      .map((entry) => entry.roles?.key)
      .filter(Boolean);
    const fallbackPerms = computeFallbackPermissions(fetchedRoles);

    setProfile(fetchedProfile);
    setStaffProfile(null);
    setRoleKeys(fetchedRoles);
    setPermissions(fallbackPerms);
    setOverrides([]);
    setRpcActiveStaff(null);

    return {
      profile: fetchedProfile,
      staffProfile: null,
      roles: fetchedRoles,
      permissions: fallbackPerms,
    };
  }

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      if (!isSupabaseConfigured) {
        if (mounted) setLoading(false);
        return;
      }

      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      if (!mounted) return;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        await fetchProfileAndRoles(currentSession.user.id);
      }

      if (mounted) setLoading(false);
    }

    initAuth();

    if (!isSupabaseConfigured) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        await fetchProfileAndRoles(nextSession.user.id);
      } else {
        setProfile(null);
        setStaffProfile(null);
        setRoleKeys([]);
        setPermissions([]);
        setOverrides([]);
        setRpcActiveStaff(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const primaryRole =
    ROLE_PRIORITY.find((r) => roleKeys.includes(r)) || STAFF_ROLES.CUSTOMER;

  const hasRole = (key) => roleKeys.includes(key);
  const isAccountActive =
    (profile ? profile.is_active !== false : true) &&
    (staffProfile ? staffProfile.status === 'active' : true);

  const isSuperAdmin = isAccountActive && hasRole(STAFF_ROLES.SUPER_ADMIN);
  const isAdmin =
    isAccountActive &&
    (hasRole(STAFF_ROLES.SUPER_ADMIN) || hasRole(STAFF_ROLES.STORE_MANAGER));
  const hasAnyStaffRole =
    hasRole(STAFF_ROLES.SUPER_ADMIN) ||
    hasRole(STAFF_ROLES.STORE_MANAGER) ||
    hasRole(STAFF_ROLES.ORDER_STAFF) ||
    hasRole(STAFF_ROLES.SUPPORT_STAFF);

  const isStaff =
    rpcActiveStaff !== null
      ? rpcActiveStaff && isAccountActive
      : isAccountActive && hasAnyStaffRole;

  const hasPermission = (permissionKey) => {
    if (!isStaff) return false;
    if (isSuperAdmin) return true;
    return permissions.includes(permissionKey);
  };

  const hasAnyPermission = (keys = []) =>
    keys.some((key) => hasPermission(key));

  const value = {
    session,
    user,
    profile,
    staffProfile,
    role: primaryRole,
    roles: roleKeys,
    permissions,
    overrides,
    hasRole,
    hasPermission,
    hasAnyPermission,
    isAccountActive,
    isActiveStaff: isStaff,
    isAdmin,
    isStaff,
    isSuperAdmin,
    loading,
    refreshProfile: () =>
      user ? fetchProfileAndRoles(user.id) : Promise.resolve(null),
    signInWithPassword: async (email, password) => {
      const res = await supabase.auth.signInWithPassword({ email, password });
      if (res.error || !res.data?.user) {
        return { ...res, access: null };
      }
      const access = await fetchProfileAndRoles(res.data.user.id);
      return { ...res, access };
    },
    sendPasswordResetEmail: async (email) => {
      const appOrigin = import.meta.env.VITE_APP_URL || window.location.origin;
      return supabase.auth.resetPasswordForEmail(
        String(email || '').trim().toLowerCase(),
        { redirectTo: `${appOrigin}/reset-password` }
      );
    },
    signOut: () => supabase.auth.signOut(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
