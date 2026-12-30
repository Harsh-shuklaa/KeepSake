import crypto from 'crypto';
import { env } from '../config/env.js';
import { normalizePlanId } from '../config/pricing.js';
import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest, supaStorageDelete } from '../lib/supabaseAdmin.js';
import { assertSurpriseOwnerOrGuest, extractGuestSessionId } from '../lib/surpriseAccess.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  assertPasscodeNotLocked,
  clearFailedPasscodeAttempts,
  createUnlockToken,
  recordFailedPasscodeAttempt,
  verifyUnlockToken,
} from '../lib/passcodeLimiter.js';
import {
  hashPassword,
  sanitizeContentObject,
  verifyPassword,
  validateSurprisePayload,
} from '../validators/schemas.js';
import {
  consumeEditSlotAtomic,
  getMaxEditsForPlan,
  hasMeaningfulSurpriseChanges,
  isBotUserAgent,
  isCreatorPreviewRequest,
  isSurpriseExpired,
  recordRecipientView,
  releaseEditSlotBestEffort,
} from '../lib/surpriseTracking.js';

const generateUniqueSlug = async (senderName, receiverName, customSlug = null) => {
  const base = (customSlug || `${senderName}-for-${receiverName}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  for (let attempt = 0; attempt < 5; attempt++) {
    const suffix = attempt === 0 && customSlug ? '' : `-${crypto.randomBytes(3).toString('hex')}`;
    const candidate = `${base || 'surprise'}${suffix}`;
    const existing = await supaRest(`surprises?or=(id.eq.${encodeURIComponent(candidate)},slug.eq.${encodeURIComponent(candidate)})&select=id`);
    if (!existing || existing.length === 0) return candidate;
  }
  return `${base || 'surprise'}-${Date.now().toString(36)}`;
};

export const buildPublicSlugBase = (occasion, receiverName, senderName, customSlug = null) => {
  if (customSlug && String(customSlug).trim()) {
    return String(customSlug)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'surprise';
  }
  const cleanOccasion = String(occasion || 'surprise')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const cleanReceiver = String(receiverName || senderName || 'you')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${cleanOccasion || 'surprise'}-for-${cleanReceiver || 'you'}`.slice(0, 48);
};

export const generatePublicPublishSlug = async ({
  occasion,
  receiverName,
  senderName,
  customSlug = null,
  excludeId = null,
  checkExistsFn = null,
}) => {
  const base = buildPublicSlugBase(occasion, receiverName, senderName, customSlug);
  const checkTaken =
    checkExistsFn ||
    (async (candidate) => {
      const rows = await supaRest(
        `surprises?or=(id.eq.${encodeURIComponent(candidate)},slug.eq.${encodeURIComponent(candidate)})&select=id`
      ).catch(() => []);
      return (rows || []).some((r) => r.id !== excludeId);
    });

  if (!(await checkTaken(base))) return base;

  for (let i = 2; i <= 5; i++) {
    const candidate = `${base}-${i}`;
    if (!(await checkTaken(candidate))) return candidate;
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const candidate = `${base}-${crypto.randomBytes(2).toString('hex')}`;
    if (!(await checkTaken(candidate))) return candidate;
  }

  return `${base}-${Date.now().toString(36)}`;
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const toUuidOrNull = (val) => (typeof val === 'string' && UUID_REGEX.test(val.trim()) ? val.trim() : null);

const isPrivateOrLocalHost = (hostname) => {
  const h = String(hostname || '').toLowerCase();
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '::1' ||
    h === '0.0.0.0' ||
    h.startsWith('10.') ||
    h.startsWith('192.168.') ||
    h.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h) ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  );
};

const isAllowedPhotoDownloadUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
  if (isPrivateOrLocalHost(parsed.hostname)) return false;

  if (env.supabaseUrl) {
    try {
      const supaOrigin = new URL(env.supabaseUrl).origin;
      return parsed.origin === supaOrigin && parsed.pathname.startsWith('/storage/v1/object/');
    } catch {
      return false;
    }
  }
  return false;
};

const validatePhotoUrls = (photos) => {
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    const candidate = typeof p === 'string' ? p : p?.url || p?.src || '';
    if (!candidate) continue;
    let parsed;
    try {
      parsed = new URL(candidate);
    } catch {
      throw new AppError(400, `Invalid photo URL at index ${i}`, 'VALIDATION_ERROR');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new AppError(400, `Unsupported photo URL protocol at index ${i}`, 'VALIDATION_ERROR');
    }
  }
};

