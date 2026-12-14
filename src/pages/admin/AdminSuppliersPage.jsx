import { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { INDIAN_STATES } from '../../config/constants';
import { logActivity } from '../../services/adminService';
import {
  AdminAlert,
  AdminModal,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

const EMPTY_SUPPLIER = {
  id: null,
  name: '',
  contact_person: '',
  email: '',
  phone: '',
  gstin: '',
  address: '',
  city: '',
  state: 'Karnataka',
  notes: '',
  is_active: true,
};

export default function AdminSuppliersPage() {
  const { user, role } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SUPPLIER);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  async function fetchSuppliers() {
    setLoading(true);
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setSuppliers(data || []);
    }
    setLoading(false);
  }

  function openNew() {
    setForm(EMPTY_SUPPLIER);
    setModalOpen(true);
  }

  function openEdit(sup) {
    setForm({
      id: sup.id,
      name: sup.name || '',
      contact_person: sup.contact_person || '',
      email: sup.email || '',
      phone: sup.phone || '',
      gstin: sup.gstin || '',
      address: sup.address || '',
      city: sup.city || '',
      state: sup.state || 'Karnataka',
      notes: sup.notes || '',
      is_active: Boolean(sup.is_active),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      contact_person: form.contact_person.trim() || null,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      gstin: form.gstin.trim().toUpperCase() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      state: form.state || null,
      notes: form.notes.trim() || null,
      is_active: form.is_active,
    };

    const res = form.id
      ? await supabase.from('suppliers').update(payload).eq('id', form.id)
      : await supabase.from('suppliers').insert(payload);

    if (res.error) {
      setAlert({ type: 'error', message: res.error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: form.id ? 'update_supplier' : 'create_supplier',
      entityType: 'supplier',
      entityId: form.id || payload.name,
      details: { name: payload.name },
    });

    setModalOpen(false);
    setAlert({ type: 'success', message: `Supplier "${payload.name}" saved.` });
    fetchSuppliers();
  }

  async function handleDelete(sup) {
    if (!window.confirm(`Delete supplier "${sup.name}"?`)) return;
    const { error } = await supabase
      .from('suppliers')
      .delete()
      .eq('id', sup.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    setAlert({ type: 'success', message: `Deleted "${sup.name}".` });
    fetchSuppliers();
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Vendor Directory"
        title="Suppliers & Packaging Vendors"
        subtitle="Manage fragrance oil houses, glass flacon suppliers, and luxury packaging vendors."
        action={
          <button type="button" onClick={openNew} className="btn-gold gap-2">
            <Plus className="h-4 w-4" /> Add Supplier
          </button>
        }
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="overflow-hidden rounded-card border border-border-light bg-ivory-surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light bg-ivory text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Vendor Name</th>
              <th className="px-4 py-3.5">Contact</th>
              <th className="px-4 py-3.5">GSTIN &amp; Location</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-ink-muted">
                  Loading suppliers...
                </td>
              </tr>
            ) : suppliers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-ink-muted">
                  No suppliers added yet.
                </td>
              </tr>
            ) : (
              suppliers.map((sup) => (
                <tr key={sup.id} className="hover:bg-ivory/50">
                  <td className="px-5 py-3.5 font-semibold">{sup.name}</td>
                  <td className="px-4 py-3.5 text-xs text-ink-secondary">
                    <p>{sup.contact_person || '—'}</p>
                    <p>{sup.phone || sup.email || '—'}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-mono">{sup.gstin || 'No GSTIN'}</p>
                    <p className="text-ink-muted">
                      {[sup.city, sup.state].filter(Boolean).join(', ') || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      status={sup.is_active ? 'active' : 'archived'}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(sup)}
                        className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-gold"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sup)}
                        className="rounded-btn border border-border-light p-1.5 text-ink-secondary hover:border-semantic-error hover:text-semantic-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit ${form.name}` : 'Add Supplier'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Supplier Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Contact Person
              </label>
              <input
                type="text"
                value={form.contact_person}
                onChange={(e) =>
                  setForm({ ...form, contact_person: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Vendor GSTIN
              </label>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                State
              </label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
              Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-btn border border-border-light bg-ivory p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
              className="accent-[#C9A66B]"
            />
            Active Supplier
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-outline-dark"
            >
              Cancel
            </button>
            <button type="submit" className="btn-gold">
              Save Supplier
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
