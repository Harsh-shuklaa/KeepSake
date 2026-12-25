import { resolveTemplate } from '../engine/templateRegistry';
import { getPlanById, GLOBAL_PLANS, normalizePlanId } from './pricing';

const DAY_MS = 86400_000;
const EXPIRING_SOON_DAYS = 7;

const OCCASION_LABELS = {
  birthday: 'Birthday',
  'valentines-day': "Valentine's Day",
  valentine: "Valentine's Day",
  anniversary: 'Anniversary',
  'best-friend': 'Best Friend',
  friendship: 'Friendship',
  apology: 'Apology',
  'miss-you': 'Miss You',
  'just-because': 'Just Because',
  'marriage-proposal': 'Marriage Proposal',
  'long-distance': 'Long Distance',
  'parents-anniversary': "Parents' Anniversary",
  congratulations: 'Congratulations',
  surprise: 'Special Surprise',
};

export function formatOccasionLabel(slug) {
  if (!slug) return 'Surprise';
  const key = String(slug).trim().toLowerCase();
  if (OCCASION_LABELS[key]) return OCCASION_LABELS[key];
  return key
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatRelativeTime(isoString, nowMs = Date.now()) {
  if (!isoString) return null;
  const date = new Date(isoString);
  const ts = date.getTime();
  if (!Number.isFinite(ts)) return null;

  const diffSec = Math.round((nowMs - ts) / 1000);
  if (diffSec < 0) return 'Just now';
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatExactDate(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getExpiryInfo(expiresAt, nowMs = Date.now()) {
  if (!expiresAt) {
    return {
      status: 'none',
      isExpired: false,
      daysRemaining: null,
      exactDate: null,
      label: 'No expiry set',
      badgeLabel: null,
      tone: 'neutral',
    };
  }

  const expiryDate = new Date(expiresAt);
  const expiryMs = expiryDate.getTime();
  if (!Number.isFinite(expiryMs)) {
    return {
      status: 'none',
      isExpired: false,
      daysRemaining: null,
      exactDate: null,
      label: 'No expiry set',
      badgeLabel: null,
      tone: 'neutral',
    };
  }

  const exactDate = formatExactDate(expiresAt);
  const diffMs = expiryMs - nowMs;

  if (diffMs <= 0) {
    return {
      status: 'expired',
      isExpired: true,
      daysRemaining: 0,
      exactDate,
      label: 'This surprise has expired.',
      badgeLabel: 'Expired',
      tone: 'red',
    };
  }

  const daysRemaining = Math.ceil(diffMs / DAY_MS);
  if (daysRemaining <= EXPIRING_SOON_DAYS) {
    return {
      status: 'expiring_soon',
      isExpired: false,
      daysRemaining,
      exactDate,
      label:
        daysRemaining === 1
          ? 'Valid for 1 more day'
          : `Valid for ${daysRemaining} more days`,
      badgeLabel: 'Expiring Soon',
      tone: 'orange',
    };
  }

  return {
    status: 'active',
    isExpired: false,
    daysRemaining,
    exactDate,
    label: `Valid for ${daysRemaining} more days`,
    badgeLabel: 'Active',
    tone: 'green',
  };
}

export function getEngagementInfo(surprise, nowMs = Date.now()) {
  const viewCount = Math.max(0, Number(surprise?.view_count ?? surprise?.viewCount ?? 0));
  const firstOpenedAt = surprise?.first_opened_at || surprise?.firstOpenedAt || null;
  const lastOpenedAt = surprise?.last_opened_at || surprise?.lastOpenedAt || null;
  const isOpened = Boolean(surprise?.is_opened || viewCount > 0 || firstOpenedAt);

  return {
    isOpened,
    viewCount,
    firstOpenedAt,
    lastOpenedAt,
    statusLabel: isOpened ? 'Opened' : 'Not Opened Yet',
    viewsLabel: `${viewCount} ${viewCount === 1 ? 'View' : 'Views'}`,
    lastOpenedLabel: lastOpenedAt ? formatRelativeTime(lastOpenedAt, nowMs) : null,
    firstOpenedLabel: firstOpenedAt ? formatExactDate(firstOpenedAt) : null,
  };
}

export function getEditUsageInfo(surprise) {
  const planId = normalizePlanId(surprise?.plan_id || surprise?.planId || 'basic');
  const plan = getPlanById(GLOBAL_PLANS, planId);
  const editCount = Math.max(0, Number(surprise?.edit_count ?? surprise?.editCount ?? 0));
  const rawMax = surprise?.max_edits ?? surprise?.maxEdits ?? plan?.max_edits ?? 3;
  const maxEdits = Number.isFinite(Number(rawMax)) && Number(rawMax) >= 0 ? Number(rawMax) : 3;
  const remainingEdits = Math.max(0, maxEdits - editCount);
  const limitReached = maxEdits > 0 ? editCount >= maxEdits : true;
  const percentUsed = maxEdits > 0 ? Math.min(100, Math.round((editCount / maxEdits) * 100)) : 100;

  return {
    planId,
    planName: plan?.name || 'Basic',
    editCount,
    maxEdits,
    remainingEdits,
    limitReached,
    percentUsed,
    summaryLabel: `Edits Used: ${editCount}/${maxEdits}`,
    remainingLabel: limitReached
      ? 'Edit Limit Reached'
      : `${remainingEdits} ${remainingEdits === 1 ? 'Edit' : 'Edits'} Remaining`,
  };
}

export function getSurpriseTemplateMeta(surprise) {
  const cfg = surprise?.config && typeof surprise.config === 'object' ? surprise.config : {};
  const tplKey =
    surprise?.template_slug ||
    cfg.templateSlug ||
    cfg.templateLayout ||
    cfg.layout ||
    null;

  const resolved = tplKey ? resolveTemplate(tplKey) : null;
  const firstPhoto =
    Array.isArray(surprise?.photos) && surprise.photos.length > 0
      ? surprise.photos[0]?.url || surprise.photos[0]?.src || null
      : null;

  const thumbnail =
    resolved?.thumbnail ||
    firstPhoto ||
    cfg.thumbnailUrl ||
    null;

  const occasionSlug =
    surprise?.occasion ||
    cfg.occasion ||
    resolved?.occasionSlug ||
    null;

  return {
    templateName: resolved?.name || (tplKey ? tplKey.replace(/[-_]+/g, ' ') : null),
    occasionSlug,
    occasionLabel: formatOccasionLabel(occasionSlug),
    thumbnail,
    palette: resolved?.stylingConfiguration?.palette || {
      bg: '#FAF3F0',
      accent: '#D96C83',
      text: '#24211F',
    },
  };
}
