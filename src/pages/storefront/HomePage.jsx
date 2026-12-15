import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Droplets,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import {
  fetchStorefrontCatalog,
  getPrimaryImage,
} from '../../services/storefrontService';
import ProductCard from '../../components/common/ProductCard';
import ProductImage from '../../components/common/ProductImage';

const HOUSE_PILLARS = [
  {
    title: 'Small-Batch Crafting in Udupi',
    detail: 'Blended in measured coastal batches across Eau de Parfum Sprays, Solid Perfume Balms, and concentrated Roll-On Oils.',
    meta: 'Atelier Origin · Udupi, Karnataka',
  },
  {
    title: 'Transparent GST & HSN 3303',
    detail: 'Every INR bottle price already includes 18% GST with downloadable CGST/SGST or IGST tax invoices at checkout.',
    meta: 'HSN 3303 · Pan-India Tax Invoices',
  },
  {
    title: 'Complimentary 2ml Sample Wardrobe',
    detail: 'Orders above ₹1,499 include a complimentary 2ml discovery vial so you can layer and explore before unsealing full flacons.',
    meta: 'Orders ₹999+ Ship Free Pan-India',
  },
];

const CATEGORY_SHOWCASE_TILES = [
  { label: 'Perfume Sprays', to: '/perfume-sprays', img: '/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg' },
  { label: 'Perfume Balms', to: '/perfume-balms', img: '/images/products/vaurel-aura-velvet-amber-solid-balm-15g.jpg' },
  { label: 'Roll-On Perfumes', to: '/roll-on-perfumes', img: '/images/products/vaurel-aura-pure-white-musk-roll-on-10ml.jpg' },
  { label: 'For Her', to: '/category/women', img: '/images/products/vaurel-aura-bloom-rose-edp-50ml.jpg' },
  { label: 'For Him', to: '/category/men', img: '/images/products/vaurel-aura-noir-intense-edp-50ml.jpg' },
  { label: 'Unisex', to: '/category/unisex', img: '/images/products/vaurel-aura-saffron-royal-edp-50ml.jpg' },
  { label: 'Gift Sets', to: '/category/gift-sets', img: '/images/products/vaurel-aura-noir-gold-aura-duo-set-2x50ml.jpg' },
  { label: 'Best Sellers', to: '/category/best-sellers', img: '/images/products/vaurel-aura-vanilla-whisper-edp-50ml.jpg' },
  { label: 'New Launches', to: '/category/new-launches', img: '/images/products/vaurel-aura-neroli-sun-edp-50ml.jpg' },
  { label: 'Discovery Minis', to: '/category/discovery-miniatures', img: '/images/products/vaurel-aura-discovery-mini-gift-set-3x10ml.jpg' },
];

const OLFACTORY_MOOD_CARDS = [
  {
    slug: 'noir',
    name: 'Noir',
    tagline: 'AFTER-DARK INTENSITY',
    desc: 'Deep, smoked, and mysterious evening fragrance compositions crafted to linger past midnight.',
    accent: '#18181B',
    img: '/images/products/vaurel-aura-noir-intense-edp-50ml.jpg',
  },
  {
    slug: 'gold',
    name: 'Gold',
    tagline: 'OPULENT WARMTH',
    desc: 'Rich amber, spiced saffron, and luminous woods tailored for celebrations and signature presence.',
    accent: '#C9A86A',
    img: '/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg',
  },
  {
    slug: 'bloom',
    name: 'Bloom',
    tagline: 'MODERN ROMANTIC FLORALS',
    desc: 'Dewy Damask rose, jasmine petals, and skin-soft white musk for effortless daytime elegance.',
    accent: '#D8A2AE',
    img: '/images/products/vaurel-aura-bloom-rose-edp-50ml.jpg',
  },
  {
    slug: 'fresh',
    name: 'Fresh',
    tagline: 'CRISP EVERYDAY AIR',
    desc: 'Clean citrus zest, coastal air, and travel-ready clarity sculpted for warm Indian climates.',
    accent: '#7BB6CE',
    img: '/images/products/vaurel-aura-aqua-azure-edp-50ml.jpg',
  },
];

