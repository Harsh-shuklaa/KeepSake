import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { LONG_DISTANCE_TEMPLATES } from '../src/data/longDistanceTemplates.js';
import { getTemplatePlanAvailability } from '../src/config/pricing.js';

const requestJson = (port, method, path) =>
  new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: { 'Content-Type': 'application/json' },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw || '{}') });
          } catch {
            resolve({ status: res.statusCode, body: raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });

test('Long Distance templates catalog defines 3 tier-based templates (Basic ₹49, Premium ₹79, Ultimate ₹99)', () => {
  assert.equal(LONG_DISTANCE_TEMPLATES.length, 3);

  const milesApart = LONG_DISTANCE_TEMPLATES.find((t) => t.slug === 'long-distance-miles-apart');
  const countdown = LONG_DISTANCE_TEMPLATES.find((t) => t.slug === 'long-distance-countdown-to-us');
  const timezones = LONG_DISTANCE_TEMPLATES.find((t) => t.slug === 'long-distance-across-timezones');

  assert.ok(milesApart);
  assert.ok(countdown);
  assert.ok(timezones);

  const mAvail = getTemplatePlanAvailability(milesApart);
  assert.equal(mAvail.minPlanId, 'basic');
  assert.equal(mAvail.startingPriceInr, 49);
  assert.deepEqual(mAvail.availablePlans, ['basic', 'premium', 'ultimate']);

  const cAvail = getTemplatePlanAvailability(countdown);
  assert.equal(cAvail.minPlanId, 'premium');
  assert.equal(cAvail.startingPriceInr, 79);
  assert.deepEqual(cAvail.availablePlans, ['premium', 'ultimate']);

  const tAvail = getTemplatePlanAvailability(timezones);
  assert.equal(tAvail.minPlanId, 'ultimate');
  assert.equal(tAvail.startingPriceInr, 99);
  assert.deepEqual(tAvail.availablePlans, ['ultimate']);
});

test('Public template and occasion endpoints serve all 3 Long Distance templates', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const occRes = await requestJson(port, 'GET', '/api/occasions/long-distance');
    assert.equal(occRes.status, 200);
    const occSlugs = (occRes.body.templates || []).map((t) => t.slug);
    for (const slug of ['long-distance-miles-apart', 'long-distance-countdown-to-us', 'long-distance-across-timezones']) {
      assert.ok(occSlugs.includes(slug), `Expected /api/occasions/long-distance to include ${slug}`);
      const tplRes = await requestJson(port, 'GET', `/api/templates/${slug}`);
      assert.equal(tplRes.status, 200);
      assert.equal(tplRes.body.template?.slug, slug);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
