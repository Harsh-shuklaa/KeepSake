import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { server } from '../server.js';
import { validateProductionEnv } from '../src/config/env.js';
import {
  createUnlockToken,
  getUnlockTokenSecret,
  verifyUnlockToken,
} from '../src/lib/passcodeLimiter.js';
import { assertSurpriseOwnerOrGuest } from '../src/lib/surpriseAccess.js';
import { sanitizePublicConfig, sanitizePublicSurprise } from '../src/routes/surprises.js';
import { processWebhookEvent, verifyPaymentBinding } from '../src/routes/payments.js';
import { validateCouponInput } from '../src/routes/admin.js';
import { renderFallbackOgPng } from '../src/lib/og.js';
import { rateLimit, resetRateLimitsForTest } from '../src/middleware/rateLimit.js';

const withServer = async (fn) => {
  const s = http.createServer(server.listeners('request')[0]);
  await new Promise((resolve) => s.listen(0, resolve));
  const { port } = s.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => s.close(resolve));
  }
};

test('UNLOCK_TOKEN_SECRET rejects empty and short secrets and accepts >= 32 byte secret', () => {
  assert.throws(() => getUnlockTokenSecret(''), /CONFIG_ERROR|not properly configured/i);
  assert.throws(() => getUnlockTokenSecret('short-secret'), /not properly configured/i);

  const goodSecret = crypto.randomBytes(32).toString('hex');
  assert.equal(getUnlockTokenSecret(goodSecret), goodSecret);

  const token = createUnlockToken('surprise-123', goodSecret);
  assert.equal(verifyUnlockToken(token, 'surprise-123', goodSecret), true);
  assert.equal(verifyUnlockToken(token, 'other-surprise', goodSecret), false);
  assert.equal(verifyUnlockToken(`${token}x`, 'surprise-123', goodSecret), false);
});

