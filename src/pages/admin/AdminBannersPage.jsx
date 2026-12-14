import { useEffect, useState } from 'react';
import { Edit3, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { BANNER_PLACEMENTS } from '../../config/constants';
import { logActivity, uploadToBucket } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

const EMPTY_BANNER = {
  id: null,
  title: '',
  subtitle: '',
  image_url: '',
  cta_text: 'SHOP NOW',
  cta_link: '/shop',
  placement: 'hero',
  display_order: 1,
  is_active: true,
};

export default function AdminBannersPage() {
  const { user, role } = useAuth();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  async function fetchBanners() {
    setLoading(true);
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('display_order');
    if (error) setAlert({ type: 'error', message: error.message });
    setBanners(data || []);
    setLoading(false);
  }

  function openNew() {
    setForm({ ...EMPTY_BANNER, display_order: banners.length + 1 });
    setModalOpen(true);
  }

  function openEdit(b) {
    setForm({
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      image_url: b.image_url || '',
      cta_text: b.cta_text || '',
      cta_link: b.cta_link || '',
      placement: b.placement || 'hero',
      display_order: b.display_order ?? 0,
      is_active: Boolean(b.is_active),
    });
    setModalOpen(true);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToBucket('banners', file, 'storefront');
      setForm((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      setAlert({ type: 'error', message: `Upload failed: ${err.message}` });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      image_url: form.image_url.trim() || null,
      cta_text: form.cta_text.trim() || null,
      cta_link: form.cta_link.trim() || null,
      placement: form.placement,
      display_order: Number(form.display_order || 0),
      is_active: form.is_active,
    };

    const res = form.id
      ? await supabase.from('banners').update(payload).eq('id', form.id)
      : await supabase.from('banners').insert(payload);

    if (res.error) {
      setAlert({ type: 'error', message: res.error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: form.id ? 'update_banner' : 'create_banner',
      entityType: 'banner',
      entityId: form.id || payload.title,
      details: { placement: payload.placement },
    });

    setModalOpen(false);
    setAlert({ type: 'success', message: `Banner "${payload.title}" saved.` });
    fetchBanners();
  }

  async function handleDelete(b) {
    if (!window.confirm(`Delete banner "${b.title}"?`)) return;
    const { error } = await supabase.from('banners').delete().eq('id', b.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({ type: 'success', message: `Deleted "${b.title}".` });
    fetchBanners();
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Editorial Content"
        title="Banners & Homepage Content"
        subtitle="Manage hero banners, promotional bento strips, and seasonal drops stored in the banners bucket."
        action={
          <button type="button" onClick={openNew} className="btn-gold gap-2">
            <Plus className="h-4 w-4" /> Create Banner
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {loading ? (
        <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center text-sm text-ink-muted">
          Loading banners...
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center text-sm text-ink-muted">
          No banners configured yet. Click "Create Banner" to upload hero or promo imagery.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card"
            >
              {b.image_url ? (
                <img
                  src={b.image_url}
                  alt={b.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-28 items-center justify-center bg-obsidian text-xs uppercase tracking-widest text-gold">
                  Obsidian Text Banner
                </div>
              )}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="eyebrow-luxury text-gold-hover">
                    {b.placement} · Order {b.display_order}
                  </span>
                  <StatusBadge status={b.is_active ? 'active' : 'archived'} />
                </div>
                <h3 className="font-serif text-xl font-medium">{b.title}</h3>
                <p className="text-xs text-ink-secondary">{b.subtitle}</p>
                <div className="flex items-center justify-between border-t border-border-light pt-2">
                  <span className="text-xs text-ink-muted">
                    {b.cta_text} → {b.cta_link}
                  </span>
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-gold"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b)}
                      className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-semantic-error hover:text-semantic-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Banner' : 'Create Banner'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Placement
              </label>
              <select
                value={form.placement}
                onChange={(e) => setForm({ ...form, placement: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                {BANNER_PLACEMENTS.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Display Order
              </label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm({ ...form, display_order: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Headline Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Subtitle
            </label>
            <textarea
              rows={2}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full rounded-btn border border-border-light bg-ivory p-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={form.cta_text}
              onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
              placeholder="CTA Text"
              className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
            <input
              type="text"
              value={form.cta_link}
              onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
              placeholder="CTA Link (/shop)"
              className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
          </div>

          <div className="rounded-card border border-border-light bg-ivory p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-ink-secondary">
                Banner Image (`banners` bucket)
              </span>
              <label className="btn-outline-dark cursor-pointer !h-8 !px-3 !text-[11px] gap-1.5">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>
            {form.image_url ? (
              <img
                src={form.image_url}
                alt="Banner"
                className="h-28 w-full rounded-btn object-cover"
              />
            ) : null}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="accent-[#C9A66B]"
            />
            Active Banner
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-outline-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="btn-gold disabled:opacity-60"
            >
              Save Banner
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
