import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CATALOG_PRODUCTS } from '../data/products';

export const SAMPLE_VIALS = [
  'Bloom Rose 2ml Vial',
  'Noir Intense 2ml Vial',
  'Velvet Gold 2ml Vial',
  'Aqua Azure 2ml Vial',
  'Oud Royal 2ml Vial',
];

const FALLBACK_CATEGORIES = [
  { id: 'cat-women', name: 'Women', slug: 'women', parent_id: null, description: 'Radiant florals & luminous musks', display_order: 1 },
  { id: 'cat-men', name: 'Men', slug: 'men', parent_id: null, description: 'Smoky woods & spiced oud', display_order: 2 },
  { id: 'cat-unisex', name: 'Unisex', slug: 'unisex', parent_id: null, description: 'Signature genderless creations', display_order: 3 },
  { id: 'cat-gifts', name: 'Gift Sets', slug: 'gift-sets', parent_id: null, description: 'Curated luxury gift boxes', display_order: 4 },
  { id: 'cat-discovery', name: 'Discovery / Miniatures', slug: 'discovery-miniatures', parent_id: null, description: '2ml vials & 10ml travel sprays', display_order: 5 },
  { id: 'cat-bestsellers', name: 'Best Sellers', slug: 'best-sellers', parent_id: null, description: 'Most coveted scents across India', display_order: 6 },
  { id: 'cat-new', name: 'New Launches', slug: 'new-launches', parent_id: null, description: 'Limited drops & new creations', display_order: 7 },
];

const FALLBACK_SCENT_FAMILIES = [
  { id: 'sf-aura', name: 'Aura', slug: 'aura', description: 'Luminous · Skin-scent · Ethereal' },
  { id: 'sf-noir', name: 'Noir', slug: 'noir', description: 'Dark · Mysterious · Magnetic' },
  { id: 'sf-gold', name: 'Gold', slug: 'gold', description: 'Opulent · Warm · Radiant' },
  { id: 'sf-bloom', name: 'Bloom', slug: 'bloom', description: 'Soft · Romantic · Delicate' },
  { id: 'sf-fresh', name: 'Fresh', slug: 'fresh', description: 'Crisp · Invigorating · Coastal' },
  { id: 'sf-oud', name: 'Oud', slug: 'oud', description: 'Rich · Deep · Regal' },
  { id: 'sf-velvet', name: 'Velvet', slug: 'velvet', description: 'Plush · Sensual · Cashmere' },
  { id: 'sf-musk', name: 'Musk', slug: 'musk', description: 'Intimate · Pure · Long-wearing' },
  { id: 'sf-luxe', name: 'Luxe', slug: 'luxe', description: 'Bold · Extrait · Statement' },
];

const VALID_DISK_IMAGE_SET = new Set(
  CATALOG_PRODUCTS.flatMap((p) => {
    const urls = [];
    if (p.image) urls.push(p.image);
    if (p.image_url) urls.push(p.image_url);
    if (p.images && typeof p.images === 'object') {
      Object.values(p.images).forEach((v) => {
        if (Array.isArray(v)) urls.push(...v);
        else if (v) urls.push(v);
      });
    }
    return urls;
  }).filter(Boolean)
);