test('validateProductionEnv enforces required secrets, length >= 32, and rejects wildcard CORS', () => {
  const bad = validateProductionEnv({
    nodeEnv: 'production',
    supabaseUrl: '',
    supabaseServiceKey: '',
    razorpayKeyId: 'rzp_live_x',
    razorpayKeySecret: '',
    razorpayWebhookSecret: '',
    unlockTokenSecret: 'too-short',
    corsOrigins: ['*'],
    siteUrl: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.issues.some((i) => i.includes('SUPABASE_URL')));
  assert.ok(bad.issues.some((i) => i.includes('SUPABASE_SERVICE_ROLE_KEY')));
  assert.ok(bad.issues.some((i) => i.includes('RAZORPAY_WEBHOOK_SECRET')));
  assert.ok(bad.issues.some((i) => i.includes('UNLOCK_TOKEN_SECRET')));
  assert.ok(bad.issues.some((i) => i.includes('CORS_ORIGINS')));

  const good = validateProductionEnv({
    nodeEnv: 'production',
    supabaseUrl: 'https://example.supabase.co',
    supabaseServiceKey: 'svc-role-key-present',
    razorpayKeyId: 'rzp_live_abc',
    razorpayKeySecret: 'rzp-secret-present',
    razorpayWebhookSecret: 'rzp-wh-secret-present',
    unlockTokenSecret: 'a'.repeat(48),
    corsOrigins: ['https://keepsake.in'],
    siteUrl: 'https://keepsake.in',
  });
  assert.equal(good.valid, true);
  assert.equal(good.issues.length, 0);
});

test('verifyPaymentBinding blocks cross-surprise payment reuse and missing orders', () => {
  assert.throws(
    () => verifyPaymentBinding({ order: null, surpriseId: 's1', razorpayOrderId: 'order_1' }),
    (err) => err.status === 404 && err.code === 'ORDER_NOT_FOUND'
  );

  assert.throws(
    () =>
      verifyPaymentBinding({
        order: { id: 'o1', surprise_id: 'surprise-A', razorpay_order_id: 'order_1' },
        surpriseId: 'surprise-B',
        razorpayOrderId: 'order_1',
      }),
    (err) => err.status === 409 && err.code === 'ORDER_MISMATCH'
  );

  assert.throws(
    () =>
      verifyPaymentBinding({
        order: { id: 'o1', surprise_id: 'surprise-B', razorpay_order_id: 'order_2' },
        existingPayment: { surprise_id: 'surprise-A', razorpay_order_id: 'order_1' },
        surpriseId: 'surprise-B',
        razorpayOrderId: 'order_2',
      }),
    (err) => err.status === 409 && err.code === 'ORDER_MISMATCH'
  );

  assert.equal(
    verifyPaymentBinding({
      order: { id: 'o1', surprise_id: 'surprise-A', razorpay_order_id: 'order_1' },
      existingPayment: { surprise_id: 'surprise-A', razorpay_order_id: 'order_1' },
      surpriseId: 'surprise-A',
      razorpayOrderId: 'order_1',
    }),
    true
  );
});

test('processWebhookEvent handles insert-first deduplication, concurrency, and DB error retries', async () => {
  const seenEvents = new Set();
  const patches = [];
  let shouldFailOrderPatch = false;

  const mockSupa = async (path, options = {}) => {
    if (path === 'webhook_events' && options.method === 'POST') {
      if (seenEvents.has(options.body.event_id)) {
        const err = new Error('duplicate key value violates unique constraint');
        err.code = '23505';
        err.status = 409;
        throw err;
      }
      seenEvents.add(options.body.event_id);
      return [options.body];
    }
    if (path.startsWith('webhook_events?event_id=eq.') && options.method === 'DELETE') {
      const id = decodeURIComponent(path.split('=eq.')[1]);
      seenEvents.delete(id);
      return [];
    }
    if (path.startsWith('orders?razorpay_order_id=eq.') && !options.method) {
      return [{ id: 'o1', user_id: 'u1', surprise_id: 's1', plan_id: 'basic', final_amount_paise: 4900, currency: 'INR' }];
    }
    if (path.startsWith('orders?razorpay_order_id=eq.') && options.method === 'PATCH') {
      if (shouldFailOrderPatch) {
        throw new Error('DB transient timeout');
      }
      patches.push({ table: 'orders', body: options.body });
      return [];
    }
    if (path === 'payments' && options.method === 'POST') {
      patches.push({ table: 'payments', body: options.body });
      return [options.body];
    }
    if (path.startsWith('surprises?id=eq.') && !options.method) {
      return [{ status: 'draft', plan_id: 'basic' }];
    }
    if (path.startsWith('surprises?id=eq.') && options.method === 'PATCH') {
      patches.push({ table: 'surprises', body: options.body });
      return [];
    }
    return [];
  };

  const event = {
    event: 'payment.captured',
    payload: {
      payment: {
        entity: { id: 'pay_1', order_id: 'order_1', amount: 4900, currency: 'INR', method: 'upi' },
      },
    },
  };

  // Concurrent identical deliveries: exactly one processes, second returns duplicate: true
  const [r1, r2] = await Promise.all([
    processWebhookEvent({ event, eventId: 'evt_concurrent_1', supaRestFn: mockSupa }),
    processWebhookEvent({ event, eventId: 'evt_concurrent_1', supaRestFn: mockSupa }),
  ]);
  const bodies = [r1.body, r2.body];
  assert.equal(bodies.filter((b) => b.duplicate === true).length, 1);
  assert.equal(bodies.filter((b) => !b.duplicate).length, 1);

  // DB failure throws 500 AND releases claim so Razorpay retry succeeds
  shouldFailOrderPatch = true;
  await assert.rejects(
    () => processWebhookEvent({ event, eventId: 'evt_retry_1', supaRestFn: mockSupa }),
    (err) => err.status === 500 && err.code === 'WEBHOOK_PROCESSING_FAILED'
  );
  assert.equal(seenEvents.has('evt_retry_1'), false);

  shouldFailOrderPatch = false;
  const retryResult = await processWebhookEvent({ event, eventId: 'evt_retry_1', supaRestFn: mockSupa });
  assert.equal(retryResult.status, 200);
  assert.equal(retryResult.body.received, true);
  assert.equal(seenEvents.has('evt_retry_1'), true);
});

test('sanitizePublicSurprise strips guestSessionId and internal security fields', () => {
  const cleaned = sanitizePublicSurprise({
    id: 's1',
    slug: 'birthday-for-priya',
    sender_name: 'Harsh',
    receiver_name: 'Priya',
    title: 'Happy Birthday',
    config: {
      occasion: 'birthday',
      theme: 'rose',
      guestSessionId: 'guest_secret_123456',
      guestToken: 'tok_secret',
      password_hash: 'abc:def',
    },
  });
  assert.equal(cleaned.config.occasion, 'birthday');
  assert.equal(cleaned.config.guestSessionId, undefined);
  assert.equal(cleaned.config.guestToken, undefined);
  assert.equal(cleaned.config.password_hash, undefined);
  assert.equal(sanitizePublicConfig({ guest_session_id: 'x', ok: true }).ok, true);
});

test('assertSurpriseOwnerOrGuest blocks random authenticated users from claiming legacy unowned drafts', () => {
  const legacyDraft = { id: 'legacy-1', user_id: null, config: {} };
  assert.throws(
    () => assertSurpriseOwnerOrGuest(legacyDraft, { id: 'attacker-user-id' }, null),
    (err) => err.status === 403 && err.code === 'FORBIDDEN'
  );

  const guestDraft = { id: 'guest-1', user_id: null, config: { guestSessionId: 'guest_valid_123' } };
  assert.deepEqual(
    assertSurpriseOwnerOrGuest(guestDraft, null, 'guest_valid_123'),
    { mode: 'guest', guestSessionId: 'guest_valid_123' }
  );
  assert.throws(
    () => assertSurpriseOwnerOrGuest(guestDraft, null, 'guest_wrong_999'),
    (err) => err.status === 403 && err.code === 'FORBIDDEN'
  );
});

test('validateCouponInput rejects percentage > 100, negatives, and bad types', () => {
  assert.throws(
    () => validateCouponInput({ code: 'SAVE150', discountType: 'percentage', discountValue: 150 }),
    (err) => err.status === 400
  );
  assert.throws(
    () => validateCouponInput({ code: 'BADNEG', discountType: 'flat', discountValue: -100 }),
    (err) => err.status === 400
  );
  assert.throws(
    () => validateCouponInput({ code: 'BADTYPE', discountType: 'bogus', discountValue: 10 }),
    (err) => err.status === 400
  );
  const valid = validateCouponInput({ code: 'save20', discountType: 'percentage', discountValue: 20, maxUses: 10 });
  assert.equal(valid.code, 'SAVE20');
  assert.equal(valid.discount_value, 20);
  assert.equal(valid.max_uses, 10);
});

test('renderFallbackOgPng caches identical buffer per occasion', () => {
  const first = renderFallbackOgPng({ occasion: 'birthday' });
  const second = renderFallbackOgPng({ occasion: 'birthday' });
  assert.equal(first, second);
  assert.ok(Buffer.isBuffer(first) && first.length > 100);
});

test('rateLimit namespaces isolate per-route limits and POST /api/auth/logout requires auth', async () => {
  resetRateLimitsForTest();
  const loginRl = rateLimit({ windowMs: 60_000, max: 2, namespace: 'test-login' });
  const globalRl = rateLimit({ windowMs: 60_000, max: 5, namespace: 'test-global' });
  const fakeReq = { headers: {}, socket: { remoteAddress: '10.0.0.1' } };

  loginRl(fakeReq);
  loginRl(fakeReq);
  assert.throws(() => loginRl(fakeReq), (err) => err.status === 429);
  // Global namespace is unaffected
  assert.doesNotThrow(() => globalRl(fakeReq));

  await withServer(async (baseUrl) => {
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 401);
    assert.ok(logoutRes.headers.get('x-request-id'));

    const adminUploadRes = await fetch(`${baseUrl}/api/admin/storage/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg', 'x-bucket': 'occasion-assets' },
      body: Buffer.from('not-auth'),
    });
    assert.equal(adminUploadRes.status, 401);

    const signedUrlRes = await fetch(`${baseUrl}/api/storage/signed-upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'clip.mp4', mimeType: 'video/mp4', sizeBytes: 1024 }),
    });
    assert.equal(signedUrlRes.status, 401);

    // Ensure photo download route is wired and never throws ReferenceError
    const dlRes = await fetch(`${baseUrl}/api/public/surprises/nonexistent-slug/photos/0/download`);
    assert.notEqual(dlRes.status, 500);
    assert.ok([404, 502].includes(dlRes.status));
  });
});
