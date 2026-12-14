import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export function RoutePermissionGuard({
  requiredPermissions = [],
  children,
  fallbackPath = '/admin',
  fallbackLabel = 'Back to Admin Dashboard',
}) {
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
        Restricted Module
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        Your role or individual permission overrides do not grant access to this
        governance section (requires:{' '}
        <span className="font-mono text-xs">{requiredPermissions.join(' or ')}</span>
        ).
      </p>
      <div className="mt-5 flex justify-center gap-3">
        <Link to={fallbackPath} className="btn-primary-obsidian text-xs">
          {fallbackLabel}
        </Link>
        <Link to="/staff" className="btn-outline-gold text-xs">
          Open Staff Portal
        </Link>
      </div>
    </div>
  );
}

export default function AdminGuard() {
  const { user, isAdmin, isStaff, isAccountActive, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian-deep text-ink-on-dark">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="eyebrow-luxury text-gold">Verifying Admin Credentials</p>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isAccountActive || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian-deep px-4 text-ink-on-dark">
        <div className="max-w-md rounded-card border border-border-dark bg-obsidian-elevated p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-gold" strokeWidth={1.5} />
          <h1 className="font-serif text-3xl text-ink-on-dark">
            Admin Access Restricted
          </h1>
          <p className="text-sm text-ink-on-dark-muted">
            {!isAccountActive
              ? `Your staff account (${user.email}) is currently inactive or suspended.`
              : isStaff
              ? `Your account (${user.email}) is an operational/support staff role without executive Admin Console access. Please use the dedicated Staff Portal.`
              : `Your account (${user.email}) does not hold an authorized VAUREL AURA admin role.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {isAccountActive && isStaff ? (
              <Link to="/staff" className="btn-gold">
                Go to Staff Portal
              </Link>
            ) : null}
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
