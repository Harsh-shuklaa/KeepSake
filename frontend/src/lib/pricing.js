/**
 * Centralized Fixed Global Pricing Configuration (Frontend Mirror)
 *
 * All occasions and all templates share these exact three plans.
 * Authoritative prices and discounts are always validated server-side.
 */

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

export const GLOBAL_PLANS = Object.freeze([
  {
    id: 'basic',
    name: 'Basic',
    slug: 'basic',
    price_paise: 4900,
    price_inr: 49,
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
    price_inr: 79,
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
    price_inr: 99,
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

export const PLAN_COMPARISON_ROWS = Object.freeze([
  {
    label: 'Personalized template',
    basic: true,
    premium: true,
    ultimate: true,
  },
  {
    label: 'Recipient & sender names',
    basic: true,
    premium: true,
    ultimate: true,
  },
  {
    label: 'Personal message',
    basic: true,
    premium: true,
    ultimate: true,
  },
  {
    label: 'Unique published URL',
    basic: true,
    premium: true,
    ultimate: true,
  },
  {
    label: 'Photo uploads',
    basic: (p) => `Up to ${p.max_photos}`,
    premium: (p) => `Up to ${p.max_photos}`,
    ultimate: (p) => `Up to ${p.max_photos}`,
  },
  {
    label: 'Additional captions & memory sections',
    basic: false,
    premium: true,
    ultimate: true,
  },
  {
    label: 'Animations & visual effects',
    basic: 'Standard',
    premium: 'Premium',
    ultimate: 'Premium + Enhanced',
  },
  {
    label: 'Music selection (where supported)',
    basic: (p) => Boolean(p.allow_music),
    premium: (p) => Boolean(p.allow_music),
    ultimate: (p) => Boolean(p.allow_music),
  },
  {
    label: 'Customization & edits',
    basic: (p) => `${p.max_edits} edits`,
    premium: (p) => `${p.max_edits} edits`,
    ultimate: (p) => `${p.max_edits} edits`,
  },
  {
    label: 'Custom URL slug',
    basic: (p) => Boolean(p.allow_custom_slug),
    premium: (p) => Boolean(p.allow_custom_slug),
    ultimate: (p) => Boolean(p.allow_custom_slug),
  },
  {
    label: 'All template-specific interactive elements',
    basic: false,
    premium: 'Standard',
    ultimate: 'All supported',
  },
  {
    label: 'Link validity',
    basic: (p) => (p.validity_days ? `${p.validity_days} days` : 'Extended'),
    premium: (p) => (p.validity_days ? `${p.validity_days} days` : 'Extended'),
    ultimate: (p) => (p.validity_days ? `${p.validity_days} days` : 'Extended'),
  },
]);

export const normalizePlanId = (planId) => {
  const raw = String(planId || '').trim().toLowerCase();
  return LEGACY_PLAN_MAP[raw] || 'basic';
};

export const formatInr = (paise) => `₹${Math.round((Number(paise) || 0) / 100)}`;

export const mergeGlobalPlans = (serverPlans = []) => {
  const byId = new Map();
  for (const row of Array.isArray(serverPlans) ? serverPlans : []) {
    const id = String(row?.id || '').toLowerCase();
    if (CANONICAL_PLAN_IDS.includes(id)) {
      byId.set(id, row);
    }
  }

  return GLOBAL_PLANS.map((base) => {
    const override = byId.get(base.id);
    if (!override) return { ...base };
    const pricePaise = Number.isFinite(Number(override.price_paise))
      ? Number(override.price_paise)
      : base.price_paise;
    return {
      ...base,
      ...override,
      price_paise: pricePaise,
      price_inr: Math.round(pricePaise / 100),
      is_recommended: base.id === RECOMMENDED_PLAN_ID,
      features: Array.isArray(override.features) && override.features.length > 0
        ? override.features
        : [...base.features],
    };
  }).filter((p) => p.is_active !== false);
};

export const getPlanById = (plans, planId) => {
  const normalized = normalizePlanId(planId);
  const list = Array.isArray(plans) && plans.length > 0 ? plans : GLOBAL_PLANS;
  return list.find((p) => p.id === normalized) || list[0] || GLOBAL_PLANS[0];
};

/**
 * Determine which global plans support a template based on explicit
 * plan restrictions (`min_plan` / `required_plan` / `available_plans`).
 * Defaults to all 3 plans (Basic ₹49, Premium ₹79, Ultimate ₹99).
 */
export const getTemplatePlanAvailability = (template = {}, plans = GLOBAL_PLANS) => {
  const activePlans = Array.isArray(plans) && plans.length > 0 ? plans : GLOBAL_PLANS;
  const byId = Object.fromEntries(activePlans.map((p) => [p.id, p]));
  const basicPlan = byId.basic || GLOBAL_PLANS[0];
  const premiumPlan = byId.premium || GLOBAL_PLANS[1];
  const ultimatePlan = byId.ultimate || GLOBAL_PLANS[2];

  const explicitMin =
    template?.min_plan ||
    template?.required_plan ||
    template?.layout_configuration?.minPlan ||
    null;

  const explicitList = Array.isArray(template?.available_plans)
    ? template.available_plans
        .map((id) => normalizePlanId(id))
        .filter((id, idx, arr) => arr.indexOf(id) === idx)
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

  const minPlan =
    minPlanId === 'ultimate'
      ? ultimatePlan
      : minPlanId === 'premium'
      ? premiumPlan
      : basicPlan;

  const hasSpecialPrice = Number(template?.price_paise) > 9900;
  const pricePaise = hasSpecialPrice ? Number(template.price_paise) : minPlan.price_paise;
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
    plans: availablePlans.map((id) => byId[id]).filter(Boolean),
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

export const getEffectiveTemplatePricePaise = (template = {}, plans = GLOBAL_PLANS) => {
  const availability = getTemplatePlanAvailability(template?.raw || template, plans);
  return Number(availability?.startingPricePaise || 0);
};

/**
 * Authoritative single template price (DB `price_paise` first, falling back to
 * plan-availability calculation). Used across Create Surprise, Preview, Checkout,
 * My Gifts, and Dashboard.
 */
export const getTemplateActualPricePaise = (template = {}, plans = GLOBAL_PLANS) => {
  const raw = template?.raw || template || {};
  const explicitPrice = Number(raw.price_paise ?? template?.price_paise ?? raw.starting_price_paise ?? 0);
  if (Number.isFinite(explicitPrice) && explicitPrice > 0) {
    return Math.round(explicitPrice);
  }
  return getEffectiveTemplatePricePaise(template, plans);
};

/**
 * Dynamically sort templates with strict priority:
 * 1. Available templates first
 * 2. Available templates sorted by price ascending (cheapest to most expensive)
 * 3. All Coming Soon templates after every available template, regardless of price
 * Secondary tie-breakers: display_order asc, then name asc.
 */
export const sortTemplatesByPriceAsc = (templates = [], plans = GLOBAL_PLANS) => {
  if (!Array.isArray(templates)) return [];
  return [...templates].sort((a, b) => {
    const availA = isTemplateAvailable(a);
    const availB = isTemplateAvailable(b);
    if (availA !== availB) return availA ? -1 : 1;

    if (availA && availB) {
      const priceDiff =
        getEffectiveTemplatePricePaise(a, plans) - getEffectiveTemplatePricePaise(b, plans);
      if (priceDiff !== 0) return priceDiff;
    }

    const orderA = Number(a?.displayOrder ?? a?.display_order ?? a?.raw?.display_order ?? 999);
    const orderB = Number(b?.displayOrder ?? b?.display_order ?? b?.raw?.display_order ?? 999);
    if (orderA !== orderB) return orderA - orderB;
    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
};

/**
 * Sort templates keeping all available templates ahead of Coming Soon templates,
 * applying `compareFn` within each group (defaulting to price ascending).
 */
export const sortTemplatesByAvailability = (templates = [], compareFn = null) => {
  if (!Array.isArray(templates)) return [];
  return [...templates].sort((a, b) => {
    const availA = isTemplateAvailable(a);
    const availB = isTemplateAvailable(b);
    if (availA !== availB) return availA ? -1 : 1;
    if (typeof compareFn === 'function') return compareFn(a, b);
    return 0;
  });
};

/**
 * Return 1 available template per distinct price point, sorted by price ascending.
 * Prefers featured templates within the same price tier when available.
 */
export const pickOneTemplatePerPrice = (templates = [], plans = GLOBAL_PLANS) => {
  const sorted = sortTemplatesByPriceAsc(templates, plans).filter((t) =>
    isTemplateAvailable(t)
  );
  const byPrice = new Map();
  for (const tpl of sorted) {
    const price = getEffectiveTemplatePricePaise(tpl, plans);
    const existing = byPrice.get(price);
    const isFeatured = Boolean(tpl?.isFeatured || tpl?.is_featured);
    const existingFeatured = Boolean(existing?.isFeatured || existing?.is_featured);
    if (!existing || (isFeatured && !existingFeatured)) {
      byPrice.set(price, tpl);
    }
  }
  return Array.from(byPrice.values());
};

/**
 * Filter plan features against what the selected template actually supports,
 * so the Studio never promises music/timeline features on a template that lacks them.
 */
export const getPlanFeatureBreakdown = (plan, template = null) => {
  const opts = template?.customization_options || {};
  const templateSupportsMusic = opts.allowMusic !== false;
  const templateSupportsTimeline = opts.allowTimeline !== false;
  const templateMaxPhotos = Number.isFinite(Number(opts.maxPhotos)) && Number(opts.maxPhotos) > 0
    ? Number(opts.maxPhotos)
    : null;
  const effectiveMaxPhotos = templateMaxPhotos
    ? Math.min(plan.max_photos, templateMaxPhotos)
    : plan.max_photos;

  const included = [
    'Personalized template',
    'Recipient and sender names',
    'Personal message',
    `Up to ${effectiveMaxPhotos} photo uploads`,
    'Unique published URL',
  ];

  const unavailable = [];

  if (templateSupportsMusic) {
    if (plan.allow_music) {
      included.push('Background music selection');
    } else {
      unavailable.push('Background music selection (Premium & Ultimate)');
    }
  }

  if (templateSupportsTimeline) {
    if (plan.allow_timeline) {
      included.push('Memory timeline & extra sections');
    } else {
      unavailable.push('Memory timeline & extra sections (Premium & Ultimate)');
    }
  }

  if (plan.allow_custom_slug) {
    included.push('Custom URL slug');
  } else {
    unavailable.push('Custom URL slug (Premium & Ultimate)');
  }

  included.push(
    plan.id === 'ultimate'
      ? 'All supported interactive elements'
      : plan.id === 'premium'
      ? 'Premium animations & captions'
      : 'Standard template animations'
  );

  if (plan.validity_days) {
    included.push(`${plan.validity_days}-day link validity`);
  }

  return {
    included,
    unavailable,
    effectiveMaxPhotos,
    templateSupportsMusic,
    templateSupportsTimeline,
  };
};
