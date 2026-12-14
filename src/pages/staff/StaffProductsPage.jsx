import { useEffect, useState } from 'react';
import { Edit3, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import { logActivity } from '../../services/adminService';
import ProductImage from '../../components/common/ProductImage';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function StaffProductsPage() {
  const { user, role, hasPermission } = useAuth();
  const canEditProducts = hasPermission('products.update');
  const canViewCost = hasPermission('pricing.view_cost');

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    subtitle: '',
    top_notes: '',
    heart_notes: '',
    base_notes: '',
    status: 'active',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(name), scent_families(name), product_images(*), product_variants(*)'
      )
      .order('name', { ascending: true });

    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  }

  function openEdit(product) {
    setEditTarget(product);
    setEditForm({
      name: product.name || '',
      subtitle: product.subtitle || '',
      top_notes: product.top_notes || '',
      heart_notes: product.heart_notes || '',
      base_notes: product.base_notes || '',
      status: product.status || 'active',
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editTarget || !canEditProducts) return;
    setSaving(true);
    const { error } = await supabase
      .from('products')
      .update({
        name: editForm.name.trim(),
        subtitle: editForm.subtitle.trim() || null,
        top_notes: editForm.top_notes.trim() || null,
        heart_notes: editForm.heart_notes.trim() || null,
        base_notes: editForm.base_notes.trim() || null,
        status: editForm.status,
      })
      .eq('id', editTarget.id);
    setSaving(false);

    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'staff_update_product',
      entityType: 'product',
      entityId: editTarget.id,
      details: { name: editForm.name },
    });

    setAlert({ type: 'success', message: `Updated ${editForm.name}.` });
    setEditTarget(null);
    fetchProducts();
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
        eyebrow="Catalog Operations"
        title="Fragrances & Variants"
        subtitle={
          canViewCost
            ? 'Inspect VAUREL AURA catalog, variant stock, and cost pricing.'
            : 'Inspect VAUREL AURA catalog, olfactory notes, and retail variant stock (internal cost pricing hidden).'
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search fragrance or scent family..."
          className="h-10 w-full rounded-btn border border-border-light bg-ivory-surface pl-10 pr-3 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Fragrance</th>
              <th className="px-4 py-3.5">Collection / Format</th>
              <th className="px-4 py-3.5">Variants &amp; Stock</th>
              {canViewCost ? <th className="px-4 py-3.5">Cost Range</th> : null}
              <th className="px-4 py-3.5">Status</th>
              {canEditProducts ? (
                <th className="px-5 py-3.5 text-right">Edit</th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  Loading catalog...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  No fragrances match your search.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const primaryImg =
                  (p.product_images || []).find((i) => i.is_primary) ||
                  (p.product_images || [])[0];
                const variants = p.product_variants || [];

                return (
                  <tr key={p.id} className="hover:bg-ivory/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 shrink-0 overflow-hidden rounded-btn border border-border-light bg-ivory">
                          <ProductImage
                            src={primaryImg?.image_url}
                            fallbackSrc={
                              p.slug
                                ? `/images/products/${p.slug}-${(p.product_variants?.find((v) => v.is_default) || p.product_variants?.[0])?.size_label || '50ml'}.jpg`
                                : ''
                            }
                            productName={p.name}
                            alt={`${p.name}`}
                            disableScaling
                          />
                        </div>
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-xs text-ink-muted">
                            {p.category?.name || 'Unisex'} · HSN {p.hsn_code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-gold-hover">
                        {p.scent_families?.name || 'Aura'}
                      </p>
                      <p className="text-ink-muted">{p.fragrance_type}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {variants.map((v) => (
                          <span
                            key={v.id}
                            className="rounded-btn border border-border-light bg-ivory px-2 py-0.5 text-[11px]"
                          >
                            {v.size_label}: {formatINR(v.selling_price_inr)} (
                            <strong
                              className={
                                v.stock_qty <= (v.low_stock_threshold || 10)
                                  ? 'text-semantic-warning'
                                  : ''
                              }
                            >
                              {v.stock_qty}
                            </strong>
                            )
                          </span>
                        ))}
                      </div>
                    </td>
                    {canViewCost ? (
                      <td className="px-4 py-3.5 text-xs font-medium">
                        {variants.some((v) => v.cost_price_inr != null)
                          ? variants
                              .filter((v) => v.cost_price_inr != null)
                              .map((v) => `${v.size_label}: ${formatINR(v.cost_price_inr)}`)
                              .join(' · ')
                          : 'Not set'}
                      </td>
                    ) : null}
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    {canEditProducts ? (
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 rounded-btn border border-border-light bg-ivory px-2.5 py-1 text-xs font-medium hover:border-gold"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                      </td>
                    ) : null}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Product Edit Modal (Only when products.update granted) */}
      <AdminModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit ${editTarget?.name || 'Fragrance'}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase">
              Product Name
            </label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, name: e.target.value }))
              }
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Subtitle
              </label>
              <input
                type="text"
                value={editForm.subtitle}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Status
              </label>
              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Top Notes
              </label>
              <input
                type="text"
                value={editForm.top_notes}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, top_notes: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Heart Notes
              </label>
              <input
                type="text"
                value={editForm.heart_notes}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, heart_notes: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">
                Base Notes
              </label>
              <input
                type="text"
                value={editForm.base_notes}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, base_notes: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="btn-outline-gold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary-obsidian text-xs"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
