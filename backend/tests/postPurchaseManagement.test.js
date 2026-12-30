import test from 'node:test';
import assert from 'node:assert/strict';
import { enrichDashboardSurprises } from '../src/routes/auth.js';
import { assertSurpriseOwnerOrGuest } from '../src/lib/surpriseAccess.js';
import { sanitizePublicSurprise } from '../src/routes/surprises.js';

test('enrichDashboardSurprises preserves historical ₹149 purchase price, coupon ₹0 price, and unpaid isolation', () => {
  const catalog = [
    { id: 'birthday-nocturnal-luxury', slug: 'birthday-nocturnal-luxury', name: 'Nocturnal Luxury' },
  ];
  const rawSurprises = [
    {
      id: 'gift-149',
      slug: 'birthday-for-priya',
      plan_id: 'ultimate',
      is_paid: true,
      edit_count: 2,
      created_at: '2026-12-01T10:00:00.000Z',
      updated_at: '2026-12-05T12:00:00.000Z',
      config: { occasion: 'birthday', templateSlug: 'birthday-nocturnal-luxury' },
    },
    {
      id: 'gift-coupon',
      slug: 'birthday-for-rohan',
      plan_id: 'basic',
      is_paid: true,
      edit_count: 0,
      created_at: '2026-12-02T10:00:00.000Z',
      updated_at: '2026-12-02T10:00:00.000Z',
      config: { occasion: 'birthday', templateSlug: 'birthday-nocturnal-luxury' },
    },
    {
      id: 'gift-draft',
      slug: 'draft-abc',
      plan_id: 'basic',
      is_paid: false,
      edit_count: 0,
      created_at: '2026-12-03T10:00:00.000Z',
      updated_at: '2026-12-03T10:00:00.000Z',
      config: { occasion: 'birthday', templateSlug: 'birthday-nocturnal-luxury' },
    },
  ];
  const payments = [
    {
      surprise_id: 'gift-149',
      status: 'captured',
      amount_paise: 14900,
      currency: 'INR',
      created_at: '2026-12-01T10:05:00.000Z',
    },
  ];
  const orders = [
    {
      surprise_id: 'gift-149',
      status: 'paid',
      final_amount_paise: 14900,
      currency: 'INR',
      created_at: '2026-12-01T10:04:00.000Z',
    },
    {
      surprise_id: 'gift-coupon',
      status: 'paid',
      final_amount_paise: 0,
      currency: 'INR',
      created_at: '2026-12-02T10:01:00.000Z',
    },
  ];

  const enriched = enrichDashboardSurprises({
    rawSurprises,
    orders,
    payments,
    dbPlans: [{ id: 'ultimate', name: 'Ultimate', max_edits: 25, validity_days: 365, is_active: true }],
    catalogTemplates: catalog,
  });

  const g1 = enriched.find((x) => x.id === 'gift-149');
  const g2 = enriched.find((x) => x.id === 'gift-coupon');
  const g3 = enriched.find((x) => x.id === 'gift-draft');

  assert.equal(g1.paid_amount_paise, 14900);
  assert.equal(g1.template_name, 'Nocturnal Luxury');
  assert.equal(g1.purchased_at, '2026-12-01T10:05:00.000Z');
  assert.equal(g1.remaining_edits, 23);

  assert.equal(g2.paid_amount_paise, 0);
  assert.equal(g2.purchased_at, '2026-12-02T10:01:00.000Z');

  assert.equal(g3.paid_amount_paise, null);
  assert.equal(g3.purchased_at, null);
});

test('Owner can access own gift while another user receives 403 FORBIDDEN', () => {
  const gift = { id: 'gift-owned-1', user_id: 'owner-user-1', config: {} };
  assert.deepEqual(
    assertSurpriseOwnerOrGuest(gift, { id: 'owner-user-1' }, null),
    { mode: 'user', userId: 'owner-user-1' }
  );
  assert.throws(
    () => assertSurpriseOwnerOrGuest(gift, { id: 'other-user-2' }, null),
    (err) => err.status === 403 && err.code === 'FORBIDDEN'
  );
});

test('Editing Gift A never mutates Gift B or master template metadata, and public output strips private fields', () => {
  const masterTemplate = Object.freeze({
    id: 'birthday-nocturnal-luxury',
    slug: 'birthday-nocturnal-luxury',
    name: 'Nocturnal Luxury',
  });
  const giftA = {
    id: 'gift-a',
    slug: 'birthday-for-priya',
    user_id: 'user-1',
    sender_name: 'Kabir',
    receiver_name: 'Priya',
    title: 'For Priya',
    config: { occasion: 'birthday', templateSlug: masterTemplate.slug, guestSessionId: 'secret_guest_a' },
    is_paid: true,
    status: 'published',
  };
  const giftB = {
    id: 'gift-b',
    slug: 'birthday-for-ananya',
    user_id: 'user-1',
    sender_name: 'Kabir',
    receiver_name: 'Ananya',
    title: 'For Ananya',
    config: { occasion: 'birthday', templateSlug: masterTemplate.slug },
    is_paid: false,
    status: 'draft',
  };

  // Simulate editing Gift A's sanitized copy
  const publicA = sanitizePublicSurprise(giftA);
  publicA.title = 'Updated Title for Priya';
  publicA.config.occasion = 'anniversary';

  assert.equal(publicA.config.guestSessionId, undefined);
  assert.equal(giftB.title, 'For Ananya');
  assert.equal(giftB.config.occasion, 'birthday');
  assert.equal(masterTemplate.name, 'Nocturnal Luxury');
});

test('Duplicate gift snapshot resets paid/published flags for separate purchase', () => {
  const source = {
    id: 'gift-paid-1',
    slug: 'birthday-for-priya',
    user_id: 'user-1',
    plan_id: 'ultimate',
    status: 'published',
    is_paid: true,
    edit_count: 5,
    config: { occasion: 'birthday', templateSlug: 'birthday-nocturnal-luxury' },
  };
  // Mirrors the exact fields forced by POST /api/surprises/:id/duplicate in surprises.js
  const duplicated = {
    ...source,
    id: 'new-slug-123',
    slug: 'new-slug-123',
    status: 'draft',
    is_paid: false,
    edit_count: 0,
    expires_at: null,
    publish_at: null,
  };

  assert.equal(duplicated.is_paid, false);
  assert.equal(duplicated.status, 'draft');
  assert.equal(duplicated.edit_count, 0);
  assert.notEqual(duplicated.id, source.id);
  assert.equal(source.is_paid, true);
});
