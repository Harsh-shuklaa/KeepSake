import { AppError, sanitizeText } from '../lib/errors.js';

export const PRICE_LIMITS = Object.freeze({
  MIN_PAISE: 4900,
  MAX_PAISE: 9900,
  MIN_INR: 49,
  MAX_INR: 99,
});

export const STARTING_PRICE_PAISE = PRICE_LIMITS.MIN_PAISE;
export const STARTING_PRICE_INR = PRICE_LIMITS.MIN_INR;
export const RECOMMENDED_PLAN_ID = 'premium';
export const CANONICAL_PLAN_IDS = Object.freeze(['basic', 'premium', 'ultimate']);

const LEGACY_PLAN_MAP = Object.freeze({
  mini: 'basic',
  basic: 'basic',
  classic: 'premium',
  silver: 'premium',
  premium: 'premium',
  luxury: 'ultimate',
  ultimate: 'ultimate',
});

export const DEFAULT_PLANS = Object.freeze([
  {
    id: 'basic',
    name: 'Basic',
    slug: 'basic',
    price_paise: 4900,
    currency: 'INR',
    tagline: 'Simple & heartfelt digital surprise',
    is_recommended: false,
    max_photos: 6,
    max_edits: 3,
    allow_music: false,
    allow_timeline: false,
    allow_custom_slug: false,
    validity_days: 60,
    features: [
      'Personalized template',
      'Recipient and sender names',
      'Personal message',
      'Up to 6 photo uploads',
      'Standard template animations',
      'Unique published URL',
    ],
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'premium',
    name: 'Premium',
    slug: 'premium',
    price_paise: 7900,
    currency: 'INR',
    tagline: 'Best balance of memories, music & customization',
    is_recommended: true,
    max_photos: 18,
    max_edits: 10,
    allow_music: true,
    allow_timeline: true,
    allow_custom_slug: true,
    validity_days: 180,
    features: [
      'Everything in Basic',
      'Up to 18 photo uploads',
      'Additional captions and memory sections',
      'Premium animations',
      'Music selection where supported',
      'Additional customization options',
    ],
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    slug: 'ultimate',
    price_paise: 9900,
    currency: 'INR',
    tagline: 'Complete interactive experience with maximum capacity',
    is_recommended: false,
    max_photos: 40,
    max_edits: 25,
    allow_music: true,
    allow_timeline: true,
    allow_custom_slug: true,
    validity_days: 365,
    features: [
      'Everything in Premium',
      'All supported template-specific features',
      'Up to 40 photo uploads',
      'Advanced interactive elements',
      'Additional memory and content sections',
      'Premium visual experiences',
    ],
    is_active: true,
    sort_order: 3,
  },
]);

export const DEFAULT_PLAN_MAP = Object.freeze(
  Object.fromEntries(DEFAULT_PLANS.map((p) => [p.id, p]))
);

export const normalizePlanId = (planId, { strict = false } = {}) => {
  const raw = String(planId || '').trim().toLowerCase();
  if (!raw) return 'basic';
  const mapped = LEGACY_PLAN_MAP[raw];
  if (mapped) return mapped;
  if (strict) {
    throw new AppError(400, `Invalid planId: ${planId}`, 'INVALID_PLAN');
  }
  return 'basic';
};

export const isCanonicalPlanId = (planId) => CANONICAL_PLAN_IDS.includes(String(planId || '').trim().toLowerCase());

/**
 * Determine which global plans support a given template based on explicit
 * plan restrictions (`min_plan` / `required_plan` / `available_plans`) or
 * feature compatibility. Defaults to all 3 plans (starting at ₹49).
 */
