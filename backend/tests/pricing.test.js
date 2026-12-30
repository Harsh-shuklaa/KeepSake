import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_PLAN_IDS,
  DEFAULT_PLANS,
  PRICE_LIMITS,
  RECOMMENDED_PLAN_ID,
  getPublicPricingPayload,
  getTemplatePlanAvailability,
  isTemplateAvailable,
  mergeCanonicalPlans,
  normalizePlanId,
  sortTemplatesByAvailabilityAndPrice,
  validateAdminPlanUpdate,
} from '../src/config/pricing.js';
import { AESTHETIC_TEMPLATES } from '../src/data/aestheticTemplates.js';
import { ANNIVERSARY_TEMPLATES } from '../src/data/anniversaryTemplates.js';
import { BEST_FRIEND_TEMPLATES } from '../src/data/bestFriendTemplates.js';
import { BIRTHDAY_TEMPLATES } from '../src/data/birthdayTemplates.js';
import { VALENTINE_TEMPLATES } from '../src/data/valentineTemplates.js';

test('pricing config defines exactly three fixed global plans (₹49, ₹79, ₹99)', () => {
  assert.deepEqual(CANONICAL_PLAN_IDS, ['basic', 'premium', 'ultimate']);
  assert.equal(DEFAULT_PLANS.length, 3);
  assert.equal(DEFAULT_PLANS[0].id, 'basic');
  assert.equal(DEFAULT_PLANS[0].price_paise, 4900);
  assert.equal(DEFAULT_PLANS[1].id, 'premium');
  assert.equal(DEFAULT_PLANS[1].price_paise, 7900);
  assert.equal(DEFAULT_PLANS[1].is_recommended, true);
  assert.equal(DEFAULT_PLANS[2].id, 'ultimate');
  assert.equal(DEFAULT_PLANS[2].price_paise, 9900);
  assert.equal(RECOMMENDED_PLAN_ID, 'premium');
});

test('normalizePlanId preserves canonical plans and maps legacy drafts safely', () => {
  assert.equal(normalizePlanId('basic'), 'basic');
  assert.equal(normalizePlanId('premium'), 'premium');
  assert.equal(normalizePlanId('ultimate'), 'ultimate');
  assert.equal(normalizePlanId('mini'), 'basic');
  assert.equal(normalizePlanId('classic'), 'premium');
  assert.equal(normalizePlanId('silver'), 'premium');
  assert.equal(normalizePlanId('luxury'), 'ultimate');
  assert.throws(() => normalizePlanId('invalid-tier', { strict: true }));
});

test('validateAdminPlanUpdate strictly enforces ₹49 minimum and ₹99 maximum', () => {
  assert.equal(PRICE_LIMITS.MIN_PAISE, 4900);
  assert.equal(PRICE_LIMITS.MAX_PAISE, 9900);

  assert.throws(() => validateAdminPlanUpdate({ price_paise: 4800 }));
  assert.throws(() => validateAdminPlanUpdate({ price_paise: 10000 }));
  assert.throws(() => validateAdminPlanUpdate({ price_paise: 19900 }));
  assert.throws(() => validateAdminPlanUpdate({ price_paise: 0 }));

  const valid = validateAdminPlanUpdate({ price_paise: 7900, max_photos: 20, is_active: true });
  assert.equal(valid.price_paise, 7900);
  assert.equal(valid.max_photos, 20);
  assert.equal(valid.is_active, true);
});

test('mergeCanonicalPlans ignores legacy DB rows and returns public pricing payload', () => {
  const payload = getPublicPricingPayload([
    { id: 'mini', price_paise: 4900, is_active: true },
    { id: 'luxury', price_paise: 39900, is_active: true },
    { id: 'premium', price_paise: 8500, is_active: true },
  ]);

  assert.equal(payload.plans.length, 3);
  assert.equal(payload.startingPriceInr, 49);
  assert.equal(payload.recommendedPlanId, 'premium');
  assert.equal(payload.plans.find((p) => p.id === 'premium').price_paise, 8500);

  const merged = mergeCanonicalPlans([], { includeInactive: true });
  assert.equal(merged.length, 3);
});

test('getTemplatePlanAvailability produces consistent labels for Basic, Premium, and Ultimate', () => {
  const allPlansTpl = getTemplatePlanAvailability({ slug: 'test-basic' });
  assert.equal(allPlansTpl.minPlanId, 'basic');
  assert.deepEqual(allPlansTpl.availablePlans, ['basic', 'premium', 'ultimate']);
  assert.equal(allPlansTpl.startingPriceInr, 49);
  assert.equal(allPlansTpl.badgeLabel, 'Starting at ₹49');
  assert.equal(allPlansTpl.availabilityLabel, 'Available in Basic, Premium and Ultimate');

  const premiumTpl = getTemplatePlanAvailability({ slug: 'test-premium', min_plan: 'premium' });
  assert.equal(premiumTpl.minPlanId, 'premium');
  assert.deepEqual(premiumTpl.availablePlans, ['premium', 'ultimate']);
  assert.equal(premiumTpl.startingPriceInr, 79);
  assert.equal(premiumTpl.badgeLabel, 'Premium – ₹79');
  assert.equal(premiumTpl.availabilityLabel, 'Included in Premium and Ultimate');

  const ultimateTpl = getTemplatePlanAvailability({ slug: 'test-ultimate', available_plans: ['ultimate'] });
  assert.equal(ultimateTpl.minPlanId, 'ultimate');
  assert.deepEqual(ultimateTpl.availablePlans, ['ultimate']);
  assert.equal(ultimateTpl.startingPriceInr, 99);
  assert.equal(ultimateTpl.badgeLabel, 'Ultimate – ₹99');
  assert.equal(ultimateTpl.availabilityLabel, 'Ultimate Only');
});