function isCurrentCatalogImageUrl(url) {
  if (!url) return false;
  const s = String(url).trim();
  if (!s) return false;
  if (/^https?:\/\//i.test(s)) return true;
  if (s.includes('vaurel-aura-vaurel-aura-')) return false;
  if (s.startsWith('/images/products/')) {
    if (s.includes('-cap-on.') || s.includes('-cap-off.')) return false;
    return VALID_DISK_IMAGE_SET.has(s);
  }
  return true;
}

function normalizeProductImages(product, ref) {
  const dbImgs = [...(product?.product_images || [])].sort(
    (a, b) => (a.display_order || 0) - (b.display_order || 0)
  );
  const validDbImgs = dbImgs.filter((img) => isCurrentCatalogImageUrl(img.image_url));
  if (validDbImgs.length > 0) return validDbImgs;

  if (ref?.variants && ref?.images) {
    const defSize =
      ref.default_size ||
      (ref.variants.find((v) => v.is_default) || ref.variants[0])?.size_label ||
      '50ml';
    return ref.variants.map((v, vIdx) => {
      const val = ref.images[v.size_label];
      const url = Array.isArray(val)
        ? val[0]
        : val || `/images/products/${ref.slug}-${v.size_label}.jpg`;
      return {
        id: `norm-${ref.slug}-${v.size_label}`,
        image_url: url,
        alt_text: `${ref.name} (${ref.format || 'EDP'}, ${v.size_label}) — WEAR YOUR AURA`,
        size_label: v.size_label,
        is_primary: v.size_label === defSize || Boolean(v.is_default),
        display_order: vIdx,
      };
    });
  }
  return dbImgs;
}

function enrichProduct(product, localRef) {
  const ref =
    localRef ||
    CATALOG_PRODUCTS.find(
      (cp) => cp.slug === product?.slug || cp.name === product?.name
    ) ||
    null;

  const fallbackNotes = {
    top: String(product?.top_notes || ref?.top_notes || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean),
    heart: String(product?.heart_notes || ref?.heart_notes || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean),
    base: String(product?.base_notes || ref?.base_notes || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean),
    timeline: { top: '0–15 mins', heart: '2–4 hrs', base: '8–12+ hrs' },
  };

  const normalizedProductImages = normalizeProductImages(product, ref);
  const filteredVariants = (product?.product_variants || []).filter(
    (v) => String(v?.size_label || '').trim().toLowerCase() !== '30ml'
  );

  return {
    ...product,
    product_variants: filteredVariants,
    product_images: normalizedProductImages,
    subcategoryName:
      product?.subcategory?.name || ref?.subcategory || product?.subcategoryName || null,
    scentFamily: product?.scent_families?.name || ref?.scentFamily || 'Signature',
    format: ref?.format || product?.fragrance_type || 'EDP',
    shortDescription:
      ref?.shortDescription || product?.subtitle || product?.shortDescription || '',
    description:
      product?.description && product.description.length > 140
        ? product.description
        : ref?.description || product?.description || '',
    notes: ref?.notes || fallbackNotes,
    longevity: product?.longevity_rating ?? ref?.longevity ?? 8,
    sillage: product?.sillage_rating ?? ref?.sillage ?? 7,
    bottle_shape: ref?.bottle_shape || ref?.bottleSpec?.bottleShape || null,
    bottleSpec: ref?.bottleSpec || null,
    photoSpecs: ref?.photoSpecs || null,
    photoPrompt: ref?.photoPrompt || null,
    image:
      ref?.image ||
      ref?.image_url ||
      (isCurrentCatalogImageUrl(product?.image) ? product.image : null),
    images: ref?.images || product?.images || null,
    imageAlt:
      ref?.imageAlt ||
      `${product?.name || 'VAUREL AURA'} — WEAR YOUR AURA`.trim(),
  };
}

function mapLocalCatalog() {
  const catBySlug = Object.fromEntries(FALLBACK_CATEGORIES.map((c) => [c.slug, c]));
  const sfBySlug = Object.fromEntries(FALLBACK_SCENT_FAMILIES.map((s) => [s.slug, s]));

  return CATALOG_PRODUCTS.map((p) =>
    enrichProduct(
      {
        id: `local-${p.slug}`,
        name: p.name,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        fragrance_type: p.fragrance_type,
        top_notes: p.top_notes,
        heart_notes: p.heart_notes,
        base_notes: p.base_notes,
        longevity_rating: p.longevity_rating,
        sillage_rating: p.sillage_rating,
        hsn_code: '3303',
        is_featured: p.is_featured,
        is_bestseller: p.is_bestseller,
        is_limited_edition: p.is_limited_edition,
        limited_stock_cap: p.limited_stock_cap || null,
        status: 'active',
        category: catBySlug[p.category_slug] || null,
        subcategory: { name: p.subcategory },
        scent_families: sfBySlug[p.scent_family_slug] || null,
        image: p.image || p.image_url,
        images: p.images || { [p.default_size]: p.image_url },
        imageAlt: p.imageAlt || `${p.name} ${p.default_size}`.trim(),
        product_images: (p.variants || []).map((v, vIdx) => {
          const val = p.images && p.images[v.size_label];
          const url = Array.isArray(val)
            ? val[0]
            : val || `/images/products/${p.slug}-${v.size_label}.jpg`;
          const isDefVar = v.size_label === p.default_size || Boolean(v.is_default);
          return {
            id: `img-${p.slug}-${v.size_label}`,
            image_url: url,
            alt_text: `${p.name} ${v.size_label}`,
            size_label: v.size_label,
            is_primary: isDefVar,
            display_order: vIdx,
          };
        }),
        product_variants: p.variants.map((v) => {
          const disc =
            v.mrp_inr > v.selling_price_inr
              ? Math.round(((v.mrp_inr - v.selling_price_inr) / v.mrp_inr) * 100)
              : 0;
          return {
            id: `local-var-${v.sku}`,
            ...v,
            discount_percent: disc,
            low_stock_threshold: 10,
            is_active: true,
          };
        }),
        reviews: [],
      },
      p
    )
  );
}

export async function fetchStorefrontCatalog() {
  if (!isSupabaseConfigured) {
    return {
      products: mapLocalCatalog(),
      categories: FALLBACK_CATEGORIES,
      scentFamilies: FALLBACK_SCENT_FAMILIES,
      banners: [],
      coupons: [{ code: 'AURA15', description: '15% OFF your first luxury fragrance order.', discount_type: 'percentage', discount_value: 15, min_order_value_inr: 499 }],
      approvedReviews: [],
      usingFallback: true,
    };
  }

  const [prodRes, catRes, scentRes, banRes, coupRes, revRes] = await Promise.all([
    supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id, name, slug, parent_id), subcategory:categories!products_subcategory_id_fkey(id, name, slug), scent_families(id, name, slug, description), product_images(*), product_variants(*), reviews(rating, is_approved)'
      )
      .eq('status', 'active')
      .order('is_bestseller', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('scent_families')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('coupons')
      .select('code, description, discount_type, discount_value, min_order_value_inr')
      .eq('is_active', true),
    supabase
      .from('reviews')
      .select('id, rating, title, comment, created_at, product:products(name, slug), profiles(full_name)')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(3),
  ]);

  const rawLiveProducts = (prodRes.data || []).map((p) => enrichProduct(p));
  const catalogSlugs = new Set(CATALOG_PRODUCTS.map((cp) => cp.slug));

  // Filter out broken/legacy DB seed rows whose images do not exist on disk whenever
  // the canonical 59-product VAUREL AURA catalog is present, preventing duplicate fallback bottles.
  const hasCanonicalLiveRows = rawLiveProducts.some((p) =>
    catalogSlugs.has(p.slug)
  );
  const seenKeys = new Set();
  const liveProducts = rawLiveProducts.filter((p) => {
    const isCanonical = catalogSlugs.has(p.slug);
    const hasValidDiskOrRemoteImg = (p.product_images || []).some((img) =>
      isCurrentCatalogImageUrl(img.image_url)
    );
    if (hasCanonicalLiveRows && !isCanonical && !hasValidDiskOrRemoteImg) {
      return false;
    }
    const dedupKey = isCanonical ? p.slug : p.id;
    if (seenKeys.has(dedupKey)) return false;
    seenKeys.add(dedupKey);
    return true;
  });

  const hasLiveProducts = liveProducts.length > 0;

  return {
    products: hasLiveProducts ? liveProducts : mapLocalCatalog(),
    categories:
      catRes.data && catRes.data.length > 0 ? catRes.data : FALLBACK_CATEGORIES,
    scentFamilies:
      scentRes.data && scentRes.data.length > 0
        ? scentRes.data
        : FALLBACK_SCENT_FAMILIES,
    banners: banRes.data || [],
    coupons: coupRes.data || [],
    approvedReviews: revRes?.data || [],
    usingFallback: !hasLiveProducts,
  };
}