export const getTemplatePlanAvailability = (template = {}, dbRows = []) => {
  const plans = mergeCanonicalPlans(dbRows, { includeInactive: false });
  const planMap = Object.fromEntries(plans.map((p) => [p.id, p]));
  const basicPlan = planMap.basic || DEFAULT_PLAN_MAP.basic;
  const premiumPlan = planMap.premium || DEFAULT_PLAN_MAP.premium;
  const ultimatePlan = planMap.ultimate || DEFAULT_PLAN_MAP.ultimate;

  const explicitMin = template?.min_plan || template?.required_plan || template?.layout_configuration?.minPlan || null;
  const explicitList = Array.isArray(template?.available_plans)
    ? template.available_plans.map((id) => normalizePlanId(id)).filter((id, idx, arr) => arr.indexOf(id) === idx)
    : null;

  let minPlanId = 'basic';
  if (explicitMin) {
    minPlanId = normalizePlanId(explicitMin);
  } else if (explicitList && explicitList.length > 0 && !explicitList.includes('basic')) {
    minPlanId = explicitList.includes('premium') ? 'premium' : 'ultimate';
  } else if (Number(template?.price_paise) >= 9900) {
    minPlanId = 'ultimate';
  } else if (Number(template?.price_paise) >= 7900) {
    minPlanId = 'premium';
  }

  const availablePlans =
    minPlanId === 'ultimate'
      ? ['ultimate']
      : minPlanId === 'premium'
      ? ['premium', 'ultimate']
      : ['basic', 'premium', 'ultimate'];

  const minPlanObj =
    minPlanId === 'ultimate'
      ? ultimatePlan
      : minPlanId === 'premium'
      ? premiumPlan
      : basicPlan;

  const hasSpecialPrice = Number(template?.price_paise) > 9900;
  const pricePaise = hasSpecialPrice ? Number(template.price_paise) : minPlanObj.price_paise;
  const priceInr = Math.round(pricePaise / 100);

  const badgeLabel = hasSpecialPrice
    ? `Premium – ₹${priceInr}`
    : minPlanId === 'ultimate'
      ? `Ultimate – ₹${priceInr}`
      : minPlanId === 'premium'
      ? `Premium – ₹${priceInr}`
      : `Starting at ₹${priceInr}`;

  const availabilityLabel = hasSpecialPrice
    ? `Signature Edition – ₹${priceInr}`
    : minPlanId === 'ultimate'
      ? 'Ultimate Only'
      : minPlanId === 'premium'
      ? 'Included in Premium and Ultimate'
      : 'Available in Basic, Premium and Ultimate';

  return {
    minPlanId,
    availablePlans,
    startingPricePaise: pricePaise,
    startingPriceInr: priceInr,
    badgeLabel,
    availabilityLabel,
  };
};

/**
 * Determine whether a template is available for selection/purchase using its
 * actual database availability/status fields. Never hardcodes IDs or names.
 */
export const isTemplateAvailable = (template = {}) => {
  if (!template || typeof template !== 'object') return false;
  const raw = template.raw || template;

  const status = String(
    raw.availability_status ??
      raw.availabilityStatus ??
      raw.status ??
      template.availability_status ??
      template.availabilityStatus ??
      template.status ??
      ''
  )
    .trim()
    .toLowerCase();

  if (
    status === 'coming_soon' ||
    status === 'coming-soon' ||
    status === 'unavailable' ||
    status === 'draft' ||
    status === 'inactive'
  ) {
    return false;
  }

  if (
    raw.is_available === false ||
    raw.isAvailable === false ||
    template.is_available === false ||
    template.isAvailable === false
  ) {
    return false;
  }

  if (
    raw.is_active === false ||
    raw.isActive === false ||
    template.is_active === false ||
    template.isActive === false
  ) {
    return false;
  }

  if (
    raw.is_published === false ||
    raw.isPublished === false ||
    template.is_published === false ||
    template.isPublished === false
  ) {
    return false;
  }

  return true;
};

/**
 * Sort templates with strict priority:
 * 1. Available templates first
 * 2. Available templates sorted by price ascending (cheapest -> most expensive)
 * 3. All Coming Soon / unavailable templates after every available template, regardless of price
 * Tie-breakers: display_order asc, then name asc.
 */
