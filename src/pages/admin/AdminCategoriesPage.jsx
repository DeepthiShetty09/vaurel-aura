import { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { logActivity, slugify } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function AdminCategoriesPage() {
  const { user, role } = useAuth();
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [scentFamilies, setScentFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: '',
    slug: '',
    parent_id: '',
    description: '',
    display_order: 0,
    is_active: true,
  });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    const [catRes, scentRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order'),
      supabase.from('scent_families').select('*').order('display_order'),
    ]);
    if (catRes.error) setAlert({ type: 'error', message: catRes.error.message });
    if (scentRes.error)
      setAlert({ type: 'error', message: scentRes.error.message });
    setCategories(catRes.data || []);
    setScentFamilies(scentRes.data || []);
    setLoading(false);
  }

  const parentCategories = categories.filter((c) => !c.parent_id);

  function openNew() {
    setForm({
      id: null,
      name: '',
      slug: '',
      parent_id: '',
      description: '',
      display_order:
        (activeTab === 'categories' ? categories.length : scentFamilies.length) +
        1,
      is_active: true,
    });
    setModalOpen(true);
  }

  function openEdit(item) {
    setForm({
      id: item.id,
      name: item.name || '',
      slug: item.slug || '',
      parent_id: item.parent_id || '',
      description: item.description || '',
      display_order: item.display_order ?? 0,
      is_active: Boolean(item.is_active),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const table = activeTab === 'categories' ? 'categories' : 'scent_families';
    const payload = {
      name: form.name.trim(),
      slug: (form.slug || slugify(form.name)).trim(),
      description: form.description.trim(),
      display_order: Number(form.display_order || 0),
      is_active: form.is_active,
      ...(activeTab === 'categories'
        ? { parent_id: form.parent_id || null }
        : {}),
    };

    const res = form.id
      ? await supabase.from(table).update(payload).eq('id', form.id)
      : await supabase.from(table).insert(payload);

    if (res.error) {
      setAlert({ type: 'error', message: res.error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: form.id ? `update_${table}` : `create_${table}`,
      entityType: table,
      entityId: form.id || payload.slug,
      details: { name: payload.name },
    });

    setModalOpen(false);
    setAlert({
      type: 'success',
      message: `${payload.name} saved successfully.`,
    });
    fetchAll();
  }

  async function handleDelete(item) {
    const table = activeTab === 'categories' ? 'categories' : 'scent_families';
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    const { error } = await supabase.from(table).delete().eq('id', item.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({ type: 'success', message: `Deleted "${item.name}".` });
    fetchAll();
  }

  const rows = activeTab === 'categories' ? categories : scentFamilies;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Categories, Subcategories & Scents"
        subtitle="Manage parent categories, nested subcategories, and the 9 olfactory scent families."
        action={
          <button type="button" onClick={openNew} className="btn-gold gap-2">
            <Plus className="h-4 w-4" /> Add{' '}
            {activeTab === 'categories' ? 'Category' : 'Scent Family'}
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 flex gap-2 border-b border-border-light">
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
            activeTab === 'categories'
              ? 'border-gold text-ink-primary'
              : 'border-transparent text-ink-muted hover:text-ink-primary'
          }`}
        >
          Categories &amp; Subcategories ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scents')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
            activeTab === 'scents'
              ? 'border-gold text-ink-primary'
              : 'border-transparent text-ink-muted hover:text-ink-primary'
          }`}
        >
          Olfactory Scent Families ({scentFamilies.length})
        </button>
      </div>

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Order</th>
              <th className="px-4 py-3.5 font-semibold">Name &amp; Slug</th>
              {activeTab === 'categories' ? (
                <th className="px-4 py-3.5 font-semibold">Parent Category</th>
              ) : null}
              <th className="px-4 py-3.5 font-semibold">Description</th>
              <th className="px-4 py-3.5 font-semibold">State</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  Loading...
                </td>
              </tr>
            ) : (
              rows.map((item) => {
                const parent = categories.find((c) => c.id === item.parent_id);
                return (
                  <tr key={item.id} className="hover:bg-ivory/50">
                    <td className="px-5 py-3.5 font-semibold text-ink-muted">
                      {item.display_order}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink-primary">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-muted">/{item.slug}</p>
                    </td>
                    {activeTab === 'categories' ? (
                      <td className="px-4 py-3.5 text-xs text-gold-hover">
                        {parent ? `↳ ${parent.name}` : 'Top-Level'}
                      </td>
                    ) : null}
                    <td className="px-4 py-3.5 text-xs text-ink-secondary">
                      {item.description || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={item.is_active ? 'active' : 'archived'}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-gold hover:text-ink-primary"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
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

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          form.id
            ? `Edit ${form.name}`
            : `New ${activeTab === 'categories' ? 'Category' : 'Scent Family'}`
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Name *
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

          <div className="grid grid-cols-2 gap-3">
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
                Display Order
              </label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    display_order: e.target.value,
                  }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
          </div>

          {activeTab === 'categories' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Parent Category (optional for Subcategory)
              </label>
              <select
                value={form.parent_id}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, parent_id: e.target.value }))
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                <option value="">None (Top-Level Category)</option>
                {parentCategories
                  .filter((c) => c.id !== form.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-btn border border-border-light bg-ivory p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, is_active: e.target.checked }))
              }
              className="accent-[#C9A66B]"
            />
            Active
          </label>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-outline-dark"
            >
              Cancel
            </button>
            <button type="submit" className="btn-gold">
              Save
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
