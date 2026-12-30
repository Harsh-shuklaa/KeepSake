import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOBAL_PLANS,
  formatInr,
  getPlanById,
  getPlanFeatureBreakdown,
  getTemplateActualPricePaise,
  getTemplatePlanAvailability,
  isTemplateAvailable,
  mergeGlobalPlans,
  normalizePlanId,
  pickOneTemplatePerPrice,
  sortTemplatesByAvailability,
  sortTemplatesByPriceAsc,
} from '../src/lib/pricing.js';

test('normalizePlanId maps legacy aliases to canonical tiers', () => {
  assert.equal(normalizePlanId('mini'), 'basic');
  assert.equal(normalizePlanId('basic'), 'basic');
  assert.equal(normalizePlanId('classic'), 'premium');
  assert.equal(normalizePlanId('silver'), 'premium');
  assert.equal(normalizePlanId('premium'), 'premium');
  assert.equal(normalizePlanId('luxury'), 'ultimate');
  assert.equal(normalizePlanId('ultimate'), 'ultimate');
  assert.equal(normalizePlanId('unknown'), 'basic');
  assert.equal(normalizePlanId(''), 'basic');
});

test('formatInr formats paise into whole INR strings', () => {
  assert.equal(formatInr(4900), '₹49');
  assert.equal(formatInr(7900), '₹79');
  assert.equal(formatInr(9900), '₹99');
  assert.equal(formatInr(14900), '₹149');
  assert.equal(formatInr(0), '₹0');
});

test('mergeGlobalPlans overrides prices from server while preserving canonical structure', () => {
  const merged = mergeGlobalPlans([
    { id: 'basic', price_paise: 5900, is_active: true },
    { id: 'legacy-tier', price_paise: 99900, is_active: true },
  ]);
  assert.equal(merged.length, 3);
  assert.equal(merged[0].id, 'basic');
  assert.equal(merged[0].price_paise, 5900);
  assert.equal(merged[0].price_inr, 59);
  assert.equal(merged[1].id, 'premium');
  assert.equal(merged[1].is_recommended, true);
  assert.equal(merged[2].id, 'ultimate');
});

test('getTemplatePlanAvailability handles standard and ₹149 signature editions', () => {
  const basicTpl = getTemplatePlanAvailability({ price_paise: 4900 });
  assert.equal(basicTpl.minPlanId, 'basic');
  assert.deepEqual(basicTpl.availablePlans, ['basic', 'premium', 'ultimate']);
  assert.equal(basicTpl.startingPriceInr, 49);

  const premiumTpl = getTemplatePlanAvailability({ min_plan: 'premium' });
  assert.equal(premiumTpl.minPlanId, 'premium');
  assert.deepEqual(premiumTpl.availablePlans, ['premium', 'ultimate']);
  assert.equal(premiumTpl.startingPriceInr, 79);

  const sigTpl = getTemplatePlanAvailability({ price_paise: 14900 });
  assert.equal(sigTpl.minPlanId, 'ultimate');
  assert.deepEqual(sigTpl.availablePlans, ['ultimate']);
  assert.equal(sigTpl.startingPricePaise, 14900);
  assert.equal(sigTpl.startingPriceInr, 149);
  assert.equal(sigTpl.badgeLabel, 'Premium – ₹149');
});

test('getPlanFeatureBreakdown respects template photo cap and music availability', () => {
  const basic = getPlanById(GLOBAL_PLANS, 'basic');
  const premium = getPlanById(GLOBAL_PLANS, 'premium');

  const basicBreakdown = getPlanFeatureBreakdown(basic, {
    customization_options: { maxPhotos: 4, allowMusic: true, allowTimeline: true },
  });
  assert.equal(basicBreakdown.effectiveMaxPhotos, 4);
  assert.ok(basicBreakdown.unavailable.some((f) => f.includes('music')));

  const premiumBreakdown = getPlanFeatureBreakdown(premium, {
    customization_options: { maxPhotos: 25, allowMusic: true, allowTimeline: false },
  });
  assert.equal(premiumBreakdown.effectiveMaxPhotos, 18);
  assert.ok(premiumBreakdown.included.some((f) => f.includes('music')));
  assert.equal(premiumBreakdown.templateSupportsTimeline, false);
});

