import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { INDIAN_STATES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { fetchStorefrontCatalog } from '../../services/storefrontService';
import { formatINR } from '../../utils/formatters';
import ProductCard from '../../components/common/ProductCard';

export default function AccountPage() {
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const { wishlistIds } = useWishlist();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') || 'orders');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
    is_default: false,
    is_billing: false,
  });

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    fetchStorefrontCatalog().then((res) =>
      setCatalogProducts(res.products || [])
    );
  }, []);

  useEffect(() => {
    if (profile) {
      setProfileName(profile.full_name || '');
      setProfilePhone(profile.phone || '');
    }
    if (user && isSupabaseConfigured) {
      loadUserData();
    }
  }, [user, profile]);

  async function loadUserData() {
    const [ordRes, addrRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false }),
    ]);
    setOrders(ordRes.data || []);
    setAddresses(addrRes.data || []);
  }

  if (loading) {
    return (
      <div className="container-luxury py-16">
        <div className="h-64 animate-pulse rounded-card bg-ivory-sand" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMsg('');
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: profileName.trim(), phone: profilePhone.trim() })
      .eq('id', user.id);
    if (error) {
      setProfileMsg(error.message);
    } else {
      await refreshProfile();
      setProfileMsg('Profile saved.');
    }
  }

  async function saveAddress(e) {
    e.preventDefault();
    if (newAddress.is_default || addresses.length === 0) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', user.id);
    }
    const { error } = await supabase.from('addresses').insert({
      ...newAddress,
      user_id: user.id,
      is_default: newAddress.is_default || addresses.length === 0,
    });
    if (!error) {
      setNewAddress({
        label: 'Home',
        full_name: '',
        phone: '',
        line1: '',
        line2: '',
        city: '',
        state: 'Karnataka',
        pincode: '',
        is_default: false,
        is_billing: false,
      });
      loadUserData();
    }
  }

  async function setDefaultAddress(id, field) {
    await supabase
      .from('addresses')
      .update({ [field]: false })
      .eq('user_id', user.id);
    await supabase
      .from('addresses')
      .update({ [field]: true })
      .eq('id', id);
    loadUserData();
  }

  async function deleteAddress(id) {
    await supabase.from('addresses').delete().eq('id', id);
    loadUserData();
  }

  const wishlistedProducts = catalogProducts.filter((p) =>
    wishlistIds.includes(p.id)
  );

  return (
    <div className="bg-ivory py-12">
      <div className="container-luxury space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border-light pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow-luxury text-gold-hover">My Aura Account</p>
            <h1 className="mt-1 font-serif text-4xl font-medium">
              {profile?.full_name || user.email}
            </h1>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="btn-outline-dark gap-2 !h-10"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border-light">
          {[
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] ${
                  tab === item.id
                    ? 'border-gold text-ink-primary'
                    : 'border-transparent text-ink-muted hover:text-ink-primary'
                }`}
              >
                <Icon className="h-4 w-4" /> {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'orders' ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center space-y-3">
                <p className="font-serif text-2xl">No orders placed yet</p>
                <Link to="/shop" className="btn-gold">
                  Explore Fragrances
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-card border border-border-light bg-ivory-surface p-6 shadow-card space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light pb-3">
                    <div>
                      <p className="font-semibold text-base">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Placed {new Date(order.created_at).toLocaleDateString('en-IN')} ·{' '}
                        {order.payment_method.toUpperCase()} ({order.payment_status})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span className="rounded-btn bg-obsidian px-3 py-1 text-xs font-semibold uppercase text-gold">
                        {order.status}
                      </span>
                      <Link
                        to={`/track-order?order=${encodeURIComponent(order.order_number)}`}
                        className="btn-gold !h-9 !px-3.5 !text-[11px]"
                      >
                        Track Order
                      </Link>
                      <Link
                        to={`/account/orders/${order.id}`}
                        className="btn-outline-dark !h-9 !px-3.5 !text-[11px] gap-1.5"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details &amp; Invoice
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-between gap-4 text-sm">
                    <div>
                      {(order.order_items || []).map((item) => (
                        <p key={item.id} className="text-ink-secondary">
                          {item.quantity} × {item.product_name_snapshot} (
                          {item.variant_label_snapshot})
                        </p>
                      ))}
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-ink-muted">Grand Total</p>
                      <p className="text-lg font-bold">
                        {formatINR(order.total_amount_inr)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : null}

        {tab === 'wishlist' ? (
          wishlistedProducts.length === 0 ? (
            <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center space-y-3">
              <p className="font-serif text-2xl">Your wishlist is empty</p>
              <Link to="/shop" className="btn-obsidian">
                Browse Fragrances
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-4">
              {wishlistedProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="light" />
              ))}
            </div>
          )
        ) : null}

        {tab === 'addresses' ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-3">
              {addresses.length === 0 ? (
                <p className="rounded-card border border-border-light bg-ivory-surface p-6 text-sm text-ink-muted">
                  No saved addresses yet. Add your primary shipping address on the right.
                </p>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex flex-col justify-between gap-3 rounded-card border border-border-light bg-ivory-surface p-4 sm:flex-row"
                  >
                    <div className="text-sm space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{addr.full_name}</span>
                        <span className="rounded-btn bg-ivory-sand px-2 py-0.5 text-[10px] font-semibold uppercase">
                          {addr.label}
                        </span>
                        {addr.is_default ? (
                          <span className="inline-flex items-center gap-1 rounded-btn bg-semantic-success-bg px-2 py-0.5 text-[10px] font-semibold text-semantic-success">
                            <CheckCircle2 className="h-3 w-3" /> Default Shipping
                          </span>
                        ) : null}
                        {addr.is_billing ? (
                          <span className="rounded-btn bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-ink-primary">
                            Default Billing
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-ink-secondary">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city},{' '}
                        {addr.state} — {addr.pincode}
                      </p>
                      <p className="text-xs text-ink-muted">{addr.phone}</p>
                      <div className="flex gap-3 pt-1 text-[11px] font-semibold text-gold-hover">
                        {!addr.is_default ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDefaultAddress(addr.id, 'is_default')
                            }
                            className="hover:underline"
                          >
                            Set Default Shipping
                          </button>
                        ) : null}
                        {!addr.is_billing ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDefaultAddress(addr.id, 'is_billing')
                            }
                            className="hover:underline"
                          >
                            Set Default Billing
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="self-start text-ink-muted hover:text-semantic-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={saveAddress}
              className="lg:col-span-5 rounded-card border border-border-light bg-ivory-surface p-5 space-y-3 h-fit"
            >
              <h2 className="font-serif text-xl font-medium">Add New Address</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Label (Home / Office)"
                  value={newAddress.label}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, label: e.target.value })
                  }
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={newAddress.full_name}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, full_name: e.target.value })
                  }
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <input
                type="tel"
                required
                placeholder="Mobile Number *"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, phone: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Address Line 1 *"
                value={newAddress.line1}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, line1: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Landmark / Apartment (Optional)"
                value={newAddress.line2}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, line2: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={newAddress.city}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, city: e.target.value })
                  }
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  placeholder="6-Digit PIN *"
                  value={newAddress.pincode}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, pincode: e.target.value })
                  }
                  className="h-10 rounded-btn border border-border-light bg-ivory px-3 text-sm"
                />
              </div>
              <select
                value={newAddress.state}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, state: e.target.value })
                }
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <div className="flex gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newAddress.is_default}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        is_default: e.target.checked,
                      })
                    }
                    className="accent-[#C9A66B]"
                  />
                  Default Shipping
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newAddress.is_billing}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        is_billing: e.target.checked,
                      })
                    }
                    className="accent-[#C9A66B]"
                  />
                  Default Billing
                </label>
              </div>
              <button type="submit" className="btn-gold w-full gap-2">
                <Plus className="h-4 w-4" /> Save Address
              </button>
            </form>
          </div>
        ) : null}

        {tab === 'profile' ? (
          <form
            onSubmit={saveProfile}
            className="max-w-md rounded-card border border-border-light bg-ivory-surface p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-medium">Profile Details</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-secondary">
                Phone
              </label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="h-10 w-full rounded-btn border border-border-light bg-ivory px-3 text-sm"
              />
            </div>
            {profileMsg ? (
              <p className="text-xs text-semantic-success">{profileMsg}</p>
            ) : null}
            <button type="submit" className="btn-gold">
              Update Profile
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
