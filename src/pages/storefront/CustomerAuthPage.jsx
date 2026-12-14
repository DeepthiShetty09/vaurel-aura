import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { BRAND } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import ProductImage from '../../components/common/ProductImage';

export default function CustomerAuthPage({ defaultMode = 'login' }) {
  const { user, loading, sendPasswordResetEmail } = useAuth();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'forgot' ? 'forgot' : defaultMode;

  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (searchParams.get('mode') === 'forgot') {
      setMode('forgot');
    } else {
      setMode(defaultMode);
    }
    setPassword('');
    setErrorMsg('');
    setSuccessMsg('');
  }, [defaultMode, searchParams]);

  const navigate = useNavigate();
  const location = useLocation();
  const queryRedirect = searchParams.get('redirect');
  const redirectTo =
    (queryRedirect && queryRedirect.startsWith('/') ? queryRedirect : null) ||
    location.state?.from?.pathname ||
    '/account';

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase environment variables are not configured.');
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
        'Password reset link dispatched. Check your inbox (and spam folder) to set a new password.'
      );
      return;
    }

    if (!normalizedEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'login') {
      setSubmitting(true);
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      setSubmitting(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      navigate(redirectTo, { replace: true });
      return;
    }

    if (!fullName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: `${appOrigin}/account`,
        data: { full_name: fullName.trim() },
      },
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data?.session) {
      navigate(redirectTo, { replace: true });
    } else {
      setSuccessMsg(
        'Account created! Please check your inbox to confirm your email before signing in.'
      );
      setPassword('');
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setPassword('');
    setErrorMsg('');
    setSuccessMsg('');
  }

  const headingTitle =
    mode === 'login'
      ? 'Welcome Back'
      : mode === 'register'
        ? 'Join the House'
        : 'Password Recovery';

  const headingSubtitle =
    mode === 'login'
      ? 'Sign in to access your saved fragrances, Indian addresses, and live order tracking.'
      : mode === 'register'
        ? 'Create your personal VAUREL AURA profile for curated releases and effortless checkout.'
        : 'Enter your registered email address to receive a secure password reset link.';

  return (
    <section className="relative min-h-[calc(100vh-140px)] bg-ivory py-12 text-ink-primary transition-colors duration-300 md:py-16 lg:py-20">
      <div className="container-luxury max-w-5xl">
        {/* Prominent Centered Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center md:mb-10">
          <Link
            to="/"
            className="group flex flex-col items-center gap-3"
            aria-label="VAUREL AURA Home"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-obsidian-deep p-2 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <img
                src="/logo.png"
                alt={BRAND.name}
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <p className="font-serif text-2xl font-semibold tracking-[0.24em] text-ink-primary uppercase sm:text-3xl">
                {BRAND.name}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.32em] text-gold-hover">
                {BRAND.tagline}
              </p>
            </div>
          </Link>
        </div>

        {/* Balanced Luxury Editorial Auth Card */}
        <div className="mx-auto max-w-lg overflow-hidden rounded-floating border border-border-light bg-ivory-surface shadow-card-hover lg:grid lg:max-w-none lg:grid-cols-12">
          {/* Desktop Editorial Visual Panel (Uncropped studio showcase, zero boxed borders) */}
          <div className="product-card-stage relative hidden flex-col justify-between border-r border-border-light p-10 lg:col-span-5 lg:flex">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-hover">
                Fine Perfumery · Udupi
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal italic leading-snug text-[#18181B]">
                Crafted to linger on skin &amp; memory.
              </h2>
            </div>

            <div className="my-6 flex flex-1 items-center justify-center">
              <div className="w-full max-w-[300px]">
                <ProductImage
                  src="/images/products/vaurel-aura-velvet-gold-edp-100ml.jpg"
                  productName="VAUREL AURA Velvet Gold Eau de Parfum"
                  size="100ml"
                  variant="light"
                  disableScaling
                  className="mx-auto w-full object-contain"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-4 text-[11px] uppercase tracking-[0.18em] text-[#5A5753]">
              <span>Velvet Gold · EDP</span>
              <span className="text-gold-hover">100 ML</span>
            </div>
          </div>

          {/* Auth Form Column */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mb-7">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-gold" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-hover">
                  {mode === 'forgot' ? 'Account Security' : 'Member Concierge'}
                </span>
              </div>
              <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink-primary sm:text-4xl">
                {headingTitle}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {headingSubtitle}
              </p>
            </div>

            {mode !== 'forgot' ? (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="mb-7 grid grid-cols-2 rounded-btn border border-border-light bg-ivory p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`rounded-btn py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 ${
                    mode === 'login'
                      ? 'bg-obsidian-cta text-white shadow-sm dark:border dark:border-gold/40'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`rounded-btn py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 ${
                    mode === 'register'
                      ? 'bg-obsidian-cta text-white shadow-sm dark:border dark:border-gold/40'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Register
                </button>
              </div>
            ) : null}

            {errorMsg ? (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-btn border border-semantic-error/30 bg-semantic-error-bg px-3.5 py-3 text-xs text-semantic-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            {successMsg ? (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-btn border border-semantic-success/30 bg-semantic-success-bg px-3.5 py-3 text-xs text-semantic-success"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
              {mode === 'register' ? (
                <div>
                  <label
                    htmlFor="va-customer-name"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                  >
                    Name *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="va-customer-name"
                      type="text"
                      required
                      name="va_register_name"
                      autoComplete="off"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your name"
                      className="h-11 w-full rounded-btn border border-border-light bg-ivory pl-10 pr-3.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="va-customer-email"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                >
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="va-customer-email"
                    type="email"
                    required
                    name="va_auth_email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="h-11 w-full rounded-btn border border-border-light bg-ivory pl-10 pr-3.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {mode !== 'forgot' ? (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="va-customer-password"
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                    >
                      Password *
                    </label>
                    {mode === 'login' ? (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-[11px] font-semibold tracking-wide text-gold-hover transition-colors hover:underline"
                      >
                        Forgot Password?
                      </button>
                    ) : null}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="va-customer-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      name="va_auth_password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="h-11 w-full rounded-btn border border-border-light bg-ivory pl-10 pr-11 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-gold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted transition-colors hover:text-ink-primary"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Please Wait...
                  </>
                ) : mode === 'login' ? (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : mode === 'register' ? (
                  <>
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Send Reset Link
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {mode === 'forgot' ? (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-ink-secondary transition-colors hover:text-gold-hover"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </button>
              ) : null}
            </form>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-light pt-5 text-xs text-ink-muted">
              <Link to="/shop" className="transition-colors hover:text-gold-hover">
                ← Continue browsing fragrances
              </Link>
              <Link to="/track-order" className="transition-colors hover:text-gold-hover">
                Track an order →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