export const sanitizePublicConfig = (config) => {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return {};
  const clean = { ...config };
  delete clean.guestSessionId;
  delete clean.guest_session_id;
  delete clean.guestToken;
  delete clean.unlockToken;
  delete clean.password;
  delete clean.passwordHash;
  delete clean.password_hash;
  delete clean.pin;
  return clean;
};

export const sanitizePublicSurprise = (row) => ({
  id: row.id,
  slug: row.slug || row.id,
  senderName: row.sender_name,
  receiverName: row.receiver_name,
  title: row.title,
  letter: row.letter || [],
  photos: row.photos || [],
  config: sanitizePublicConfig(row.config),
  occasionId: row.occasion_id,
  templateId: row.template_id,
  planId: row.plan_id,
  isPaid: Boolean(row.is_paid),
  status: row.status,
  createdAt: row.created_at,
});

export async function handleSurpriseRoutes(req, res, url, send) {
  // Create Surprise Draft
  if (req.method === 'POST' && url === '/api/surprises') {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req);
    const guestSessionId = extractGuestSessionId(req, body);
    const validated = validateSurprisePayload(body);

    const normalizedPlanId = normalizePlanId(validated.planId, { strict: true });
    validated.planId = normalizedPlanId;
    if (Array.isArray(validated.photos) && validated.photos.length > 0) {
      validatePhotoUrls(validated.photos);
    }

    const plans = await supaRest(`plans?id=eq.${encodeURIComponent(validated.planId)}&select=allow_custom_slug,max_photos`).catch(() => []);
    const plan = plans?.[0] || null;
    if (plan && Array.isArray(validated.photos) && validated.photos.length > plan.max_photos) {
      throw new AppError(400, `Your plan allows up to ${plan.max_photos} photos`, 'PHOTO_LIMIT_EXCEEDED');
    }

    if (validated.customSlug && plan && !plan.allow_custom_slug) {
      throw new AppError(403, 'Custom URL slugs require Classic/Silver plan or higher', 'PLAN_RESTRICTION');
    }

    const slug = await generateUniqueSlug(validated.senderName, validated.receiverName, validated.customSlug);
    const passwordHash = validated.password ? hashPassword(validated.password) : null;

    let resolvedOccasionId = validated.occasionId;
    if (!resolvedOccasionId && validated.config?.occasion) {
      const occRows = await supaRest(`occasions?slug=eq.${encodeURIComponent(validated.config.occasion)}&select=id`).catch(() => []);
      if (occRows?.[0]?.id) resolvedOccasionId = occRows[0].id;
    }

    let resolvedTemplateId = validated.templateId;
    if (!resolvedTemplateId && validated.config?.templateSlug) {
      const tplRows = await supaRest(`templates?slug=eq.${encodeURIComponent(validated.config.templateSlug)}&select=id`).catch(() => []);
      if (tplRows?.[0]?.id) resolvedTemplateId = tplRows[0].id;
    }

    const created = await supaRest('surprises', {
      method: 'POST',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: {
        id: slug,
        slug,
        user_id: user?.id || null,
        sender_name: validated.senderName,
        receiver_name: validated.receiverName,
        title: validated.title,
        occasion_id: resolvedOccasionId,
        template_id: resolvedTemplateId,
        plan_id: validated.planId,
        status: 'draft',
        is_paid: false,
        letter: validated.letter,
        photos: validated.photos,
        config: {
          ...validated.config,
          musicUrl: validated.config.musicUrl || '',
          ...(!user && guestSessionId ? { guestSessionId } : {}),
        },
        password_hash: passwordHash,
        password_hint: passwordHash ? validated.passwordHint : null,
        expires_at: validated.expiresAt,
        publish_at: validated.publishAt,
      },
    });

    if (validated.config.sections.length > 0) {
      const sectionRows = validated.config.sections.map((sec, idx) => ({
        surprise_id: slug,
        section_type: sec.type,
        sort_order: idx,
        payload: sec,
      }));
      await supaRest('surprise_sections', {
        method: 'POST',
        token: user?.accessToken || null,
        body: sectionRows,
      }).catch(() => {});
    }

    return send(201, { surprise: sanitizePublicSurprise(created[0]) });
  }

  // List Logged-In User's Surprises (Paginated)
  if (req.method === 'GET' && url === '/api/surprises/my') {
    const user = await requireAuth(req);
    const sp = new URL(req.url || '/', 'http://localhost').searchParams;
    const limit = Math.min(Math.max(Number(sp.get('limit') || 50), 1), 100);
    const offset = Math.max(Number(sp.get('offset') || 0), 0);
    const rows = await supaRest(
      `surprises?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&limit=${limit}&offset=${offset}&select=*`,
      { token: user.accessToken }
    );
    return send(200, { surprises: (rows || []).map(sanitizePublicSurprise), limit, offset });
  }

  // Get Single Owned Surprise for Editing (Owner or Guest Session)
  if (req.method === 'GET' && /^\/api\/surprises\/[^/]+$/.test(url)) {
    const user = await optionalAuth(req);
    const guestSessionId = extractGuestSessionId(req);
    if (!user && !guestSessionId) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }
    const id = url.split('/').pop();
    const rows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=*`, {
      token: user?.accessToken || null,
    });
    const surprise = rows?.[0];
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    let planMaxEdits = getMaxEditsForPlan(surprise.plan_id);
    if (surprise.plan_id) {
      const planRows = await supaRest(`plans?id=eq.${encodeURIComponent(surprise.plan_id)}&select=max_edits`).catch(() => []);
      if (planRows?.[0] && Number.isFinite(Number(planRows[0].max_edits))) {
        planMaxEdits = Number(planRows[0].max_edits);
      }
    }
    const editCount = Math.max(0, Number(surprise.edit_count || 0));
    const remainingEdits = Math.max(0, planMaxEdits - editCount);

    return send(200, {
      surprise: {
        ...sanitizePublicSurprise(surprise),
        publishAt: surprise.publish_at,
        expiresAt: surprise.expires_at,
        editCount,
        maxEdits: planMaxEdits,
        remainingEdits,
        viewCount: Math.max(0, Number(surprise.view_count || 0)),
        firstOpenedAt: surprise.first_opened_at || null,
        lastOpenedAt: surprise.last_opened_at || null,
        hasPassword: Boolean(surprise.password_hash || surprise.pin),
        hasHint: Boolean(surprise.password_hint && surprise.password_hint.trim()),
        passwordHint: surprise.password_hint || '',
      },
    });
  }

  // Duplicate Surprise (Owner only, creates a fresh unpaid draft)
  if (req.method === 'POST' && /^\/api\/surprises\/[^/]+\/duplicate$/.test(url)) {
    const user = await requireAuth(req);
    const id = url.split('/')[3];
    const rows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=*`, {
      token: user.accessToken,
    });
    const source = rows?.[0];
    if (!source) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (source.user_id !== user.id) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

    const newSlug = await generateUniqueSlug(source.sender_name, source.receiver_name);
    const created = await supaRest('surprises', {
      method: 'POST',
      token: user.accessToken,
      prefer: 'return=representation',
      body: {
        id: newSlug,
        slug: newSlug,
        user_id: user.id,
        sender_name: source.sender_name,
        receiver_name: source.receiver_name,
        title: source.title ? `${source.title} (Copy)` : `Copy of ${source.receiver_name}'s Surprise`,
        occasion_id: source.occasion_id,
        template_id: source.template_id,
        plan_id: source.plan_id,
        status: 'draft',
        is_paid: false,
        edit_count: 0,
        expires_at: null,
        publish_at: null,
        letter: source.letter || [],
        photos: source.photos || [],
        config: source.config || {},
      },
    });
    return send(201, { surprise: sanitizePublicSurprise(created[0]) });
  }

  // Delete Surprise (Owner only)
  if (req.method === 'DELETE' && /^\/api\/surprises\/[^/]+$/.test(url)) {
    const user = await requireAuth(req);
    const id = url.split('/').pop();
    const rows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=id,user_id`, {
      token: user.accessToken,
    });
    const existing = rows?.[0];
    if (!existing) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (existing.user_id !== user.id) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

    // Best-effort cleanup of storage assets linked to this surprise before deleting DB row
    const linkedAssets = await supaRest(
      `surprise_assets?surprise_id=eq.${encodeURIComponent(id)}&select=id,bucket,object_path`
    ).catch(() => []);

    await supaRest(`surprises?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token: user.accessToken,
    });

    if (Array.isArray(linkedAssets) && linkedAssets.length > 0) {
      await Promise.allSettled(
        linkedAssets.map(async (asset) => {
          if (asset?.bucket && asset?.object_path) {
            await supaStorageDelete(asset.bucket, asset.object_path).catch(() => {});
          }
          if (asset?.id) {
            await supaRest(`surprise_assets?id=eq.${encodeURIComponent(asset.id)}`, {
              method: 'DELETE',
            }).catch(() => {});
          }
        })
      );
    }

    return send(200, { deleted: true, id, cleanedAssets: Array.isArray(linkedAssets) ? linkedAssets.length : 0 });
  }

  // Update Surprise (Plan, ownership or guest session, and atomic edit limit enforced)
  if (req.method === 'PATCH' && /^\/api\/surprises\/[^/]+$/.test(url)) {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req);
    const guestSessionId = extractGuestSessionId(req, body);
    if (!user && !guestSessionId) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }
    const id = url.split('/').pop();

    const existingRows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=*`, {
      token: user?.accessToken || null,
    });
    const existing = existingRows?.[0];
    assertSurpriseOwnerOrGuest(existing, user, guestSessionId);

    let plan = null;
    if (existing.plan_id) {
      const plans = await supaRest(`plans?id=eq.${encodeURIComponent(existing.plan_id)}&select=*`).catch(() => []);
      plan = plans?.[0] || null;
    }
    const maxEdits =
      plan && Number.isFinite(Number(plan.max_edits))
        ? Number(plan.max_edits)
        : getMaxEditsForPlan(existing.plan_id);

    // Validate photo limit BEFORE reserving an edit slot
    if (plan && Array.isArray(body.photos) && body.photos.length > plan.max_photos) {
      throw new AppError(400, `Your plan allows up to ${plan.max_photos} photos`, 'PHOTO_LIMIT_EXCEEDED');
    }

    // Lock purchased template and plan after payment to prevent unpaid tier upgrades
    if (existing.is_paid) {
      const requestedTemplateId =
        body.templateId !== undefined ? toUuidOrNull(body.templateId) : undefined;
      if (
        requestedTemplateId !== undefined &&
        String(requestedTemplateId || '') !== String(existing.template_id || '')
      ) {
        throw new AppError(
          403,
          'Template cannot be changed after payment has been completed',
          'TEMPLATE_LOCKED'
        );
      }
      const existingSlug = String(existing.config?.templateSlug || existing.config?.templateLayout || '');
      const incomingSlug =
        body.config && typeof body.config === 'object'
          ? body.config.templateSlug ?? body.config.templateLayout
          : body.templateSlug;
      if (incomingSlug !== undefined && String(incomingSlug || '') !== existingSlug && existingSlug) {
        throw new AppError(
          403,
          'Template cannot be changed after payment has been completed',
          'TEMPLATE_LOCKED'
        );
      }
    }

    const updates = {
      updated_at: new Date().toISOString(),
    };
    if (body.senderName !== undefined) updates.sender_name = sanitizeText(String(body.senderName)).slice(0, 80);
    if (body.receiverName !== undefined) updates.receiver_name = sanitizeText(String(body.receiverName)).slice(0, 80);
    if (body.title !== undefined) updates.title = sanitizeText(String(body.title)).slice(0, 150);
    if (body.occasionId !== undefined) updates.occasion_id = toUuidOrNull(body.occasionId);
    if (!existing.is_paid && body.templateId !== undefined) updates.template_id = toUuidOrNull(body.templateId);
    if (!existing.is_paid && body.planId !== undefined) updates.plan_id = normalizePlanId(body.planId, { strict: true });
    if (body.publishAt !== undefined) updates.publish_at = body.publishAt || null;
    // Never allow content edits on a paid surprise to reset/extend expires_at
    if (!existing.is_paid && body.expiresAt !== undefined) {
      updates.expires_at = body.expiresAt || null;
    }
    if (Array.isArray(body.letter)) updates.letter = body.letter.map((l) => sanitizeText(String(l))).filter(Boolean);
    if (Array.isArray(body.photos)) {
      validatePhotoUrls(body.photos);
      updates.photos = body.photos;
    }
    if (body.config && typeof body.config === 'object') {
      const sanitizedCfg = sanitizeContentObject(body.config);
      updates.config = {
        ...sanitizedCfg,
        ...(existing.is_paid && existing.config?.templateSlug
          ? { templateSlug: existing.config.templateSlug }
          : {}),
        ...(existing.config?.guestSessionId ? { guestSessionId: existing.config.guestSessionId } : {}),
      };
    } else if (Array.isArray(body.sections) || body.theme || body.musicPreference !== undefined || body.musicUrl !== undefined) {
      updates.config = {
        ...(existing.config || {}),
        ...(body.senderName !== undefined ? { senderName: updates.sender_name } : {}),
        ...(body.receiverName !== undefined ? { receiverName: updates.receiver_name } : {}),
        ...(body.occasion !== undefined ? { occasion: sanitizeText(String(body.occasion)) } : {}),
        ...(body.theme !== undefined ? { theme: sanitizeText(String(body.theme)) } : {}),
        ...(body.musicPreference !== undefined ? { musicPreference: sanitizeText(String(body.musicPreference)) } : {}),
        ...(body.musicUrl !== undefined ? { musicUrl: sanitizeText(String(body.musicUrl)) } : {}),
        ...(body.relationshipStartDate !== undefined ? { relationshipStartDate: body.relationshipStartDate } : {}),
        ...(Array.isArray(body.sections) ? { sections: body.sections } : {}),
      };
    }
    if (body.clearPassword === true) {
      updates.password_hash = null;
      updates.password_hint = null;
    } else if (typeof body.password === 'string' && body.password.trim().length > 0) {
      updates.password_hash = hashPassword(body.password.trim());
    }
    if (body.clearPassword !== true && (body.passwordHint !== undefined || body.password_hint !== undefined)) {
      const hintVal = sanitizeText(body.passwordHint ?? body.password_hint ?? '').slice(0, 160);
      updates.password_hint = hintVal || null;
    }

    // Do not consume an edit if nothing meaningful changed
    if (!hasMeaningfulSurpriseChanges(existing, updates)) {
      const currentEditCount = Math.max(0, Number(existing.edit_count || 0));
      return send(200, {
        surprise: {
          ...sanitizePublicSurprise(existing),
          editCount: currentEditCount,
          maxEdits,
          remainingEdits: Math.max(0, maxEdits - currentEditCount),
          expiresAt: existing.expires_at,
        },
        noChanges: true,
      });
    }

    // Only enforce/consume edit slots on paid or published surprises (unpaid drafts edit freely before checkout)
    const shouldCountEdit = Boolean(existing.is_paid || existing.status === 'published');
    const editSlot = shouldCountEdit
      ? await consumeEditSlotAtomic({
          surpriseId: id,
          userId: user?.id || null,
          currentEditCount: existing.edit_count || 0,
          maxEdits,
          token: user?.accessToken || null,
          supaRestFn: supaRest,
        })
      : { editCount: Math.max(0, Number(existing.edit_count || 0)), maxEdits, method: 'draft' };

    if (user?.id && !existing.user_id) {
      updates.user_id = user.id;
    }
    if (!user && guestSessionId && updates.config && !updates.config.guestSessionId) {
      updates.config.guestSessionId = guestSessionId;
    }

    let updated;
    try {
      updated = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        token: user?.accessToken || null,
        prefer: 'return=representation',
        body: updates,
      });
    } catch (saveErr) {
      // Failed save must NOT consume an edit
      if (shouldCountEdit) {
        await releaseEditSlotBestEffort(id, editSlot.editCount, supaRest);
      }
      throw saveErr;
    }

    if (Array.isArray(updates.config?.sections)) {
      await supaRest(`surprise_sections?surprise_id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        token: user?.accessToken || null,
      }).catch(() => {});
      if (updates.config.sections.length > 0) {
        const sectionRows = updates.config.sections.map((sec, idx) => ({
          surprise_id: id,
          section_type: sec.type,
          sort_order: idx,
          payload: sec,
        }));
        await supaRest('surprise_sections', {
          method: 'POST',
          token: user?.accessToken || null,
          body: sectionRows,
        }).catch(() => {});
      }
    }

    const updatedRow = updated[0] || { ...existing, ...updates, edit_count: editSlot.editCount };
    const finalEditCount = Math.max(0, Number(updatedRow.edit_count ?? editSlot.editCount));
    const effectiveMaxEdits = Number.isFinite(editSlot.maxEdits) ? editSlot.maxEdits : maxEdits;

    return send(200, {
      surprise: {
        ...sanitizePublicSurprise(updatedRow),
        editCount: finalEditCount,
        maxEdits: effectiveMaxEdits,
        remainingEdits: Math.max(0, effectiveMaxEdits - finalEditCount),
        expiresAt: updatedRow.expires_at,
      },
    });
  }

  // Publish Surprise (Requires verified payment; supports owner & guest session; idempotent)
  if (req.method === 'POST' && /^\/api\/surprises\/[^/]+\/publish$/.test(url)) {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req).catch(() => ({}));
    const guestSessionId = extractGuestSessionId(req, body);
    if (!user && !guestSessionId) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }

    const id = url.split('/')[3];
    const rows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=*`, {
      token: user?.accessToken || null,
    });
    const surprise = rows?.[0];
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    if (!surprise.is_paid) {
      throw new AppError(402, 'Payment required before publishing', 'PAYMENT_REQUIRED');
    }

    // Idempotent handling for duplicate publish requests
    if (surprise.status === 'published' && !body.forceRepublish) {
      return send(200, {
        surprise: sanitizePublicSurprise(surprise),
        publicSlug: surprise.slug || surprise.id,
        alreadyPublished: true,
      });
    }

    const UUID_REGEX_PUB = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const toUuidOrNullPub = (val) => (typeof val === 'string' && UUID_REGEX_PUB.test(val.trim()) ? val.trim() : null);

    let plan = null;
    if (surprise.plan_id) {
      const plans = await supaRest(`plans?id=eq.${encodeURIComponent(surprise.plan_id)}&select=*`).catch(() => []);
      plan = plans?.[0] || null;
    }

    if (plan && Array.isArray(body.photos) && body.photos.length > plan.max_photos) {
      throw new AppError(400, `Your plan allows up to ${plan.max_photos} photos`, 'PHOTO_LIMIT_EXCEEDED');
    }

    const effectiveCustomSlug =
      body.customSlug && plan?.allow_custom_slug !== false ? sanitizeText(body.customSlug) : null;

    const mergedConfig =
      body.config && typeof body.config === 'object'
        ? {
            ...(surprise.config || {}),
            ...sanitizeContentObject(body.config),
            ...(surprise.config?.templateSlug ? { templateSlug: surprise.config.templateSlug } : {}),
            ...(surprise.config?.guestSessionId ? { guestSessionId: surprise.config.guestSessionId } : {}),
          }
        : surprise.config || {};

    const finalSender = body.senderName !== undefined ? sanitizeText(body.senderName).slice(0, 80) : surprise.sender_name;
    const finalReceiver = body.receiverName !== undefined ? sanitizeText(body.receiverName).slice(0, 80) : surprise.receiver_name;
    const finalOccasion = mergedConfig?.occasion || 'surprise';

    const publicSlug = await generatePublicPublishSlug({
      occasion: finalOccasion,
      receiverName: finalReceiver,
      senderName: finalSender,
      customSlug: effectiveCustomSlug,
      excludeId: surprise.id,
    });

    const publishUpdates = {
      status: 'published',
      slug: publicSlug,
      updated_at: new Date().toISOString(),
      ...(user?.id && !surprise.user_id ? { user_id: user.id } : {}),
      ...(body.senderName !== undefined ? { sender_name: finalSender } : {}),
      ...(body.receiverName !== undefined ? { receiver_name: finalReceiver } : {}),
      ...(body.title !== undefined ? { title: sanitizeText(body.title).slice(0, 150) } : {}),
      ...(body.occasionId !== undefined ? { occasion_id: toUuidOrNullPub(body.occasionId) } : {}),
      ...(Array.isArray(body.letter) ? { letter: body.letter.map((l) => sanitizeText(String(l))).filter(Boolean) } : {}),
      ...(Array.isArray(body.photos) ? { photos: body.photos } : {}),
      ...(body.config && typeof body.config === 'object' ? { config: mergedConfig } : {}),
      ...(body.publishAt !== undefined ? { publish_at: body.publishAt || null } : {}),
    };

    if (body.clearPassword === true) {
      publishUpdates.password_hash = null;
      publishUpdates.password_hint = null;
    } else if (typeof body.password === 'string' && body.password.trim().length > 0) {
      publishUpdates.password_hash = hashPassword(body.password.trim());
    }
    if (body.clearPassword !== true && (body.passwordHint !== undefined || body.password_hint !== undefined)) {
      const hintVal = sanitizeText(body.passwordHint ?? body.password_hint ?? '').slice(0, 160);
      publishUpdates.password_hint = hintVal || null;
    }

    const updated = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: publishUpdates,
    });

    if (Array.isArray(mergedConfig?.sections)) {
      await supaRest(`surprise_sections?surprise_id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        token: user?.accessToken || null,
      }).catch(() => {});
      if (mergedConfig.sections.length > 0) {
        const sectionRows = mergedConfig.sections.map((sec, idx) => ({
          surprise_id: id,
          section_type: sec.type,
          sort_order: idx,
          payload: sec,
        }));
        await supaRest('surprise_sections', {
          method: 'POST',
          token: user?.accessToken || null,
          body: sectionRows,
        }).catch(() => {});
      }
    }

    const updatedRow = updated?.[0] || { ...surprise, ...publishUpdates };
    return send(200, {
      surprise: sanitizePublicSurprise(updatedRow),
      publicSlug: updatedRow.slug || updatedRow.id,
    });
  }

  // Unpublish Surprise
  if (req.method === 'POST' && /^\/api\/surprises\/[^/]+\/unpublish$/.test(url)) {
    const user = await requireAuth(req);
    const id = url.split('/')[3];
    const rows = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}&select=*`, {
      token: user.accessToken,
    });
    const surprise = rows?.[0];
    if (!surprise) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (surprise.user_id !== user.id) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

    const updated = await supaRest(`surprises?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token: user.accessToken,
      prefer: 'return=representation',
      body: { status: 'unpublished', updated_at: new Date().toISOString() },
    });
    return send(200, { surprise: sanitizePublicSurprise(updated[0]) });
  }

  // Public Surprise Viewer (Never exposes private user info; records verified recipient views)
  if (req.method === 'GET' && /^\/api\/public\/surprises\/[^/]+$/.test(url)) {
    const slug = url.split('/').pop();
    const searchParams = new URL(req.url || '/', 'http://localhost').searchParams;
    const rows = await supaRest(
      `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=*`
    );
    const row = rows?.[0];
    if (!row) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (row.status !== 'published' || !row.is_paid) {
      throw new AppError(404, 'This surprise is not published', 'NOT_PUBLISHED');
    }
    if (row.publish_at && new Date(row.publish_at) > new Date()) {
      return send(200, { scheduled: true, publishAt: row.publish_at });
    }
    if (isSurpriseExpired(row.expires_at)) {
      throw new AppError(410, 'This surprise link has expired', 'EXPIRED');
    }

    if (row.password_hash || row.pin) {
      return send(200, {
        locked: true,
        slug: row.slug || row.id,
        receiverName: row.receiver_name,
        senderName: row.sender_name,
        hasHint: Boolean(row.password_hint && row.password_hint.trim()),
      });
    }

    // Track recipient view only when NOT a bot/crawler and NOT a creator preview
    const authUser = await optionalAuth(req).catch(() => null);
    const isPreview = isCreatorPreviewRequest(req, searchParams, authUser, row.user_id);
    const isBot = isBotUserAgent(req.headers['user-agent']);
    if (!isPreview && !isBot) {
      await recordRecipientView(row, 'recipient', supaRest);
    }

    return send(200, { surprise: sanitizePublicSurprise(row) });
  }

  // Get Optional Passcode Hint (never exposes passcode)
  if (req.method === 'GET' && /^\/api\/public\/surprises\/[^/]+\/hint$/.test(url)) {
    const slug = url.split('/')[4];
    const rows = await supaRest(
      `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=id,slug,status,is_paid,publish_at,expires_at,password_hash,pin,password_hint`
    );
    const row = rows?.[0];
    if (!row) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (row.status !== 'published' || !row.is_paid) {
      throw new AppError(404, 'This surprise is not published', 'NOT_PUBLISHED');
    }
    if (row.publish_at && new Date(row.publish_at) > new Date()) {
      throw new AppError(403, 'This surprise is not yet unlocked', 'NOT_YET_PUBLISHED');
    }
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      throw new AppError(410, 'This surprise link has expired', 'EXPIRED');
    }
    if (!row.password_hash && !row.pin) {
      return send(200, { hasHint: false, hint: null });
    }
    const hint = typeof row.password_hint === 'string' ? row.password_hint.trim() : '';
    return send(200, {
      hasHint: Boolean(hint),
      hint: hint || null,
    });
  }

  // Unlock Password-Protected Public Surprise (Rate-limited & brute-force protected)
  if (req.method === 'POST' && /^\/api\/public\/surprises\/[^/]+\/unlock$/.test(url)) {
    const slug = url.split('/')[4];
    const body = await readJsonBody(req);
    const passcode = String(body.password || body.pin || '');
    if (!passcode) throw new AppError(400, 'Password/PIN is required', 'VALIDATION_ERROR');

    assertPasscodeNotLocked(req, slug);

    const rows = await supaRest(
      `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=*`
    );
    const row = rows?.[0];
    if (!row) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (row.status !== 'published' || !row.is_paid) {
      throw new AppError(404, 'This surprise is not published', 'NOT_PUBLISHED');
    }
    if (row.publish_at && new Date(row.publish_at) > new Date()) {
      throw new AppError(403, 'This surprise is not yet available', 'NOT_YET_PUBLISHED');
    }
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      throw new AppError(410, 'This surprise link has expired', 'EXPIRED');
    }

    const valid = row.password_hash
      ? verifyPassword(passcode, row.password_hash)
      : Boolean(row.pin) &&
        passcode.length === String(row.pin).length &&
        crypto.timingSafeEqual(Buffer.from(passcode), Buffer.from(String(row.pin)));

    if (!valid) {
      const attempt = recordFailedPasscodeAttempt(req, slug);
      if (attempt.lockedUntil) {
        throw new AppError(
          429,
          'Too many incorrect passcode attempts. Please wait before trying again or contact the sender.',
          'PASSCODE_LOCKED',
          {
            retryAfterSec: attempt.retryAfterSec,
            lockedUntil: attempt.lockedUntil,
            remainingAttempts: 0,
          }
        );
      }
      throw new AppError(401, 'Incorrect passcode. Please try again.', 'INVALID_PASSCODE', {
        remainingAttempts: attempt.remainingAttempts,
      });
    }

    clearFailedPasscodeAttempts(req, slug);
    const unlockToken = createUnlockToken(row.id);

    // Record view only on successful unlock (never on failed passcode attempts)
    const searchParams = new URL(req.url || '/', 'http://localhost').searchParams;
    const authUser = await optionalAuth(req).catch(() => null);
    const isPreview = isCreatorPreviewRequest(req, searchParams, authUser, row.user_id);
    const isBot = isBotUserAgent(req.headers['user-agent']);
    if (!isPreview && !isBot) {
      await recordRecipientView(row, 'unlock', supaRest);
    }

    return send(200, {
      surprise: sanitizePublicSurprise(row),
      unlockToken,
    });
  }

  // Download Original Photo (Only photos belonging to this published surprise)
  if (req.method === 'GET' && /^\/api\/public\/surprises\/[^/]+\/photos\/\d+\/download$/.test(url)) {
    const parts = url.split('/');
    const slug = parts[4];
    const photoIndex = Number(parts[6]);
    const rows = await supaRest(
      `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=id,slug,status,is_paid,publish_at,expires_at,password_hash,pin,photos,config`
    );
    const row = rows?.[0];
    if (!row) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
    if (row.status !== 'published' || !row.is_paid) {
      throw new AppError(404, 'This surprise is not published', 'NOT_PUBLISHED');
    }
    if (row.publish_at && new Date(row.publish_at) > new Date()) {
      throw new AppError(403, 'This surprise is not yet available', 'NOT_YET_PUBLISHED');
    }
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      throw new AppError(410, 'This surprise link has expired', 'EXPIRED');
    }

    if (row.password_hash || row.pin) {
      const unlockHeader = req.headers['x-unlock-token'] || '';
      if (!verifyUnlockToken(String(unlockHeader), row.id)) {
        throw new AppError(401, 'Unlock required to access photos for this surprise.', 'UNLOCK_REQUIRED');
      }
    }

    const photosList = Array.isArray(row.photos) && row.photos.length > 0
      ? row.photos
      : Array.isArray(row.config?.content?.photos)
      ? row.config.content.photos
      : [];
    const photo = photosList[photoIndex];
    const rawUrl = photo?.url || photo?.src || '';
    if (!photo || !rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      throw new AppError(404, 'Photo not found', 'NOT_FOUND');
    }
    if (!isAllowedPhotoDownloadUrl(rawUrl)) {
      throw new AppError(403, 'Photo download is restricted to managed storage assets.', 'FORBIDDEN_URL');
    }

    let upstream;
    try {
      upstream = await fetch(rawUrl);
    } catch {
      throw new AppError(502, 'Could not retrieve the original photo.', 'FETCH_ERROR');
    }
    if (!upstream.ok) {
      throw new AppError(404, 'Original photo is no longer available.', 'PHOTO_UNAVAILABLE');
    }

    const contentType = (upstream.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    if (!contentType.startsWith('image/')) {
      throw new AppError(400, 'Asset is not a valid image.', 'INVALID_ASSET');
    }
    const arrayBuf = await upstream.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : contentType === 'image/gif' ? 'gif' : 'jpg';
    const fileName = `memory-${photoIndex + 1}.${ext}`;

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': buf.length,
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Cache-Control': 'private, max-age=300',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(buf);
    return true;
  }

  return false;
}
