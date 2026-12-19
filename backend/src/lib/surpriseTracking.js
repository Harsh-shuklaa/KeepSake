import { AppError } from './errors.js';
import { DEFAULT_PLAN_MAP, normalizePlanId } from '../config/pricing.js';

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|slackbot|twitterbot|linkedinbot|discordbot|telegrambot|pinterest|preview|prerender|lighthouse|gtmetrix|pagespeed|headlesschrome|phantomjs|curl|wget|python-requests|axios|node-fetch|go-http-client|java\/|uptime|monitor|pingdom|statuscake/i;

export const isBotUserAgent = (userAgent) => {
  if (!userAgent || typeof userAgent !== 'string') return false;
  return BOT_UA_PATTERN.test(userAgent);
};

export const isCreatorPreviewRequest = (req, searchParams = null, authUser = null, surpriseOwnerId = null) => {
  const previewParam = String(searchParams?.get?.('preview') || '').toLowerCase();
  if (previewParam === '1' || previewParam === 'true' || previewParam === 'yes') {
    return true;
  }
  const previewHeader = String(req?.headers?.['x-preview-mode'] || '').toLowerCase();
  if (previewHeader === '1' || previewHeader === 'true') {
    return true;
  }
  if (authUser?.id && surpriseOwnerId && String(authUser.id) === String(surpriseOwnerId)) {
    return true;
  }
  return false;
};

const stableStringify = (value) => {
  if (value === null || value === undefined) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
};

const normalizeNullable = (val) => (val === undefined || val === '' ? null : val);

/**
 * Determines whether a PATCH payload actually changes any meaningful surprise field.
 * Prevents unchanged form submissions from consuming an edit slot.
 */
export const hasMeaningfulSurpriseChanges = (existing, updates) => {
  const checks = [
    ['sender_name', (v) => normalizeNullable(v)],
    ['receiver_name', (v) => normalizeNullable(v)],
    ['title', (v) => normalizeNullable(v)],
    ['occasion_id', (v) => normalizeNullable(v)],
    ['template_id', (v) => normalizeNullable(v)],
    ['plan_id', (v) => normalizeNullable(v)],
    ['publish_at', (v) => (v ? new Date(v).toISOString() : null)],
    ['expires_at', (v) => (v ? new Date(v).toISOString() : null)],
    ['password_hint', (v) => normalizeNullable(v)],
    ['letter', (v) => stableStringify(Array.isArray(v) ? v : [])],
    ['photos', (v) => stableStringify(Array.isArray(v) ? v : [])],
    ['config', (v) => stableStringify(v && typeof v === 'object' ? v : {})],
  ];

  if (updates.password_hash !== undefined) {
    // Setting a new password hash or clearing an existing password is always a change
    if (updates.password_hash !== existing.password_hash) {
      return true;
    }
  }

  for (const [key, normalize] of checks) {
    if (updates[key] === undefined) continue;
    const prevVal = normalize(existing[key]);
    const nextVal = normalize(updates[key]);
    if (prevVal !== nextVal) {
      return true;
    }
  }

  return false;
};

export const getMaxEditsForPlan = (planId, planMap = null) => {
  const normalized = normalizePlanId(planId || 'basic');
  const plan = planMap?.[normalized] || DEFAULT_PLAN_MAP[normalized] || DEFAULT_PLAN_MAP.basic;
  const maxEdits = Number(plan?.max_edits);
  return Number.isFinite(maxEdits) && maxEdits >= 0 ? maxEdits : DEFAULT_PLAN_MAP.basic.max_edits;
};

export const isSurpriseExpired = (expiresAt, nowMs = Date.now()) => {
  if (!expiresAt) return false;
  const ts = new Date(expiresAt).getTime();
  return Number.isFinite(ts) && ts <= nowMs;
};

/**
 * Records a verified recipient view atomically via PostgreSQL RPC `record_surprise_view`.
 * Falls back gracefully to a direct aggregate update if migration 012 is not yet deployed.
 * Never throws so recipient viewing is never disrupted by a transient analytics error.
 */
export const recordRecipientView = async (surpriseRow, viewType = 'recipient', supaRestFn) => {
  if (!surpriseRow?.id || typeof supaRestFn !== 'function') {
    return { recorded: false };
  }
  if (surpriseRow.status !== 'published' || !surpriseRow.is_paid) {
    return { recorded: false };
  }
  if (surpriseRow.publish_at && new Date(surpriseRow.publish_at).getTime() > Date.now()) {
    return { recorded: false };
  }
  if (isSurpriseExpired(surpriseRow.expires_at)) {
    return { recorded: false };
  }

  const safeType = viewType === 'unlock' ? 'unlock' : 'recipient';

  try {
    const rpcRes = await supaRestFn('rpc/record_surprise_view', {
      method: 'POST',
      body: {
        p_surprise_id: surpriseRow.id,
        p_view_type: safeType,
      },
    });
    const row = Array.isArray(rpcRes) ? rpcRes[0] : rpcRes;
    if (row && typeof row.recorded === 'boolean') {
      return row;
    }
  } catch (err) {
    // Graceful fallback if the RPC/migration isn't applied yet
    const msg = String(err?.message || '').toLowerCase();
    const isMissingFn =
      err?.code === 'PGRST202' ||
      err?.code === '42883' ||
      msg.includes('record_surprise_view') ||
      msg.includes('does not exist');
    if (!isMissingFn) {
      return { recorded: false };
    }
  }

  // Fallback path (only runs when migration 012 RPC is unavailable)
  const nowIso = new Date().toISOString();
  const nextCount = Math.max(0, Number(surpriseRow.view_count || 0)) + 1;
  try {
    await supaRestFn('surprise_views', {
      method: 'POST',
      body: {
        surprise_id: surpriseRow.id,
        viewed_at: nowIso,
        view_type: safeType,
      },
    }).catch(() => {});

    await supaRestFn(`surprises?id=eq.${encodeURIComponent(surpriseRow.id)}`, {
      method: 'PATCH',
      body: {
        view_count: nextCount,
        ...(surpriseRow.first_opened_at ? {} : { first_opened_at: nowIso }),
        last_opened_at: nowIso,
      },
    }).catch(() => {});

    return {
      recorded: true,
      view_count: nextCount,
      first_opened_at: surpriseRow.first_opened_at || nowIso,
      last_opened_at: nowIso,
    };
  } catch {
    return { recorded: false };
  }
};

