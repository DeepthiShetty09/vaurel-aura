import { useEffect, useState } from 'react';
import {
  Edit3,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import {
  BOTTLE_SIZES,
  FRAGRANCE_TYPES,
  VARIANT_FORMAT_TYPES,
} from '../../config/constants';
import { formatINR } from '../../utils/formatters';
import {
  logActivity,
  slugify,
  uploadToBucket,
} from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';
import ProductImage from '../../components/common/ProductImage';

const EMPTY_VARIANT = () => ({
  id: null,
  size_label: '50ml',
  format_type: 'Spray',
  sku: `VA-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
  mrp_inr: 1999,
  selling_price_inr: 1499,
  stock_qty: 25,
  low_stock_threshold: 10,
  is_default: false,
  is_active: true,
});

const EMPTY_PRODUCT = {
  id: null,
  name: '',
  slug: '',
  subtitle: '',
  description: '',
  category_id: '',
  subcategory_id: '',
  scent_family_id: '',
  supplier_id: '',
  fragrance_type: 'EDP',
  top_notes: '',
  heart_notes: '',
  base_notes: '',
  longevity_rating: 8,
  sillage_rating: 7,
  hsn_code: '3303',
  is_featured: false,
  is_bestseller: false,
  is_limited_edition: false,
  limited_stock_cap: '',
  status: 'active',
};

export default function AdminProductsPage() {
  const { user, role } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [scentFamilies, setScentFamilies] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([
    { ...EMPTY_VARIANT(), is_default: true },
  ]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const [prodRes, catRes, scentRes, supRes] = await Promise.all([
      supabase
        .from('products')
        .select(
          '*, category:categories!products_category_id_fkey(name), scent_families(name), suppliers(name), product_images(*), product_variants(*)'
        )
        .order('created_at', { ascending: false }),
      supabase.from('categories').select('id, name, parent_id').order('display_order'),
      supabase.from('scent_families').select('id, name').order('display_order'),
      supabase.from('suppliers').select('id, name').eq('is_active', true).order('name'),
    ]);

    if (prodRes.error) {
      setAlert({ type: 'error', message: prodRes.error.message });
    } else {
      setProducts(prodRes.data || []);
    }
    setCategories(catRes.data || []);
    setScentFamilies(scentRes.data || []);
    setSuppliers(supRes.data || []);
    setLoading(false);
  }

  const parentCategories = categories.filter((c) => !c.parent_id);
  const subcategories = categories.filter(
    (c) => c.parent_id && (!form.category_id || c.parent_id === form.category_id)
  );

  function openCreateModal() {
    setForm({
      ...EMPTY_PRODUCT,
      category_id: parentCategories[0]?.id || '',
      scent_family_id: scentFamilies[0]?.id || '',
      supplier_id: suppliers[0]?.id || '',
    });
    setImages([]);
    setVariants([{ ...EMPTY_VARIANT(), is_default: true }]);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setForm({
      id: product.id,
      name: product.name || '',
      slug: product.slug || '',
      subtitle: product.subtitle || '',
      description: product.description || '',
      category_id: product.category_id || '',
      subcategory_id: product.subcategory_id || '',
      scent_family_id: product.scent_family_id || '',
      supplier_id: product.supplier_id || '',
      fragrance_type: product.fragrance_type || 'EDP',
      top_notes: product.top_notes || '',
      heart_notes: product.heart_notes || '',
      base_notes: product.base_notes || '',
      longevity_rating: product.longevity_rating ?? 8,
      sillage_rating: product.sillage_rating ?? 7,
      hsn_code: product.hsn_code || '3303',
      is_featured: Boolean(product.is_featured),
      is_bestseller: Boolean(product.is_bestseller),
      is_limited_edition: Boolean(product.is_limited_edition),
      limited_stock_cap: product.limited_stock_cap ?? '',
      status: product.status || 'active',
    });

    const sortedImgs = [...(product.product_images || [])].sort(
      (a, b) => (a.display_order || 0) - (b.display_order || 0)
    );
    setImages(sortedImgs);

    const existingVars = product.product_variants || [];
    setVariants(
      existingVars.length > 0
        ? existingVars
        : [{ ...EMPTY_VARIANT(), is_default: true }]
    );
    setModalOpen(true);
  }

  async function handleImageUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploadedUrls = await Promise.all(
        files.map((file) => uploadToBucket('product-images', file, 'perfumes'))
      );
      setImages((prev) => {
        const hasPrimary = prev.some((img) => img.is_primary);
        const appended = uploadedUrls.map((url, idx) => ({
          id: null,
          image_url: url,
          alt_text: form.name || 'VAUREL AURA Fragrance',
          is_primary: !hasPrimary && idx === 0,
          display_order: prev.length + idx,
        }));
        return [...prev, ...appended];
      });
    } catch (err) {
      setAlert({ type: 'error', message: `Upload failed: ${err.message}` });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function setPrimaryImage(index) {
    setImages((prev) =>
      prev.map((img, i) => ({ ...img, is_primary: i === index }))
    );
  }

  function removeImage(index) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length > 0 && !next.some((img) => img.is_primary)) {
        next[0] = { ...next[0], is_primary: true };
      }
      return next.map((img, i) => ({ ...img, display_order: i }));
    });
  }

  function updateVariantField(index, field, value) {
    setVariants((prev) =>
      prev.map((v, idx) => {
        if (field === 'is_default' && value === true) {
          return { ...v, is_default: idx === index };
        }
        return idx === index ? { ...v, [field]: value } : v;
      })
    );
  }

  function computeDiscount(mrp, selling) {
    const m = Number(mrp || 0);
    const s = Number(selling || 0);
    if (m > 0 && m > s) {
      return Math.round(((m - s) / m) * 100);
    }
    return 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setAlert({ type: '', message: '' });

    try {
      const payload = {
        name: form.name.trim(),
        slug: (form.slug || slugify(form.name)).trim(),
        subtitle: form.subtitle.trim() || null,
        description: form.description.trim(),
        category_id: form.category_id || null,
        subcategory_id: form.subcategory_id || null,
        scent_family_id: form.scent_family_id || null,
        supplier_id: form.supplier_id || null,
        fragrance_type: form.fragrance_type,
        top_notes: form.top_notes.trim(),
        heart_notes: form.heart_notes.trim(),
        base_notes: form.base_notes.trim(),
        longevity_rating: Number(form.longevity_rating),
        sillage_rating: Number(form.sillage_rating),
        hsn_code: form.hsn_code.trim() || '3303',
        is_featured: form.is_featured,
        is_bestseller: form.is_bestseller,
        is_limited_edition: form.is_limited_edition,
        limited_stock_cap:
          form.is_limited_edition && form.limited_stock_cap !== ''
            ? Number(form.limited_stock_cap)
            : null,
        status: form.status,
      };

      let productId = form.id;
      if (productId) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', productId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        productId = data.id;
      }

      // Sync normalized product_images
      if (form.id) {
        await supabase
          .from('product_images')
          .delete()
          .eq('product_id', productId);
      }
      if (images.length > 0) {
        const imgRows = images.map((img, idx) => ({
          product_id: productId,
          image_url: img.image_url,
          alt_text: img.alt_text || payload.name,
          is_primary: Boolean(img.is_primary),
          display_order: idx,
        }));
        const { error: imgErr } = await supabase
          .from('product_images')
          .insert(imgRows);
        if (imgErr) throw imgErr;
      }

      // Sync product_variants
      if (form.id) {
        const keepIds = variants.map((v) => v.id).filter(Boolean);
        const { data: dbVars } = await supabase
          .from('product_variants')
          .select('id')
          .eq('product_id', productId);
        const toDel = (dbVars || [])
          .map((v) => v.id)
          .filter((id) => !keepIds.includes(id));
        if (toDel.length > 0) {
          await supabase.from('product_variants').delete().in('id', toDel);
        }
      }

      const hasDefault = variants.some((v) => v.is_default);
      for (let i = 0; i < variants.length; i += 1) {
        const v = variants[i];
        const variantPayload = {
          product_id: productId,
          size_label: v.size_label,
          format_type: v.format_type,
          sku: v.sku.trim(),
          mrp_inr: Number(v.mrp_inr),
          selling_price_inr: Number(v.selling_price_inr),
          stock_qty: Number(v.stock_qty),
          low_stock_threshold: Number(v.low_stock_threshold ?? 10),
          is_default: hasDefault ? Boolean(v.is_default) : i === 0,
          is_active: v.is_active !== false,
        };

        if (v.id) {
          const { error } = await supabase
            .from('product_variants')
            .update(variantPayload)
            .eq('id', v.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('product_variants')
            .insert(variantPayload);
          if (error) throw error;
        }
      }

      await logActivity({
        actorId: user?.id,
        actorRole: role,
        action: form.id ? 'update_product' : 'create_product',
        entityType: 'product',
        entityId: productId,
        details: { name: payload.name, variants_count: variants.length },
      });

      setModalOpen(false);
      setAlert({
        type: 'success',
        message: `Fragrance "${payload.name}" saved successfully.`,
      });
      await fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}" and its images/variants?`))
      return;
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'delete_product',
      entityType: 'product',
      entityId: product.id,
      details: { name: product.name },
    });
    setAlert({ type: 'success', message: `Deleted "${product.name}".` });
    fetchData();
  }

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.scent_families?.name || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalog Architecture"
        title="Products, Images & Variants"
        subtitle="Manage perfumes, Three-Tier olfactory notes, normalized product_images, suppliers, and multi-size INR pricing."
        action={
          <button type="button" onClick={openCreateModal} className="btn-gold gap-2">
            <Plus className="h-4 w-4" /> Add Fragrance
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 max-w-sm relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search fragrance or scent family..."
          className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm focus:border-gold focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Fragrance</th>
                <th className="px-4 py-3.5 font-semibold">Category / Family</th>
                <th className="px-4 py-3.5 font-semibold">Supplier</th>
                <th className="px-4 py-3.5 font-semibold">Variants & Stock</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-ink-muted">
                    Loading products...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-ink-muted">
                    No fragrances created yet. Click "Add Fragrance" to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const imgs = product.product_images || [];
                  const primary =
                    imgs.find((i) => i.is_primary) || imgs[0] || null;
                  const vars = product.product_variants || [];
                  const totalStock = vars.reduce(
                    (s, v) => s + Number(v.stock_qty || 0),
                    0
                  );
                  const minPrice = vars.length
                    ? Math.min(...vars.map((v) => Number(v.selling_price_inr)))
                    : 0;

                  return (
                    <tr key={product.id} className="hover:bg-ivory/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-11 shrink-0 overflow-hidden rounded-btn border border-border-light bg-ivory">
                            <ProductImage
                              src={primary?.image_url}
                              fallbackSrc={
                                product.slug
                                  ? `/images/products/${product.slug}-${(vars.find((v) => v.is_default) || vars[0])?.size_label || '50ml'}.jpg`
                                  : ''
                              }
                              productName={product.name}
                              sizeLabel={
                                (
                                  vars.find((v) => v.is_default) ||
                                  vars[0]
                                )?.size_label || ''
                              }
                              disableScaling
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-ink-primary">
                              {product.name}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {product.fragrance_type} · From {formatINR(minPrice)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">
                        <p>{product.category?.name || '—'}</p>
                        <p className="text-xs text-gold-hover">
                          {product.scent_families?.name || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary">
                        {product.suppliers?.name || 'In-House'}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium">
                          {vars.length} variant{vars.length === 1 ? '' : 's'}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {totalStock} units total
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-gold hover:text-ink-primary"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-semantic-error hover:text-semantic-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit ${form.name}` : 'Create New Fragrance'}
        subtitle="Configure taxonomy, supplier, olfactory pyramid, normalized images, and INR variants."
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                    slug: prev.id ? prev.slug : slugify(e.target.value),
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Slug *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Subtitle
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                placeholder="e.g. Limited Extrait Collection"
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Category
              </label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category_id: e.target.value,
                    subcategory_id: '',
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="">Select Category</option>
                {parentCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Subcategory
              </label>
              <select
                value={form.subcategory_id}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    subcategory_id: e.target.value,
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="">None</option>
                {subcategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Scent Family
              </label>
              <select
                value={form.scent_family_id}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    scent_family_id: e.target.value,
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="">Select Scent Family</option>
                {scentFamilies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Supplier / Vendor
              </label>
              <select
                value={form.supplier_id}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, supplier_id: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="">In-House Formulation</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Fragrance Type
              </label>
              <select
                value={form.fragrance_type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fragrance_type: e.target.value,
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                {FRAGRANCE_TYPES.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  HSN Code
                </label>
                <input
                  type="text"
                  value={form.hsn_code}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, hsn_code: e.target.value }))
                  }
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-2 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-btn border border-border-light bg-ivory p-3 text-sm"
            />
          </div>

          {/* Three-Tier Notes & Ratings */}
          <div className="rounded-card border border-border-light bg-ivory p-4 space-y-4">
            <h3 className="font-serif text-xl font-medium">
              Olfactory Pyramid &amp; Aura Metrics
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                type="text"
                value={form.top_notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, top_notes: e.target.value }))
                }
                placeholder="Top Notes (0–15 mins)"
                className="h-9 rounded-btn border border-border-light bg-white px-3 text-sm"
              />
              <input
                type="text"
                value={form.heart_notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, heart_notes: e.target.value }))
                }
                placeholder="Heart Notes (2–4 hrs)"
                className="h-9 rounded-btn border border-border-light bg-white px-3 text-sm"
              />
              <input
                type="text"
                value={form.base_notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, base_notes: e.target.value }))
                }
                placeholder="Base Notes (8–12+ hrs)"
                className="h-9 rounded-btn border border-border-light bg-white px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Longevity Rating</span>
                  <span className="text-gold-hover">{form.longevity_rating}/10</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.longevity_rating}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      longevity_rating: e.target.value,
                    }))
                  }
                  className="w-full accent-[#C9A66B]"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Sillage Rating</span>
                  <span className="text-gold-hover">{form.sillage_rating}/10</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.sillage_rating}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sillage_rating: e.target.value,
                    }))
                  }
                  className="w-full accent-[#C9A66B]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_featured: e.target.checked,
                    }))
                  }
                  className="accent-[#C9A66B]"
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_bestseller}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_bestseller: e.target.checked,
                    }))
                  }
                  className="accent-[#C9A66B]"
                />
                Bestseller
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_limited_edition}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_limited_edition: e.target.checked,
                    }))
                  }
                  className="accent-[#C9A66B]"
                />
                Limited Edition
              </label>
              {form.is_limited_edition ? (
                <input
                  type="number"
                  min={1}
                  value={form.limited_stock_cap}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      limited_stock_cap: e.target.value,
                    }))
                  }
                  placeholder="Cap (e.g. 500)"
                  className="h-8 w-32 rounded-btn border border-border-light bg-white px-2 text-xs"
                />
              ) : null}
            </div>
          </div>

          {/* Product Images (product_images + Storage) */}
          <div className="rounded-card border border-border-light bg-ivory p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium">
                Product Images (`product-images` bucket &amp; Per-Size Preview)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                {form.slug ? (
                  <button
                    type="button"
                    onClick={() => {
                      const rawSlug = slugify(form.slug || form.name);
                      if (!rawSlug) return;
                      const cleanSlug = rawSlug.startsWith('vaurel-aura-')
                        ? rawSlug
                        : `vaurel-aura-${rawSlug}`;
                      const mapped = variants.map((v, idx) => ({
                        id: null,
                        image_url: `/images/products/${cleanSlug}-${v.size_label}.jpg`,
                        alt_text: `${form.name || 'VAUREL AURA'} ${v.size_label}`,
                        is_primary: Boolean(v.is_default) || idx === 0,
                        display_order: idx,
                      }));
                      setImages(mapped);
                    }}
                    className="btn-outline-dark !h-9 !px-3 !text-[11px]"
                  >
                    Auto-Map Size Photos
                  </button>
                ) : null}
                <label className="btn-outline-dark cursor-pointer !h-9 !px-4 !text-[11px] gap-2">
                  <ImagePlus className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            {images.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Upload bottle photography or click &ldquo;Auto-Map Size Photos&rdquo;. Click the star to choose the primary thumbnail.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {images.map((img, idx) => (
                  <div
                    key={img.image_url + idx}
                    className={`relative h-24 w-20 overflow-hidden rounded-btn border-2 bg-white ${
                      img.is_primary ? 'border-gold' : 'border-border-light'
                    }`}
                  >
                    <ProductImage
                      src={img.image_url}
                      productName={form.name || 'Fragrance'}
                      alt={img.alt_text || ''}
                      disableScaling
                    />
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(idx)}
                      title="Set as primary"
                      className={`absolute left-1 top-1 rounded-full p-0.5 ${
                        img.is_primary
                          ? 'bg-gold text-obsidian'
                          : 'bg-obsidian/70 text-white'
                      }`}
                    >
                      <Star className="h-3 w-3 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute right-1 top-1 rounded-full bg-obsidian/80 p-0.5 text-white hover:bg-semantic-error"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Live Per-Size Bottle Scaling Preview */}
            {variants.length > 0 ? (
              <div className="border-t border-border-light pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                  Per-Size Bottle Scale Preview (10ml Mini → 100ml Large)
                </p>
                <div className="flex flex-wrap items-end gap-3">
                  {variants.map((v, vIdx) => {
                    const rawFormSlug = form.slug ? slugify(form.slug) : '';
                    const prefixedSlug = rawFormSlug
                      ? rawFormSlug.startsWith('vaurel-aura-')
                        ? rawFormSlug
                        : `vaurel-aura-${rawFormSlug}`
                      : '';
                    const szLower = String(v.size_label || '').toLowerCase();
                    const matched =
                      images.find((im) => {
                        const u = String(im.image_url || '').toLowerCase();
                        return u.includes(`-${szLower}.`);
                      })?.image_url ||
                      images.find((im) => im.is_primary)?.image_url ||
                      images[0]?.image_url ||
                      (prefixedSlug
                        ? `/images/products/${prefixedSlug}-${v.size_label}.jpg`
                        : '');
                    return (
                      <div
                        key={`prev-${v.sku || vIdx}`}
                        className="flex flex-col items-center rounded-btn border border-border-light bg-white p-2"
                      >
                        <div className="flex h-[200px] w-28 items-end justify-center overflow-hidden bg-[#F8F5F0] p-1">
                          <ProductImage
                            src={matched}
                            productName={form.name || 'Fragrance'}
                            sizeLabel={v.size_label}
                            frameClassName="!h-full !aspect-auto flex items-end justify-center"
                          />
                        </div>
                        <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-primary">
                          {v.size_label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Multi-Variant Manager */}
          <div className="rounded-card border border-border-light bg-ivory p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium">
                Bottle Variants (MRP, Selling Price &amp; Auto Discount %)
              </h3>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, EMPTY_VARIANT()])}
                className="btn-outline-dark !h-9 !px-4 !text-[11px] gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Add Variant
              </button>
            </div>

            <div className="space-y-2.5">
              {variants.map((v, idx) => {
                const disc = computeDiscount(v.mrp_inr, v.selling_price_inr);
                return (
                  <div
                    key={v.id || idx}
                    className="grid grid-cols-2 gap-2 rounded-btn border border-border-light bg-white p-3 sm:grid-cols-8 items-end"
                  >
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        Size
                      </label>
                      <select
                        value={v.size_label}
                        onChange={(e) =>
                          updateVariantField(idx, 'size_label', e.target.value)
                        }
                        className="h-9 w-full rounded-btn border border-border-light px-1.5 text-xs"
                      >
                        {BOTTLE_SIZES.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        Format
                      </label>
                      <select
                        value={v.format_type}
                        onChange={(e) =>
                          updateVariantField(idx, 'format_type', e.target.value)
                        }
                        className="h-9 w-full rounded-btn border border-border-light px-1.5 text-xs"
                      >
                        {VARIANT_FORMAT_TYPES.map((ft) => (
                          <option key={ft} value={ft}>
                            {ft}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        SKU *
                      </label>
                      <input
                        type="text"
                        required
                        value={v.sku}
                        onChange={(e) =>
                          updateVariantField(idx, 'sku', e.target.value)
                        }
                        className="h-9 w-full rounded-btn border border-border-light px-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        MRP (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.mrp_inr}
                        onChange={(e) =>
                          updateVariantField(idx, 'mrp_inr', e.target.value)
                        }
                        className="h-9 w-full rounded-btn border border-border-light px-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.selling_price_inr}
                        onChange={(e) =>
                          updateVariantField(
                            idx,
                            'selling_price_inr',
                            e.target.value
                          )
                        }
                        className="h-9 w-full rounded-btn border border-border-light px-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                        Stock / Min
                      </label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          required
                          min={0}
                          value={v.stock_qty}
                          onChange={(e) =>
                            updateVariantField(idx, 'stock_qty', e.target.value)
                          }
                          className="h-9 w-1/2 rounded-btn border border-border-light px-1.5 text-xs"
                        />
                        <input
                          type="number"
                          min={0}
                          value={v.low_stock_threshold ?? 10}
                          onChange={(e) =>
                            updateVariantField(
                              idx,
                              'low_stock_threshold',
                              e.target.value
                            )
                          }
                          className="h-9 w-1/2 rounded-btn border border-border-light px-1.5 text-xs"
                          title="Low-stock threshold"
                        />
                      </div>
                    </div>
                    <div className="text-center pb-2">
                      <span className="rounded-btn bg-ivory-sand px-2 py-1 text-[10px] font-bold text-gold-hover">
                        {disc > 0 ? `-${disc}%` : '0%'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-1.5">
                      <label className="flex items-center gap-1 text-[11px]">
                        <input
                          type="radio"
                          name="defaultVariant"
                          checked={Boolean(v.is_default)}
                          onChange={() =>
                            updateVariantField(idx, 'is_default', true)
                          }
                          className="accent-[#C9A66B]"
                        />
                        Def
                      </label>
                      {variants.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setVariants((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-ink-muted hover:text-semantic-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-border-light pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-outline-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-gold disabled:opacity-60"
            >
              {saving ? 'Saving...' : form.id ? 'Update Fragrance' : 'Publish Fragrance'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