export async function fetchProductBySlug(slug) {
  if (isSupabaseConfigured) {
    const { data } = await supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id, name, slug), subcategory:categories!products_subcategory_id_fkey(id, name, slug), scent_families(id, name, slug, description), product_images(*), product_variants(*)'
      )
      .eq('slug', slug)
      .eq('status', 'active')
      .maybeSingle();

    if (data) return enrichProduct(data);
  }

  return mapLocalCatalog().find((p) => p.slug === slug) || null;
}

export async function validateCouponViaRpc(code, subtotal) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) throw new Error('Please enter a promo code.');

  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('validate_coupon_code', {
      p_code: clean,
      p_subtotal: Number(subtotal || 0),
    });
    if (!error && data) {
      if (!data.valid) throw new Error(data.error || 'Invalid coupon.');
      return data;
    }
  }

  if (clean === 'AURA15' && subtotal >= 499) {
    return {
      valid: true,
      code: 'AURA15',
      discount_type: 'percentage',
      discount_value: 15,
      discount_amount: Math.round((subtotal * 15) / 100),
      min_order_value_inr: 499,
      description: '15% OFF your first VAUREL AURA order.',
    };
  }
  throw new Error('Invalid or inactive coupon code.');
}

export function getPrimaryImage(product) {
  const imgs = [...(product?.product_images || [])].sort(
    (a, b) => (a.display_order || 0) - (b.display_order || 0)
  );
  const validImgs = imgs.filter((i) => isCurrentCatalogImageUrl(i.image_url));
  const primary = validImgs.find((i) => i.is_primary) || validImgs[0] || null;
  if (primary?.image_url) return primary.image_url;
  if (isCurrentCatalogImageUrl(product?.image)) return product.image;
  if (isCurrentCatalogImageUrl(product?.image_url)) return product.image_url;

  const localRef = CATALOG_PRODUCTS.find(
    (cp) => cp.slug === product?.slug || cp.name === product?.name
  );
  return localRef?.image || localRef?.image_url || null;
}