test('all template catalogs have no obsolete ₹99/₹199/₹299/₹399 template-specific prices', () => {
  const allTemplates = [
    ...VALENTINE_TEMPLATES,
    ...ANNIVERSARY_TEMPLATES,
    ...BEST_FRIEND_TEMPLATES,
    ...BIRTHDAY_TEMPLATES,
    ...AESTHETIC_TEMPLATES,
  ];
  assert.ok(allTemplates.length > 0);
  const allowedPrices = new Set([4900, 7900, 9900, 14900]);
  for (const tpl of allTemplates) {
    assert.ok(
      allowedPrices.has(tpl.price_paise),
      `Template ${tpl.slug} should use a canonical plan price (4900/7900/9900), got ${tpl.price_paise}`
    );
  }
});

test('sortTemplatesByAvailabilityAndPrice puts available templates first by price asc, and coming soon last regardless of price', () => {
  const input = [
    { name: 'Coming Soon Cheap', price_paise: 4900, is_active: false, display_order: 1 },
    { name: 'Signature Available', price_paise: 14900, is_active: true, display_order: 2 },
    { name: 'Coming Soon Status', price_paise: 4900, availability_status: 'coming_soon', display_order: 3 },
    { name: 'Ultimate Available', price_paise: 9900, is_active: true, display_order: 4 },
    { name: 'Premium Available', price_paise: 7900, is_active: true, display_order: 5 },
    { name: 'Basic Available', price_paise: 4900, is_active: true, display_order: 6 },
    { name: 'Unavailable Flag', price_paise: 7900, is_available: false, display_order: 7 },
  ];

  assert.equal(isTemplateAvailable(input[0]), false);
  assert.equal(isTemplateAvailable(input[1]), true);
  assert.equal(isTemplateAvailable(input[2]), false);
  assert.equal(isTemplateAvailable(input[6]), false);

  const sorted = sortTemplatesByAvailabilityAndPrice(input);
  assert.deepEqual(
    sorted.map((t) => t.name),
    [
      'Basic Available',
      'Premium Available',
      'Ultimate Available',
      'Signature Available',
      'Coming Soon Cheap',
      'Coming Soon Status',
      'Unavailable Flag',
    ]
  );
});

test('resolveAuthoritativeTemplatePrice returns exact DB price for ₹49/₹99/₹149 and blocks Coming Soon templates', async () => {
  const { resolveAuthoritativeTemplatePrice } = await import('../src/routes/payments.js');

  const fakeDbRows = {
    '11111111-1111-1111-1111-111111111149': {
      id: '11111111-1111-1111-1111-111111111149',
      slug: 'test-49-tpl',
      name: 'Basic 49',
      price_paise: 4900,
      is_active: true,
      is_published: true,
    },
    '22222222-2222-2222-2222-222222222299': {
      id: '22222222-2222-2222-2222-222222222299',
      slug: 'test-99-tpl',
      name: 'Ultimate 99',
      price_paise: 9900,
      is_active: true,
      is_published: true,
    },
    '33333333-3333-3333-3333-333333333149': {
      id: '33333333-3333-3333-3333-333333333149',
      slug: 'test-149-tpl',
      name: 'Signature 149',
      price_paise: 14900,
      is_active: true,
      is_published: true,
    },
    '44444444-4444-4444-4444-444444444000': {
      id: '44444444-4444-4444-4444-444444444000',
      slug: 'test-coming-soon',
      name: 'Upcoming Design',
      price_paise: 7900,
      is_active: false,
      is_published: true,
    },
  };

  const mockSupaRest = async (path) => {
    const match = path.match(/id=eq\.([^&]+)/);
    if (match && fakeDbRows[match[1]]) return [fakeDbRows[match[1]]];
    return [];
  };

  // Scenario A: ₹49
  const res49 = await resolveAuthoritativeTemplatePrice({
    templateId: '11111111-1111-1111-1111-111111111149',
    supaRestFn: mockSupaRest,
  });
  assert.equal(res49.pricePaise, 4900);
  assert.equal(res49.source, 'database');

  // Scenario B: ₹99
  const res99 = await resolveAuthoritativeTemplatePrice({
    templateId: '22222222-2222-2222-2222-222222222299',
    supaRestFn: mockSupaRest,
  });
  assert.equal(res99.pricePaise, 9900);
  assert.equal(res99.source, 'database');

  // Scenario C: ₹149
  const res149 = await resolveAuthoritativeTemplatePrice({
    templateId: '33333333-3333-3333-3333-333333333149',
    supaRestFn: mockSupaRest,
  });
  assert.equal(res149.pricePaise, 14900);
  assert.equal(res149.source, 'database');

  // Scenario E: Coming Soon template blocked from purchase
  await assert.rejects(
    () =>
      resolveAuthoritativeTemplatePrice({
        templateId: '44444444-4444-4444-4444-444444444000',
        supaRestFn: mockSupaRest,
      }),
    (err) => err.code === 'TEMPLATE_UNAVAILABLE' && err.status === 400
  );
});
