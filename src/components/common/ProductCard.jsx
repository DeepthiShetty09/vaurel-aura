import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Eye, Heart, Plus, Star, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatINR } from '../../utils/formatters';
import {
  getApprovedRatingStats,
  getDefaultVariant,
  getImageForVariant,
} from '../../services/storefrontService';
import ProductImage from './ProductImage';

function getFormatPillLabel(product) {
  const fmt = `${product?.format || product?.fragrance_type || ''}`.toUpperCase();
  if (fmt.includes('DISCOVERY')) return 'DISCOVERY';
  if (fmt.includes('GIFT')) return 'GIFT SET';
  if (fmt.includes('SOLID') || fmt.includes('BALM')) return 'BALM';
  if (fmt.includes('ROLL')) return 'ROLL-ON';
  if (fmt.includes('EXTRAIT') || fmt === 'PARFUM') return 'EXTRAIT';
  if (fmt.includes('ATTAR')) return 'ATTAR';
  if (fmt.includes('MIST')) return 'MIST';
  return fmt || 'EDP';
}

export default function ProductCard({ product, variant = 'light' }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const isDark = variant === 'dark';
  const variants = (product?.product_variants || []).filter(
    (v) => v.is_active !== false
  );
  const defaultVariant = getDefaultVariant(product);
  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [quickViewZoomed, setQuickViewZoomed] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedVariant(getDefaultVariant(product));
  }, [product?.id]);

  const activeVariant = selectedVariant || defaultVariant;
  const { average, count } = getApprovedRatingStats(product);
  const wishlisted = isWishlisted(product.id);
  const activeImg = getImageForVariant(product, activeVariant?.size_label);

  const sellingPrice = Number(activeVariant?.selling_price_inr || 0);
  const mrp = Number(activeVariant?.mrp_inr || sellingPrice);
  const savingsAmount = Math.max(0, mrp - sellingPrice);
  const discountPct =
    activeVariant?.discount_percent ??
    (mrp > sellingPrice && mrp > 0
      ? Math.round(((mrp - sellingPrice) / mrp) * 100)
      : 0);

  const formatLabel = getFormatPillLabel(product);
  const topNotesList = (product?.notes?.top || [])
    .slice(0, 3)
    .filter(Boolean);
  const notesSummary =
    product.shortDescription ||
    product.top_notes ||
    `${product.scent_families?.name || 'Signature'} Collection`;

  const badge = product.is_limited_edition
    ? 'Luxury Reserve'
    : product.is_bestseller
      ? 'Bestseller'
      : product.is_featured
        ? 'Featured'
        : discountPct >= 10
          ? `${Math.round(discountPct)}% Off`
          : null;

  const canBuy = Boolean(activeVariant && Number(activeVariant.stock_qty) > 0);
  const productHref = `/product/${product.slug}${
    activeVariant?.size_label
      ? `?size=${encodeURIComponent(activeVariant.size_label)}`
      : ''
  }`;

  function handleQuickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!canBuy) return;
    addItem({ product, variant: activeVariant, quantity: 1 });
    setAddedFeedback(true);
    setQuickViewOpen(false);
    setTimeout(() => setAddedFeedback(false), 1500);
  }

  function handleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, activeVariant?.id || null);
  }

  function handleSelectVariant(e, v) {
    e.preventDefault();
    e.stopPropagation();
    setSelectedVariant(v);
  }

  return (
    <>
      <article
        className={`group luxury-transition relative flex flex-col overflow-hidden rounded-card border hover:-translate-y-0.5 ${
          isDark
            ? 'border-border-dark bg-obsidian-elevated text-ink-on-dark hover:border-gold/70'
            : 'border-border-card bg-ivory-surface text-ink-primary shadow-card hover:border-gold/70 hover:shadow-card-hover'
        }`}
      >
        {/* Pure White #FFFFFF 4:5 Studio Stage */}
        <div className="product-card-stage relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-white">
          <Link to={productHref} className="flex h-full w-full items-center justify-center">
            <ProductImage
              src={activeImg}
              productName={product.name}
              sizeLabel={activeVariant?.size_label || ''}
              variant="light"
              frameClassName="h-full w-full bg-white"
              className="luxury-transition group-hover:scale-[1.03]"
            />
          </Link>

          {badge ? (
            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full border border-gold/40 bg-obsidian-cta/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-soft">
              {badge}
            </span>
          ) : null}

          {!canBuy ? (
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-obsidian/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white">
              Out of Stock
            </span>
          ) : null}

          <div className="absolute right-2 top-2 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-colors ${
                isDark
                  ? 'border-border-dark bg-obsidian/85 text-ink-on-dark hover:border-gold'
                  : 'border-border-light bg-white/95 text-ink-primary hover:border-gold'
              }`}
            >
              <Heart
                className={`h-4 w-4 transition-colors ${
                  wishlisted ? 'fill-gold text-gold' : ''
                }`}
                strokeWidth={1.6}
              />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              aria-label={`Quick view ${product.name}`}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border opacity-100 shadow-sm transition-all sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 ${
                isDark
                  ? 'border-border-dark bg-obsidian/85 text-ink-on-dark hover:border-gold'
                  : 'border-border-light bg-white/95 text-ink-primary hover:border-gold'
              }`}
            >
              <Eye className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Metadata Stack */}
        <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] ${
                    isDark
                      ? 'border-gold/40 bg-obsidian text-gold'
                      : 'border-gold/40 bg-ivory text-gold-hover'
                  }`}
                >
                  {formatLabel}
                </span>
                <span
                  className={`truncate text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    isDark ? 'text-ink-on-dark-muted' : 'text-ink-muted'
                  }`}
                >
                  {product.scent_families?.name || product.category?.name || 'VAUREL AURA'}
                </span>
              </div>
              {product.longevity_rating ? (
                <span
                  className={`flex shrink-0 items-center gap-1 text-[10px] ${
                    isDark ? 'text-ink-on-dark-muted' : 'text-ink-muted'
                  }`}
                >
                  <Clock className="h-3 w-3 text-gold" /> {product.longevity_rating}h+
                </span>
              ) : null}
            </div>

            <Link
              to={productHref}
              className={`line-clamp-2 font-serif text-lg font-medium leading-snug transition-colors hover:text-gold-hover ${
                isDark ? 'text-ink-on-dark' : 'text-ink-primary'
              }`}
            >
              {product.name}
            </Link>

            {topNotesList.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {topNotesList.map((note) => (
                  <span
                    key={note}
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${
                      isDark
                        ? 'border-border-dark bg-obsidian text-ink-on-dark-muted'
                        : 'border-border-light bg-ivory text-ink-secondary'
                    }`}
                  >
                    {note}
                  </span>
                ))}
              </div>
            ) : (
              <p
                className={`mt-1 line-clamp-1 text-xs ${
                  isDark ? 'text-ink-on-dark-muted' : 'text-ink-secondary'
                }`}
              >
                {notesSummary}
              </p>
            )}

            {count > 0 ? (
              <div className="mt-2 flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 text-gold-star">
                  {Array.from({ length: Math.round(average) }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <span
                  className={`text-[11px] ${
                    isDark ? 'text-ink-on-dark-muted' : 'text-ink-muted'
                  }`}
                >
                  {average} ({count})
                </span>
              </div>
            ) : null}

            {/* Interactive Size Selector (scales bottle + swaps variant photo smoothly) */}
            {variants.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {variants.map((v) => {
                  const isSelected = activeVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={(e) => handleSelectVariant(e, v)}
                      className={`min-h-[30px] cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase transition-colors ${
                        isSelected
                          ? 'border-gold bg-gold text-obsidian'
                          : isDark
                            ? 'border-border-dark bg-obsidian text-ink-on-dark-muted hover:border-gold/60'
                            : 'border-border-light bg-ivory text-ink-secondary hover:border-gold'
                      }`}
                    >
                      {v.size_label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div
            className={`mt-3 border-t pt-2.5 tabular-nums ${
              isDark ? 'border-border-dark' : 'border-border-light'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold">
                  {activeVariant ? formatINR(sellingPrice) : '—'}
                </span>
                {mrp > sellingPrice ? (
                  <span
                    className={`text-xs line-through ${
                      isDark ? 'text-ink-on-dark-muted' : 'text-ink-muted'
                    }`}
                  >
                    {formatINR(mrp)}
                  </span>
                ) : null}
              </div>
              {discountPct > 0 ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    isDark
                      ? 'bg-gold/15 text-gold'
                      : 'bg-semantic-success/10 text-semantic-success'
                  }`}
                >
                  Save {formatINR(savingsAmount)} ({Math.round(discountPct)}% OFF)
                </span>
              ) : null}
            </div>

            <div className="mt-3">
              {canBuy ? (
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-btn px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 ${
                    isDark
                      ? 'bg-gold text-obsidian hover:bg-gold-soft'
                      : 'bg-obsidian-cta text-white hover:bg-gold hover:text-obsidian'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Add to Bag
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to={productHref}
                  className={`flex min-h-[40px] w-full items-center justify-center rounded-btn border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isDark
                      ? 'border-border-dark text-ink-on-dark hover:border-gold'
                      : 'border-border-light text-ink-primary hover:border-gold'
                  }`}
                >
                  View Details
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Quick View Modal */}
      {quickViewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
        >
          <div className="fixed inset-0" onClick={() => setQuickViewOpen(false)} />
          <div className="relative z-10 grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-card border border-border-light bg-ivory-surface text-ink-primary shadow-2xl sm:grid-cols-12">
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border-light bg-white/95 text-ink-primary shadow-sm hover:border-gold"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              onClick={() => setQuickViewZoomed((z) => !z)}
              className={`group relative aspect-[4/5] overflow-hidden bg-white sm:col-span-6 ${
                quickViewZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <div
                className={`h-full w-full transition-transform duration-300 ${
                  quickViewZoomed ? 'scale-150' : 'group-hover:scale-105'
                }`}
              >
                <ProductImage
                  src={activeImg}
                  productName={product.name}
                  sizeLabel={activeVariant?.size_label || ''}
                  frameClassName="h-full w-full"
                />
              </div>
              <span className="pointer-events-none absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-border-light bg-white/90 text-ink-primary shadow-sm">
                {quickViewZoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
              </span>
            </div>

            <div className="flex flex-col justify-between p-6 sm:col-span-6">
              <div>
                <p className="eyebrow-luxury text-gold-hover">
                  VAUREL AURA · {product.scentFamily || product.scent_families?.name || 'Signature'}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-ink-primary">
                  {product.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {notesSummary}
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <Clock className="h-3.5 w-3.5 text-gold" />
                  {formatLabel} · {product.longevity_rating ? `~${product.longevity_rating}h+ Wear` : 'Long-Wearing'} · {activeVariant?.size_label}
                </p>

                {product.top_notes ? (
                  <div className="mt-3 space-y-1 rounded-btn border border-border-light bg-ivory p-3 text-[11px]">
                    <p>
                      <strong className="text-ink-primary">Top:</strong>{' '}
                      <span className="text-ink-secondary">{product.top_notes}</span>
                    </p>
                    {product.heart_notes ? (
                      <p>
                        <strong className="text-ink-primary">Heart:</strong>{' '}
                        <span className="text-ink-secondary">{product.heart_notes}</span>
                      </p>
                    ) : null}
                    {product.base_notes ? (
                      <p>
                        <strong className="text-ink-primary">Base:</strong>{' '}
                        <span className="text-ink-secondary">{product.base_notes}</span>
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {variants.length > 0 ? (
                  <div className="mt-4">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      Select Size
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium uppercase ${
                            v.id === activeVariant?.id
                              ? 'border-obsidian bg-obsidian text-gold'
                              : 'border-border-light bg-white text-ink-primary'
                          }`}
                        >
                          {v.size_label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-6 border-t border-border-light pt-4">
                <div className="mb-3 flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl font-medium text-ink-primary">
                    {formatINR(sellingPrice)}
                  </span>
                  {mrp > sellingPrice ? (
                    <span className="text-xs text-ink-muted line-through">
                      {formatINR(mrp)}
                    </span>
                  ) : null}
                  {discountPct > 0 ? (
                    <span className="text-[11px] font-semibold text-semantic-success">
                      ({Math.round(discountPct)}% OFF)
                    </span>
                  ) : null}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={handleQuickAdd}
                    className="btn-gold flex-1 gap-1.5 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add to Bag
                  </button>
                  <Link
                    to={productHref}
                    onClick={() => setQuickViewOpen(false)}
                    className="btn-outline-dark !px-4 !text-[11px]"
                  >
                    Full Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
