-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — 71-PRODUCT CONSOLIDATED CATALOG SEED
-- Migrated from D:\AUDORA with full VAUREL AURA branding & 1 clean image per variant size.
-- Idempotent: safe to re-run in Supabase SQL Editor after database_setup.sql.
-- ============================================================================

ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS product_variants_size_label_check;
ALTER TABLE public.product_variants ADD CONSTRAINT product_variants_size_label_check
  CHECK (size_label IN ('2ml', '5x2ml', '6x2ml', '6ml', '10ml', '12ml', '10g', '15g', '20g', '30ml', '50ml', '100ml', '200ml', '3x10ml', '2x50ml', '5x10ml'));

DO $$
DECLARE
  v_prod_id UUID;
  v_cat_id UUID;
  v_sf_id UUID;
BEGIN
  -- 1. VAUREL AURA Velvet Gold Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Velvet Gold Eau de Parfum', 'vaurel-aura-velvet-gold-edp', 'Warm saffron, golden amber, and Madagascar vanilla', 'Warm saffron, golden amber, and Madagascar vanilla · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Kashmiri Saffron · Bergamot · Pink Pepper', 'Golden Labdanum · Amber Resin · Cinnamon', 'Madagascar Vanilla · Tonka Bean · White Suede',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-velvet-gold-edp-10ml.jpg', 'VAUREL AURA Velvet Gold Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-velvet-gold-edp-50ml.jpg', 'VAUREL AURA Velvet Gold Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-velvet-gold-edp-100ml.jpg', 'VAUREL AURA Velvet Gold Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-VG-10ML', 699, 499, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-VG-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-VG-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 2. VAUREL AURA Noir Intense Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Noir Intense Eau de Parfum', 'vaurel-aura-noir-intense-edp', 'Smoked Atlas cedar, black cardamom, and velvety oud accord', 'Smoked Atlas cedar, black cardamom, and velvety oud accord · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Black Cardamom · Dark Plum · Grapefruit', 'Atlas Cedarwood · Roasted Coffee · Incense', 'Velvet Oud · Indonesian Patchouli · Labdanum',
    10, 9, '3303',
    TRUE, TRUE, TRUE, 500, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-noir-intense-edp-10ml.jpg', 'VAUREL AURA Noir Intense Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-noir-intense-edp-50ml.jpg', 'VAUREL AURA Noir Intense Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-noir-intense-edp-100ml.jpg', 'VAUREL AURA Noir Intense Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-NI-10ML', 699, 549, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-NI-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-NI-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 3. VAUREL AURA Bloom Rose Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Bloom Rose Eau de Parfum', 'vaurel-aura-bloom-rose-edp', 'Damascus rose petals, jasmine sambac, and white musk', 'Damascus rose petals, jasmine sambac, and white musk · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Damascus Rose · Chilled Lychee · Mandarin', 'Jasmine Sambac · Pink Peony · Magnolia', 'Soft White Musk · Cashmere Wood · White Cedar',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-bloom-rose-edp-10ml.jpg', 'VAUREL AURA Bloom Rose Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-bloom-rose-edp-50ml.jpg', 'VAUREL AURA Bloom Rose Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-bloom-rose-edp-100ml.jpg', 'VAUREL AURA Bloom Rose Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-BR-10ML', 699, 499, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-BR-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-BR-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 4. VAUREL AURA Aqua Azure Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Aqua Azure Eau de Parfum', 'vaurel-aura-aqua-azure-edp', 'Sicilian bergamot, coastal sea salt, and white sage', 'Sicilian bergamot, coastal sea salt, and white sage · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Sicilian Bergamot · Sea Salt · Lemon Verbena', 'Crushed White Sage · Neroli Blossom · Marine Mist', 'Sunlit Driftwood · White Musk · Vetiver',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-aqua-azure-edp-10ml.jpg', 'VAUREL AURA Aqua Azure Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-aqua-azure-edp-50ml.jpg', 'VAUREL AURA Aqua Azure Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-aqua-azure-edp-100ml.jpg', 'VAUREL AURA Aqua Azure Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-AA-10ML', 699, 499, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-AA-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-AA-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 5. VAUREL AURA Vanilla Whisper Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'aura' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Vanilla Whisper Eau de Parfum', 'vaurel-aura-vanilla-whisper-edp', 'Bourbon vanilla bean, almond blossom, and golden ambergris', 'Bourbon vanilla bean, almond blossom, and golden ambergris · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Almond Blossom · Pear Nectar · Heliotrope', 'Bourbon Vanilla Bean · Orchid · Sandalwood', 'Golden Ambergris · Benzoin · Musk',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-vanilla-whisper-edp-10ml.jpg', 'VAUREL AURA Vanilla Whisper Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-vanilla-whisper-edp-50ml.jpg', 'VAUREL AURA Vanilla Whisper Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-vanilla-whisper-edp-100ml.jpg', 'VAUREL AURA Vanilla Whisper Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-VW-10ML', 699, 529, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-VW-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-VW-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 6. VAUREL AURA Smoked Oud Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Smoked Oud Eau de Parfum', 'vaurel-aura-smoked-oud-leather-edp', 'Burnished suede leather, black pepper, and dark oud', 'Burnished suede leather, black pepper, and dark oud · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Tellicherry Pepper · Nutmeg · Saffron', 'Burnished Suede · Smoked Incense · Birch Tar', 'Aged Agarwood · Haitian Vetiver · Amber',
    10, 9, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-smoked-oud-leather-edp-10ml.jpg', 'VAUREL AURA Smoked Oud Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-smoked-oud-leather-edp-50ml.jpg', 'VAUREL AURA Smoked Oud Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-smoked-oud-leather-edp-100ml.jpg', 'VAUREL AURA Smoked Oud Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-SO-10ML', 699, 549, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-SO-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-SO-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 7. VAUREL AURA Peony Silk Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Peony Silk Eau de Parfum', 'vaurel-aura-peony-silk-edp', 'Blushing pink peony, chilled white tea, and Anjou pear', 'Blushing pink peony, chilled white tea, and Anjou pear · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Anjou Pear · Red Berry · Bergamot Dew', 'Blushing Pink Peony · White Tea · Rosewater', 'Silk Musk · Blonde Cedar · Ambrox',
    9, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-peony-silk-edp-10ml.jpg', 'VAUREL AURA Peony Silk Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-peony-silk-edp-50ml.jpg', 'VAUREL AURA Peony Silk Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-peony-silk-edp-100ml.jpg', 'VAUREL AURA Peony Silk Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-PS-10ML', 699, 499, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-PS-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-PS-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 8. VAUREL AURA Neroli Sun Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Neroli Sun Eau de Parfum', 'vaurel-aura-neroli-sun-edp', 'Tunisian neroli blossom, blood mandarin zest, and white amber', 'Tunisian neroli blossom, blood mandarin zest, and white amber · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Blood Mandarin · Crushed Petitgrain · Citron', 'Tunisian Neroli · Orange Blossom · Jasmine Leaf', 'White Amber · Cedarwood · Clean Musk',
    9, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-neroli-sun-edp-10ml.jpg', 'VAUREL AURA Neroli Sun Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-neroli-sun-edp-50ml.jpg', 'VAUREL AURA Neroli Sun Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-neroli-sun-edp-100ml.jpg', 'VAUREL AURA Neroli Sun Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-NS-10ML', 699, 529, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-NS-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-NS-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 9. VAUREL AURA Discovery Mini Trio
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'discovery-miniatures' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Discovery Mini Trio', 'vaurel-aura-discovery-mini-gift-set', 'Three 10 ml travel sprays in our signature gold-ribbon box', 'Three 10 ml travel sprays in our signature gold-ribbon box · Discovery Set · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Bergamot · Damascus Rose · Warm Saffron', 'Jasmine · Amber · Cedarwood', 'White Musk · Vanilla · Vetiver',
    8, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-discovery-mini-gift-set-3x10ml.jpg', 'VAUREL AURA Discovery Mini Trio 3x10ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '3x10ml', 'Spray', 'VA-DM-SET', 699, 499, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 10. VAUREL AURA Saffron Royal Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'best-sellers' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'luxe' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Saffron Royal Eau de Parfum', 'vaurel-aura-saffron-royal-edp', 'Spiced Kashmiri saffron with molten amber and sandalwood', 'Spiced Kashmiri saffron with molten amber and sandalwood · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Red Saffron · Bitter Orange · Nutmeg', 'Turkish Rose · Myrrh · Golden Amber', 'Aged Sandalwood · Benzoin Tears · Leather',
    9, 9, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-saffron-royal-edp-10ml.jpg', 'VAUREL AURA Saffron Royal Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-saffron-royal-edp-50ml.jpg', 'VAUREL AURA Saffron Royal Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-saffron-royal-edp-100ml.jpg', 'VAUREL AURA Saffron Royal Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-SR-10ML', 699, 499, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-SR-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-SR-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 11. VAUREL AURA Midnight Vetiver Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Midnight Vetiver Eau de Parfum', 'vaurel-aura-midnight-vetiver-edp', 'Earthy Haitian vetiver anchored in cypress and oakmoss', 'Earthy Haitian vetiver anchored in cypress and oakmoss · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Crushed Coriander · Cold Lime · Black Pepper', 'Haitian Vetiver · Cypress · Iris Root', 'Charred Oakmoss · Guaiac Wood · Dark Musk',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-midnight-vetiver-edp-10ml.jpg', 'VAUREL AURA Midnight Vetiver Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-midnight-vetiver-edp-50ml.jpg', 'VAUREL AURA Midnight Vetiver Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-midnight-vetiver-edp-100ml.jpg', 'VAUREL AURA Midnight Vetiver Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MV-10ML', 699, 549, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MV-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MV-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 12. VAUREL AURA Jasmine Nuit Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Jasmine Nuit Eau de Parfum', 'vaurel-aura-jasmine-nuit-edp', 'Intoxicating night-blooming jasmine over dark patchouli', 'Intoxicating night-blooming jasmine over dark patchouli · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Blackcurrant Bud · Night-Blooming Neroli · Plum', 'Indian Jasmine Sambac · Tuberose · Ylang', 'Warm Patchouli · Tonka Bean · Velvet Musk',
    10, 9, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-jasmine-nuit-edp-10ml.jpg', 'VAUREL AURA Jasmine Nuit Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-jasmine-nuit-edp-50ml.jpg', 'VAUREL AURA Jasmine Nuit Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-jasmine-nuit-edp-100ml.jpg', 'VAUREL AURA Jasmine Nuit Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-JN-10ML', 699, 549, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-JN-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-JN-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 13. VAUREL AURA Coastal Citrus Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Coastal Citrus Eau de Parfum', 'vaurel-aura-coastal-citrus-edp', 'Crisp Amalfi zest with green fig and sea-breeze woods', 'Crisp Amalfi zest with green fig and sea-breeze woods · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Amalfi Lemon · Pomelo Zest · Mint Leaf', 'Green Fig · Marine Accord · Rosemary', 'White Cedar · Ambroxan · Moss',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-coastal-citrus-edp-10ml.jpg', 'VAUREL AURA Coastal Citrus Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-coastal-citrus-edp-50ml.jpg', 'VAUREL AURA Coastal Citrus Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-coastal-citrus-edp-100ml.jpg', 'VAUREL AURA Coastal Citrus Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CC-10ML', 699, 499, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CC-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CC-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 14. VAUREL AURA Amber Elixir Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'best-sellers' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Amber Elixir Eau de Parfum', 'vaurel-aura-amber-elixir-edp', 'Velvety honeyed amber warmed with cardamom and balsam', 'Velvety honeyed amber warmed with cardamom and balsam · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Cardamom Pod · Pink Peppercorn · Mandarin', 'Golden Labdanum · Cinnamon Bark · Honey', 'Smoked Vanilla · Peru Balsam · Patchouli',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-amber-elixir-edp-10ml.jpg', 'VAUREL AURA Amber Elixir Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-amber-elixir-edp-50ml.jpg', 'VAUREL AURA Amber Elixir Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-amber-elixir-edp-100ml.jpg', 'VAUREL AURA Amber Elixir Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-AE-10ML', 699, 529, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-AE-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-AE-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 15. VAUREL AURA Oud Mystique Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Oud Mystique Eau de Parfum', 'vaurel-aura-oud-mystique-edp', 'Smoky Assam oud softened with dark rose and warm resin', 'Smoky Assam oud softened with dark rose and warm resin · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Saffron · Dry Clove · Incense Smoke', 'Dark Rose · Assam Oud · Cashmere', 'Black Amber · Sandalwood · Resin',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-oud-mystique-edp-10ml.jpg', 'VAUREL AURA Oud Mystique Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-oud-mystique-edp-50ml.jpg', 'VAUREL AURA Oud Mystique Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-oud-mystique-edp-100ml.jpg', 'VAUREL AURA Oud Mystique Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-OM-10ML', 699, 549, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-OM-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-OM-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 16. VAUREL AURA Blush Magnolia Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Blush Magnolia Eau de Parfum', 'vaurel-aura-blush-magnolia-edp', 'Dewy magnolia petals spun with white peach and cedar', 'Dewy magnolia petals spun with white peach and cedar · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'White Peach · Italian Lemon · Pear', 'Creamy Magnolia · Lotus · Rose Petal', 'Cedar · Sheer Musk · Amber',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-blush-magnolia-edp-10ml.jpg', 'VAUREL AURA Blush Magnolia Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-blush-magnolia-edp-50ml.jpg', 'VAUREL AURA Blush Magnolia Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-blush-magnolia-edp-100ml.jpg', 'VAUREL AURA Blush Magnolia Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-BM-10ML', 699, 499, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-BM-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-BM-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 17. VAUREL AURA Bergamot Air Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Bergamot Air Eau de Parfum', 'vaurel-aura-bergamot-air-edp', 'Effortless bergamot and crushed basil for humid days', 'Effortless bergamot and crushed basil for humid days · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Calabrian Bergamot · Yuzu · Crushed Basil', 'White Lavender · Neroli · Geranium', 'Clean Vetiver · White Musk · Cedar',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-bergamot-air-edp-10ml.jpg', 'VAUREL AURA Bergamot Air Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-bergamot-air-edp-50ml.jpg', 'VAUREL AURA Bergamot Air Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-bergamot-air-edp-100ml.jpg', 'VAUREL AURA Bergamot Air Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-BA-10ML', 699, 529, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-BA-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-BA-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 18. VAUREL AURA Cashmere Cedar Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'musk' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cashmere Cedar Eau de Parfum', 'vaurel-aura-cashmere-cedar-edp', 'Luminous dry cedarwood wrapped in cozy amber and orris', 'Luminous dry cedarwood wrapped in cozy amber and orris · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Pink Pepper · Cardamom · Juniper', 'Cashmere Wood · Virginian Cedar · Orris', 'Sandalwood · Tonka · Soft Amber',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cashmere-cedar-edp-10ml.jpg', 'VAUREL AURA Cashmere Cedar Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cashmere-cedar-edp-50ml.jpg', 'VAUREL AURA Cashmere Cedar Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cashmere-cedar-edp-100ml.jpg', 'VAUREL AURA Cashmere Cedar Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CD-10ML', 699, 499, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CD-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CD-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 19. VAUREL AURA Obsidian Leather Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Obsidian Leather Eau de Parfum', 'vaurel-aura-obsidian-leather-edp', 'Sleek matte leather smoked over black tea and birch', 'Sleek matte leather smoked over black tea and birch · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Juniper Berry · Black Tea · Thyme', 'Tuscan Leather · Birch Wood · Clary Sage', 'Dark Amber · Vetiver · Labdanum',
    10, 9, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-obsidian-leather-edp-10ml.jpg', 'VAUREL AURA Obsidian Leather Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-obsidian-leather-edp-50ml.jpg', 'VAUREL AURA Obsidian Leather Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-obsidian-leather-edp-100ml.jpg', 'VAUREL AURA Obsidian Leather Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-OL-10ML', 699, 549, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-OL-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-OL-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 20. VAUREL AURA Rose de Mai Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Rose de Mai Eau de Parfum', 'vaurel-aura-rose-de-mai-edp', 'Freshly cut Centifolia roses kissed by raspberry leaf', 'Freshly cut Centifolia roses kissed by raspberry leaf · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Morning Dew · Raspberry Leaf · Mandarin', 'Centifolia Rose · Freesia · Violet', 'Silky Musk · Orris Butter · Sandalwood',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-rose-de-mai-edp-10ml.jpg', 'VAUREL AURA Rose de Mai Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-rose-de-mai-edp-50ml.jpg', 'VAUREL AURA Rose de Mai Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-rose-de-mai-edp-100ml.jpg', 'VAUREL AURA Rose de Mai Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-RM-10ML', 699, 529, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-RM-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-RM-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 21. VAUREL AURA Marine Sage Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Marine Sage Eau de Parfum', 'vaurel-aura-marine-sage-edp', 'Crisp mineral sea spray paired with wild clary sage', 'Crisp mineral sea spray paired with wild clary sage · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Sea Spray · Grapefruit Peel · Pepper', 'Clary Sage · Eucalyptus · Sea Kelp', 'Driftwood · Ambrox · Mineral Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-marine-sage-edp-10ml.jpg', 'VAUREL AURA Marine Sage Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-marine-sage-edp-50ml.jpg', 'VAUREL AURA Marine Sage Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-marine-sage-edp-100ml.jpg', 'VAUREL AURA Marine Sage Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MS-10ML', 699, 499, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MS-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MS-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 22. VAUREL AURA Golden Tonka Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Golden Tonka Eau de Parfum', 'vaurel-aura-golden-tonka-edp', 'Roasted Venezuelan tonka bean layered over warm cacao', 'Roasted Venezuelan tonka bean layered over warm cacao · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Toasted Hazelnut · Coffee Blossom · Nutmeg', 'Venezuelan Tonka · Cacao · Amber', 'Bourbon Vanilla · Cedar · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-golden-tonka-edp-10ml.jpg', 'VAUREL AURA Golden Tonka Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-golden-tonka-edp-50ml.jpg', 'VAUREL AURA Golden Tonka Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-golden-tonka-edp-100ml.jpg', 'VAUREL AURA Golden Tonka Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-GT-10ML', 699, 499, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-GT-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-GT-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 23. VAUREL AURA Tobacco Bourbon Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Tobacco Bourbon Eau de Parfum', 'vaurel-aura-tobacco-bourbon-edp', 'Warm spiced tobacco leaf cured with fig and vanilla wood', 'Warm spiced tobacco leaf cured with fig and vanilla wood · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Dried Fig · Cinnamon · Clove Bud', 'Cured Tobacco Leaf · Cacao Husk · Rum Accord', 'Honeyed Tonka · Guaiac · Vanilla Wood',
    10, 9, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-tobacco-bourbon-edp-10ml.jpg', 'VAUREL AURA Tobacco Bourbon Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-tobacco-bourbon-edp-50ml.jpg', 'VAUREL AURA Tobacco Bourbon Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-tobacco-bourbon-edp-100ml.jpg', 'VAUREL AURA Tobacco Bourbon Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-TB-10ML', 699, 549, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-TB-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-TB-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 24. VAUREL AURA White Tea Bloom Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'musk' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA White Tea Bloom Eau de Parfum', 'vaurel-aura-white-tea-bloom-edp', 'Serene silver-needle white tea with luminous osmanthus', 'Serene silver-needle white tea with luminous osmanthus · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Silver Needle Tea · Bergamot · Ginger', 'Osmanthus · Water Lily · Jasmine', 'White Cedar · Skin Musk · Ambrette',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-white-tea-bloom-edp-10ml.jpg', 'VAUREL AURA White Tea Bloom Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-white-tea-bloom-edp-50ml.jpg', 'VAUREL AURA White Tea Bloom Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-white-tea-bloom-edp-100ml.jpg', 'VAUREL AURA White Tea Bloom Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-WT-10ML', 699, 499, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-WT-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-WT-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 25. VAUREL AURA Mint & Verbena Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Mint & Verbena Eau de Parfum', 'vaurel-aura-mint-verbena-edp', 'Cooling crushed mint leaves with sparkling lemon verbena', 'Cooling crushed mint leaves with sparkling lemon verbena · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Garden Mint · Lemon Verbena · Lime', 'Green Tea · Sweet Basil · Neroli', 'Bamboo Wood · Vetiver · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-mint-verbena-edp-10ml.jpg', 'VAUREL AURA Mint & Verbena Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-mint-verbena-edp-50ml.jpg', 'VAUREL AURA Mint & Verbena Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-mint-verbena-edp-100ml.jpg', 'VAUREL AURA Mint & Verbena Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MVB-10ML', 699, 499, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MVB-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MVB-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 26. VAUREL AURA Cardamom Silk Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cardamom Silk Eau de Parfum', 'vaurel-aura-cardamom-silk-edp', 'Creamy green cardamom steeped with fig milk and sandalwood', 'Creamy green cardamom steeped with fig milk and sandalwood · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Green Cardamom · Tea Leaf · Mandarin', 'Fig Milk · Iris · Sandalwood', 'Tonka · Velvet Amber · Cashmeran',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cardamom-silk-edp-10ml.jpg', 'VAUREL AURA Cardamom Silk Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cardamom-silk-edp-50ml.jpg', 'VAUREL AURA Cardamom Silk Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cardamom-silk-edp-100ml.jpg', 'VAUREL AURA Cardamom Silk Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CS-10ML', 699, 529, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CS-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CS-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 27. VAUREL AURA Dark Patchouli Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Dark Patchouli Eau de Parfum', 'vaurel-aura-dark-patchouli-edp', 'Earthy aged Indonesian patchouli balanced with dark cacao', 'Earthy aged Indonesian patchouli balanced with dark cacao · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Black Pepper · Bitter Bergamot · Elemi', 'Aged Patchouli · Dark Cacao · Cedar', 'Labdanum · Benzoin · Smoky Musk',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-dark-patchouli-edp-10ml.jpg', 'VAUREL AURA Dark Patchouli Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-dark-patchouli-edp-50ml.jpg', 'VAUREL AURA Dark Patchouli Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-dark-patchouli-edp-100ml.jpg', 'VAUREL AURA Dark Patchouli Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-DP-10ML', 699, 549, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-DP-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-DP-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 28. VAUREL AURA Lotus Velvet Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Lotus Velvet Eau de Parfum', 'vaurel-aura-lotus-velvet-edp', 'Tranquil pink lotus petals resting on sandalwood cream', 'Tranquil pink lotus petals resting on sandalwood cream · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Sacred Lotus · Dewy Melon · Lemon', 'Pink Rose · Jasmine Petal · Mimosa', 'Creamy Musk · Sandalwood · Iris',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-lotus-velvet-edp-10ml.jpg', 'VAUREL AURA Lotus Velvet Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-lotus-velvet-edp-50ml.jpg', 'VAUREL AURA Lotus Velvet Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-lotus-velvet-edp-100ml.jpg', 'VAUREL AURA Lotus Velvet Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-LV-10ML', 699, 499, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-LV-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-LV-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 29. VAUREL AURA Rainforest Moss Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Rainforest Moss Eau de Parfum', 'vaurel-aura-rainforest-moss-edp', 'Cool monsoon petrichor, wet moss, and aromatic foliage', 'Cool monsoon petrichor, wet moss, and aromatic foliage · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Crushed Pine · Cold Rain · Galbanum', 'Monsoon Petrichor · Violet Leaf · Sage', 'Oakmoss · Patchouli · Cedarwood',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-rainforest-moss-edp-10ml.jpg', 'VAUREL AURA Rainforest Moss Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-rainforest-moss-edp-50ml.jpg', 'VAUREL AURA Rainforest Moss Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-rainforest-moss-edp-100ml.jpg', 'VAUREL AURA Rainforest Moss Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-RFM-10ML', 699, 529, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-RFM-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-RFM-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 30. VAUREL AURA Santal Amber Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'best-sellers' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Santal Amber Eau de Parfum', 'vaurel-aura-santal-amber-edp', 'Velvety Mysuru-style sandalwood spiced with white cardamom', 'Velvety Mysuru-style sandalwood spiced with white cardamom · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'White Cardamom · Carrot Seed · Fig', 'Mysore Sandalwood · Violet · Papyrus', 'Leather Amber · Creamy Musk · Cedar',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-santal-amber-edp-10ml.jpg', 'VAUREL AURA Santal Amber Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-santal-amber-edp-50ml.jpg', 'VAUREL AURA Santal Amber Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-santal-amber-edp-100ml.jpg', 'VAUREL AURA Santal Amber Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-SA-10ML', 699, 499, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-SA-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-SA-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 31. VAUREL AURA Black Iris Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'aura' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Black Iris Eau de Parfum', 'vaurel-aura-black-iris-edp', 'Powdery Florentine dark iris draped over smoky suede', 'Powdery Florentine dark iris draped over smoky suede · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Juniper · Peppercorn · Violet Leaf', 'Dark Florentine Iris · Incense · Cypress', 'Suede · Ambergris · Guaiac',
    10, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-black-iris-edp-10ml.jpg', 'VAUREL AURA Black Iris Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-black-iris-edp-50ml.jpg', 'VAUREL AURA Black Iris Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-black-iris-edp-100ml.jpg', 'VAUREL AURA Black Iris Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-BI-10ML', 699, 549, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-BI-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-BI-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 32. VAUREL AURA Tuberose Mist Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Tuberose Mist Eau de Parfum', 'vaurel-aura-tuberose-mist-edp', 'Solar modern tuberose lifted by green mandarin and ginger', 'Solar modern tuberose lifted by green mandarin and ginger · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Green Mandarin · Ginger · Neroli', 'Creamy Tuberose · Jasmine · Orange Flower', 'White Sandalwood · Benzoin · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-tuberose-mist-edp-10ml.jpg', 'VAUREL AURA Tuberose Mist Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-tuberose-mist-edp-50ml.jpg', 'VAUREL AURA Tuberose Mist Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-tuberose-mist-edp-100ml.jpg', 'VAUREL AURA Tuberose Mist Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-TM-10ML', 699, 529, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-TM-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-TM-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 33. VAUREL AURA Eucalyptus Ice Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Eucalyptus Ice Eau de Parfum', 'vaurel-aura-eucalyptus-ice-edp', 'Bracing frosted eucalyptus balanced with crisp cedarwood', 'Bracing frosted eucalyptus balanced with crisp cedarwood · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Blue Eucalyptus · Juniper · Cold Lemon', 'Lavender · Geranium · Mint', 'Mineral Amber · Cedar · White Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-eucalyptus-ice-edp-10ml.jpg', 'VAUREL AURA Eucalyptus Ice Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-eucalyptus-ice-edp-50ml.jpg', 'VAUREL AURA Eucalyptus Ice Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-eucalyptus-ice-edp-100ml.jpg', 'VAUREL AURA Eucalyptus Ice Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-EI-10ML', 699, 499, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-EI-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-EI-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 34. VAUREL AURA Spiced Honey Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Spiced Honey Eau de Parfum', 'vaurel-aura-spiced-honey-edp', 'Dusk-lit wildflower honey drizzled over spiced benzoin', 'Dusk-lit wildflower honey drizzled over spiced benzoin · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Wildflower Honey · Mandarin · Ginger', 'Golden Beeswax · Tobacco Flower · Cinnamon', 'Benzoin · Vanilla · Amber',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-spiced-honey-edp-10ml.jpg', 'VAUREL AURA Spiced Honey Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-spiced-honey-edp-50ml.jpg', 'VAUREL AURA Spiced Honey Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-spiced-honey-edp-100ml.jpg', 'VAUREL AURA Spiced Honey Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-SH-10ML', 699, 499, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-SH-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-SH-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 35. VAUREL AURA Ebony Wood Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Ebony Wood Eau de Parfum', 'vaurel-aura-ebony-wood-edp', 'Polished dark ebony wood infused with dry spice and plum', 'Polished dark ebony wood infused with dry spice and plum · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Pink Pepper · Clove · Plum', 'Ebony Wood · Nutmeg · Rosewood', 'Dark Vetiver · Sandalwood · Patchouli',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-ebony-wood-edp-10ml.jpg', 'VAUREL AURA Ebony Wood Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-ebony-wood-edp-50ml.jpg', 'VAUREL AURA Ebony Wood Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-ebony-wood-edp-100ml.jpg', 'VAUREL AURA Ebony Wood Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-EW-10ML', 699, 549, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-EW-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-EW-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 36. VAUREL AURA Cherry Blossom Gold Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cherry Blossom Gold Eau de Parfum', 'vaurel-aura-cherry-blossom-edp', 'Delicate sakura petals dusted with sweet almond and silk musk', 'Delicate sakura petals dusted with sweet almond and silk musk · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Sakura Blossom · Pink Grapefruit · Almond', 'Rose · Cherry Accord · Jasmine', 'White Musk · Vanilla Silk · Cedar',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cherry-blossom-edp-10ml.jpg', 'VAUREL AURA Cherry Blossom Gold Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cherry-blossom-edp-50ml.jpg', 'VAUREL AURA Cherry Blossom Gold Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cherry-blossom-edp-100ml.jpg', 'VAUREL AURA Cherry Blossom Gold Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CBG-10ML', 699, 499, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CBG-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CBG-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 37. VAUREL AURA Cucumber & Mint Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cucumber & Mint Eau de Parfum', 'vaurel-aura-cucumber-mint-edp', 'Ultraclean spa freshness crafted for peak summer heat', 'Ultraclean spa freshness crafted for peak summer heat · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Chilled Cucumber · Spearmint · Lime', 'Watercress · Aloe · White Lotus', 'Light Cedar · Clean Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cucumber-mint-edp-10ml.jpg', 'VAUREL AURA Cucumber & Mint Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cucumber-mint-edp-50ml.jpg', 'VAUREL AURA Cucumber & Mint Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cucumber-mint-edp-100ml.jpg', 'VAUREL AURA Cucumber & Mint Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CM-10ML', 699, 499, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CM-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CM-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 38. VAUREL AURA Mirage Incense Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Mirage Incense Eau de Parfum', 'vaurel-aura-mirage-incense-edp', 'Sacred frankincense smoke woven through warm saffron', 'Sacred frankincense smoke woven through warm saffron · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Olibanum Tears · Elemi · Black Tea', 'Somali Frankincense · Labdanum · Saffron', 'Smoked Cedar · Amber · Vetiver',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-mirage-incense-edp-10ml.jpg', 'VAUREL AURA Mirage Incense Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-mirage-incense-edp-50ml.jpg', 'VAUREL AURA Mirage Incense Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-mirage-incense-edp-100ml.jpg', 'VAUREL AURA Mirage Incense Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MI-10ML', 699, 549, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MI-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MI-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 39. VAUREL AURA Caramel Ambergris Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Caramel Ambergris Eau de Parfum', 'vaurel-aura-caramel-ambergris-edp', 'Salted caramel and sunlit ambergris with crisp cedar drydown', 'Salted caramel and sunlit ambergris with crisp cedar drydown · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Salted Caramel · Mandarin · Almond', 'Jasmine · Golden Amber · Praline', 'Ambergris · Vanilla Bean · Cedar',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-caramel-ambergris-edp-10ml.jpg', 'VAUREL AURA Caramel Ambergris Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-caramel-ambergris-edp-50ml.jpg', 'VAUREL AURA Caramel Ambergris Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-caramel-ambergris-edp-100ml.jpg', 'VAUREL AURA Caramel Ambergris Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CA-10ML', 699, 499, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CA-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CA-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 40. VAUREL AURA Orchid Noir Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Orchid Noir Eau de Parfum', 'vaurel-aura-orchid-noir-edp', 'Velvety black orchid layered over dark cacao and incense', 'Velvety black orchid layered over dark cacao and incense · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Black Truffle · Bergamot · Blackcurrant', 'Black Orchid · Spiced Lotus · Ylang', 'Dark Chocolate · Patchouli · Incense',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-orchid-noir-edp-10ml.jpg', 'VAUREL AURA Orchid Noir Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-orchid-noir-edp-50ml.jpg', 'VAUREL AURA Orchid Noir Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-orchid-noir-edp-100ml.jpg', 'VAUREL AURA Orchid Noir Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-ON-10ML', 699, 549, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-ON-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-ON-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 41. VAUREL AURA Mandarin Leaf Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Mandarin Leaf Eau de Parfum', 'vaurel-aura-mandarin-leaf-edp', 'Sun-ripened mandarin peel and crisp green citrus leaves', 'Sun-ripened mandarin peel and crisp green citrus leaves · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Nagpur Mandarin · Petitgrain · Lime', 'Crushed Leaf · Neroli · Cardamom', 'Cedarwood · Dry Vetiver · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-mandarin-leaf-edp-10ml.jpg', 'VAUREL AURA Mandarin Leaf Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-mandarin-leaf-edp-50ml.jpg', 'VAUREL AURA Mandarin Leaf Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-mandarin-leaf-edp-100ml.jpg', 'VAUREL AURA Mandarin Leaf Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-ML-10ML', 699, 529, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-ML-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-ML-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 42. VAUREL AURA Oud Rose Royale Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'best-sellers' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Oud Rose Royale Eau de Parfum', 'vaurel-aura-oud-rose-royale-edp', 'Majestic pairing of velvety Damascus rose and smoky oud', 'Majestic pairing of velvety Damascus rose and smoky oud · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Damask Rose · Saffron · Praline', 'Smoked Oud · Clove · Amber', 'Guaiac Wood · Sandalwood · Musk',
    9, 9, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-oud-rose-royale-edp-10ml.jpg', 'VAUREL AURA Oud Rose Royale Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-oud-rose-royale-edp-50ml.jpg', 'VAUREL AURA Oud Rose Royale Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-oud-rose-royale-edp-100ml.jpg', 'VAUREL AURA Oud Rose Royale Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-ORR-10ML', 699, 499, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-ORR-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-ORR-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 43. VAUREL AURA Velvet Iris Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Velvet Iris Eau de Parfum', 'vaurel-aura-velvet-iris-edp', 'Weightless powdered iris settled on warm suede musk', 'Weightless powdered iris settled on warm suede musk · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Iris Bud · Bergamot · Angelica', 'Orris Concrete · Violet · Rose', 'Suede Musk · Ambrette · Sandalwood',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-velvet-iris-edp-10ml.jpg', 'VAUREL AURA Velvet Iris Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-velvet-iris-edp-50ml.jpg', 'VAUREL AURA Velvet Iris Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-velvet-iris-edp-100ml.jpg', 'VAUREL AURA Velvet Iris Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-VI-10ML', 699, 499, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-VI-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-VI-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 44. VAUREL AURA Cedar & Rain Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cedar & Rain Eau de Parfum', 'vaurel-aura-cedar-rain-edp', 'Clean Himalayan cedar bathed in crisp alpine rain', 'Clean Himalayan cedar bathed in crisp alpine rain · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Rain Accord · Blue Cypress · Grapefruit', 'Himalayan Cedar · Juniper · Lavender', 'Oakmoss · Mineral Amber · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cedar-rain-edp-10ml.jpg', 'VAUREL AURA Cedar & Rain Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cedar-rain-edp-50ml.jpg', 'VAUREL AURA Cedar & Rain Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cedar-rain-edp-100ml.jpg', 'VAUREL AURA Cedar & Rain Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CR-10ML', 699, 529, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CR-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CR-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 45. VAUREL AURA Cinnamon Bark Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Cinnamon Bark Eau de Parfum', 'vaurel-aura-cinnamon-bark-edp', 'Aromatic Ceylon cinnamon warmed by smooth labdanum and vanilla', 'Aromatic Ceylon cinnamon warmed by smooth labdanum and vanilla · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Ceylon Cinnamon · Apple · Bergamot', 'Clove · Labdanum · Guaiac', 'Aged Bourbon Vanilla · Amber · Cedar',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-cinnamon-bark-edp-10ml.jpg', 'VAUREL AURA Cinnamon Bark Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-cinnamon-bark-edp-50ml.jpg', 'VAUREL AURA Cinnamon Bark Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-cinnamon-bark-edp-100ml.jpg', 'VAUREL AURA Cinnamon Bark Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CNB-10ML', 699, 499, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CNB-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CNB-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 46. VAUREL AURA Midnight Plum Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Midnight Plum Eau de Parfum', 'vaurel-aura-midnight-plum-edp', 'Lush dark plum steeped in saffron and velvet patchouli', 'Lush dark plum steeped in saffron and velvet patchouli · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Spiced Plum · Pomegranate · Saffron', 'Black Rose · Incense · Amber', 'Patchouli · Dark Vanilla · Suede',
    10, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-midnight-plum-edp-10ml.jpg', 'VAUREL AURA Midnight Plum Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-midnight-plum-edp-50ml.jpg', 'VAUREL AURA Midnight Plum Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-midnight-plum-edp-100ml.jpg', 'VAUREL AURA Midnight Plum Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MP-10ML', 699, 549, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MP-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MP-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 47. VAUREL AURA Neroli Silk Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Neroli Silk Eau de Parfum', 'vaurel-aura-neroli-silk-edp', 'Luminously sweet neroli blossoms wrapped in cashmere musk', 'Luminously sweet neroli blossoms wrapped in cashmere musk · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Orange Blossom · Bergamot · Pear', 'Neroli · White Jasmine · Honey', 'Clean Musk · Cashmeran · Cedar',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-neroli-silk-edp-10ml.jpg', 'VAUREL AURA Neroli Silk Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-neroli-silk-edp-50ml.jpg', 'VAUREL AURA Neroli Silk Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-neroli-silk-edp-100ml.jpg', 'VAUREL AURA Neroli Silk Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-NRS-10ML', 699, 529, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-NRS-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-NRS-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 48. VAUREL AURA Bamboo Breeze Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Bamboo Breeze Eau de Parfum', 'vaurel-aura-bamboo-breeze-edp', 'Zen-like bamboo water with crisp pear and soft green tea', 'Zen-like bamboo water with crisp pear and soft green tea · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Green Bamboo · Asian Pear · Citron', 'Lotus Flower · Jasmine Dew · Matcha', 'White Cedar · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-bamboo-breeze-edp-10ml.jpg', 'VAUREL AURA Bamboo Breeze Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-bamboo-breeze-edp-50ml.jpg', 'VAUREL AURA Bamboo Breeze Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-bamboo-breeze-edp-100ml.jpg', 'VAUREL AURA Bamboo Breeze Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-BB-10ML', 699, 499, 23, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-BB-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-BB-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 49. VAUREL AURA Royal Musk Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'best-sellers' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'musk' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Royal Musk Eau de Parfum', 'vaurel-aura-royal-musk-edp', 'Second-skin luxury white musk with luminous iris depth', 'Second-skin luxury white musk with luminous iris depth · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Aldehydes · Pink Pepper · Pear', 'White Musk · Orris · Rose', 'Ambrette Seed · Sandalwood · Amber',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-royal-musk-edp-10ml.jpg', 'VAUREL AURA Royal Musk Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-royal-musk-edp-50ml.jpg', 'VAUREL AURA Royal Musk Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-royal-musk-edp-100ml.jpg', 'VAUREL AURA Royal Musk Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-RYM-10ML', 699, 499, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-RYM-50ML', 1050, 999, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-RYM-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 50. VAUREL AURA Espresso Oud Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Espresso Oud Eau de Parfum', 'vaurel-aura-espresso-oud-edp', 'Rich roasted espresso poured over smoky oud and tonka', 'Rich roasted espresso poured over smoky oud and tonka · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Roasted Arabica · Cardamom · Pepper', 'Dark Oud · Roasted Hazelnut · Incense', 'Cedarwood · Patchouli · Tonka',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-espresso-oud-edp-10ml.jpg', 'VAUREL AURA Espresso Oud Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-espresso-oud-edp-50ml.jpg', 'VAUREL AURA Espresso Oud Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-espresso-oud-edp-100ml.jpg', 'VAUREL AURA Espresso Oud Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-EO-10ML', 699, 549, 29, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-EO-50ML', 1050, 999, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-EO-100ML', 2000, 1999, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 51. VAUREL AURA Magnolia Dew Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Magnolia Dew Eau de Parfum', 'vaurel-aura-magnolia-dew-edp', 'Crisp spring morning magnolia and delicate lily droplets', 'Crisp spring morning magnolia and delicate lily droplets · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Dewy Bergamot · Green Apple · Lemon', 'White Magnolia · Lily of Valley · Rose', 'Cotton Musk · Blonde Wood',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-magnolia-dew-edp-10ml.jpg', 'VAUREL AURA Magnolia Dew Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-magnolia-dew-edp-50ml.jpg', 'VAUREL AURA Magnolia Dew Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-magnolia-dew-edp-100ml.jpg', 'VAUREL AURA Magnolia Dew Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-MD-10ML', 699, 499, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-MD-50ML', 1050, 999, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-MD-100ML', 2000, 1999, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 52. VAUREL AURA Graphite Spice Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'noir' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Graphite Spice Eau de Parfum', 'vaurel-aura-graphite-spice-edp', 'Sharp mineral spice tailored for sharp modern evenings', 'Sharp mineral spice tailored for sharp modern evenings · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Crushed Cardamom · Nutmeg · Elemi', 'Mineral Graphite · Sage · Geranium', 'Vetiver · Cedar · Black Amber',
    10, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-graphite-spice-edp-10ml.jpg', 'VAUREL AURA Graphite Spice Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-graphite-spice-edp-50ml.jpg', 'VAUREL AURA Graphite Spice Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-graphite-spice-edp-100ml.jpg', 'VAUREL AURA Graphite Spice Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-GS-10ML', 699, 549, 27, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-GS-50ML', 1050, 999, 21, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-GS-100ML', 2000, 1999, 17, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 53. VAUREL AURA Citrus & Vetiver Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Citrus & Vetiver Eau de Parfum', 'vaurel-aura-citrus-vetiver-edp', 'Bright orchard citrus grounded in refined earthy vetiver', 'Bright orchard citrus grounded in refined earthy vetiver · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Pomelo · Blood Orange · Ginger', 'Vetiver Heart · Geranium · Juniper', 'Oakmoss · White Cedar · Musk',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-citrus-vetiver-edp-10ml.jpg', 'VAUREL AURA Citrus & Vetiver Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-citrus-vetiver-edp-50ml.jpg', 'VAUREL AURA Citrus & Vetiver Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-citrus-vetiver-edp-100ml.jpg', 'VAUREL AURA Citrus & Vetiver Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-CV-10ML', 699, 529, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-CV-50ML', 1050, 999, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-CV-100ML', 2000, 1999, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 54. VAUREL AURA Silk Saffron Eau de Parfum
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'luxe' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Silk Saffron Eau de Parfum', 'vaurel-aura-silk-saffron-edp', 'Sheer saffron veil floating over luminous golden amber', 'Sheer saffron veil floating over luminous golden amber · Eau de Parfum · HSN 3303.', v_cat_id, v_sf_id,
    'EDP', 'Red Saffron · Mandarin · Pear', 'Silk Amber · Sandalwood · Rose', 'Creamy Musk · Vanilla · Benzoin',
    9, 9, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-silk-saffron-edp-10ml.jpg', 'VAUREL AURA Silk Saffron Eau de Parfum 10ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-silk-saffron-edp-50ml.jpg', 'VAUREL AURA Silk Saffron Eau de Parfum 50ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-silk-saffron-edp-100ml.jpg', 'VAUREL AURA Silk Saffron Eau de Parfum 100ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Spray', 'VA-SS-10ML', 699, 499, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '50ml', 'Spray', 'VA-SS-50ML', 1050, 999, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '100ml', 'Spray', 'VA-SS-100ML', 2000, 1999, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 55. VAUREL AURA Noir & Gold Aura Duo
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'gift-sets' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'aura' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Noir & Gold Aura Duo', 'vaurel-aura-noir-gold-aura-duo-set', 'Paired 2 × 50 ml evening luxury gift box (Noir Intense + Velvet Gold)', 'Paired 2 × 50 ml evening luxury gift box (Noir Intense + Velvet Gold) · Gift Box · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Saffron · Black Cardamom · Bergamot', 'Velvet Amber · Cedarwood · Oud', 'Vanilla · Patchouli · Labdanum',
    8, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-noir-gold-aura-duo-set-2x50ml.jpg', 'VAUREL AURA Noir & Gold Aura Duo 2x50ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '2x50ml', 'Spray', 'VA-NGD-SET', 2000, 1899, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 56. VAUREL AURA Bloom Atelier Gift Box
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'gift-sets' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Bloom Atelier Gift Box', 'vaurel-aura-bloom-atelier-gift-set', 'Floral curation box featuring three 10 ml artisanal florals', 'Floral curation box featuring three 10 ml artisanal florals · Gift Box · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Damascus Rose · Anjou Pear · White Tea', 'Jasmine Sambac · Pink Peony · Lotus', 'White Musk · Cedar · Sandalwood',
    8, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-bloom-atelier-gift-set-3x10ml.jpg', 'VAUREL AURA Bloom Atelier Gift Box 3x10ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '3x10ml', 'Spray', 'VA-BAG-SET', 699, 499, 19, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 57. VAUREL AURA Fresh Discovery Vault
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'discovery-miniatures' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Fresh Discovery Vault', 'vaurel-aura-fresh-discovery-vault-set', 'Crisp summer exploration box with citrus, marine & rain minis', 'Crisp summer exploration box with citrus, marine & rain minis · Discovery Set · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Bergamot · Sea Salt · Mint Leaf', 'White Sage · Neroli · Bamboo', 'Driftwood · Vetiver · Musk',
    8, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-fresh-discovery-vault-set-3x10ml.jpg', 'VAUREL AURA Fresh Discovery Vault 3x10ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '3x10ml', 'Spray', 'VA-FDV-SET', 699, 499, 25, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 58. VAUREL AURA Royal Reserve 5pc Discovery
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'gift-sets' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'luxe' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Royal Reserve 5pc Discovery', 'vaurel-aura-royal-reserve-5pc-set', 'Luxury 5 × 10 ml Eau de Parfum wardrobe gift collection', 'Luxury 5 × 10 ml Eau de Parfum wardrobe gift collection · Gift Box · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Saffron · Almond · Cardamom', 'Amber · Vanilla · Sandalwood', 'Tonka · Musk · Oud',
    8, 9, '3303',
    TRUE, FALSE, TRUE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-royal-reserve-5pc-set-5x10ml.jpg', 'VAUREL AURA Royal Reserve 5pc Discovery 5x10ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '5x10ml', 'Spray', 'VA-RR5-SET', 1499, 1199, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 59. VAUREL AURA Bridal & Festive Duo Box
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'gift-sets' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Bridal & Festive Duo Box', 'vaurel-aura-bridal-festive-duo-set', 'Celebratory gift set pairing For Her floral & Gold amber signatures', 'Celebratory gift set pairing For Her floral & Gold amber signatures · Gift Box · HSN 3303.', v_cat_id, v_sf_id,
    'Discovery', 'Damascus Rose · Saffron · Lychee', 'Jasmine · Golden Amber · Tuberose', 'Madagascar Vanilla · Cashmere · Sandalwood',
    8, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-bridal-festive-duo-set-2x50ml.jpg', 'VAUREL AURA Bridal & Festive Duo Box 2x50ml', TRUE, 0);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '2x50ml', 'Spray', 'VA-BFD-SET', 2000, 1899, 23, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 60. VAUREL AURA Velvet Amber Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Velvet Amber Solid Balm', 'vaurel-aura-velvet-amber-solid-balm', 'Alcohol-free skin-melting saffron, golden amber & Madagascar vanilla balm', 'Alcohol-free skin-melting saffron, golden amber & Madagascar vanilla balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Kashmiri Saffron · Bergamot', 'Golden Amber · Labdanum', 'Madagascar Vanilla · Sandalwood',
    8, 6, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-velvet-amber-solid-balm-10g.jpg', 'VAUREL AURA Velvet Amber Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-velvet-amber-solid-balm-15g.jpg', 'VAUREL AURA Velvet Amber Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-velvet-amber-solid-balm-20g.jpg', 'VAUREL AURA Velvet Amber Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-VASB-10G', 599, 499, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-VASB-15G', 799, 699, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-VASB-20G', 999, 899, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 61. VAUREL AURA Rose Petal Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Rose Petal Solid Balm', 'vaurel-aura-rose-petal-solid-balm', 'Silky Damask rose, peony silk & creamy white musk pulse-point balm', 'Silky Damask rose, peony silk & creamy white musk pulse-point balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Pink Lychee · Bergamot', 'Damask Rose · White Peony', 'Skin Musk · Cashmere Wood',
    7, 6, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-rose-petal-solid-balm-10g.jpg', 'VAUREL AURA Rose Petal Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-rose-petal-solid-balm-15g.jpg', 'VAUREL AURA Rose Petal Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-rose-petal-solid-balm-20g.jpg', 'VAUREL AURA Rose Petal Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-RPSB-10G', 599, 499, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-RPSB-15G', 799, 699, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-RPSB-20G', 999, 899, 15, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 62. VAUREL AURA Royal Oud Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Royal Oud Solid Balm', 'vaurel-aura-royal-oud-solid-balm', 'Concentrated smoky Assam oud, black cardamom & dark leather balm', 'Concentrated smoky Assam oud, black cardamom & dark leather balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Black Cardamom · Nutmeg', 'Aged Assam Oud · Suede', 'Guaiac Wood · Black Amber',
    9, 7, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-royal-oud-solid-balm-10g.jpg', 'VAUREL AURA Royal Oud Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-royal-oud-solid-balm-15g.jpg', 'VAUREL AURA Royal Oud Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-royal-oud-solid-balm-20g.jpg', 'VAUREL AURA Royal Oud Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-ROSB-10G', 649, 549, 24, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-ROSB-15G', 899, 749, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-ROSB-20G', 1099, 949, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 63. VAUREL AURA White Musk Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'musk' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA White Musk Solid Balm', 'vaurel-aura-white-musk-solid-balm', 'Pure skin-warming white musk, iris butter & shea botanical balm', 'Pure skin-warming white musk, iris butter & shea botanical balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Aldehydes · White Pear', 'Iris Butter · Cotton Blossom', 'Pure White Musk · White Cedar',
    8, 5, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-white-musk-solid-balm-10g.jpg', 'VAUREL AURA White Musk Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-white-musk-solid-balm-15g.jpg', 'VAUREL AURA White Musk Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-white-musk-solid-balm-20g.jpg', 'VAUREL AURA White Musk Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-WMSB-10G', 599, 499, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-WMSB-15G', 799, 699, 25, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-WMSB-20G', 999, 899, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 64. VAUREL AURA Coastal Neroli Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Coastal Neroli Solid Balm', 'vaurel-aura-coastal-neroli-solid-balm', 'Sunlit Sicilian neroli, sea salt & crisp bergamot travel balm', 'Sunlit Sicilian neroli, sea salt & crisp bergamot travel balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Sicilian Bergamot · Lime Zest', 'Neroli Blossom · Sea Spray', 'Driftwood · Clean Ambergris',
    7, 6, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-coastal-neroli-solid-balm-10g.jpg', 'VAUREL AURA Coastal Neroli Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-coastal-neroli-solid-balm-15g.jpg', 'VAUREL AURA Coastal Neroli Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-coastal-neroli-solid-balm-20g.jpg', 'VAUREL AURA Coastal Neroli Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-CNSB-10G', 599, 499, 22, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-CNSB-15G', 799, 699, 20, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-CNSB-20G', 999, 899, 14, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 65. VAUREL AURA Saffron Silk Solid Balm
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Saffron Silk Solid Balm', 'vaurel-aura-saffron-silk-solid-balm', 'Luminous saffron gold, toasted tonka & cardamom spice compact balm', 'Luminous saffron gold, toasted tonka & cardamom spice compact balm · Solid Perfume Balm · HSN 3303.', v_cat_id, v_sf_id,
    'Solid', 'Red Saffron · Green Cardamom', 'Cinnamon Bark · Golden Honey', 'Roasted Tonka · Mysore Sandal',
    8, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-saffron-silk-solid-balm-10g.jpg', 'VAUREL AURA Saffron Silk Solid Balm 10g', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-saffron-silk-solid-balm-15g.jpg', 'VAUREL AURA Saffron Silk Solid Balm 15g', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-saffron-silk-solid-balm-20g.jpg', 'VAUREL AURA Saffron Silk Solid Balm 20g', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10g', 'Solid', 'VA-SSSB-10G', 649, 549, 25, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '15g', 'Solid', 'VA-SSSB-15G', 899, 749, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '20g', 'Solid', 'VA-SSSB-20G', 1099, 949, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 66. VAUREL AURA Pure White Musk Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'musk' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Pure White Musk Roll-On', 'vaurel-aura-pure-white-musk-roll-on', 'Alcohol-free botanical white musk & sandal oil roller with steel ball', 'Alcohol-free botanical white musk & sandal oil roller with steel ball · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Clean Linen · Bergamot', 'White Lotus · Lily', 'Pure White Musk · Sandalwood',
    9, 6, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-pure-white-musk-roll-on-6ml.jpg', 'VAUREL AURA Pure White Musk Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-pure-white-musk-roll-on-10ml.jpg', 'VAUREL AURA Pure White Musk Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-pure-white-musk-roll-on-12ml.jpg', 'VAUREL AURA Pure White Musk Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-PWRO-6ML', 499, 399, 34, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-PWRO-10ML', 599, 499, 30, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-PWRO-12ML', 699, 599, 22, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 67. VAUREL AURA Oud Royal Attar Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'men' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'oud' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Oud Royal Attar Roll-On', 'vaurel-aura-oud-royal-roll-on', 'Aged Assam agarwood, smoked saffron & velvet amber roller oil', 'Aged Assam agarwood, smoked saffron & velvet amber roller oil · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Kashmiri Saffron · Clove', 'Assam Agarwood · Patchouli', 'Dark Amber · Smoked Cedar',
    10, 8, '3303',
    TRUE, TRUE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-oud-royal-roll-on-6ml.jpg', 'VAUREL AURA Oud Royal Attar Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-oud-royal-roll-on-10ml.jpg', 'VAUREL AURA Oud Royal Attar Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-oud-royal-roll-on-12ml.jpg', 'VAUREL AURA Oud Royal Attar Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-ORRO-6ML', 549, 449, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-ORRO-10ML', 699, 549, 26, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-ORRO-12ML', 799, 649, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 68. VAUREL AURA Blooming Rose Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'women' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'bloom' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Blooming Rose Roll-On', 'vaurel-aura-blooming-rose-roll-on', 'Dewy pink Damask rose, mandarin & silky peony pulse-point roller oil', 'Dewy pink Damask rose, mandarin & silky peony pulse-point roller oil · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Mandarin Zest · Pink Berry', 'Damask Rose · Silk Peony', 'Soft Musk · White Amber',
    8, 6, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-blooming-rose-roll-on-6ml.jpg', 'VAUREL AURA Blooming Rose Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-blooming-rose-roll-on-10ml.jpg', 'VAUREL AURA Blooming Rose Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-blooming-rose-roll-on-12ml.jpg', 'VAUREL AURA Blooming Rose Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-BRRO-6ML', 499, 399, 30, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-BRRO-10ML', 599, 499, 28, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-BRRO-12ML', 699, 599, 20, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 69. VAUREL AURA Golden Saffron Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'gold' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Golden Saffron Roll-On', 'vaurel-aura-golden-saffron-roll-on', 'Radiant saffron gold, honey amber & creamy sandalwood oil roller', 'Radiant saffron gold, honey amber & creamy sandalwood oil roller · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Kashmiri Saffron · Pink Pepper', 'Wildflower Honey · Jasmine', 'Vanilla Bean · Golden Amber',
    9, 7, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-golden-saffron-roll-on-6ml.jpg', 'VAUREL AURA Golden Saffron Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-golden-saffron-roll-on-10ml.jpg', 'VAUREL AURA Golden Saffron Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-golden-saffron-roll-on-12ml.jpg', 'VAUREL AURA Golden Saffron Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-GSRO-6ML', 499, 399, 28, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-GSRO-10ML', 599, 499, 24, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-GSRO-12ML', 699, 599, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 70. VAUREL AURA Ocean Breeze Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'unisex' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'fresh' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Ocean Breeze Roll-On', 'vaurel-aura-ocean-breeze-roll-on', 'Crisp Malpe coastal sea mist, crushed mint & citrus zest roller oil', 'Crisp Malpe coastal sea mist, crushed mint & citrus zest roller oil · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Calabrian Lemon · Crushed Mint', 'Coastal Sea Mist · Sage', 'White Cedar · Sheer Musk',
    8, 6, '3303',
    FALSE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-ocean-breeze-roll-on-6ml.jpg', 'VAUREL AURA Ocean Breeze Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-ocean-breeze-roll-on-10ml.jpg', 'VAUREL AURA Ocean Breeze Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-ocean-breeze-roll-on-12ml.jpg', 'VAUREL AURA Ocean Breeze Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-OBRO-6ML', 499, 399, 32, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-OBRO-10ML', 599, 499, 26, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-OBRO-12ML', 699, 599, 18, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- 71. VAUREL AURA Spiced Sandal Roll-On
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'new-launches' LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = 'aura' LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    'VAUREL AURA Spiced Sandal Roll-On', 'vaurel-aura-spiced-sandal-roll-on', 'Creamy Mysore sandalwood, warm cinnamon & toasted tonka bean roller oil', 'Creamy Mysore sandalwood, warm cinnamon & toasted tonka bean roller oil · Roll-On Perfume · HSN 3303.', v_cat_id, v_sf_id,
    'Roll-On', 'Ceylon Cinnamon · Bergamot', 'Mysore Sandalwood · Heliotrope', 'Roasted Tonka · Resin Amber',
    9, 7, '3303',
    TRUE, FALSE, FALSE, NULL, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
    (v_prod_id, '/images/products/vaurel-aura-spiced-sandal-roll-on-6ml.jpg', 'VAUREL AURA Spiced Sandal Roll-On 6ml', FALSE, 0),
    (v_prod_id, '/images/products/vaurel-aura-spiced-sandal-roll-on-10ml.jpg', 'VAUREL AURA Spiced Sandal Roll-On 10ml', TRUE, 1),
    (v_prod_id, '/images/products/vaurel-aura-spiced-sandal-roll-on-12ml.jpg', 'VAUREL AURA Spiced Sandal Roll-On 12ml', FALSE, 2);
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '6ml', 'Roll-On', 'VA-SSRO-6ML', 549, 449, 26, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '10ml', 'Roll-On', 'VA-SSRO-10ML', 699, 549, 22, 10, TRUE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;
  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, '12ml', 'Roll-On', 'VA-SSRO-12ML', 799, 649, 16, 10, FALSE, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;

  -- Archive legacy broken/un-imaged duplicate seed rows without custom uploaded Storage photos
  UPDATE public.products p
  SET status = 'archived'
  WHERE p.slug NOT IN ('vaurel-aura-velvet-gold-edp', 'vaurel-aura-noir-intense-edp', 'vaurel-aura-bloom-rose-edp', 'vaurel-aura-aqua-azure-edp', 'vaurel-aura-vanilla-whisper-edp', 'vaurel-aura-smoked-oud-leather-edp', 'vaurel-aura-peony-silk-edp', 'vaurel-aura-neroli-sun-edp', 'vaurel-aura-discovery-mini-gift-set', 'vaurel-aura-saffron-royal-edp', 'vaurel-aura-midnight-vetiver-edp', 'vaurel-aura-jasmine-nuit-edp', 'vaurel-aura-coastal-citrus-edp', 'vaurel-aura-amber-elixir-edp', 'vaurel-aura-oud-mystique-edp', 'vaurel-aura-blush-magnolia-edp', 'vaurel-aura-bergamot-air-edp', 'vaurel-aura-cashmere-cedar-edp', 'vaurel-aura-obsidian-leather-edp', 'vaurel-aura-rose-de-mai-edp', 'vaurel-aura-marine-sage-edp', 'vaurel-aura-golden-tonka-edp', 'vaurel-aura-tobacco-bourbon-edp', 'vaurel-aura-white-tea-bloom-edp', 'vaurel-aura-mint-verbena-edp', 'vaurel-aura-cardamom-silk-edp', 'vaurel-aura-dark-patchouli-edp', 'vaurel-aura-lotus-velvet-edp', 'vaurel-aura-rainforest-moss-edp', 'vaurel-aura-santal-amber-edp', 'vaurel-aura-black-iris-edp', 'vaurel-aura-tuberose-mist-edp', 'vaurel-aura-eucalyptus-ice-edp', 'vaurel-aura-spiced-honey-edp', 'vaurel-aura-ebony-wood-edp', 'vaurel-aura-cherry-blossom-edp', 'vaurel-aura-cucumber-mint-edp', 'vaurel-aura-mirage-incense-edp', 'vaurel-aura-caramel-ambergris-edp', 'vaurel-aura-orchid-noir-edp', 'vaurel-aura-mandarin-leaf-edp', 'vaurel-aura-oud-rose-royale-edp', 'vaurel-aura-velvet-iris-edp', 'vaurel-aura-cedar-rain-edp', 'vaurel-aura-cinnamon-bark-edp', 'vaurel-aura-midnight-plum-edp', 'vaurel-aura-neroli-silk-edp', 'vaurel-aura-bamboo-breeze-edp', 'vaurel-aura-royal-musk-edp', 'vaurel-aura-espresso-oud-edp', 'vaurel-aura-magnolia-dew-edp', 'vaurel-aura-graphite-spice-edp', 'vaurel-aura-citrus-vetiver-edp', 'vaurel-aura-silk-saffron-edp', 'vaurel-aura-noir-gold-aura-duo-set', 'vaurel-aura-bloom-atelier-gift-set', 'vaurel-aura-fresh-discovery-vault-set', 'vaurel-aura-royal-reserve-5pc-set', 'vaurel-aura-bridal-festive-duo-set', 'vaurel-aura-velvet-amber-solid-balm', 'vaurel-aura-rose-petal-solid-balm', 'vaurel-aura-royal-oud-solid-balm', 'vaurel-aura-white-musk-solid-balm', 'vaurel-aura-coastal-neroli-solid-balm', 'vaurel-aura-saffron-silk-solid-balm', 'vaurel-aura-pure-white-musk-roll-on', 'vaurel-aura-oud-royal-roll-on', 'vaurel-aura-blooming-rose-roll-on', 'vaurel-aura-golden-saffron-roll-on', 'vaurel-aura-ocean-breeze-roll-on', 'vaurel-aura-spiced-sandal-roll-on')
    AND NOT EXISTS (
      SELECT 1 FROM public.product_images pi
      WHERE pi.product_id = p.id AND pi.image_url LIKE 'https://%'
    );

  -- Deactivate any legacy 30ml variants
  UPDATE public.product_variants
  SET is_active = FALSE
  WHERE lower(size_label) = '30ml';
END $$;
