import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { BRAND } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  fetchStorefrontCatalog,
  getDefaultVariant,
  getPrimaryImage,
} from '../../services/storefrontService';
import { formatINR } from '../../utils/formatters';
import ProductImage from '../common/ProductImage';
import CartDrawer from '../storefront/CartDrawer';

const FORMAT_NAV_ITEMS = [
  {
    label: 'Fine Perfume Sprays (EDP / EDT / Parfum)',
    desc: '10ml travel atomizers, 50ml everyday & 100ml reserve flacons',
    to: '/perfume-sprays',
  },
  {
    label: 'Solid Perfume Balms',
    desc: 'Alcohol-free botanical compacts in 10g, 15g & 20g',
    to: '/perfume-balms',
  },
  {
    label: 'Roll-On Perfumes & Attars',
    desc: 'Concentrated oil rollers in 6ml, 10ml & 12ml',
    to: '/roll-on-perfumes',
  },
  {
    label: 'Discovery Mini Sets',
    desc: '3 × 10 ml explorer & vault wardrobes',
    to: '/category/discovery-miniatures',
  },
  {
    label: 'Curated Gift Boxes',
    desc: '2 × 50 ml & 5 × 10 ml coffret editions',
    to: '/category/gift-sets',
  },
];

const COLLECTION_SWATCHES = {
  noir: '#18181B',
  gold: '#C9A86A',
  bloom: '#D8A2AE',
  fresh: '#7BB6CE',
  oud: '#5C3A21',
  velvet: '#8E6D46',
  musk: '#DDD5C7',
  luxe: '#B59052',
  aura: '#E6D3B3',
};

