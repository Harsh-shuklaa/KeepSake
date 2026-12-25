import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { PROPOSAL_TEMPLATES } from '../src/data/proposalTemplates.js';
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

test('Proposal templates catalog defines 3 tier-based templates (Basic ₹49, Premium ₹79, Ultimate ₹99)', () => {
  assert.equal(PROPOSAL_TEMPLATES.length, 3);

  const questionNote = PROPOSAL_TEMPLATES.find((t) => t.slug === 'proposal-the-question-note');
  const storyForever = PROPOSAL_TEMPLATES.find((t) => t.slug === 'proposal-our-story-to-forever');
  const bigQuestion = PROPOSAL_TEMPLATES.find((t) => t.slug === 'proposal-the-big-question');

  assert.ok(questionNote);
  assert.ok(storyForever);
  assert.ok(bigQuestion);

  const qAvail = getTemplatePlanAvailability(questionNote);
  assert.equal(qAvail.minPlanId, 'basic');
  assert.equal(qAvail.startingPriceInr, 49);
  assert.deepEqual(qAvail.availablePlans, ['basic', 'premium', 'ultimate']);

  const sAvail = getTemplatePlanAvailability(storyForever);
  assert.equal(sAvail.minPlanId, 'premium');
  assert.equal(sAvail.startingPriceInr, 79);
  assert.deepEqual(sAvail.availablePlans, ['premium', 'ultimate']);

  const bAvail = getTemplatePlanAvailability(bigQuestion);
  assert.equal(bAvail.minPlanId, 'ultimate');
  assert.equal(bAvail.startingPriceInr, 99);
  assert.deepEqual(bAvail.availablePlans, ['ultimate']);
});

test('Public template and occasion endpoints serve all 3 Proposal templates', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const occRes = await requestJson(port, 'GET', '/api/occasions/proposal');
    assert.equal(occRes.status, 200);
    const occSlugs = (occRes.body.templates || []).map((t) => t.slug);
    for (const slug of ['proposal-the-question-note', 'proposal-our-story-to-forever', 'proposal-the-big-question']) {
      assert.ok(occSlugs.includes(slug), `Expected /api/occasions/proposal to include ${slug}`);
      const tplRes = await requestJson(port, 'GET', `/api/templates/${slug}`);
      assert.equal(tplRes.status, 200);
      assert.equal(tplRes.body.template?.slug, slug);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
