import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Globe, Receipt, Save, ShieldCheck, Truck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { getAppOrigin, INDIAN_STATES } from '../../config/constants';
import { calculateGstBreakdown, formatINR } from '../../utils/formatters';
import { logActivity } from '../../services/adminService';
import { AdminAlert, AdminPageHeader } from '../../components/admin/AdminUI';

export default function AdminSettingsPage() {
  const { user, role, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('brand');
  const [form, setForm] = useState(null);
  const [previewState, setPreviewState] = useState('Karnataka');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [copiedUrl, setCopiedUrl] = useState(false);

  const liveAppUrl = getAppOrigin();

  function copyLiveUrl(value) {
    if (!navigator.clipboard || !value) return;
    navigator.clipboard.writeText(value);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  }

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else if (data) {
      setForm(data);
    }
    setLoading(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setAlert({ type: '', message: '' });

    const payload = {
      brand_name: form.brand_name,
      tagline: form.tagline,
      support_email: form.support_email,
      support_phone: form.support_phone,
      city: form.city,
      state: form.state,
      gstin: form.gstin,
      default_hsn_code: form.default_hsn_code,
      gst_rate: Number(form.gst_rate),
      gst_inclusive: Boolean(form.gst_inclusive),
      free_shipping_threshold: Number(form.free_shipping_threshold),
      flat_shipping_fee: Number(form.flat_shipping_fee),
      express_shipping_fee: Number(form.express_shipping_fee),
      cod_enabled: Boolean(form.cod_enabled),
      cod_fee: Math.min(99, Math.max(50, Number(form.cod_fee || 59))),
      ...(Object.prototype.hasOwnProperty.call(form, 'cod_free_threshold')
        ? { cod_free_threshold: Number(form.cod_free_threshold ?? 1000) }
        : {}),
      gift_wrap_fee: Number(form.gift_wrap_fee),
      logo_url: form.logo_url,
    };

    const { error } = await supabase
      .from('store_settings')
      .update(payload)
      .eq('id', 1);

    setSaving(false);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'update_store_settings',
      entityType: 'store_settings',
      entityId: '1',
      details: { tab: activeTab },
    });

    setAlert({
      type: 'success',
      message: 'Store settings saved to Supabase.',
    });
  }

  const samplePreview = calculateGstBreakdown(1999, previewState);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Configuration"
        title="GST, Shipping & Website Settings"
        subtitle="Configure VAUREL AURA brand identity, 18% GST tax compliance, and Pan-India / COD shipping rules."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {!isSuperAdmin ? (
        <div className="mb-5 flex items-center gap-2.5 rounded-card border border-gold/40 bg-ivory-sand px-4 py-3 text-xs">
          <ShieldCheck className="h-4 w-4 text-gold-hover" />
          <span>
            RLS restricts <code>store_settings</code> modifications to{' '}
            <strong>Super Admin</strong> accounts.
          </span>
        </div>
      ) : null}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-border-light">
        {[
          { id: 'brand', label: 'Website & Brand', icon: Globe },
          { id: 'gst', label: 'GST Configuration', icon: Receipt },
          { id: 'shipping', label: 'Shipping & COD', icon: Truck },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] ${
                activeTab === tab.id
                  ? 'border-gold text-ink-primary'
                  : 'border-transparent text-ink-muted hover:text-ink-primary'
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {loading || !form ? (
        <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center text-sm text-ink-muted">
          Loading store settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-card border border-border-light bg-ivory-surface p-6 shadow-card"
        >
          {activeTab === 'brand' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={form.brand_name}
                  onChange={(e) =>
                    setForm({ ...form, brand_name: e.target.value })
                  }
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Tagline
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Support Email
                </label>
                <input
                  type="email"
                  value={form.support_email}
                  onChange={(e) =>
                    setForm({ ...form, support_email: e.target.value })
                  }
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Support Phone
                </label>
                <input
                  type="text"
                  value={form.support_phone}
                  onChange={(e) =>
                    setForm({ ...form, support_phone: e.target.value })
                  }
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Home City
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                  Logo URL
                </label>
                <input
                  type="text"
                  value={form.logo_url || ''}
                  onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>

              <div className="md:col-span-2 rounded-card border border-gold/30 bg-ivory p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-hover">
                      Live App Origin (VITE_APP_URL)
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-ink-primary">
                      {liveAppUrl || 'Using active browser origin'}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Supabase Reset Redirect:{' '}
                      <span className="font-mono">{liveAppUrl}/reset-password</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyLiveUrl(liveAppUrl)}
                      className="btn-outline-dark !h-9 !px-3.5 !text-xs gap-1.5"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-semantic-success" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy URL
                        </>
                      )}
                    </button>
                    {liveAppUrl ? (
                      <a
                        href={liveAppUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-gold !h-9 !px-3.5 !text-xs gap-1.5"
                      >
                        Open
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'gst' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Default HSN Code
                  </label>
                  <input
                    type="text"
                    value={form.default_hsn_code}
                    onChange={(e) =>
                      setForm({ ...form, default_hsn_code: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    GST Rate (%)
                  </label>
                  <input
                    type="number"
                    value={form.gst_rate}
                    onChange={(e) =>
                      setForm({ ...form, gst_rate: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Home State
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
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.gst_inclusive)}
                  onChange={(e) =>
                    setForm({ ...form, gst_inclusive: e.target.checked })
                  }
                  className="accent-[#C9A66B]"
                />
                All product prices are GST-Inclusive
              </label>

              {/* Live CGST/SGST vs IGST Preview */}
              <div className="rounded-card border border-gold/40 bg-obsidian p-5 text-ink-on-dark space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow-luxury text-gold">
                      Live 18% GST Split Preview (Sample ₹1,999 Bottle)
                    </p>
                    <p className="text-xs text-ink-on-dark-muted">
                      Test how tax splits based on customer shipping state vs.{' '}
                      {form.state}
                    </p>
                  </div>
                  <select
                    value={previewState}
                    onChange={(e) => setPreviewState(e.target.value)}
                    className="h-9 rounded-btn border border-border-dark bg-obsidian-elevated px-3 text-xs text-ink-on-dark"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        Ship to: {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-btn bg-obsidian-elevated p-3">
                    <p className="text-ink-on-dark-muted">Taxable Value</p>
                    <p className="mt-1 text-base font-bold text-ink-on-dark">
                      {formatINR(samplePreview.taxableValue)}
                    </p>
                  </div>
                  <div className="rounded-btn bg-obsidian-elevated p-3">
                    <p className="text-ink-on-dark-muted">CGST (9%)</p>
                    <p className="mt-1 text-base font-bold text-gold">
                      {formatINR(samplePreview.cgst)}
                    </p>
                  </div>
                  <div className="rounded-btn bg-obsidian-elevated p-3">
                    <p className="text-ink-on-dark-muted">SGST (9%)</p>
                    <p className="mt-1 text-base font-bold text-gold">
                      {formatINR(samplePreview.sgst)}
                    </p>
                  </div>
                  <div className="rounded-btn bg-obsidian-elevated p-3">
                    <p className="text-ink-on-dark-muted">IGST (18%)</p>
                    <p className="mt-1 text-base font-bold text-gold">
                      {formatINR(samplePreview.igst)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'shipping' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Free Shipping Above (₹)
                  </label>
                  <input
                    type="number"
                    value={form.free_shipping_threshold}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        free_shipping_threshold: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Flat Standard Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={form.flat_shipping_fee}
                    onChange={(e) =>
                      setForm({ ...form, flat_shipping_fee: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Karnataka Express Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={form.express_shipping_fee}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        express_shipping_fee: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    COD Fee ≤ ₹1,000 (₹50–₹99)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={99}
                    value={form.cod_fee}
                    onChange={(e) => setForm({ ...form, cod_fee: e.target.value })}
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Free COD Above (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.cod_free_threshold ?? 1000}
                    onChange={(e) =>
                      setForm({ ...form, cod_free_threshold: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                    Gift Wrap Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={form.gift_wrap_fee}
                    onChange={(e) =>
                      setForm({ ...form, gift_wrap_fee: e.target.value })
                    }
                    className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.cod_enabled)}
                  onChange={(e) =>
                    setForm({ ...form, cod_enabled: e.target.checked })
                  }
                  className="accent-[#C9A66B]"
                />
                Enable Cash on Delivery (COD) for any order amount (₹
                {Number(form.cod_fee) >= 50 && Number(form.cod_fee) <= 99
                  ? Number(form.cod_fee)
                  : 59}{' '}
                up to {formatINR(form.cod_free_threshold ?? 1000)}; FREE above)
              </label>
            </div>
          ) : null}

          <div className="flex justify-end border-t border-border-light pt-4">
            <button
              type="submit"
              disabled={saving || !isSuperAdmin}
              className="btn-gold gap-2 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
