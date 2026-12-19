import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest, supaStorageDelete } from '../lib/supabaseAdmin.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateUploadMetadata } from '../validators/schemas.js';
import { isValidCustomAudioPath } from '../data/musicLibrary.js';

export async function handleStorageRoutes(req, res, url, send) {
  // Validate & Register Uploaded Asset Metadata (blocks executables & invalid paths)
  if (req.method === 'POST' && url === '/api/storage/register-asset') {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req);

    const bucket = sanitizeText(body.bucket || 'surprise-photos');
    const objectPath = sanitizeText(body.objectPath);
    const mimeType = sanitizeText(body.mimeType);
    const sizeBytes = Number(body.sizeBytes);

    if (!objectPath) throw new AppError(400, 'objectPath is required', 'VALIDATION_ERROR');
    validateUploadMetadata({ bucket, mimeType, sizeBytes, objectPath });

    // For custom audio uploads, enforce owner-scoped paths
    if (bucket === 'music-assets') {
      if (!isValidCustomAudioPath(objectPath)) {
        throw new AppError(400, 'Invalid music storage path. Expected custom/<owner>/<file>.mp3', 'VALIDATION_ERROR');
      }
      if (objectPath.startsWith('library/') && (!user || user.role !== 'admin')) {
        throw new AppError(403, 'Only admins can register library music assets', 'FORBIDDEN');
      }
      if (objectPath.startsWith('custom/')) {
        const folderOwner = objectPath.split('/')[1];
        if (!user && !folderOwner.startsWith('guest-')) {
          throw new AppError(401, 'Authentication required for custom audio registration', 'UNAUTHORIZED');
        }
        if (user && folderOwner !== user.id && !folderOwner.startsWith('guest-') && user.role !== 'admin') {
          throw new AppError(403, 'Cannot register audio asset under another user folder', 'FORBIDDEN');
        }
      }
    }

    const created = await supaRest('surprise_assets', {
      method: 'POST',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: {
        user_id: user?.id || null,
        surprise_id: body.surpriseId || null,
        bucket,
        object_path: objectPath,
        public_url: bucket === 'music-assets' ? '' : sanitizeText(body.publicUrl || ''),
        mime_type: mimeType,
        size_bytes: sizeBytes,
      },
    });

    return send(201, { asset: created?.[0] || null });
  }

  // Cleanup abandoned custom audio uploads not linked to any surprise (Admin only)
  if (req.method === 'POST' && url === '/api/storage/cleanup-abandoned') {
    await requireAdmin(req);
    const body = await readJsonBody(req).catch(() => ({}));
    const olderThanHours = Math.max(1, Number(body.olderThanHours) || 24);
    const cutoffIso = new Date(Date.now() - olderThanHours * 3600 * 1000).toISOString();

    const orphans = await supaRest(
      `surprise_assets?bucket=eq.music-assets&surprise_id=is.null&created_at=lt.${encodeURIComponent(cutoffIso)}&select=id,bucket,object_path,created_at`
    ).catch(() => []);

    const deletedIds = [];
    for (const asset of orphans || []) {
      if (!String(asset.object_path || '').startsWith('custom/')) continue;
      await supaStorageDelete(asset.bucket, asset.object_path).catch(() => {});
      await supaRest(`surprise_assets?id=eq.${encodeURIComponent(asset.id)}`, { method: 'DELETE' }).catch(() => {});
      deletedIds.push(asset.id);
    }

    return send(200, {
      scanned: (orphans || []).length,
      deletedCount: deletedIds.length,
      deletedIds,
      cutoffIso,
    });
  }

  // Delete Asset (Ownership verified)
  if (req.method === 'DELETE' && url.startsWith('/api/storage/assets/')) {
    const user = await requireAuth(req);
    const assetId = url.split('/').pop();

    const rows = await supaRest(`surprise_assets?id=eq.${encodeURIComponent(assetId)}&select=*`, {
      token: user.accessToken,
    });
    const asset = rows?.[0];
    if (!asset) throw new AppError(404, 'Asset not found', 'NOT_FOUND');
    if (asset.user_id !== user.id) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

    await supaStorageDelete(asset.bucket, asset.object_path);
    await supaRest(`surprise_assets?id=eq.${encodeURIComponent(assetId)}`, {
      method: 'DELETE',
      token: user.accessToken,
    });

    return send(200, { deleted: true });
  }

  return false;
}