const ART_OF_SIZING = [
  {
    size: '10ml',
    role: 'Travel Mini Atomizer',
    img: '/images/products/vaurel-aura-velvet-gold-edp-10ml.jpg',
    sprays: '~120 Fine Sprays',
    price: 'From ₹499',
    mrp: '₹699',
    desc: 'Slim handbag and pocket cylinder ideal for sampling, carry-on travel, and reapplying on the move.',
  },
  {
    size: '50ml',
    role: 'Signature Everyday Flacon',
    img: '/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg',
    sprays: '~650 Fine Sprays',
    price: '₹999 Standard EDP',
    mrp: '₹1,050',
    desc: 'Thick optical glass vanity centerpiece engineered with an internal dip-tube and weighted cap for daily rituals.',
  },
  {
    size: '100ml',
    role: 'Grand Reserve Statement Bottle',
    img: '/images/products/vaurel-aura-velvet-gold-edp-100ml.jpg',
    sprays: '~1,300 Fine Sprays',
    price: '₹1,999 Standard EDP',
    mrp: '₹2,000',
    desc: 'Architectural full-pour decanter offering the lowest cost per spray for your signature daily scent.',
  },
];

export default function HomePage() {
  const [catalog, setCatalog] = useState({
    products: [],
    categories: [],
    scentFamilies: [],
    banners: [],
    coupons: [],
    approvedReviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchStorefrontCatalog().then((res) => {
      setCatalog(res);
      setLoading(false);
    });
  }, []);

  const heroBanner = catalog.banners.find((b) => b.placement === 'hero');

  const sprayProducts = useMemo(
    () =>
      (catalog.products || []).filter((p) => {
        const fmt = `${p.format || p.fragrance_type || ''}`.toLowerCase();
        return !fmt.includes('balm') && !fmt.includes('solid') && !fmt.includes('roll');
      }),
    [catalog.products]
  );

  const balmProducts = useMemo(
    () =>
      (catalog.products || []).filter((p) => {
        const fmt = `${p.format || p.fragrance_type || ''}`.toLowerCase();
        return fmt.includes('balm') || fmt.includes('solid');
      }),
    [catalog.products]
  );

  const rollOnProducts = useMemo(
    () =>
      (catalog.products || []).filter((p) => {
        const fmt = `${p.format || p.fragrance_type || ''}`.toLowerCase();
        return fmt.includes('roll');
      }),
    [catalog.products]
  );

  const filteredShowcase = useMemo(() => {
    const list = sprayProducts;
    if (activeTab === 'all') return list.slice(0, 8);
    if (activeTab === 'best-sellers') {
      return list.filter((p) => p.is_bestseller || p.category?.slug === 'best-sellers').slice(0, 8);
    }
    if (activeTab === 'new-launches') {
      return list.filter((p) => p.category?.slug === 'new-launches').slice(0, 8);
    }
    if (activeTab === 'reserve') {
      return list.filter((p) => p.is_limited_edition || p.scent_families?.slug === 'luxe').slice(0, 8);
    }
    return list.filter((p) => p.scent_families?.slug === activeTab).slice(0, 8);
  }, [sprayProducts, activeTab]);

  function handleCopyCoupon(code) {
    navigator.clipboard?.writeText(code).catch(() => null);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  }

  return (
    <div className="bg-ivory-surface text-ink-primary transition-colors duration-300">
      {/* 1. Split Editorial Hero + Multi-Bottle Triptych */}
      <section className="relative overflow-hidden border-b border-border-light bg-gradient-to-br from-ivory via-ivory-surface to-ivory-sand/60">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-12 lg:py-16">
          <div className="order-2 space-y-6 lg:order-1 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/90 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-hover shadow-sm">
              <Sparkles className="h-3 w-3 shrink-0" /> VAUREL AURA · WEAR YOUR AURA · Udupi, Karnataka
            </div>

            <h1 className="font-serif text-4xl font-normal leading-[1.02] tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
              {heroBanner?.title || (
                <>
                  Signature Scents,{' '}
                  <span className="italic text-gold-hover">Crafted to Linger.</span>
                </>
              )}
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
              {heroBanner?.subtitle ||
                'Fine Eau de Parfum Sprays (10ml, 50ml, 100ml), alcohol-free Solid Perfume Balms (10g–20g), and concentrated Oil Roll-Ons (6ml–12ml) crafted in Udupi, Karnataka.'}
            </p>

            {/* Quick Format & Price Strip */}
            <div className="grid max-w-md grid-cols-3 gap-2.5 pt-1">
              {[
                { size: 'Sprays', price: 'From ₹499', sub: '10ml · 50ml · 100ml', to: '/perfume-sprays' },
                { size: 'Balms', price: 'From ₹499', sub: '10g · 15g · 20g', to: '/perfume-balms' },
                { size: 'Roll-Ons', price: 'From ₹399', sub: '6ml · 10ml · 12ml', to: '/roll-on-perfumes' },
              ].map((tier) => (
                <Link
                  key={tier.size}
                  to={tier.to}
                  className="luxury-transition rounded-xl border border-border-light bg-white/95 px-3 py-2.5 text-center shadow-sm hover:border-gold"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-hover">
                    {tier.size}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-ink-primary">{tier.price}</p>
                  <p className="text-[9px] text-ink-muted">{tier.sub}</p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={heroBanner?.cta_link || '/category/best-sellers'}
                className="luxury-transition inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-obsidian-cta px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-md hover:bg-obsidian hover:shadow-lg"
              >
                {heroBanner?.cta_text || 'Shop Best Sellers'}{' '}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/shop"
                className="luxury-transition inline-flex min-h-[46px] items-center justify-center rounded-full border border-border-light bg-white px-7 text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary hover:border-obsidian dark:hover:border-gold"
              >
                Explore Collections
              </Link>
            </div>
          </div>

          {/* Right Curated 3-Bottle Triptych */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <Link
                to="/product/vaurel-aura-velvet-gold-edp"
                className="group luxury-transition relative col-span-8 overflow-hidden rounded-2xl border border-border-light bg-ivory shadow-[0_24px_48px_-24px_rgba(23,22,21,0.2)] hover:border-gold"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <ProductImage
                    src={
                      heroBanner?.image_url ||
                      '/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg'
                    }
                    fallbackSrc="/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg"
                    productName="VAUREL AURA Velvet Gold Eau de Parfum"
                    disableScaling
                    frameClassName="h-full w-full"
                    className="luxury-transition group-hover:scale-[1.02]"
                  />
                </div>
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-col items-start gap-1.5 rounded-xl border border-border-light bg-ivory-surface/95 p-2.5 backdrop-blur-md shadow-sm sm:bottom-4 sm:left-4 sm:right-4 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-gold-hover sm:text-[10px] sm:tracking-[0.14em]">
                      Bestseller · Velvet Collection
                    </p>
                    <p className="font-serif text-sm font-medium text-ink-primary sm:text-lg">
                      VAUREL AURA Velvet Gold
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-obsidian-cta px-2.5 py-1 text-[10px] font-semibold text-white sm:px-3 sm:py-1.5 sm:text-[11px]">
                    ₹499 – ₹1,999
                  </span>
                </div>
              </Link>

              <div className="col-span-4 flex flex-col gap-3 sm:gap-4">
                <Link
                  to="/perfume-balms"
                  className="group luxury-transition relative flex-1 overflow-hidden rounded-2xl border border-border-light bg-ivory shadow-md hover:border-gold"
                >
                  <ProductImage
                    src="/images/products/vaurel-aura-velvet-amber-solid-balm-15g.jpg"
                    fallbackSrc="/images/products/vaurel-aura-velvet-amber-solid-balm-15g.jpg"
                    productName="VAUREL AURA Velvet Amber Solid Balm"
                    variant="light"
                    disableScaling
                    frameClassName="h-full w-full"
                    className="luxury-transition group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full border border-border-light bg-ivory-surface/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-primary shadow-sm">
                    Solid Balm · 15g
                  </span>
                </Link>

                <Link
                  to="/roll-on-perfumes"
                  className="group luxury-transition relative flex-1 overflow-hidden rounded-2xl border border-border-light bg-ivory shadow-md hover:border-gold"
                >
                  <ProductImage
                    src="/images/products/vaurel-aura-blooming-rose-roll-on-10ml.jpg"
                    fallbackSrc="/images/products/vaurel-aura-blooming-rose-roll-on-10ml.jpg"
                    productName="VAUREL AURA Blooming Rose Roll-On"
                    variant="light"
                    disableScaling
                    frameClassName="h-full w-full"
                    className="luxury-transition group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full border border-border-light bg-ivory-surface/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-primary shadow-sm">
                    Roll-On · 10ml
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four-Pillar Service & Policy Strip (matching 00:07) */}
      <section className="border-b border-border-light bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-border-light sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { icon: Truck, title: 'Free Delivery Above ₹999', sub: 'Flat ₹79 otherwise · Karnataka Express' },
            { icon: Droplets, title: '10ml · 50ml · 100ml', sub: 'Travel atomizers to reserve flacons' },
            { icon: ShieldCheck, title: 'Authentic Craft · HSN 3303', sub: 'Free COD (> ₹1,000) & Razorpay UPI' },
            { icon: RotateCcw, title: '7-Day Sealed Returns', sub: 'Applies to unopened bottles' },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-start gap-3 px-4 py-5 sm:px-6">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-hover">
                <Icon className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-primary">{title}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Circular Shop by Category Tiles (matching 00:08-00:09) */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex items-end justify-between border-b border-border-light pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
              Curated Fragrance Wardrobe
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-primary underline underline-offset-4 hover:text-gold-hover"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 sm:gap-5">
          {CATEGORY_SHOWCASE_TILES.map((tile) => (
            <Link
              key={tile.label}
              to={tile.to}
              className="group flex flex-col items-center text-center"
            >
              <div className="luxury-transition aspect-[4/5] w-full overflow-hidden rounded-card border border-border-light bg-white p-1.5 shadow-card group-hover:border-gold group-hover:shadow-card-hover">
                <ProductImage
                  src={tile.img}
                  productName={tile.label}
                  disableScaling
                  frameClassName="h-full w-full bg-white"
                  className="luxury-transition group-hover:scale-[1.02]"
                />
              </div>
              <span className="mt-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-primary group-hover:text-gold-hover">
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. VAUREL AURA Signatures Tabbed Grid */}
      <section className="border-t border-border-light bg-ivory/70">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
          <div className="mb-8 space-y-4 border-b border-border-light pb-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
                  Signature Eau de Parfum · 10ml · 50ml · 100ml
                </p>
                <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  Fine Perfume Sprays
                </h2>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-gold-hover underline underline-offset-4 hover:text-ink-primary"
              >
                Explore Shop <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                ['all', 'All Signatures'],
                ['best-sellers', 'Best Sellers'],
                ['new-launches', 'New Launches'],
                ['noir', 'Noir'],
                ['gold', 'Gold'],
                ['bloom', 'Bloom'],
                ['fresh', 'Fresh'],
                ['oud', 'Oud'],
                ['velvet', 'Velvet'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`luxury-transition cursor-pointer rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                    activeTab === key
                      ? 'bg-obsidian text-white dark:border dark:border-gold dark:text-gold'
                      : 'border border-border-light bg-white text-ink-primary hover:border-gold'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-card border border-border-light bg-white"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                {filteredShowcase.map((product) => (
                  <ProductCard key={product.id} product={product} variant="light" />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  to="/perfume-sprays"
                  className="luxury-transition inline-flex min-h-[48px] items-center gap-2 rounded-full border border-obsidian dark:border-gold/60 bg-white px-8 text-xs font-semibold uppercase tracking-[0.15em] text-ink-primary hover:bg-obsidian hover:text-white"
                >
                  View All {sprayProducts.length} Fine Perfume Sprays
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 4B. Dedicated Alcohol-Free Solid Perfume Balms (10g – 20g) */}
      {balmProducts.length > 0 ? (
        <section className="border-t border-border-light bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border-light pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
                  Alcohol-Free Skin-Melt Compacts · 10g · 15g · 20g
                </p>
                <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  Solid Perfume Balms
                </h2>
              </div>
              <Link
                to="/perfume-balms"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-primary underline underline-offset-4 hover:text-gold-hover"
              >
                Shop All {balmProducts.length} Balms <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {balmProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} variant="light" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4C. Dedicated Roll-On Perfumes (6ml – 12ml) */}
      {rollOnProducts.length > 0 ? (
        <section className="border-t border-border-light bg-ivory">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border-light pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
                  Concentrated Pulse-Point Oil Rollers · 6ml · 10ml · 12ml
                </p>
                <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  Roll-On Perfumes
                </h2>
              </div>
              <Link
                to="/roll-on-perfumes"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-primary underline underline-offset-4 hover:text-gold-hover"
              >
                Shop All {rollOnProducts.length} Roll-Ons <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {rollOnProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} variant="light" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Olfactory Moods 4-Column Cards (matching 00:14-00:15) */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border-light pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
              Curated Scent Families
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
              Olfactory Moods
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {catalog.scentFamilies.map((sf) => (
              <Link
                key={sf.slug}
                to={`/collection/${sf.slug}`}
                className="rounded-full border border-border-light bg-ivory px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-secondary hover:border-gold hover:text-ink-primary"
              >
                {sf.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OLFACTORY_MOOD_CARDS.map((col) => (
            <Link
              key={col.slug}
              to={`/collection/${col.slug}`}
              className="group luxury-transition relative flex flex-col overflow-hidden rounded-2xl border border-border-light bg-ivory-sand/50 shadow-sm hover:-translate-y-0.5 hover:border-gold hover:shadow-lg"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-ivory">
                <ProductImage
                  src={col.img}
                  productName={`${col.name} Collection`}
                  disableScaling
                  frameClassName="h-full w-full"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl font-medium text-ink-primary">
                      {col.name}
                    </span>
                    <span
                      className="h-3 w-3 rounded-full border border-border-light"
                      style={{ backgroundColor: col.accent }}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-hover">
                    {col.tagline}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {col.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-primary group-hover:text-gold-hover">
                  Discover {col.name} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. The Art of Sizing (matching 00:16-00:18) */}
      <section className="border-y border-border-light bg-ivory-sand/65">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border-light pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-hover">
                Uniform Studio Architecture Across Every Format
              </p>
              <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                The Art of Sizing
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ink-secondary">
              Every VAUREL AURA signature fragrance is bottled across three calibrated proportions on
              our atelier plinth—from pocket discovery to reserve statement flacons.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {ART_OF_SIZING.map((tier) => (
              <Link
                key={tier.size}
                to={`/shop?size=${encodeURIComponent(tier.size)}`}
                className="group luxury-transition flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white hover:-translate-y-0.5 hover:border-gold hover:shadow-lg"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-white">
                  <ProductImage
                    src={tier.img}
                    productName={`VAUREL AURA ${tier.size}`}
                    frameClassName="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-gold/50 bg-ivory px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-hover">
                        {tier.size}
                      </span>
                      <span className="text-[11px] font-medium text-ink-secondary">
                        {tier.sprays}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-medium text-ink-primary">
                      {tier.role}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {tier.desc}
                    </p>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between border-t border-border-light pt-3 tabular-nums">
                    <div>
                      <span className="text-sm font-bold text-ink-primary">{tier.price}</span>{' '}
                      <span className="text-xs text-ink-muted line-through">{tier.mrp}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gold-hover group-hover:text-ink-primary">
                      Shop {tier.size} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Creative Brand Intro + Three-Tier Note Architecture Split (matching 00:19-00:20) */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 space-y-12">
        <div className="grid overflow-hidden rounded-2xl border border-border-light bg-[#141210] text-white shadow-xl lg:grid-cols-12">
          <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-7">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <img
                  src="/logo.png"
                  alt="VAUREL AURA Emblem"
                  className="h-9 w-9 object-contain"
                />
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                  House of VAUREL AURA · Wear Your Aura · Udupi, Karnataka
                </p>
              </div>
              <h2 className="mt-2 font-serif text-3xl font-normal leading-tight text-white sm:text-4xl">
                Three-Tier Note Architecture Built for Indian Climates.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-gold-soft/85">
                Crafted in Udupi across Fine Sprays, Solid Balms &amp; Roll-Ons — bright botanical
                top notes anchored over deep Indian resins with 18% GST transparency.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    tier: 'Top Notes',
                    time: '0 – 15 Mins',
                    desc: 'Bergamot, saffron threads, chilled mint & crisp botanical sparkle.',
                  },
                  {
                    tier: 'Heart Notes',
                    time: '2 – 4 Hours',
                    desc: 'Damask rose, white jasmine sambac, iris butter & spiced peony.',
                  },
                  {
                    tier: 'Base Notes',
                    time: '8 – 12+ Hours',
                    desc: 'Aged Mysore sandalwood, velvet ambergris, dark oud & vanilla.',
                  },
                ].map((stage) => (
                  <div
                    key={stage.tier}
                    className="rounded-xl border border-white/15 bg-white/5 p-4 text-xs"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gold">
                      {stage.tier}
                    </p>
                    <p className="mt-0.5 font-medium text-white">{stage.time}</p>
                    <p className="mt-1.5 leading-relaxed text-gold-soft/75">
                      {stage.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/category/gift-sets"
                className="luxury-transition inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold px-7 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian hover:bg-gold-soft"
              >
                Explore Gift Sets &amp; Duos <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/aura-quiz"
                className="luxury-transition inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 px-7 text-xs font-medium uppercase tracking-[0.14em] text-white hover:border-white"
              >
                Find Your Aura Quiz
              </Link>
            </div>
          </div>

          <div className="bg-white p-4 lg:col-span-5 flex items-center justify-center">
            <ProductImage
              src="/images/products/vaurel-aura-noir-gold-aura-duo-set-2x50ml.jpg"
              productName="VAUREL AURA Noir & Gold Aura Duo"
              disableScaling
              frameClassName="!h-full !aspect-auto"
            />
          </div>
        </div>

        {/* 8. Interactive Olfactory Concierge Banner + Dual Promo Split */}
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-gold/35 bg-ivory-sand/60 px-7 py-6 sm:px-10">
          <div className="max-w-xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
              Interactive Olfactory Concierge
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal text-ink-primary sm:text-3xl">
              Not sure which VAUREL AURA bottle matches your mood?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Take our 4-step Find Your Aura Quiz to unlock your personal fragrance pairing and
              shareable Aura Card.
            </p>
          </div>
          <Link
            to="/aura-quiz"
            className="luxury-transition inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-obsidian px-7 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-gold hover:text-obsidian"
          >
            Find Your Aura <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid overflow-hidden rounded-2xl bg-obsidian text-ivory shadow-lg sm:grid-cols-12">
            <div className="flex flex-col justify-between p-7 sm:col-span-7 sm:p-9">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                  Evening Edit
                </p>
                <h3 className="mt-2 font-serif text-3xl font-normal text-white">
                  Noir &amp; Smoked Oud Reserve
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gold-soft/80">
                  Deep black cardamom, smoked cedar, and velvety aged Assam oud crafted for
                  unforgettable nights.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/collection/noir"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold px-6 text-xs font-medium uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-gold hover:text-obsidian"
                >
                  Shop Noir Collection
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center bg-white p-3 sm:col-span-5">
              <ProductImage
                src="/images/products/vaurel-aura-smoked-oud-leather-edp-100ml.jpg"
                productName="VAUREL AURA Smoked Oud"
                disableScaling
                frameClassName="!h-full !aspect-auto"
              />
            </div>
          </div>

          <div className="grid overflow-hidden rounded-2xl border border-border-light bg-[#F3E5DE]/65 text-ink-primary shadow-sm sm:grid-cols-12">
            <div className="flex flex-col justify-between p-7 sm:col-span-7 sm:p-9">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-hover">
                  Gifting &amp; Discovery
                </p>
                <h3 className="mt-2 font-serif text-3xl font-normal text-ink-primary">
                  Discovery Mini Gift Sets
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  Try signature scents in pocket-sized 10 ml atomizers before choosing your full 50 ml
                  or 100 ml flacon.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/category/gift-sets"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-obsidian px-6 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-gold hover:text-obsidian"
                >
                  Shop Gift Sets
                </Link>
              </div>
            </div>
            <div className="bg-white p-2 sm:col-span-5">
              <ProductImage
                src="/images/products/vaurel-aura-discovery-mini-gift-set-3x10ml.jpg"
                productName="VAUREL AURA Discovery Mini Trio"
                disableScaling
                frameClassName="!h-full !aspect-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Active Storefront Offer & Authentic Reviews / House Promises */}
      <section className="border-t border-border-light bg-ivory-sand/40 py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(catalog.coupons.length > 0
              ? catalog.coupons
              : [
                  {
                    code: 'AURA15',
                    description: '15% OFF your first VAUREL AURA fragrance order.',
                    discount_type: 'percentage',
                    discount_value: 15,
                    min_order_value_inr: 499,
                  },
                ]
            ).map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between rounded-xl border border-dashed border-gold bg-ivory-surface p-4"
              >
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-sm font-bold text-ink-primary">
                    <Tag className="h-3.5 w-3.5 text-gold-hover" /> {c.code}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">{c.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(c.code)}
                  className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-btn border border-border-light bg-ivory px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-primary hover:border-gold"
                >
                  {copiedCode === c.code ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-semantic-success" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          {catalog.approvedReviews && catalog.approvedReviews.length > 0 ? (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow-luxury text-gold-hover">Verified Patron Reviews</p>
                  <h2 className="mt-1 font-serif text-3xl font-medium">
                    Recent Impressions
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="text-xs font-semibold uppercase tracking-wider text-gold-hover hover:text-ink-primary"
                >
                  Explore Fragrances →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {catalog.approvedReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between rounded-card border border-border-light bg-ivory-surface p-6 shadow-sm"
                  >
                    <div>
                      <div className="mb-2 flex items-center gap-0.5 text-gold-star">
                        {Array.from({ length: Number(rev.rating || 5) }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      {rev.title ? (
                        <p className="font-serif text-lg font-medium text-ink-primary">
                          {rev.title}
                        </p>
                      ) : null}
                      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                        “{rev.comment}”
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border-light pt-3 text-xs">
                      <span className="font-semibold text-ink-primary">
                        {rev.profiles?.full_name || 'Verified Patron'}
                      </span>
                      {rev.product?.slug ? (
                        <Link
                          to={`/product/${rev.product.slug}`}
                          className="text-gold-hover hover:underline"
                        >
                          {rev.product.name}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow-luxury text-gold-hover">The VAUREL AURA Standard</p>
                  <h2 className="mt-1 font-serif text-3xl font-medium">
                    Crafted in Udupi · Delivered Pan-India
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="text-xs font-semibold uppercase tracking-wider text-gold-hover hover:text-ink-primary"
                >
                  Explore &amp; Review Scents →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {HOUSE_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="flex flex-col justify-between rounded-card border border-border-light bg-ivory-surface p-6 shadow-sm"
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-hover">
                        {pillar.meta}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-medium text-ink-primary">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
