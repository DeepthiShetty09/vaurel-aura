import { useEffect, useState } from 'react';
import { ShieldCheck, Sliders, UserCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { AdminAlert, AdminPageHeader, StatusBadge } from '../../components/admin/AdminUI';

export default function StaffProfilePage() {
  const {
    user,
    profile,
    staffProfile,
    roles,
    permissions,
    overrides,
    refreshProfile,
  } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!user?.id) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      })
      .eq('id', user.id);
    setSaving(false);

    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }

    await refreshProfile();
    setAlert({ type: 'success', message: 'Profile updated successfully.' });
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Identity & Governance"
        title="My Profile & Effective Permissions"
        subtitle="Manage your contact profile and inspect your active VAUREL AURA roles and permission overrides."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editable Contact Info */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-4"
        >
          <div className="flex items-center justify-between border-b border-border-light pb-3">
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
              <UserCheck className="h-5 w-5 text-gold-hover" /> Staff Identity
            </h2>
            <StatusBadge status={staffProfile?.status || 'active'} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 rounded-btn border border-border-light bg-ivory p-3.5 text-xs">
            <div>
              <span className="text-ink-muted">Employee Code</span>
              <p className="font-mono font-semibold text-gold-hover">
                {staffProfile?.employee_code || 'Assigned on SQL setup'}
              </p>
            </div>
            <div>
              <span className="text-ink-muted">Department</span>
              <p className="font-semibold">
                {staffProfile?.department || 'Operations'}
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
              Email (Read-Only)
            </label>
            <input
              type="email"
              disabled
              value={profile?.email || user?.email || ''}
              className="h-10 w-full rounded-btn border border-border-light bg-ivory-sand px-3 text-sm text-ink-muted"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
              Display Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em]">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 00000"
              className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary-obsidian text-xs"
          >
            {saving ? 'Saving...' : 'Update Contact Details'}
          </button>
        </form>

        {/* Roles & Effective Permissions */}
        <div className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-5">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium">
              <ShieldCheck className="h-5 w-5 text-gold-hover" /> Assigned Roles
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((r) => (
                <span
                  key={r}
                  className="rounded-btn border border-gold/40 bg-ivory-sand px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink-primary"
                >
                  {r.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>

          {overrides.length > 0 ? (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-gold-hover">
                <Sliders className="h-3.5 w-3.5" /> Individual Overrides
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {overrides.map((ov) => (
                  <span
                    key={ov.permission_key}
                    className={`rounded-btn px-2.5 py-1 font-mono text-[11px] font-semibold ${
                      ov.effect === 'grant'
                        ? 'bg-semantic-success-bg text-semantic-success'
                        : 'bg-semantic-error-bg text-semantic-error'
                    }`}
                  >
                    {ov.effect.toUpperCase()}: {ov.permission_key}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted">
              Effective Database Permissions ({permissions.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
              {permissions.map((perm) => (
                <span
                  key={perm}
                  className="rounded-btn border border-border-light bg-ivory px-2.5 py-1 font-mono text-[11px] text-ink-primary"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
