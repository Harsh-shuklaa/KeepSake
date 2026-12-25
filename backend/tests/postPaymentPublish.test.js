import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { assertSurpriseOwnerOrGuest } from '../src/lib/surpriseAccess.js';
import { buildPublicSlugBase, generatePublicPublishSlug } from '../src/routes/surprises.js';

const request = (port, path, method = 'GET', body = null, headers = {}) =>
  new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path, method, headers }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.setHeader('Content-Type', 'application/json');
      req.write(JSON.stringify(body));
    }
    req.end();
  });

test('Public slug generation builds occasion-for-receiver and resolves collisions', async () => {
  assert.equal(buildPublicSlugBase('birthday', 'Sarah', 'Aarav'), 'birthday-for-sarah');
  assert.equal(buildPublicSlugBase('birthday', 'Sarah', 'Aarav', 'For Sarah!'), 'for-sarah');

  const taken = new Set(['birthday-for-sarah', 'birthday-for-sarah-2']);
  const slug = await generatePublicPublishSlug({
    occasion: 'birthday',
    receiverName: 'Sarah',
    senderName: 'Aarav',
    checkExistsFn: async (candidate) => taken.has(candidate),
  });
  assert.equal(slug, 'birthday-for-sarah-3');
});

test('assertSurpriseOwnerOrGuest enforces user ownership and guest session validation', () => {
  const owned = { id: 's1', user_id: 'user-1', config: {} };
  assert.deepEqual(assertSurpriseOwnerOrGuest(owned, { id: 'user-1' }, null), {
    mode: 'user',
    userId: 'user-1',
  });
  assert.throws(() => assertSurpriseOwnerOrGuest(owned, null, null), { status: 401 });
  assert.throws(() => assertSurpriseOwnerOrGuest(owned, { id: 'user-2' }, null), { status: 403 });

  const guestDraft = { id: 's2', user_id: null, config: { guestSessionId: 'guest_abc' } };
  assert.deepEqual(assertSurpriseOwnerOrGuest(guestDraft, null, 'guest_abc'), {
    mode: 'guest',
    guestSessionId: 'guest_abc',
  });
  assert.throws(() => assertSurpriseOwnerOrGuest(guestDraft, null, 'guest_wrong'), { status: 403 });
  assert.throws(() => assertSurpriseOwnerOrGuest(guestDraft, null, null), { status: 401 });
});

test('Payment status and publish endpoints reject requests without auth or guest session', async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();

  try {
    const payStatus = await request(port, '/api/surprises/demo-id/payment-status', 'GET');
    assert.equal(payStatus.status, 401);

    const publishRes = await request(port, '/api/surprises/demo-id/publish', 'POST', {});
    assert.equal(publishRes.status, 401);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
