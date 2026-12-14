import { supabase } from '../lib/supabase';

/**
 * Convert a display name to a URL-safe slug.
 */
export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Upload an image file to a public Supabase Storage bucket and return its public URL.
 */
export async function uploadToBucket(bucketName, file, folder = 'uploads') {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = slugify(file.name.replace(/\.[^/.]+$/, '')) || 'asset';
  const path = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(bucketName)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(bucketName).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Record an audit log entry in public.activity_logs.
 */
export async function logActivity({
  actorId,
  actorRole,
  action,
  entityType,
  entityId = null,
  details = {},
}) {
  if (!actorId) return;
  const { error } = await supabase.from('activity_logs').insert({
    actor_id: actorId,
    actor_role: actorRole || 'super_admin',
    action,
    entity_type: entityType,
    entity_id: entityId ? String(entityId) : null,
    details,
  });

  if (error) {
    console.warn('[VAUREL AURA] Failed to write activity log:', error.message);
  }
}

/**
 * Create an admin notification (e.g., low-stock warning).
 */
export async function createAdminNotification({
  type = 'low_stock',
  title,
  message,
  entityType = null,
  entityId = null,
}) {
  const { error } = await supabase.from('admin_notifications').insert({
    type,
    title,
    message,
    entity_type: entityType,
    entity_id: entityId ? String(entityId) : null,
    is_read: false,
  });

  if (error) {
    console.warn('[VAUREL AURA] Notification insert warning:', error.message);
  }
}
