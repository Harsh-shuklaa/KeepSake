import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { OPEN_WHEN_SAD_TEMPLATES } from '../src/data/openWhenSadTemplates.js';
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

test('Open When Sad templates catalog defines Little Comfort (₹49), Warm Hugs (₹79), and Forever With You (₹99)', () => {
  assert.equal(OPEN_WHEN_SAD_TEMPLATES.length, 3);

  const basic = OPEN_WHEN_SAD_TEMPLATES.find((t) => t.slug === 'open-when-little-comfort');
  const premium = OPEN_WHEN_SAD_TEMPLATES.find((t) => t.slug === 'open-when-warm-hugs');
  const ultimate = OPEN_WHEN_SAD_TEMPLATES.find((t) => t.slug === 'open-when-forever-with-you');

  assert.ok(basic);
  assert.ok(premium);
  assert.ok(ultimate);

  const bAvail = getTemplatePlanAvailability(basic);
  assert.equal(bAvail.minPlanId, 'basic');
  assert.equal(bAvail.startingPriceInr, 49);
  assert.deepEqual(bAvail.availablePlans, ['basic', 'premium', 'ultimate']);

  const pAvail = getTemplatePlanAvailability(premium);
  assert.equal(pAvail.minPlanId, 'premium');
  assert.equal(pAvail.startingPriceInr, 79);
  assert.deepEqual(pAvail.availablePlans, ['premium', 'ultimate']);

  const uAvail = getTemplatePlanAvailability(ultimate);
  assert.equal(uAvail.minPlanId, 'ultimate');
  assert.equal(uAvail.startingPriceInr, 99);
  assert.deepEqual(uAvail.availablePlans, ['ultimate']);
});

test('Public template and occasion endpoints serve all 3 Open When Sad templates', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const occRes = await requestJson(port, 'GET', '/api/occasions/open-when-sad');
    assert.equal(occRes.status, 200);
    const occSlugs = (occRes.body.templates || []).map((t) => t.slug);
    for (const slug of ['open-when-little-comfort', 'open-when-warm-hugs', 'open-when-forever-with-you']) {
      assert.ok(occSlugs.includes(slug), `Expected /api/occasions/open-when-sad to include ${slug}`);
      const tplRes = await requestJson(port, 'GET', `/api/templates/${slug}`);
      assert.equal(tplRes.status, 200);
      assert.equal(tplRes.body.template?.slug, slug);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
