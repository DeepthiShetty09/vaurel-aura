import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BRAND } from '../config/constants';
import { isSupabaseConfigured } from '../lib/supabase';

export default function PlaceholderPage({
  eyebrow,
  title,
  accentWord,
  description,
  phaseLabel,
}) {
  return (
    <section className="flex min-h-screen items-center bg-obsidian text-ink-on-dark py-16">
      <div className="container-luxury">
        <div className="max-w-2xl space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt={BRAND.name}
              className="h-12 w-auto object-contain"
            />
            <div>
              <span className="block font-serif text-xl tracking-[0.12em]">
                {BRAND.name}
              </span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-gold">
                {BRAND.tagline}
              </span>
            </div>
          </div>

          <p className="eyebrow-luxury flex items-center gap-2 text-gold">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            {eyebrow || `${BRAND.name} · ${phaseLabel}`}
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-[-0.01em] md:text-6xl">
            {title}{' '}
            {accentWord ? (
              <span className="italic font-normal text-gold">{accentWord}</span>
            ) : null}
          </h1>
          <p className="text-base leading-relaxed text-ink-on-dark-muted">
            {description}
          </p>

          <div className="rounded-card border border-border-dark bg-obsidian-elevated p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-ink-on-dark">
                  Supabase Client Status
                </p>
                <p className="text-xs text-ink-on-dark-muted">
                  Connection:{' '}
                  <span className={isSupabaseConfigured ? 'text-gold' : 'text-gold-soft'}>
                    {isSupabaseConfigured
                      ? 'Configured in .env'
                      : 'Awaiting .env credentials'}
                  </span>
                </p>
              </div>
              <span className="rounded-btn border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                {phaseLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link to="/admin/login" className="btn-gold gap-2">
              Open Admin Login <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/admin" className="btn-outline-gold">
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
