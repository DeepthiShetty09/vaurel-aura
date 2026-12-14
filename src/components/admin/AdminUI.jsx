import { X } from 'lucide-react';

const STATUS_BADGE_MAP = {
  pending: 'bg-semantic-warning-bg text-semantic-warning border-semantic-warning/20',
  confirmed: 'bg-gold/15 text-ink-primary border-gold/40',
  packed: 'bg-ivory-sand text-ink-primary border-border-light',
  shipped: 'bg-obsidian text-gold border-obsidian',
  delivered: 'bg-semantic-success-bg text-semantic-success border-semantic-success/20',
  cancelled: 'bg-semantic-error-bg text-semantic-error border-semantic-error/20',
  active: 'bg-semantic-success-bg text-semantic-success border-semantic-success/20',
  draft: 'bg-semantic-warning-bg text-semantic-warning border-semantic-warning/20',
  archived: 'bg-ivory-sand text-ink-muted border-border-light',
  paid: 'bg-semantic-success-bg text-semantic-success border-semantic-success/20',
  failed: 'bg-semantic-error-bg text-semantic-error border-semantic-error/20',
  refunded: 'bg-ivory-sand text-ink-secondary border-border-light',
};

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const cls =
    STATUS_BADGE_MAP[key] ||
    'bg-ivory-sand text-ink-secondary border-border-light';
  return (
    <span
      className={`inline-flex items-center rounded-btn border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${cls}`}
    >
      {status}
    </span>
  );
}

export function AdminPageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-border-light pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="eyebrow-luxury text-gold-hover mb-1">{eyebrow}</p>
        ) : null}
        <h1 className="font-serif text-3xl font-medium text-ink-primary md:text-4xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function AdminModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-3xl',
}) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-floating-bar`}
      >
        <div className="flex items-start justify-between border-b border-border-light bg-ivory px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink-primary">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-xs text-ink-secondary mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-btn p-1.5 text-ink-secondary transition-colors hover:bg-ivory-sand hover:text-ink-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function AdminAlert({ type = 'info', message, onClose }) {
  if (!message) return null;
  const styles =
    type === 'error'
      ? 'border-semantic-error/30 bg-semantic-error-bg text-semantic-error'
      : type === 'success'
        ? 'border-semantic-success/30 bg-semantic-success-bg text-semantic-success'
        : 'border-gold/40 bg-ivory-sand text-ink-primary';
  return (
    <div
      className={`mb-5 flex items-center justify-between gap-3 rounded-card border px-4 py-3 text-sm ${styles}`}
    >
      <span>{message}</span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 opacity-70 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