export default function StoreLayout() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { itemCount, openDrawer } = useCart();
  const { wishlistIds } = useWishlist();
  const settings = useStoreSettings();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [formatsOpen, setFormatsOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [catalog, setCatalog] = useState({ products: [], scentFamilies: [] });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    fetchStorefrontCatalog().then((res) => {
      setCatalog({
        products: res.products || [],
        scentFamilies: res.scentFamilies || [],
      });
    });
  }, []);

  const announcements = useMemo(
    () => [
      `Discover 10ml Minis, 50ml & 100ml Flacons · Complimentary Pan-India Delivery above ₹${settings.free_shipping_threshold}`,
      'Curated Gifting & Complimentary 2 ml Discovery Sample Vial on Orders Above ₹1,499',
      'VAUREL AURA · WEAR YOUR AURA · 15% Off First Order with Code: AURA15',
    ],
    [settings.free_shipping_threshold]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((idx) => (idx + 1) % announcements.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setFormatsOpen(false);
        setCollectionsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return (catalog.products || []).slice(0, 4);
    return (catalog.products || [])
      .filter((p) => {
        const hay = `${p.name} ${p.shortDescription || ''} ${p.scentFamily || ''} ${p.category?.name || ''} ${p.top_notes || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);
  }, [searchQuery, catalog.products]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  async function handleNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    if (!isSupabaseConfigured) {
      setNewsletterMsg('Welcome to VAUREL AURA. Enjoy 15% OFF with code AURA15.');
      setNewsletterEmail('');
      return;
    }
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: newsletterEmail.trim().toLowerCase() });
    if (error && error.code !== '23505') {
      setNewsletterMsg(error.message);
    } else {
      setNewsletterMsg('Welcome to the Atelier. Enjoy 15% OFF with code AURA15.');
      setNewsletterEmail('');
    }
  }

  return (
    <div className="storefront-shell flex min-h-screen flex-col overflow-x-clip bg-ivory-surface text-ink-primary transition-colors duration-300">
      {/* Top Announcement Strip */}
      <div className="bg-obsidian-deep text-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 text-[11px] tracking-[0.08em] sm:px-8">
          <span className="truncate">
            {announcements[announcementIdx % announcements.length]}
          </span>
          <div className="hidden shrink-0 items-center gap-5 text-[10px] tracking-[0.14em] text-gold-soft uppercase sm:flex">
            <Link to="/shop" className="hover:text-white transition-colors">
              Shop Catalog
            </Link>
            <Link to="/track-order" className="hover:text-white transition-colors">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Editorial Navbar */}
      <header className="sticky top-0 z-40 border-b border-border-light bg-ivory-surface/95 backdrop-blur-sm transition-colors duration-300">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-1.5 px-3 sm:h-[72px] sm:gap-2 sm:px-6 xl:gap-4 xl:px-8">
          {/* Left: Mobile trigger + VAUREL AURA Logo */}
          <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-ink-primary sm:h-10 sm:w-10 lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>

            <Link to="/" className="flex min-w-0 items-center gap-2" aria-label="VAUREL AURA Home">
              <img
                src="/logo.png"
                alt="VAUREL AURA Official Crest"
                className="h-8 w-8 shrink-0 rounded object-contain bg-obsidian-deep p-0.5 sm:h-10 sm:w-10"
              />
              <div className="min-w-0">
                <span className="block truncate font-serif text-[15px] font-semibold tracking-[0.08em] text-ink-primary uppercase sm:text-2xl sm:tracking-[0.16em]">
                  {BRAND.name}
                </span>
                <span className="block truncate text-[7px] font-semibold uppercase tracking-[0.16em] text-gold-hover sm:text-[8px] sm:tracking-[0.26em]">
                  {BRAND.tagline}
                </span>
              </div>
            </Link>
          </div>

          {/* Center Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-4 2xl:gap-5"
          >
            {[
              ['Home', '/'],
              ['Shop All', '/shop'],
              ['For Her', '/category/women'],
              ['For Him', '/category/men'],
              ['Unisex', '/category/unisex'],
              ['Gift Sets', '/category/gift-sets'],
            ].map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className="whitespace-nowrap shrink-0 text-[10px] font-medium tracking-[0.06em] text-ink-primary uppercase transition-colors hover:text-gold-hover xl:text-[11px] xl:tracking-[0.13em]"
              >
                {label}
              </Link>
            ))}

            {/* Formats Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setFormatsOpen(true)}
              onMouseLeave={() => setFormatsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={formatsOpen}
                onClick={() => setFormatsOpen((v) => !v)}
                className="flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-0.5 py-2 text-[10px] font-medium tracking-[0.06em] text-ink-primary uppercase transition-colors hover:text-gold-hover xl:gap-1 xl:text-[11px] xl:tracking-[0.13em]"
              >
                Formats <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </button>

              {formatsOpen ? (
                <div className="absolute left-1/2 top-full z-40 w-80 -translate-x-1/2 rounded-btn border border-border-light bg-ivory-surface p-3 shadow-xl">
                  <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-hover">
                    Fragrance Wardrobe
                  </p>
                  <div className="space-y-1">
                    {FORMAT_NAV_ITEMS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setFormatsOpen(false)}
                        className="block rounded-btn px-2 py-2 text-xs transition-colors hover:bg-ivory"
                      >
                        <span className="font-medium text-ink-primary">{item.label}</span>
                        <p className="text-[11px] text-ink-muted">{item.desc}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Collections Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={collectionsOpen}
                onClick={() => setCollectionsOpen((v) => !v)}
                className="flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-0.5 py-2 text-[10px] font-medium tracking-[0.06em] text-ink-primary uppercase transition-colors hover:text-gold-hover xl:gap-1 xl:text-[11px] xl:tracking-[0.13em]"
              >
                Collections <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </button>

              {collectionsOpen && catalog.scentFamilies.length > 0 ? (
                <div className="absolute left-1/2 top-full z-40 w-80 -translate-x-1/2 rounded-btn border border-border-light bg-ivory-surface p-3 shadow-xl">
                  <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-hover">
                    Olfactory Signatures
                  </p>
                  <div className="grid grid-cols-1 gap-0.5 max-h-80 overflow-y-auto">
                    {catalog.scentFamilies.map((col) => (
                      <Link
                        key={col.id || col.slug}
                        to={`/collection/${col.slug}`}
                        onClick={() => setCollectionsOpen(false)}
                        className="flex items-center justify-between rounded-btn px-2 py-2 text-xs transition-colors hover:bg-ivory"
                      >
                        <div>
                          <span className="font-medium text-ink-primary">{col.name}</span>
                          {col.description ? (
                            <p className="text-[11px] text-ink-muted">{col.description}</p>
                          ) : null}
                        </div>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-border-light"
                          style={{
                            backgroundColor: COLLECTION_SWATCHES[col.slug] || '#C9A86A',
                          }}
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <Link
              to="/aura-quiz"
              className="whitespace-nowrap shrink-0 text-[10px] font-semibold tracking-[0.06em] text-gold-hover uppercase transition-colors hover:text-ink-primary xl:text-[11px] xl:tracking-[0.13em]"
            >
              Aura Quiz
            </Link>
          </nav>

          {/* Right Utility Actions (compact 3 icons on <640px so 320px viewports never crowd; Theme & Wishlist also inside mobile drawer) */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border-light bg-ivory text-ink-primary transition-colors hover:border-gold hover:text-gold-hover sm:flex"
            >
              {isDark ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search fragrances"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-ivory sm:h-10 sm:w-10"
            >
              <Search className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" strokeWidth={1.6} />
            </button>

            <Link
              to={user ? '/account' : '/login'}
              aria-label={user ? 'My Account' : 'Sign In'}
              className="flex h-9 w-9 items-center justify-center gap-1.5 rounded-full text-ink-primary transition-colors hover:bg-ivory sm:h-10 sm:w-auto sm:px-2.5"
            >
              <User className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" strokeWidth={1.6} />
              <span className="hidden text-[11px] font-medium tracking-wider uppercase xl:inline">
                {user ? 'Account' : 'Sign In'}
              </span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-ivory sm:flex"
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {wishlistIds.length > 0 ? (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-obsidian">
                  {wishlistIds.length}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag (${itemCount} items)`}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-ivory sm:h-10 sm:w-10"
            >
              <ShoppingBag className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" strokeWidth={1.6} />
              {itemCount > 0 ? (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-obsidian px-1 text-[10px] font-semibold text-gold sm:right-1 sm:top-1">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Live Search Overlay Bar with Instant Matching Cards */}
        {searchOpen ? (
          <div className="border-t border-border-light bg-white px-4 py-5 shadow-floating-bar sm:px-8">
            <div className="mx-auto max-w-4xl">
              <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
                <Search className="h-4 w-4 text-ink-muted shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search perfumes, notes, Noir, Rose, Discovery Minis..."
                  className="h-11 min-w-0 flex-1 border-b border-border-light bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="btn-obsidian !h-10 !px-4 sm:!px-5 !text-[11px]"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-ivory hover:text-ink-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <div className="mt-4">
                <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-hover">
                  {searchQuery.trim() ? 'Matching Signatures' : 'Featured Fragrances'}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {searchMatches.map((item) => {
                    const defVar = getDefaultVariant(item);
                    return (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 rounded-btn border border-border-light bg-ivory/70 p-2 transition-colors hover:border-gold hover:bg-ivory"
                      >
                        <div className="h-14 w-12 shrink-0 overflow-hidden rounded-btn bg-white">
                          <ProductImage
                            src={getPrimaryImage(item)}
                            productName={item.name}
                            disableScaling
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-serif text-sm font-medium text-ink-primary">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {item.scentFamily || 'Signature'} ·{' '}
                            {defVar ? formatINR(defVar.selling_price_inr) : 'View'}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-obsidian/65 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-obsidian p-6 text-ink-on-dark">
            <div className="flex items-center justify-between border-b border-border-dark pb-4">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="VAUREL AURA" className="h-8 w-8 object-contain" />
                <span className="font-serif text-lg tracking-[0.12em]">
                  {BRAND.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-5 w-5 text-ink-on-dark-muted" />
              </button>
            </div>
            <nav className="mt-6 flex-1 space-y-3 text-sm uppercase tracking-[0.1em] overflow-y-auto">
              {[
                ['Home', '/'],
                ['Shop All', '/shop'],
                ['For Her', '/category/women'],
                ['For Him', '/category/men'],
                ['Unisex', '/category/unisex'],
                ['Gift Sets', '/category/gift-sets'],
                ['Perfume Sprays', '/perfume-sprays'],
                ['Perfume Balms', '/perfume-balms'],
                ['Roll-On Perfumes', '/roll-on-perfumes'],
                ['Find Your Aura Quiz', '/aura-quiz'],
                ['Wishlist', '/wishlist'],
                ['Track Order', '/track-order'],
                [user ? 'My Account' : 'Sign In', user ? '/account' : '/login'],
              ].map(([label, to]) => (
                <Link
                  key={to + label}
                  to={to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1 text-ink-on-dark hover:text-gold"
                >
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={toggleTheme}
                className="mt-4 flex w-full items-center justify-between rounded-btn border border-border-dark px-3 py-2 text-xs uppercase tracking-wider text-gold-soft hover:border-gold"
              >
                <span>{isDark ? 'Light Editorial Theme' : 'Dark Obsidian Theme'}</span>
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </nav>
          </div>
        </div>
      ) : null}

      <main className="flex-1">
        <Outlet />
      </main>

      <CartDrawer />

      {/* Journal Strip + Obsidian Footer (matching 00:22-00:23 of reference) */}
      <footer className="border-t border-border-light bg-ivory-sand/50">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-4 py-10 sm:px-8 lg:flex-row lg:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-hover">
              THE VAUREL AURA JOURNAL
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-ink-primary">
              Private launches, scent notes &amp; subscriber privileges
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Receive early invitations to limited small-batch releases across India. Use code AURA15 for 15% OFF.
            </p>
          </div>

          <div className="w-full max-w-md space-y-2">
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 flex-1 rounded-btn border border-border-light bg-white px-4 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
              <button type="submit" className="btn-obsidian shrink-0 !px-6">
                Join →
              </button>
            </form>
            {newsletterMsg ? (
              <p className="text-xs font-medium text-gold-hover">{newsletterMsg}</p>
            ) : null}
          </div>
        </div>

        <div className="bg-obsidian-deep text-ink-on-dark">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 space-y-10">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <img
                    src="/logo.png"
                    alt={BRAND.name}
                    className="h-10 w-auto object-contain"
                  />
                  <div>
                    <span className="block font-serif text-lg tracking-[0.12em]">
                      {BRAND.name}
                    </span>
                    <span className="block text-[9px] uppercase tracking-[0.2em] text-gold">
                      {BRAND.tagline}
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-ink-on-dark-muted">
                  Luxury single-brand fragrance house crafted in {BRAND.city},{' '}
                  {BRAND.state}. Long-lasting Extrait, EDP &amp; Gift Sets shipped across India.
                </p>
              </div>

              <div>
                <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  Shop Catalog
                </h3>
                <ul className="space-y-2 text-xs text-ink-on-dark-muted">
                  <li><Link to="/shop" className="hover:text-gold">All Fragrances</Link></li>
                  <li><Link to="/category/women" className="hover:text-gold">For Her</Link></li>
                  <li><Link to="/category/men" className="hover:text-gold">For Him</Link></li>
                  <li><Link to="/category/unisex" className="hover:text-gold">Unisex</Link></li>
                  <li><Link to="/category/gift-sets" className="hover:text-gold">Gift Sets &amp; Coffrets</Link></li>
                  <li><Link to="/perfume-balms" className="hover:text-gold">Perfume Balms</Link></li>
                  <li><Link to="/roll-on-perfumes" className="hover:text-gold">Roll-On Perfumes</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  Olfactory Moods
                </h3>
                <ul className="space-y-2 text-xs text-ink-on-dark-muted">
                  {[
                    ['Noir', 'After-Dark Intensity'],
                    ['Gold', 'Opulent Warmth'],
                    ['Bloom', 'Modern Romantic Florals'],
                    ['Fresh', 'Crisp Everyday Air'],
                    ['Oud', 'Regal Woods & Resins'],
                    ['Velvet', 'Plush Evening Allure'],
                  ].map(([name, desc]) => (
                    <li key={name}>
                      <Link
                        to={`/collection/${name.toLowerCase()}`}
                        className="hover:text-gold"
                      >
                        {name} — {desc}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  Customer Care &amp; Portals
                </h3>
                <ul className="space-y-2 text-xs text-ink-on-dark-muted">
                  <li><Link to="/account" className="hover:text-gold">My Account &amp; Addresses</Link></li>
                  <li><Link to="/track-order" className="hover:text-gold">Track Order</Link></li>
                  <li><Link to="/aura-quiz" className="hover:text-gold">Find Your Aura Quiz</Link></li>
                  <li><Link to="/wishlist" className="hover:text-gold">Saved Wishlist</Link></li>
                  <li><Link to="/admin/login" className="hover:text-gold">Admin Portal</Link></li>
                  <li><Link to="/staff/login" className="hover:text-gold">Staff Portal</Link></li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-border-dark pt-6 text-xs text-ink-on-dark-muted sm:flex-row sm:items-center">
              <p>
                © {new Date().getFullYear()} {BRAND.name} · {BRAND.city},{' '}
                {BRAND.state} · HSN {settings.default_hsn_code} · GSTIN{' '}
                {settings.gstin}
              </p>
              <p className="text-[11px] uppercase tracking-[0.12em] text-gold-soft">
                Commercial D2C Release · INR (₹) · 18% GST Included
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