function firstEntryUrl(entry) {
  if (!entry) return null;
  return Array.isArray(entry) ? entry[0] || null : entry;
}

export function getImagesForVariant(product, sizeLabel) {
  const cleanSize = String(sizeLabel || '').trim().toLowerCase();
  const collect = [];
  const pushUnique = (u) => {
    if (u && !collect.includes(u)) collect.push(u);
  };

  if (cleanSize && product?.images && typeof product.images === 'object' && !Array.isArray(product.images)) {
    const directKey = Object.keys(product.images).find(
      (k) => k.toLowerCase() === cleanSize
    );
    const chosen = firstEntryUrl(product.images[directKey]);
    if (chosen) pushUnique(chosen);
  }

  if (cleanSize && Array.isArray(product?.product_images)) {
    const matched = [...product.product_images]
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
      .filter((img) => {
        const url = String(img.image_url || '').toLowerCase();
        const alt = String(img.alt_text || '').toLowerCase();
        const sz = String(img.size_label || '').toLowerCase();
        return (
          sz === cleanSize ||
          url.includes(`-${cleanSize}.`) ||
          alt.includes(` ${cleanSize}`)
        );
      });
    matched.forEach((m) => pushUnique(m.image_url));
  }

  if (collect.length === 0) {
    const localRef = CATALOG_PRODUCTS.find(
      (cp) => cp.slug === product?.slug || cp.name === product?.name
    );
    if (localRef && cleanSize && localRef.images) {
      const key = Object.keys(localRef.images).find(
        (k) => k.toLowerCase() === cleanSize
      );
      const chosen = firstEntryUrl(localRef.images[key]);
      if (chosen) pushUnique(chosen);
    }
  }

  if (collect.length === 0) {
    const fallback = getPrimaryImage(product);
    if (fallback) collect.push(fallback);
  }
  return collect;
}

export function getImageForVariant(product, sizeLabel) {
  const cleanSize = String(sizeLabel || '').trim().toLowerCase();
  if (cleanSize && product?.images && typeof product.images === 'object' && !Array.isArray(product.images)) {
    const directKey = Object.keys(product.images).find(
      (k) => k.toLowerCase() === cleanSize
    );
    const chosen = firstEntryUrl(product.images[directKey]);
    if (chosen) return chosen;
  }

  if (cleanSize && Array.isArray(product?.product_images)) {
    const sorted = [...product.product_images].sort(
      (a, b) => (a.display_order || 0) - (b.display_order || 0)
    );
    const matched = sorted.find((img) => {
      const url = String(img.image_url || '').toLowerCase();
      const alt = String(img.alt_text || '').toLowerCase();
      const sz = String(img.size_label || '').toLowerCase();
      return (
        sz === cleanSize ||
        url.includes(`-${cleanSize}.`) ||
        alt.includes(` ${cleanSize}`)
      );
    });
    if (matched?.image_url) return matched.image_url;
  }

  const localRef = CATALOG_PRODUCTS.find(
    (cp) => cp.slug === product?.slug || cp.name === product?.name
  );
  if (localRef) {
    if (cleanSize && localRef.images) {
      const key = Object.keys(localRef.images).find(
        (k) => k.toLowerCase() === cleanSize
      );
      const chosen = firstEntryUrl(localRef.images[key]);
      if (chosen) return chosen;
    }
    if (localRef.image || localRef.image_url) {
      return getPrimaryImage(product) || localRef.image || localRef.image_url;
    }
  }

  return getPrimaryImage(product);
}

export function getDefaultVariant(product) {
  const variants = (product?.product_variants || []).filter(
    (v) => v.is_active !== false
  );
  return variants.find((v) => v.is_default) || variants[0] || null;
}

export function getApprovedRatingStats(product) {
  const approved = (product?.reviews || []).filter((r) => r.is_approved);
  if (approved.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = approved.reduce((s, r) => s + Number(r.rating || 5), 0);
  return {
    average: Number((sum / approved.length).toFixed(1)),
    count: approved.length,
  };
}
