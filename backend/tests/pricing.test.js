import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_PLAN_IDS,
  DEFAULT_PLANS,
  PRICE_LIMITS,
  RECOMMENDED_PLAN_ID,
  getPublicPricingPayload,
  getTemplatePlanAvailability,
  mergeCanonicalPlans,
  normalizePlanId,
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
  for (const tpl of allTemplates) {
    assert.equal(
      tpl.price_paise,
      4900,
      `Template ${tpl.slug} should use starting price 4900 paise, got ${tpl.price_paise}`
    );
    assert.equal(tpl.is_premium, false, `Template ${tpl.slug} should not carry legacy is_premium=true`);
  }
});
