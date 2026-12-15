import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  MapPin,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getAppOrigin } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  fetchProductBySlug,
  fetchStorefrontCatalog,
  getDefaultVariant,
  getImageForVariant,
} from '../../services/storefrontService';
import { calculateGstBreakdown, formatINR } from '../../utils/formatters';
import { validateIndianPincode } from '../../utils/indiaShipping';
import ProductImage from '../../components/common/ProductImage';
import ProductCard from '../../components/common/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const requestedSize = (searchParams.get('size') || '').toLowerCase();
  const { user, profile } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [engravingText, setEngravingText] = useState('');
  const [sprayPulse, setSprayPulse] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchProductBySlug(slug), fetchStorefrontCatalog()]).then(
      async ([data, cat]) => {
        if (!active) return;
        setProduct(data);
        const variantsList = (data?.product_variants || []).filter(
          (v) => v.is_active !== false
        );
        const sizeMatch = requestedSize
          ? variantsList.find(
              (v) => String(v.size_label || '').toLowerCase() === requestedSize
            )
          : null;
        const initialVar = sizeMatch || getDefaultVariant(data);
        setSelectedVariant(initialVar);
        const initialSlide = variantsList.findIndex(
          (v) => v.id === initialVar?.id
        );
        setActiveSlideIdx(initialSlide >= 0 ? initialSlide : 0);
        setQuantity(1);
        setEngravingText('');
        setPincodeInput('');
        setPincodeResult(null);

        if (data) {
          const rel = (cat.products || [])
            .filter(
              (p) =>
                p.slug !== data.slug &&
                (p.scent_families?.slug === data.scent_families?.slug ||
                  p.category?.slug === data.category?.slug)
            )
            .slice(0, 4);
          setRelated(rel);

          if (isSupabaseConfigured && !String(data.id).startsWith('local-')) {
            const { data: revData } = await supabase
              .from('reviews')
              .select('*')
              .eq('product_id', data.id)
              .eq('is_approved', true)
              .order('created_at', { ascending: false });
            if (active) setReviews(revData || []);
          }
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [slug]);

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user || !isSupabaseConfigured || String(product?.id).startsWith('local-')) {
      setReviewMessage(
        'Please sign in on a live catalog item to submit a verified review.'
      );
      return;
    }

    const { error } = await supabase.from('reviews').insert({
      product_id: product.id,
      user_id: user.id,
      author_name: profile?.full_name || user.email?.split('@')[0],
      rating: Number(reviewRating),
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      is_approved: false,
    });

    if (error) {
      setReviewMessage(error.message);
      return;
    }

    setReviewTitle('');
    setReviewComment('');
    setReviewMessage(
      'Thank you! Your review has been submitted for moderation by VAUREL AURA.'
    );
  }

  function handleShare() {
    const url = `${getAppOrigin()}/product/${product.slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  }

  if (loading) {
    return (
      <div className="container-luxury py-16">
        <div className="h-96 animate-pulse rounded-card bg-ivory-sand" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-luxury py-24 text-center space-y-4">
        <h1 className="font-serif text-4xl">Fragrance Not Found</h1>
        <Link to="/shop" className="btn-obsidian">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const variants = (product.product_variants || []).filter(
    (v) => v.is_active !== false
  );
  const variantPrimaryUrl = getImageForVariant(
    product,
    selectedVariant?.size_label
  );
  const variantSlides = variants.map((v) => ({
    url: getImageForVariant(product, v.size_label),
    label: v.size_label,
    variant: v,
  }));
  const extraProductImages = [...(product.product_images || [])]
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
    .map((img) => img.image_url)
    .filter(
      (url) =>
        url &&
        url !== variantPrimaryUrl &&
        /^https?:\/\//i.test(url)
    )
    .map((url, i) => ({ url, label: `View ${i + 2}`, variant: null }));

  const gallerySlides =
    variantSlides.length > 0
      ? [...variantSlides, ...extraProductImages]
      : [
          ...(variantPrimaryUrl
            ? [{ url: variantPrimaryUrl, label: selectedVariant?.size_label || 'Studio', variant: selectedVariant }]
            : []),
          ...extraProductImages,
        ];
  const safeSlideIdx =
    activeSlideIdx < gallerySlides.length ? activeSlideIdx : 0;
  const activeImageUrl =
    gallerySlides[safeSlideIdx]?.url || variantPrimaryUrl || null;
  const formatsAvailable = Array.from(new Set(variants.map((v) => v.format_type)));
  const wishlisted = isWishlisted(product.id);
  const stockQty = Number(selectedVariant?.stock_qty || 0);
  const lowCap = Number(selectedVariant?.low_stock_threshold || 10);
  const stockStatus =
    stockQty <= 0
      ? { label: 'Out of Stock', cls: 'text-semantic-error' }
      : stockQty <= lowCap
        ? { label: `Low Stock (${stockQty} bottles left)`, cls: 'text-semantic-warning' }
        : { label: `In Stock (${stockQty} bottles ready from Udupi)`, cls: 'text-semantic-success' };

  const sellingPrice = Number(selectedVariant?.selling_price_inr || 0);
  const mrp = Number(selectedVariant?.mrp_inr || sellingPrice);
  const discountPct =
    selectedVariant?.discount_percent ??
    (mrp > sellingPrice && mrp > 0
      ? Math.round(((mrp - sellingPrice) / mrp) * 100)
      : 0);
  const gstInfo = calculateGstBreakdown(sellingPrice, 'Karnataka');

  return (
    <div className="overflow-x-hidden bg-ivory pb-24 pt-8 md:py-14">
      <div className="container-luxury space-y-16">
        {/* Breadcrumb */}
        <nav className="text-xs text-ink-muted">
          <Link to="/" className="hover:text-ink-primary">
            Home
          </Link>{' '}
          /{' '}
          <Link to="/shop" className="hover:text-ink-primary">
            Shop
          </Link>{' '}
          /{' '}
          {product.category ? (
            <>
              <Link
                to={`/category/${product.category.slug}`}
                className="hover:text-ink-primary"
              >
                {product.category.name}
              </Link>{' '}
              /{' '}
            </>
          ) : null}
          <span className="text-ink-primary font-medium">{product.name}</span>
        </nav>

        {/* Main 2-Column PDP */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Studio Gallery */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-7">
            <div className="lg:sticky lg:top-24 space-y-3">
              <div className="grid gap-4 sm:grid-cols-12">
                {gallerySlides.length > 1 ? (
                  <div className="order-2 flex gap-2.5 overflow-x-auto sm:order-1 sm:col-span-2 sm:flex-col">
                    {gallerySlides.map((slide, idx) => (
                      <button
                        key={`${slide.url}-${slide.label}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveSlideIdx(idx);
                          if (slide.variant) {
                            setSelectedVariant(slide.variant);
                          }
                        }}
                        className={`relative aspect-[4/5] w-16 shrink-0 cursor-pointer overflow-hidden rounded-btn border bg-white sm:w-full transition-colors ${
                          idx === safeSlideIdx
                            ? 'border-obsidian ring-1 ring-obsidian'
                            : 'border-border-light opacity-75 hover:opacity-100'
                        }`}
                      >
                        <ProductImage
                          src={slide.url}
                          productName={product.name}
                          sizeLabel={slide.variant?.size_label || ''}
                          frameClassName="h-full w-full"
                        />
                        {slide.label ? (
                          <span className="pointer-events-none absolute bottom-1 right-1 rounded bg-obsidian/80 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            {slide.label}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}

                <div
                  className={`order-1 sm:order-2 ${
                    gallerySlides.length > 1 ? 'sm:col-span-10' : 'sm:col-span-12'
                  }`}
                >
                  <div
                    onClick={() => setIsZoomed((z) => !z)}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                      setZoomOrigin({ x, y });
                    }}
                    onMouseLeave={() => setIsZoomed(false)}
                    className={`group relative mx-auto flex aspect-[4/5] w-full max-w-[560px] items-center justify-center overflow-hidden rounded-2xl bg-white ${
                      isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                    }`}
                  >
                    <div
                      className="h-full w-full transition-transform duration-300 ease-out"
                      style={{
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        transform: isZoomed ? 'scale(1.75)' : undefined,
                      }}
                    >
                      <ProductImage
                        src={activeImageUrl}
                        productName={product.name}
                        sizeLabel={selectedVariant?.size_label || ''}
                        frameClassName="h-full w-full"
                        className={`transition-all duration-300 ${
                          !isZoomed ? 'group-hover:scale-105' : ''
                        }`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsZoomed((z) => !z);
                      }}
                      aria-label={isZoomed ? 'Zoom out bottle preview' : 'Zoom in bottle preview'}
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border-light bg-white/90 text-ink-primary shadow-sm backdrop-blur-sm transition-colors hover:border-gold"
                    >
                      {isZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                    </button>

                    {/* Subtle Gold Mist Pulse on Add to Bag */}
                    {sprayPulse ? (
                      <div className="pointer-events-none absolute inset-0 animate-pulse bg-gold/15" />
                    ) : null}

                    {/* Name On Bottle Live Engraving Preview Plaque */}
                    {engravingText.trim() ? (
                      <div className="pointer-events-none absolute bottom-4 left-4 right-4 mx-auto max-w-xs rounded-btn border border-gold/70 bg-obsidian/90 px-4 py-2 text-center shadow-lg backdrop-blur-sm">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
                          Name On Bottle Preview
                        </p>
                        <p className="mt-0.5 font-serif text-base uppercase tracking-[0.22em] text-white">
                          {engravingText.trim()}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  {selectedVariant ? (
                    <p className="mt-2.5 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      Same Studio Stage · {selectedVariant.size_label} ·{' '}
                      {selectedVariant.size_label === '10ml'
                        ? '~120 Sprays · Pocket Travel Atomizer'
                        : selectedVariant.size_label === '100ml'
                          ? '~1,300 Sprays · Grand Reserve Decanter'
                          : `~650 Sprays · Everyday Signature ${selectedVariant.format_type}`}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Right Purchase & Specification Column */}
          <div className="min-w-0 space-y-5 lg:col-span-6 xl:col-span-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
                VAUREL AURA · {product.scentFamily || product.scent_families?.name || 'Signature'} ·{' '}
                {product.format || product.fragrance_type}
              </p>
              <h1 className="mt-1.5 break-words font-serif text-3xl font-normal leading-tight text-ink-primary sm:text-4xl">
                {product.name}
              </h1>
              {product.shortDescription || product.subtitle ? (
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {product.shortDescription || product.subtitle}
                </p>
              ) : null}
            </div>

            {/* Price & Tax Block */}
            <div className="border-y border-border-light py-4 space-y-1.5 tabular-nums">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-serif text-3xl font-medium text-ink-primary">
                  {selectedVariant ? formatINR(sellingPrice) : '—'}
                </span>
                {mrp > sellingPrice ? (
                  <span className="text-base text-ink-muted line-through">
                    {formatINR(mrp)}
                  </span>
                ) : null}
                {discountPct > 0 ? (
                  <span className="rounded border border-semantic-success/30 bg-semantic-success/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-semantic-success">
                    SAVE {formatINR(mrp - sellingPrice)} ({Math.round(discountPct)}% OFF)
                  </span>
                ) : null}
              </div>

              <p className="text-[11px] text-ink-muted">
                18% GST Inclusive (HSN {product.hsn_code || '3303'}) · Base Value{' '}
                {formatINR(gstInfo.taxableValue)} + GST {formatINR(gstInfo.totalTax)}
              </p>
            </div>

            {/* Format Selector (only when multi-format exists) */}
            {formatsAvailable.length > 1 ? (
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary">
                  Format: <span className="text-ink-primary">{selectedVariant?.format_type}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {formatsAvailable.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        const match = variants.find((v) => v.format_type === fmt);
                        if (match) setSelectedVariant(match);
                      }}
                      className={`rounded-btn px-3.5 py-2 text-xs font-semibold ${
                        selectedVariant?.format_type === fmt
                          ? 'bg-obsidian text-white'
                          : 'border border-border-light bg-white text-ink-secondary hover:border-obsidian'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Select Size / Variant */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-primary">
                  Select Size / Variant
                </span>
                <span className="text-[11px] text-ink-muted">
                  SKU: {selectedVariant?.sku || '—'} ·{' '}
                  {selectedVariant?.size_label === '10ml'
                    ? '~120 sprays · Pocket atomizer'
                    : selectedVariant?.size_label === '100ml'
                      ? '~1,300 sprays · Reserve flacon'
                      : '~650 sprays · Everyday signature flacon'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((v) => {
                  const selected = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        const matchIdx = gallerySlides.findIndex(
                          (s) => s.variant?.id === v.id
                        );
                        setActiveSlideIdx(matchIdx >= 0 ? matchIdx : 0);
                        setQuantity(1);
                      }}
                      className={`min-h-[48px] cursor-pointer rounded-btn border px-4 py-2 text-left transition-colors ${
                        selected
                          ? 'border-obsidian bg-obsidian text-white dark:border-gold dark:bg-gold dark:text-obsidian'
                          : 'border-border-light bg-white text-ink-primary hover:border-gold'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{v.size_label}</span>
                      <span
                        className={`block text-[11px] ${
                          selected ? 'text-gold-soft dark:text-obsidian/80' : 'text-ink-muted'
                        }`}
                      >
                        {formatINR(v.selling_price_inr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock Line */}
            <p className={`text-xs font-medium ${stockStatus.cls}`}>
              {stockQty > 0 ? `✓ ${stockStatus.label}` : stockStatus.label}
            </p>

            {/* Name On Bottle (Optional Engraving Preview) */}
            <div className="rounded-xl border border-border-light bg-ivory-surface p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="pdp-engraving-input"
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-hover"
                >
                  Name On Bottle (Optional Engraving Preview)
                </label>
                <span className="text-[10px] text-ink-muted">
                  {engravingText.length}/14 · Complimentary
                </span>
              </div>
              <input
                id="pdp-engraving-input"
                type="text"
                maxLength={14}
                value={engravingText}
                onChange={(e) => setEngravingText(e.target.value)}
                placeholder="Enter initials or name (e.g. ANANYA)"
                className="h-9 w-full min-w-0 rounded-btn border border-border-light bg-white px-3 text-xs uppercase text-ink-primary placeholder:normal-case focus:border-obsidian focus:outline-none"
              />
            </div>

            {/* Quantity Stepper + Wide Solid Obsidian ADD TO BAG + Heart */}
            <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
              <div className="inline-flex h-12 items-center rounded-btn border border-border-light bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-12 w-10 cursor-pointer items-center justify-center text-sm font-medium text-ink-primary disabled:opacity-40"
                >
                  −
                </button>
                <span className="min-w-[2.2rem] text-center text-xs font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= Math.max(1, stockQty)}
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stockQty), q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-12 w-10 cursor-pointer items-center justify-center text-sm font-medium text-ink-primary disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={stockQty <= 0}
                onClick={() => {
                  setSprayPulse(true);
                  setTimeout(() => setSprayPulse(false), 650);
                  addItem({
                    product,
                    variant: selectedVariant,
                    quantity,
                  });
                  setEngravingText('');
                }}
                    className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-btn bg-obsidian-cta px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all hover:bg-obsidian disabled:opacity-50 ${
                  sprayPulse ? 'ring-2 ring-gold ring-offset-2' : ''
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                {stockQty > 0 ? 'Add To Bag' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, selectedVariant?.id)}
                aria-label="Toggle wishlist"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-btn border border-border-light bg-white hover:border-gold"
              >
                <Heart
                  className={`h-4 w-4 ${
                    wishlisted ? 'fill-gold text-gold' : 'text-gold-hover'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-btn border border-border-light bg-white hover:border-gold"
                title={copiedShare ? 'Link copied' : 'Share'}
              >
                <Share2 className="h-4 w-4 text-ink-secondary" />
              </button>
            </div>

            {/* Card A: Short Bulleted / Pill Olfactory Fragrance Pyramid */}
            <div className="rounded-xl border border-border-light bg-[#FAF8F5] p-4 space-y-2.5 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-hover">
                Olfactory Fragrance Pyramid
              </p>
              {[
                { label: 'Top Notes', time: '0–15m', list: product.notes?.top || String(product.top_notes || 'Bergamot · Saffron').split('·') },
                { label: 'Heart Notes', time: '2–4h', list: product.notes?.heart || String(product.heart_notes || 'Damask Rose · Jasmine').split('·') },
                { label: 'Base Notes', time: '8–12h', list: product.notes?.base || String(product.base_notes || 'Assam Oud · Amber').split('·') },
              ].map((tier) => (
                <div
                  key={tier.label}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-border-light/60 pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="font-semibold uppercase tracking-wider text-ink-primary">
                    {tier.label} <span className="font-normal text-[10px] text-ink-muted">({tier.time})</span>
                  </span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {tier.list
                      .map((n) => String(n).trim())
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-border-light bg-white px-2 py-0.5 text-[10px] text-ink-secondary"
                        >
                          {note}
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Card B: SPECIFICATIONS & 5-SEGMENT VAUREL AURA AURA METER (matching Screenshot 2 & 3) */}
            <div className="rounded-xl border border-border-light bg-[#FAF8F5] p-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3.5 border-b border-border-light pb-3.5">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                    Concentration
                  </p>
                  <p className="mt-0.5 font-medium text-ink-primary">
                    {product.format === 'EDP'
                      ? 'Eau de Parfum (20% Oil)'
                      : product.format || product.fragrance_type || 'Eau de Parfum'}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                    Longevity
                  </p>
                  <p className="mt-0.5 font-medium text-ink-primary">
                    {Number(product.longevity_rating || 8)}–{Number(product.longevity_rating || 8) + 2} Hours
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                    Sillage &amp; Trail
                  </p>
                  <p className="mt-0.5 font-medium text-ink-primary">
                    {Number(product.sillage_rating || 7) >= 8
                      ? 'Strong & Radiant'
                      : 'Moderate to Strong'}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                    Wear &amp; Occasion
                  </p>
                  <p className="mt-0.5 font-medium text-ink-primary">
                    {product.scentFamily || 'Signature'} · All-Season
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-hover">
                  VAUREL AURA Aura Meter
                </p>
                {[
                  {
                    label: 'Longevity',
                    segments: Math.max(1, Math.min(5, Math.round(Number(product.longevity_rating || 8) / 2))),
                  },
                  {
                    label: 'Sillage',
                    segments: Math.max(1, Math.min(5, Math.round(Number(product.sillage_rating || 7) / 2))),
                  },
                  {
                    label: 'Confidence',
                    segments: Math.max(
                      1,
                      Math.min(
                        5,
                        Math.round(
                          ((Number(product.longevity_rating || 8) + Number(product.sillage_rating || 7)) / 2) / 2
                        )
                      )
                    ),
                  },
                ].map((meter) => (
                  <div key={meter.label} className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-3 font-medium text-ink-primary">
                      {meter.label}
                    </span>
                    <div className="col-span-9 grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full ${
                            step <= meter.segments ? 'bg-gold' : 'bg-border-light'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact 1-Line Spec Summary (No long paragraphs) */}
            <p className="border-t border-border-light pt-3 text-xs font-medium text-ink-secondary">
              {product.format || 'EDP'} · {selectedVariant?.size_label || '50ml'} ·{' '}
              {Number(product.longevity_rating || 8)}–{Number(product.longevity_rating || 8) + 2}h Wear ·{' '}
              {stockQty > 0 ? 'In Stock (Udupi Atelier)' : 'Out of Stock'} · 18% GST Incl. (HSN {product.hsn_code || '3303'})
            </p>

            {/* Card D: Certifications + India PIN Code Checker + Delivery Policy (matching Screenshot 3) */}
            <div className="rounded-xl border border-border-light bg-[#FAF8F5] p-4 space-y-3.5">
              <div className="flex flex-wrap gap-1.5">
                {['IFRA-CERTIFIED', 'CRUELTY-FREE', 'PARABEN-FREE', 'INDIA-ONLY EXPRESS'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border-light bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-ink-primary"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="rounded-btn border border-border-light bg-white p-3.5 space-y-2">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-primary">
                  <MapPin className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                  Deliverable Across India Only (Pan-India Express Shipping)
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPincodeResult(validateIndianPincode(pincodeInput));
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value)}
                    placeholder="Enter 6-digit Indian PIN code (e.g. 576101)"
                    className="h-9 min-w-0 flex-1 rounded-btn border border-border-light bg-ivory px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-obsidian !h-9 !px-4 !text-[10px]"
                  >
                    Check
                  </button>
                </form>
                {pincodeResult ? (
                  <p
                    className={`text-xs font-medium ${
                      pincodeResult.valid ? 'text-semantic-success' : 'text-semantic-error'
                    }`}
                  >
                    {pincodeResult.message}
                  </p>
                ) : (
                  <p className="text-[11px] text-ink-muted">
                    VAUREL AURA currently delivers exclusively within India from Udupi, Karnataka.
                  </p>
                )}
              </div>

              <ul className="space-y-1.5 text-xs text-ink-secondary">
                <li className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                  Free Pan-India delivery above ₹999 (₹79 below) · 3–5 business days
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                  Complimentary 2 ml Discovery Sample Vial on orders above ₹1,499
                </li>
                <li className="flex items-center gap-2">
                  <RotateCcw className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                  7-day returns strictly on unopened / sealed bottles
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold-hover shrink-0" />
                  COD available all orders (Free above ₹1,000) · HSN {product.hsn_code || '3303'} (18% GST Inclusive)
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Related Fragrances */}
        {related.length > 0 ? (
          <section className="space-y-6">
            <h2 className="font-serif text-3xl font-medium">
              Pair With Similar Scents
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} variant="light" />
              ))}
            </div>
          </section>
        ) : null}

        {/* Customer Reviews & Submission */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-3xl font-medium">
              Customer Ratings &amp; Reviews
            </h2>
            {reviews.length === 0 ? (
              <div className="rounded-card border border-border-light bg-ivory-surface p-6 text-sm text-ink-secondary">
                No moderated reviews yet for this bottle. Be the first to share your experience!
              </div>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-card border border-border-light bg-ivory-surface p-5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-gold-star">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-ink-muted">
                      {new Date(r.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  {r.title ? (
                    <p className="font-serif text-lg font-semibold">{r.title}</p>
                  ) : null}
                  <p className="text-sm text-ink-secondary">{r.comment}</p>
                  <p className="text-xs font-medium text-ink-primary flex items-center gap-1 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-semantic-success" />
                    {r.author_name || 'Verified Client'}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 rounded-card border border-border-light bg-ivory-surface p-6 space-y-4 h-fit"
          >
            <h3 className="font-serif text-2xl font-medium">Write a Review</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Rating
              </label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Headline
              </label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Incredible evening sillage"
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Your Review *
              </label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this scent wore on your skin..."
                className="w-full rounded-btn border border-border-light bg-ivory p-3 text-sm"
              />
            </div>
            {reviewMessage ? (
              <p className="text-xs text-gold-hover">{reviewMessage}</p>
            ) : null}
            <button type="submit" className="btn-obsidian w-full">
              Submit Review
            </button>
          </form>
        </section>
      </div>

      {/* Sticky Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-border-light bg-ivory-surface px-4 py-3 shadow-floating-bar md:hidden">
        <div>
          <p className="text-xs text-ink-muted">{selectedVariant?.size_label}</p>
          <p className="text-base font-bold">
            {selectedVariant ? formatINR(sellingPrice) : '—'}
          </p>
        </div>
        <button
          type="button"
          disabled={stockQty <= 0}
          onClick={() => addItem({ product, variant: selectedVariant, quantity: 1 })}
          className="btn-gold !h-10 !px-6"
        >
          Add To Bag
        </button>
      </div>
    </div>
  );
}