test('isTemplateAvailable reads database availability/status fields accurately', () => {
  assert.equal(isTemplateAvailable({ slug: 'a', is_active: true, is_published: true }), true);
  assert.equal(isTemplateAvailable({ slug: 'b', is_active: false }), false);
  assert.equal(isTemplateAvailable({ slug: 'c', is_published: false }), false);
  assert.equal(isTemplateAvailable({ slug: 'd', is_available: false }), false);
  assert.equal(isTemplateAvailable({ slug: 'e', status: 'coming_soon' }), false);
  assert.equal(isTemplateAvailable({ slug: 'f', availability_status: 'coming_soon' }), false);
  assert.equal(isTemplateAvailable({ slug: 'g', status: 'Coming-Soon' }), false);
  assert.equal(isTemplateAvailable({ slug: 'h', isActive: true, raw: { is_active: false } }), false);
  assert.equal(isTemplateAvailable({ slug: 'i', raw: { availability_status: 'available' } }), true);
});

test('sortTemplatesByPriceAsc places available templates first by price asc, and all coming soon last regardless of price', () => {
  const input = [
    { name: 'Cheap Coming Soon', price_paise: 4900, is_active: false },
    { name: 'Expensive Available', price_paise: 14900, is_active: true },
    { name: 'Mid Coming Soon', price_paise: 7900, status: 'coming_soon' },
    { name: 'Mid Available', price_paise: 7900, is_active: true },
    { name: 'Lowest Available', price_paise: 4900, is_active: true },
    { name: 'Zero Coming Soon', price_paise: 0, is_available: false },
    { name: 'Ultimate Available', price_paise: 9900, is_active: true },
  ];

  const sorted = sortTemplatesByPriceAsc(input, GLOBAL_PLANS);
  assert.deepEqual(
    sorted.map((t) => t.name),
    [
      'Lowest Available',
      'Mid Available',
      'Ultimate Available',
      'Expensive Available',
      'Cheap Coming Soon',
      'Mid Coming Soon',
      'Zero Coming Soon',
    ]
  );

  // Also ensure sortTemplatesByAvailability keeps available ahead of coming soon for alternate sorts
  const byName = sortTemplatesByAvailability(input, (a, b) => a.name.localeCompare(b.name));
  const firstComingSoonIdx = byName.findIndex((t) => !isTemplateAvailable(t));
  assert.equal(firstComingSoonIdx, 4);
});

test('pickOneTemplatePerPrice returns 1 available template per price point in ascending order', () => {
  const input = [
    { name: 'Basic Coming Soon', price_paise: 4900, is_active: false, is_featured: true },
    { name: 'Basic A', price_paise: 4900, is_active: true, is_featured: false },
    { name: 'Basic Featured', price_paise: 4900, is_active: true, is_featured: true },
    { name: 'Premium A', price_paise: 7900, is_active: true },
    { name: 'Premium B', price_paise: 7900, is_active: true },
    { name: 'Ultimate A', price_paise: 9900, is_active: true },
    { name: 'Signature A', price_paise: 14900, is_active: true },
    { name: 'Signature B', price_paise: 14900, is_active: false },
  ];

  const picked = pickOneTemplatePerPrice(input, GLOBAL_PLANS);
  assert.deepEqual(
    picked.map((t) => t.name),
    ['Basic Featured', 'Premium A', 'Ultimate A', 'Signature A']
  );
});

test('getTemplateActualPricePaise always uses the template DB price as single source of truth', () => {
  assert.equal(getTemplateActualPricePaise({ price_paise: 4900 }), 4900);
  assert.equal(getTemplateActualPricePaise({ price_paise: 7900 }), 7900);
  assert.equal(getTemplateActualPricePaise({ price_paise: 9900 }), 9900);
  assert.equal(getTemplateActualPricePaise({ price_paise: 14900 }), 14900);
  assert.equal(getTemplateActualPricePaise({ price_paise: 19900 }), 19900);
  assert.equal(getTemplateActualPricePaise({ raw: { price_paise: 14900 } }), 14900);
});
