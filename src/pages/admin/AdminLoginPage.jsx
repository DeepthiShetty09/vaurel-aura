import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { BRAND, STAFF_ROLES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

const AUTHORIZED_EXECUTIVE_ADMIN_EMAIL = 'deepthishetty.mca.2025@pim.ac.in';

export default function AdminLoginPage() {
  const { user, isAdmin, isStaff, loading, signInWithPassword, sendPasswordResetEmail } =
    useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin';

  if (!loading && user && isAdmin) {
    return <Navigate to={from.startsWith('/admin') ? from : '/admin'} replace />;
  }
  if (!loading && user && isStaff) {
    return <Navigate to="/staff" replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setErrorMsg('');
    setSuccessMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
      );
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const appOrigin = import.meta.env.VITE_APP_URL || window.location.origin;

    if (mode === 'forgot') {
      if (!normalizedEmail) {
        setErrorMsg('Please enter your email address.');
        return;
      }
      setSubmitting(true);
      const { error } = await sendPasswordResetEmail(normalizedEmail);
      setSubmitting(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSuccessMsg(
        'Password recovery link dispatched. Check your inbox to reset your password.'
      );
      return;
    }

    if (mode === 'register') {
      if (normalizedEmail !== AUTHORIZED_EXECUTIVE_ADMIN_EMAIL) {
        setErrorMsg(
          `Restricted Portal: Elevated Admin registration is strictly permitted only for ${AUTHORIZED_EXECUTIVE_ADMIN_EMAIL}.`
        );
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must contain at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: `${appOrigin}/admin/login`,
          data: {
            full_name: fullName.trim() || 'VAUREL AURA Executive Admin',
            portal_request: 'executive_admin',
          },
        },
      });
      setSubmitting(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data?.session) {
        navigate('/admin', { replace: true });
      } else {
        setSuccessMsg(
          'Executive Admin registration initiated! Confirm the verification email sent to your inbox, then sign in.'
        );
        setPassword('');
        setConfirmPassword('');
      }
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
    const hasAdminRole =
      roles.includes(STAFF_ROLES.SUPER_ADMIN) ||
      roles.includes(STAFF_ROLES.STORE_MANAGER);
    const hasStaffRole =
      roles.includes(STAFF_ROLES.ORDER_STAFF) ||
      roles.includes(STAFF_ROLES.SUPPORT_STAFF);

    if (hasAdminRole) {
      navigate(from.startsWith('/admin') ? from : '/admin', { replace: true });
      return;
    }
    if (hasStaffRole) {
      navigate('/staff', { replace: true });
      return;
    }

    await supabase.auth.signOut();
    setErrorMsg(
      'This account does not hold Admin or Staff portal permissions.'
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian-deep px-4 py-12 text-ink-on-dark">
      <div className="w-full max-w-md rounded-card border border-border-dark bg-obsidian-elevated p-8 shadow-floating-bar">
        <div className="mb-6 text-center">
          <img
            src="/logo.png"
            alt={BRAND.name}
            className="mx-auto mb-4 h-14 w-auto object-contain"
          />
          <p className="eyebrow-luxury flex items-center justify-center gap-1.5 text-gold-brand">
            <Sparkles className="h-3.5 w-3.5" /> Executive Portal · {BRAND.tagline}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-ink-on-dark">
            {BRAND.name}{' '}
            <span className="italic text-gold-brand">
              {mode === 'register'
                ? 'Admin Setup'
                : mode === 'forgot'
                  ? 'Recovery'
                  : 'Admin'}
            </span>
          </h1>
          <p className="mt-1 text-xs text-ink-on-dark-muted">
            {mode === 'register'
              ? `Restricted executive onboarding (${AUTHORIZED_EXECUTIVE_ADMIN_EMAIL})`
              : mode === 'forgot'
                ? 'Request a Supabase password recovery email'
                : 'Sign in with authorized Admin or Staff credentials'}
          </p>
        </div>

        {mode !== 'forgot' ? (
          <div className="mb-5 flex rounded-btn border border-border-dark bg-obsidian p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 rounded-btn py-2 transition-colors ${
                mode === 'login' ? 'bg-gold text-obsidian' : 'text-ink-on-dark-muted'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 rounded-btn py-2 transition-colors ${
                mode === 'register' ? 'bg-gold text-obsidian' : 'text-ink-on-dark-muted'
              }`}
            >
              Admin Register
            </button>
          </div>
        ) : null}

        {!isSupabaseConfigured ? (
          <div className="mb-5 flex items-start gap-2.5 rounded-card border border-gold/40 bg-gold/10 p-3.5 text-xs text-gold-soft">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <span>
              Supabase is not configured in <code>.env</code> yet. Configure{' '}
              <code>VITE_SUPABASE_URL</code> and keys before continuing.
            </span>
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
          {mode === 'register' ? (
            <>
              <div className="flex items-start gap-2 rounded-btn border border-gold/30 bg-gold/10 px-3 py-2.5 text-[11px] text-gold-soft">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  Admin portal registration is locked to{' '}
                  <strong>{AUTHORIZED_EXECUTIVE_ADMIN_EMAIL}</strong>.
                </span>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-on-dark-muted">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
                  <input
                    type="text"
                    required
                    name="va_admin_name"
                    autoComplete="off"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="h-11 w-full rounded-btn border border-border-dark bg-obsidian pl-10 pr-3 text-sm text-ink-on-dark placeholder:text-ink-muted focus:border-gold focus:outline-none"
                  />
                </div>
              </div>
            </>
          ) : null}

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-on-dark-muted">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
              <input
                type="email"
                required
                name="va_admin_email"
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
                {mode === 'login' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-semibold text-gold hover:underline"
                  >
                    Forgot Password?
                  </button>
                ) : null}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  name="va_admin_password"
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

          {mode === 'register' ? (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-on-dark-muted">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-on-dark-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  name="va_admin_confirm_password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your confirm password"
                  className="h-11 w-full rounded-btn border border-border-dark bg-obsidian pl-10 pr-3 text-sm text-ink-on-dark placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full disabled:opacity-60"
          >
            {submitting
              ? 'Please Wait...'
              : mode === 'register'
                ? 'Register Executive Admin'
                : mode === 'forgot'
                  ? 'Send Reset Link'
                  : 'Access Dashboard'}
          </button>

          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full text-center text-xs text-ink-on-dark-muted hover:text-gold"
            >
              ← Back to Admin Sign In
            </button>
          ) : null}
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border-dark pt-4 text-xs text-ink-on-dark-muted">
          <Link to="/" className="transition-colors hover:text-gold">
            ← Return to Storefront
          </Link>
          <Link to="/staff/login" className="transition-colors hover:text-gold">
            Staff Portal →
          </Link>
        </div>
      </div>
    </div>
  );
}