export const sortTemplatesByAvailabilityAndPrice = (templates = [], dbRows = []) => {
  if (!Array.isArray(templates)) return [];
  return [...templates].sort((a, b) => {
    const availA = isTemplateAvailable(a);
    const availB = isTemplateAvailable(b);
    if (availA !== availB) return availA ? -1 : 1;

    if (availA && availB) {
      const priceA = Number(
        a?.starting_price_paise ?? getTemplatePlanAvailability(a, dbRows).startingPricePaise ?? 0
      );
      const priceB = Number(
        b?.starting_price_paise ?? getTemplatePlanAvailability(b, dbRows).startingPricePaise ?? 0
      );
      if (priceA !== priceB) return priceA - priceB;
    }

    const orderA = Number(a?.display_order ?? a?.displayOrder ?? 999);
    const orderB = Number(b?.display_order ?? b?.displayOrder ?? 999);
    if (orderA !== orderB) return orderA - orderB;

    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
};

export const clampPlanPricePaise = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return PRICE_LIMITS.MIN_PAISE;
  return Math.max(PRICE_LIMITS.MIN_PAISE, Math.min(PRICE_LIMITS.MAX_PAISE, Math.round(num)));
};

export const formatPlanForResponse = (row) => {
  const id = normalizePlanId(row?.id || 'basic');
  const base = DEFAULT_PLAN_MAP[id] || DEFAULT_PLANS[0];
  const pricePaise = Number.isFinite(Number(row?.price_paise))
    ? Number(row.price_paise)
    : base.price_paise;

  return {
    id: row?.id || base.id,
    name: row?.name || base.name,
    slug: row?.slug || base.slug,
    price_paise: pricePaise,
    price_inr: Math.round(pricePaise / 100),
    currency: row?.currency || 'INR',
    tagline: row?.tagline || base.tagline,
    is_recommended: (row?.id || base.id) === RECOMMENDED_PLAN_ID,
    max_photos: Number.isFinite(Number(row?.max_photos)) ? Number(row.max_photos) : base.max_photos,
    max_edits: Number.isFinite(Number(row?.max_edits)) ? Number(row.max_edits) : base.max_edits,
    allow_music: row?.allow_music !== undefined ? Boolean(row.allow_music) : base.allow_music,
    allow_timeline: row?.allow_timeline !== undefined ? Boolean(row.allow_timeline) : base.allow_timeline,
    allow_custom_slug: row?.allow_custom_slug !== undefined ? Boolean(row.allow_custom_slug) : base.allow_custom_slug,
    validity_days: row?.validity_days === undefined ? base.validity_days : row.validity_days,
    features: Array.isArray(row?.features) && row.features.length > 0 ? row.features : [...base.features],
    is_active: row?.is_active !== undefined ? Boolean(row.is_active) : true,
    sort_order: Number.isFinite(Number(row?.sort_order)) ? Number(row.sort_order) : base.sort_order,
    updated_at: row?.updated_at || null,
  };
};

export const mergeCanonicalPlans = (dbRows = [], { includeInactive = false } = {}) => {
  const byId = new Map();
  for (const row of Array.isArray(dbRows) ? dbRows : []) {
    if (isCanonicalPlanId(row?.id)) {
      byId.set(row.id.toLowerCase(), row);
    }
  }

  const plans = DEFAULT_PLANS.map((base) => {
    const dbRow = byId.get(base.id);
    return formatPlanForResponse(dbRow || base);
  });

  return includeInactive ? plans : plans.filter((p) => p.is_active);
};

export const getPublicPricingPayload = (dbRows = []) => {
  const plans = mergeCanonicalPlans(dbRows, { includeInactive: false });
  const startingPricePaise = plans.length > 0
    ? Math.min(...plans.map((p) => p.price_paise))
    : STARTING_PRICE_PAISE;

  return {
    plans,
    startingPricePaise,
    startingPriceInr: Math.round(startingPricePaise / 100),
    recommendedPlanId: RECOMMENDED_PLAN_ID,
    limits: {
      minPricePaise: PRICE_LIMITS.MIN_PAISE,
      maxPricePaise: PRICE_LIMITS.MAX_PAISE,
      minPriceInr: PRICE_LIMITS.MIN_INR,
      maxPriceInr: PRICE_LIMITS.MAX_INR,
    },
  };
};

export const validateAdminPlanUpdate = (body = {}) => {
  const patch = {};

  if (body.name !== undefined) {
    const name = sanitizeText(body.name);
    if (!name || name.length > 40) {
      throw new AppError(400, 'Plan name must be between 1 and 40 characters', 'VALIDATION_ERROR');
    }
    patch.name = name;
  }

  if (body.price_paise !== undefined || body.pricePaise !== undefined || body.price_inr !== undefined) {
    const rawPaise =
      body.price_paise !== undefined
        ? Number(body.price_paise)
        : body.pricePaise !== undefined
        ? Number(body.pricePaise)
        : Math.round(Number(body.price_inr) * 100);

    if (!Number.isInteger(rawPaise)) {
      throw new AppError(400, 'Price must be a valid integer amount in paise', 'INVALID_PRICE');
    }
    if (rawPaise < PRICE_LIMITS.MIN_PAISE || rawPaise > PRICE_LIMITS.MAX_PAISE) {
      throw new AppError(
        400,
        `Plan price must be between ₹${PRICE_LIMITS.MIN_INR} and ₹${PRICE_LIMITS.MAX_INR}`,
        'PRICE_OUT_OF_RANGE'
      );
    }
    patch.price_paise = rawPaise;
  }

  if (body.max_photos !== undefined || body.maxPhotos !== undefined) {
    const maxPhotos = Number(body.max_photos ?? body.maxPhotos);
    if (!Number.isInteger(maxPhotos) || maxPhotos < 1 || maxPhotos > 100) {
      throw new AppError(400, 'max_photos must be an integer between 1 and 100', 'VALIDATION_ERROR');
    }
    patch.max_photos = maxPhotos;
  }

  if (body.max_edits !== undefined || body.maxEdits !== undefined) {
    const maxEdits = Number(body.max_edits ?? body.maxEdits);
    if (!Number.isInteger(maxEdits) || maxEdits < 1 || maxEdits > 100) {
      throw new AppError(400, 'max_edits must be an integer between 1 and 100', 'VALIDATION_ERROR');
    }
    patch.max_edits = maxEdits;
  }

  if (body.validity_days !== undefined || body.validityDays !== undefined) {
    const raw = body.validity_days ?? body.validityDays;
    if (raw === null || raw === '') {
      patch.validity_days = null;
    } else {
      const days = Number(raw);
      if (!Number.isInteger(days) || days < 1 || days > 3650) {
        throw new AppError(400, 'validity_days must be between 1 and 3650 or null', 'VALIDATION_ERROR');
      }
      patch.validity_days = days;
    }
  }

  if (body.allow_music !== undefined) patch.allow_music = Boolean(body.allow_music);
  if (body.allow_timeline !== undefined) patch.allow_timeline = Boolean(body.allow_timeline);
  if (body.allow_custom_slug !== undefined) patch.allow_custom_slug = Boolean(body.allow_custom_slug);
  if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);
  if (body.isActive !== undefined) patch.is_active = Boolean(body.isActive);

  if (body.features !== undefined) {
    if (!Array.isArray(body.features)) {
      throw new AppError(400, 'features must be an array of strings', 'VALIDATION_ERROR');
    }
    patch.features = body.features.map((f) => sanitizeText(String(f))).filter(Boolean).slice(0, 12);
  }

  if (Object.keys(patch).length === 0) {
    throw new AppError(400, 'No valid plan fields provided for update', 'VALIDATION_ERROR');
  }

  patch.updated_at = new Date().toISOString();
  return patch;
};
