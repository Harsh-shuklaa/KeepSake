import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { APOLOGY_TEMPLATES } from '../src/data/apologyTemplates.js';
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

test('Apology templates catalog defines 3 tier-based templates (Basic ₹49, Premium ₹79, Ultimate ₹99)', () => {
  assert.equal(APOLOGY_TEMPLATES.length, 3);

  const quietNote = APOLOGY_TEMPLATES.find((t) => t.slug === 'apology-quiet-note');
  const peaceOffering = APOLOGY_TEMPLATES.find((t) => t.slug === 'apology-peace-offering');
  const heartfeltReset = APOLOGY_TEMPLATES.find((t) => t.slug === 'apology-heartfelt-reset');

  assert.ok(quietNote);
  assert.ok(peaceOffering);
  assert.ok(heartfeltReset);

  const quietAvail = getTemplatePlanAvailability(quietNote);
  assert.equal(quietAvail.minPlanId, 'basic');
  assert.equal(quietAvail.startingPriceInr, 49);
  assert.deepEqual(quietAvail.availablePlans, ['basic', 'premium', 'ultimate']);

  const peaceAvail = getTemplatePlanAvailability(peaceOffering);
  assert.equal(peaceAvail.minPlanId, 'premium');
  assert.equal(peaceAvail.startingPriceInr, 79);
  assert.deepEqual(peaceAvail.availablePlans, ['premium', 'ultimate']);

  const resetAvail = getTemplatePlanAvailability(heartfeltReset);
  assert.equal(resetAvail.minPlanId, 'ultimate');
  assert.equal(resetAvail.startingPriceInr, 99);
  assert.deepEqual(resetAvail.availablePlans, ['ultimate']);
});

test('Public template and occasion endpoints serve all 3 Apology templates', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const occRes = await requestJson(port, 'GET', '/api/occasions/apology');
    assert.equal(occRes.status, 200);
    const occSlugs = (occRes.body.templates || []).map((t) => t.slug);
    for (const slug of ['apology-quiet-note', 'apology-peace-offering', 'apology-heartfelt-reset']) {
      assert.ok(occSlugs.includes(slug), `Expected /api/occasions/apology to include ${slug}`);
      const tplRes = await requestJson(port, 'GET', `/api/templates/${slug}`);
      assert.equal(tplRes.status, 200);
      assert.equal(tplRes.body.template?.slug, slug);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
