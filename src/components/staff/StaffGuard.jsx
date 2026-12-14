import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export function StaffPermissionGuard({ requiredPermissions = [], children }) {
  const { isSuperAdmin, hasAnyPermission } = useAuth();

  if (
    isSuperAdmin ||
    requiredPermissions.length === 0 ||
    hasAnyPermission(requiredPermissions)
  ) {
    return children || <Outlet />;
  }

  return (
    <div className="mx-auto max-w-lg rounded-card border border-border-light bg-ivory-surface p-8 text-center shadow-card">
      <ShieldAlert className="mx-auto h-10 w-10 text-semantic-error" strokeWidth={1.5} />
      <h2 className="mt-3 font-serif text-2xl font-medium text-ink-primary">
        Permission Required
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        Your active staff role or individual overrides do not include access to
        this workspace (requires:{' '}
        <span className="font-mono text-xs">{requiredPermissions.join(' or ')}</span>
        ).
      </p>
      <div className="mt-5">
        <Link to="/staff" className="btn-primary-obsidian text-xs">
          Return to Staff Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function StaffGuard() {
  const {
    user,
    staffProfile,
    isActiveStaff,
    isAccountActive,
    loading,
    signOut,
  } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian-deep text-ink-on-dark">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="eyebrow-luxury text-gold">Verifying Staff Credentials</p>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !user) {
    return <Navigate to="/staff/login" state={{ from: location }} replace />;
  }

  const staffStatus = staffProfile?.status || (isAccountActive ? 'active' : 'inactive');

  if (!isAccountActive || !isActiveStaff || staffStatus !== 'active') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian-deep px-4 text-ink-on-dark">
        <div className="max-w-md rounded-card border border-border-dark bg-obsidian-elevated p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-gold" strokeWidth={1.5} />
          <h1 className="font-serif text-3xl text-ink-on-dark">
            Staff Portal Restricted
          </h1>
          <p className="text-sm text-ink-on-dark-muted">
            {staffStatus === 'suspended'
              ? `Your VAUREL AURA staff account (${user.email}) is currently suspended. Please contact your Super Admin.`
              : !isAccountActive || staffStatus === 'inactive'
              ? `Your staff account (${user.email}) is currently deactivated.`
              : `Your account (${user.email}) is registered as a customer and does not hold active VAUREL AURA staff access.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/" className="btn-gold">
              Visit Storefront
            </Link>
            <button type="button" onClick={signOut} className="btn-outline-gold">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
