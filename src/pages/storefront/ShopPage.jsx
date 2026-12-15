import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { BOTTLE_SIZES, FRAGRANCE_TYPES } from '../../config/constants';
import {
  fetchStorefrontCatalog,
  getApprovedRatingStats,
  getDefaultVariant,
} from '../../services/storefrontService';
import ProductCard from '../../components/common/ProductCard';

const FORMAT_DISPLAY_LABELS = {
  EDP: 'Eau de Parfum (EDP)',
  EDT: 'Eau de Toilette (EDT)',
  Parfum: 'Extrait de Parfum',
  Attar: 'Attar / Perfume Oil',
  'Roll-On': 'Roll-On Perfume',
  'Body Mist': 'Body Mist',
  'Hair Mist': 'Hair Mist',
  'Body Spray': 'Body Spray',
  Solid: 'Solid Perfume Balm',
  Discovery: 'Discovery Mini Set',
  'Discovery Set': 'Discovery Mini Set',
  'Gift Box': 'Curated Gift Box',
};

const PRICE_RANGES = [
  { key: 'all', label: 'All Prices' },
  { key: 'under999', label: 'Under ₹999' },
  { key: '1000-1999', label: '₹1,000 – ₹1,999' },
  { key: '2000-2999', label: '₹2,000 – ₹2,999' },
  { key: '3000+', label: '₹3,000 & Above' },
];

