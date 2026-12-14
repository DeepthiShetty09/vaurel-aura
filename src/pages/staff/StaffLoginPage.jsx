import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { BRAND, STAFF_ROLES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export default function StaffLoginPage() {
  const { user, isActiveStaff, loading, signInWithPassword, sendPasswordResetEmail } =
    useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/staff';

  if (!loading && user && isActiveStaff) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase environment variables are missing in .env.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === 'forgot') {
      if (!normalizedEmail) {
        setErrorMsg('Please enter your staff email address.');
        return;
      }
      setSubmitting(true);
      const { error } = await sendPasswordResetEmail(normalizedEmail);
      setSubmitting(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSuccessMsg('Password reset link sent to your email address.');
      return;
    }

    setSubmitting(true);
    const { error, access } = await signInWithPassword(normalizedEmail, password);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    const roles = access?.roles || [];
    const hasStaffOrAdmin =
      roles.includes(STAFF_ROLES.SUPER_ADMIN) ||
      roles.includes(STAFF_ROLES.STORE_MANAGER) ||
      roles.includes(STAFF_ROLES.ORDER_STAFF) ||
      roles.includes(STAFF_ROLES.SUPPORT_STAFF);

    if (hasStaffOrAdmin) {
      navigate(from, { replace: true });
      return;
    }

    await supabase.auth.signOut();
    setErrorMsg('This account does not hold active Staff Portal permissions.');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian-deep px-4 py-12 text-ink-on-dark">
      <div className="w-full max-w-md rounded-card border border-border-dark bg-obsidian-elevated p-8 shadow-floating-bar">
        <div className="mb-8 text-center">
          <img
            src="/logo.png"
            alt={BRAND.name}
            className="mx-auto mb-4 h-14 w-auto object-contain"
          />
          <p className="eyebrow-luxury flex items-center justify-center gap-1.5 text-gold-brand">
            <ShieldCheck className="h-3.5 w-3.5" /> Operations Workspace · {BRAND.tagline}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-ink-on-dark">
            {BRAND.name} <span className="italic text-gold-brand">Staff</span>
          </h1>
          <p className="mt-1 text-xs text-ink-on-dark-muted">
            {mode === 'forgot'
              ? 'Request a Supabase password recovery email'
              : 'Sign in with your authorized Fulfillment, Support, or Store staff account'}
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mb-6 flex items-start gap-2.5 rounded-card border border-gold/40 bg-gold/10 p-3.5 text-xs text-gold-soft">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <span>Supabase is not configured in <code>.env</code> yet.</span>
          </div>
        ) : null}

        {errorMsg ? (
          <div className="mb-5 rounded-card border border-semantic-error/40 bg-semantic-error-bg px-4 py-3 text-xs text-semantic-error">
            {errorMsg}
          </div>
        ) : null}
        {successMsg ? (
          <div className="mb-5 rounded-card border border-semantic-success/40 bg-semantic-success-bg px-4 py-3 text-xs text-semantic-success">
            {successMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-on-dark-muted">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
              <input
                type="email"
                required
                name="va_staff_email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-11 w-full rounded-btn border border-border-dark bg-obsidian pl-10 pr-3 text-sm text-ink-on-dark placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' ? (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-on-dark-muted">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setPassword('');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-[11px] font-semibold text-gold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  name="va_staff_password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-btn border border-border-dark bg-obsidian pl-10 pr-10 text-sm text-ink-on-dark placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-on-dark-muted hover:text-gold"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold mt-2 w-full disabled:opacity-60"
          >
            {submitting
              ? 'Please Wait...'
              : mode === 'forgot'
                ? 'Send Reset Link'
                : 'Enter Staff Portal'}
          </button>

          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="w-full text-center text-xs text-ink-on-dark-muted hover:text-gold"
            >
              ← Back to Staff Sign In
            </button>
          ) : null}
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border-dark pt-4 text-xs text-ink-on-dark-muted">
          <Link to="/" className="hover:text-gold">
            ← Storefront
          </Link>
          <Link to="/admin/login" className="hover:text-gold">
            Executive Admin Login →
          </Link>
        </div>
      </div>
    </div>
  );
}
