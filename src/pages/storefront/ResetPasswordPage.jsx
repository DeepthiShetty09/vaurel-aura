import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { BRAND } from '../../config/constants';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;

    async function checkRecoverySession() {
      if (!isSupabaseConfigured) {
        if (active) setCheckingSession(false);
        return;
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (active) {
        setSessionReady(Boolean(session));
        setCheckingSession(false);
      }
    }

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY' || nextSession) {
        setSessionReady(true);
        setCheckingSession(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleResetSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase environment variables are not configured.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Please choose a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please enter the same password twice.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setSuccessMsg(
      'Your VAUREL AURA password has been updated. You can now sign in with your new credentials.'
    );
  }

  return (
    <section className="min-h-[calc(100vh-140px)] bg-ivory py-12 text-ink-primary transition-colors duration-300 md:py-16 lg:py-20">
      <div className="container-luxury max-w-lg">
        {/* Prominent Centered Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center">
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

        <div className="rounded-floating border border-border-light bg-ivory-surface p-7 shadow-card-hover sm:p-10">
          <div className="mb-7">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-gold" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-hover">
                Account Security
              </span>
            </div>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink-primary">
              Set New Password
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Choose a fresh password for your {BRAND.name} account to complete recovery.
            </p>
          </div>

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
            <div className="space-y-5 rounded-card border border-semantic-success/30 bg-semantic-success-bg p-6 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-semantic-success" />
              <p className="text-xs leading-relaxed text-semantic-success">{successMsg}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link to="/login" className="btn-gold !h-10 !px-5 !text-xs">
                  Customer Sign In
                </Link>
                <Link to="/admin/login" className="btn-obsidian !h-10 !px-5 !text-xs">
                  Admin Login
                </Link>
              </div>
            </div>
          ) : checkingSession ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-xs text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-gold" />
              <span>Verifying password recovery link...</span>
            </div>
          ) : !sessionReady ? (
            <div className="space-y-4 rounded-card border border-border-light bg-ivory p-6 text-center">
              <p className="text-xs leading-relaxed text-ink-secondary">
                Open this page from the password reset link sent to your email address, or request a
                fresh reset email from the Sign In screen.
              </p>
              <Link to="/login?mode=forgot" className="btn-gold !h-10 !px-6 !text-xs">
                Request Password Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleResetSubmit} autoComplete="off" className="space-y-5">
              <div>
                <label
                  htmlFor="va-reset-password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                >
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="va-reset-password"
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-btn border border-border-light bg-ivory pl-10 pr-11 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted transition-colors hover:text-ink-primary"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="va-reset-confirm-password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="va-reset-confirm-password"
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your confirm password"
                    className="h-11 w-full rounded-btn border border-border-light bg-ivory pl-10 pr-3.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    Update Password
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
