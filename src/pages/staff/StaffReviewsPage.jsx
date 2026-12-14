import { useEffect, useState } from 'react';
import { Check, EyeOff, Star, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { logActivity } from '../../services/adminService';
import {
  AdminAlert,
  AdminPageHeader,
  StatusBadge,
} from '../../components/admin/AdminUI';

export default function StaffReviewsPage() {
  const { user, role, hasPermission } = useAuth();
  const canModerate = hasPermission('reviews.moderate');

  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('*, products(name), profiles(full_name, email)')
      .order('created_at', { ascending: false });
    if (error) {
      setAlert({ type: 'error', message: error.message });
    } else {
      setReviews(data || []);
    }
    setLoading(false);
  }

  async function toggleApproval(review, approve) {
    if (!canModerate) return;
    const { error } = await supabase
      .from('reviews')
      .update({ is_approved: approve })
      .eq('id', review.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: approve ? 'staff_approve_review' : 'staff_hide_review',
      entityType: 'review',
      entityId: review.id,
      details: { product: review.products?.name },
    });
    setAlert({
      type: 'success',
      message: approve ? 'Review approved for storefront.' : 'Review hidden.',
    });
    fetchReviews();
  }

  async function deleteReview(review) {
    if (!canModerate) return;
    if (!window.confirm('Permanently delete this review?')) return;
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', review.id);
    if (error) {
      setAlert({ type: 'error', message: error.message });
      return;
    }
    await logActivity({
      actorId: user?.id,
      actorRole: role,
      action: 'staff_delete_review',
      entityType: 'review',
      entityId: review.id,
      details: { product: review.products?.name },
    });
    setAlert({ type: 'success', message: 'Review deleted.' });
    fetchReviews();
  }

  const filtered = reviews.filter((r) => {
    if (filter === 'pending') return !r.is_approved;
    if (filter === 'approved') return r.is_approved;
    return true;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Client Voice"
        title="Product Reviews Moderation"
        subtitle="Approve verified customer fragrance reviews for storefront display or hide inappropriate entries."
      />

      <AdminAlert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="mb-5 flex gap-2">
        {['all', 'pending', 'approved'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-btn px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${
              filter === f
                ? 'bg-obsidian text-gold'
                : 'border border-border-light bg-ivory-surface text-ink-secondary hover:border-gold'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-ink-muted">Loading reviews...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-10 text-center text-sm text-ink-muted">
            No reviews in this filter.
          </div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-4 rounded-card border border-border-light bg-ivory-surface p-5 shadow-card md:flex-row md:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-lg font-medium">
                    {r.products?.name || 'Fragrance'}
                  </span>
                  <StatusBadge status={r.is_approved ? 'active' : 'pending'} />
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-gold-hover">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />{' '}
                    {r.rating}/5
                  </span>
                </div>
                {r.title ? (
                  <p className="text-sm font-semibold">{r.title}</p>
                ) : null}
                <p className="text-xs text-ink-secondary">{r.comment}</p>
                <p className="text-[11px] text-ink-muted">
                  By {r.author_name || r.profiles?.full_name || 'Customer'} ·{' '}
                  {new Date(r.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>

              {canModerate ? (
                <div className="flex shrink-0 items-center gap-2">
                  {!r.is_approved ? (
                    <button
                      type="button"
                      onClick={() => toggleApproval(r, true)}
                      className="inline-flex items-center gap-1 rounded-btn bg-semantic-success px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleApproval(r, false)}
                      className="inline-flex items-center gap-1 rounded-btn border border-border-light bg-ivory px-3 py-1.5 text-xs font-medium"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Hide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteReview(r)}
                    className="rounded-btn border border-border-light p-1.5 text-semantic-error hover:bg-semantic-error-bg"
                    title="Delete review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