/**
 * Atomically checks ownership & edit limit and increments `edit_count` using
 * PostgreSQL RPC `consume_surprise_edit` (row-locked via SELECT ... FOR UPDATE).
 * If the RPC is not yet deployed, falls back to optimistic concurrency control
 * via conditional PostgREST PATCH (`edit_count=eq.${current}&edit_count=lt.${maxEdits}`).
 */
export const consumeEditSlotAtomic = async ({
  surpriseId,
  userId,
  currentEditCount = 0,
  maxEdits,
  token = null,
  supaRestFn,
}) => {
  try {
    const rpcRes = await supaRestFn('rpc/consume_surprise_edit', {
      method: 'POST',
      body: {
        p_surprise_id: surpriseId,
        p_user_id: userId,
        p_max_edits: maxEdits,
      },
    });
    const row = Array.isArray(rpcRes) ? rpcRes[0] : rpcRes;
    if (row && typeof row.allowed === 'boolean') {
      if (!row.allowed) {
        if (row.reason === 'NOT_FOUND') {
          throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
        }
        if (row.reason === 'FORBIDDEN') {
          throw new AppError(403, 'Forbidden', 'FORBIDDEN');
        }
        const effectiveMax = Number(row.max_edits ?? maxEdits);
        throw new AppError(
          403,
          `Edit limit (${effectiveMax}) reached for your plan`,
          'EDIT_LIMIT_REACHED',
          { editCount: Number(row.edit_count ?? currentEditCount), maxEdits: effectiveMax, remainingEdits: 0 }
        );
      }
      return {
        editCount: Number(row.edit_count),
        maxEdits: Number(row.max_edits ?? maxEdits),
        method: 'rpc',
      };
    }
  } catch (err) {
    if (err instanceof AppError && ['EDIT_LIMIT_REACHED', 'FORBIDDEN', 'NOT_FOUND'].includes(err.code)) {
      throw err;
    }
    const msg = String(err?.message || '').toLowerCase();
    const isMissingFn =
      err?.code === 'PGRST202' ||
      err?.code === '42883' ||
      msg.includes('consume_surprise_edit') ||
      msg.includes('does not exist');
    if (!isMissingFn) {
      throw err;
    }
  }

  // Fallback: optimistic concurrency check with conditional PostgREST filter
  const expected = Math.max(0, Number(currentEditCount || 0));
  if (Number.isFinite(maxEdits) && expected >= maxEdits) {
    throw new AppError(
      403,
      `Edit limit (${maxEdits}) reached for your plan`,
      'EDIT_LIMIT_REACHED',
      { editCount: expected, maxEdits, remainingEdits: 0 }
    );
  }

  const filter = Number.isFinite(maxEdits)
    ? `surprises?id=eq.${encodeURIComponent(surpriseId)}&user_id=eq.${encodeURIComponent(userId)}&edit_count=eq.${expected}&edit_count=lt.${maxEdits}`
    : `surprises?id=eq.${encodeURIComponent(surpriseId)}&user_id=eq.${encodeURIComponent(userId)}&edit_count=eq.${expected}`;

  const rows = await supaRestFn(filter, {
    method: 'PATCH',
    token,
    prefer: 'return=representation',
    body: {
      edit_count: expected + 1,
      updated_at: new Date().toISOString(),
    },
  });

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError(
      409,
      'Could not save edit because this surprise was updated simultaneously or reached its edit limit. Please refresh and try again.',
      'EDIT_CONFLICT'
    );
  }

  return {
    editCount: Number(rows[0].edit_count ?? expected + 1),
    maxEdits,
    method: 'conditional_patch',
  };
};

/**
 * Best-effort rollback of a reserved edit count if a subsequent database write fails.
 */
export const releaseEditSlotBestEffort = async (surpriseId, reservedEditCount, supaRestFn) => {
  const prevCount = Math.max(0, Number(reservedEditCount || 0) - 1);
  try {
    await supaRestFn(
      `surprises?id=eq.${encodeURIComponent(surpriseId)}&edit_count=eq.${encodeURIComponent(reservedEditCount)}`,
      {
        method: 'PATCH',
        body: { edit_count: prevCount },
      }
    );
  } catch {
    // Non-fatal rollback best effort
  }
};