export default function ShopPage({ mode = 'shop' }) {
  const { slug: routeSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const routeCategorySlug = mode === 'collection' ? undefined : routeSlug;
  const routeCollectionSlug = mode === 'collection' ? routeSlug : undefined;

  const [catalog, setCatalog] = useState({
    products: [],
    categories: [],
    scentFamilies: [],
  });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    routeCategorySlug || searchParams.get('category') || 'all'
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [selectedFamily, setSelectedFamily] = useState(
    routeCollectionSlug || searchParams.get('family') || 'all'
  );
  const defaultModeFormat =
    mode === 'sprays'
      ? 'EDP'
      : mode === 'balms'
        ? 'Solid'
        : mode === 'rollons'
          ? 'Roll-On'
          : null;

  const [selectedFormat, setSelectedFormat] = useState(
    defaultModeFormat || searchParams.get('format') || 'all'
  );
  const [selectedSize, setSelectedSize] = useState(
    searchParams.get('size') || 'all'
  );
  const [priceRange, setPriceRange] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(
      routeCategorySlug || searchParams.get('category') || 'all'
    );
    setSelectedFamily(
      routeCollectionSlug || searchParams.get('family') || 'all'
    );
    setSelectedFormat(defaultModeFormat || searchParams.get('format') || 'all');
    setSelectedSize(searchParams.get('size') || 'all');
    setSelectedSubcategory('all');
  }, [routeCategorySlug, routeCollectionSlug, defaultModeFormat, searchParams]);

  useEffect(() => {
    setLoading(true);
    fetchStorefrontCatalog().then((res) => {
      setCatalog(res);
      setLoading(false);
    });
  }, []);

  const parentCategories = catalog.categories.filter((c) => !c.parent_id);
  const activeParent = parentCategories.find((c) => c.slug === selectedCategory);
  const subcategories = activeParent
    ? catalog.categories.filter((c) => c.parent_id === activeParent.id)
    : [];

  function resetFilters() {
    setQuery('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSelectedFamily('all');
    setSelectedFormat('all');
    setSelectedSize('all');
    setPriceRange('all');
    setInStockOnly(false);
    setSearchParams({});
  }

  const matchesNonCategoryFilters = useMemo(() => {
    return catalog.products.filter((p) => {
      const q = query.trim().toLowerCase();
      if (q) {
        const hay = `${p.name} ${p.subtitle || ''} ${p.description || ''} ${p.top_notes || ''} ${p.heart_notes || ''} ${p.base_notes || ''} ${p.fragrance_type || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedFamily !== 'all' && p.scent_families?.slug !== selectedFamily) {
        return false;
      }

      if (selectedFormat !== 'all') {
        const prodFmt = String(p.fragrance_type || p.format || '').toLowerCase();
        const target = selectedFormat.toLowerCase();
        if (target === 'balm' || target === 'solid' || target === 'solid perfume balm') {
          if (!prodFmt.includes('solid') && !prodFmt.includes('balm')) return false;
        } else if (target === 'roll-on' || target === 'rollon' || target === 'roll-on perfume') {
          if (!prodFmt.includes('roll') && !prodFmt.includes('attar')) return false;
        } else if (target === 'spray' || target === 'edp') {
          if (!prodFmt.includes('edp') && !prodFmt.includes('edt') && !prodFmt.includes('parfum')) return false;
        } else if (prodFmt !== target) {
          return false;
        }
      }

      const variants = (p.product_variants || []).filter(
        (v) => v.is_active !== false
      );
      if (selectedSize !== 'all') {
        const hasSize = variants.some(
          (v) => v.size_label.toLowerCase() === selectedSize.toLowerCase()
        );
        if (!hasSize) return false;
      }

      if (inStockOnly) {
        const hasStock = variants.some((v) => Number(v.stock_qty) > 0);
        if (!hasStock) return false;
      }

      const defVar = getDefaultVariant(p);
      const price = Number(defVar?.selling_price_inr || 0);
      if (priceRange === 'under999' && price >= 1000) return false;
      if (priceRange === '1000-1999' && (price < 1000 || price > 1999))
        return false;
      if (priceRange === '2000-2999' && (price < 2000 || price > 2999))
        return false;
      if (priceRange === '3000+' && price < 3000) return false;
      return true;
    });
  }, [
    catalog.products,
    query,
    selectedFamily,
    selectedFormat,
    selectedSize,
    priceRange,
    inStockOnly,
  ]);

  const filteredProducts = useMemo(() => {
    const list = matchesNonCategoryFilters.filter((p) => {
      if (selectedCategory !== 'all') {
        if (p.category?.slug !== selectedCategory) {
          return false;
        }
      }

      if (selectedSubcategory !== 'all') {
        if (p.subcategory?.slug !== selectedSubcategory) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const pa = Number(getDefaultVariant(a)?.selling_price_inr || 0);
      const pb = Number(getDefaultVariant(b)?.selling_price_inr || 0);
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      if (sortBy === 'savings') {
        const va = getDefaultVariant(a);
        const vb = getDefaultVariant(b);
        const sa = Math.max(0, Number(va?.mrp_inr || 0) - Number(va?.selling_price_inr || 0));
        const sb = Math.max(0, Number(vb?.mrp_inr || 0) - Number(vb?.selling_price_inr || 0));
        return sb - sa;
      }
      if (sortBy === 'rating') {
        return (
          getApprovedRatingStats(b).average - getApprovedRatingStats(a).average
        );
      }
      if (sortBy === 'newest') {
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      }
      if (sortBy === 'bestseller') {
        return (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0);
      }
      return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    });
  }, [
    matchesNonCategoryFilters,
    selectedCategory,
    selectedSubcategory,
    sortBy,
  ]);

  const filterSidebar = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-medium">Refine Scents</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-gold-hover hover:underline"
        >
          Reset
        </button>
      </div>

      {/* In Stock Toggle */}
      <label className="flex items-center justify-between rounded-btn border border-border-light bg-ivory p-2.5 text-xs font-semibold cursor-pointer">
        <span>In-Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[#C9A66B]"
        />
      </label>

      {/* Category */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Category
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedSubcategory('all');
            }}
            className={`flex w-full items-center justify-between text-left text-xs py-1 ${
              selectedCategory === 'all'
                ? 'font-bold text-gold-hover'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <span>All Categories</span>
            <span className="text-[11px] tabular-nums text-ink-muted">
              {matchesNonCategoryFilters.length}
            </span>
          </button>
          {parentCategories.map((c) => {
            const catCount = matchesNonCategoryFilters.filter(
              (p) => p.category?.slug === c.slug
            ).length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(c.slug);
                  setSelectedSubcategory('all');
                }}
                className={`flex w-full items-center justify-between text-left text-xs py-1 ${
                  selectedCategory === c.slug
                    ? 'font-bold text-gold-hover'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <span>{c.name}</span>
                <span className="text-[11px] text-ink-muted">{catCount}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subcategories.length > 0 ? (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Subcategory
          </p>
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            className="h-9 w-full rounded-btn border border-border-light bg-ivory-surface px-2.5 text-xs"
          >
            <option value="all">All Subcategories</option>
            {subcategories.map((sc) => (
              <option key={sc.id} value={sc.slug}>
                {sc.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Scent Family */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Scent Family
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedFamily('all')}
            className={`rounded-btn px-2.5 py-1 text-xs ${
              selectedFamily === 'all'
                ? 'bg-obsidian text-gold'
                : 'border border-border-light bg-ivory-surface text-ink-secondary'
            }`}
          >
            All
          </button>
          {catalog.scentFamilies.map((sf) => (
            <button
              key={sf.id}
              type="button"
              onClick={() => setSelectedFamily(sf.slug)}
              className={`rounded-btn px-2.5 py-1 text-xs ${
                selectedFamily === sf.slug
                  ? 'bg-obsidian text-gold'
                  : 'border border-border-light bg-ivory-surface text-ink-secondary'
              }`}
            >
              {sf.name}
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Format
        </p>
        <select
          value={selectedFormat}
          onChange={(e) => setSelectedFormat(e.target.value)}
          className="h-9 w-full rounded-btn border border-border-light bg-ivory-surface px-2.5 text-xs"
        >
          <option value="all">All Formats</option>
          {FRAGRANCE_TYPES.map((f) => (
            <option key={f} value={f}>
              {FORMAT_DISPLAY_LABELS[f] || f}
            </option>
          ))}
        </select>
      </div>

      {/* Size */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Bottle Size
        </p>
        <select
          value={selectedSize}
          onChange={(e) => setSelectedSize(e.target.value)}
          className="h-9 w-full rounded-btn border border-border-light bg-ivory-surface px-2.5 text-xs"
        >
          <option value="all">All Sizes</option>
          {BOTTLE_SIZES.map((sz) => (
            <option key={sz} value={sz}>
              {sz}
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Price (INR)
        </p>
        <div className="space-y-1">
          {PRICE_RANGES.map((pr) => (
            <button
              key={pr.key}
              type="button"
              onClick={() => setPriceRange(pr.key)}
              className={`block w-full text-left text-xs py-1 ${
                priceRange === pr.key
                  ? 'font-bold text-gold-hover'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-ivory py-10 md:py-14">
      <div className="container-luxury">
        <div className="mb-8 border-b border-border-light pb-6">
          <p className="eyebrow-luxury text-gold-hover">
            VAUREL AURA Collection
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium md:text-5xl">
            {query.trim()
              ? `Search: “${query.trim()}”`
              : mode === 'balms'
                ? 'Solid Perfume'
                : mode === 'rollons'
                  ? 'Roll-On'
                  : mode === 'sprays'
                    ? 'Perfume'
                    : activeParent
                      ? activeParent.name
                      : selectedFamily !== 'all'
                        ? `${catalog.scentFamilies.find((s) => s.slug === selectedFamily)?.name || selectedFamily}`
                        : 'All Fragrances'}{' '}
            {!query.trim() && !activeParent && selectedFamily === 'all' ? (
              <span className="italic text-gold-hover">
                {mode === 'balms'
                  ? 'Balms'
                  : mode === 'rollons'
                    ? 'Perfumes'
                    : mode === 'sprays'
                      ? 'Sprays'
                      : 'Collection'}
              </span>
            ) : null}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            {mode === 'balms'
              ? 'Alcohol-free botanical solid perfume compacts in 10g, 15g, and 20g metallic finishes.'
              : mode === 'rollons'
                ? 'Concentrated skin-warming perfume oils in 6ml, 10ml, and 12ml glass rollers.'
                : mode === 'sprays'
                  ? 'Handcrafted Eau de Parfum & fine sprays across 10ml, 50ml, and 100ml flacons.'
                  : activeParent?.description ||
                    `Explore the complete VAUREL AURA wardrobe (${catalog.products.length} creations) across Perfume Sprays, Solid Balms, Roll-Ons & Gift Sets.`}
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="btn-outline-dark !h-10 !px-4 lg:hidden gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes, oud, rose, noir..."
                className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs text-ink-muted">
              Showing {filteredProducts.length} in-stock fragrances
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-btn border border-border-light bg-ivory-surface px-3 text-xs font-semibold uppercase tracking-[0.06em]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bestseller">Sort: Bestsellers</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="savings">Highest Savings</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-card border border-border-light bg-ivory-surface p-5 shadow-card">
              {filterSidebar}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="aspect-[4/5] animate-pulse rounded-card bg-ivory-sand"
                  />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-card border border-border-light bg-ivory-surface p-12 text-center space-y-3">
                <p className="font-serif text-2xl">No fragrances match</p>
                <p className="text-sm text-ink-secondary">
                  Try clearing your active scent family, size, or price filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-obsidian"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-3 lg:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant="light"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 flex items-end bg-obsidian/65 backdrop-blur-sm lg:hidden">
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-floating bg-ivory p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border-light pb-3">
              <span className="font-serif text-xl font-medium">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-gold mt-6 w-full"
            >
              Show {filteredProducts.length} Fragrances
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
