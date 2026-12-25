import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { CONGRATULATIONS_TEMPLATES } from '../src/data/congratulationsTemplates.js';
import { getTemplatePlanAvailability } from '../src/config/pricing.js';
import { validateSurprisePayload } from '../src/validators/schemas.js';
import { generatePublicPublishSlug } from '../src/routes/surprises.js';

test('Congratulations catalog defines 3 tier-based templates (Basic ₹49, Premium ₹79, Ultimate ₹99)', () => {
  assert.equal(CONGRATULATIONS_TEMPLATES.length, 3);
  const slugs = CONGRATULATIONS_TEMPLATES.map((t) => t.slug);
  assert.deepEqual(slugs, ['little-celebration', 'big-achievement', 'you-deserve-the-world']);

  const basicAvail = getTemplatePlanAvailability(CONGRATULATIONS_TEMPLATES[0]);
  assert.equal(basicAvail.minPlanId, 'basic');
  assert.equal(basicAvail.startingPriceInr, 49);

  const premiumAvail = getTemplatePlanAvailability(CONGRATULATIONS_TEMPLATES[1]);
  assert.equal(premiumAvail.minPlanId, 'premium');
  assert.equal(premiumAvail.startingPriceInr, 79);

  const ultimateAvail = getTemplatePlanAvailability(CONGRATULATIONS_TEMPLATES[2]);
  assert.equal(ultimateAvail.minPlanId, 'ultimate');
  assert.equal(ultimateAvail.startingPriceInr, 99);
});

test('validateSurprisePayload preserves Congratulations cards, timeline, voiceMessageUrl, and familyWishes', () => {
  const validated = validateSurprisePayload({
    senderName: 'Ananya',
    receiverName: 'Rahul',
    title: 'Senior Product Designer',
    occasionId: 'congratulations',
    templateId: 'you-deserve-the-world',
    config: {
      templateSlug: 'you-deserve-the-world',
      content: {
        achievementType: 'New Job',
        achievementTitle: 'Senior Product Designer',
        achievementDate: '2026-12-20',
        celebrationCards: [{ title: 'Well done', message: 'Proud of you', from: 'Ananya', imageUrl: 'https://example.com/card.jpg' }],
        timeline: [{ date: '2026-12', title: 'Offer', description: 'Got the role' }],
        voiceMessageUrl: 'https://example.com/voice.mp3',
        familyWishes: [{ name: 'Mom', relation: 'Parents', message: 'Congrats!' }],
      },
    },
  });

  assert.equal(validated.config.content.achievementType, 'New Job');
  assert.equal(validated.config.content.celebrationCards.length, 1);
  assert.equal(validated.config.content.voiceMessageUrl, 'https://example.com/voice.mp3');
  assert.equal(validated.config.content.familyWishes.length, 1);
});

test('Public slug generator produces congratulations-for-rahul', async () => {
  const slug = await generatePublicPublishSlug({
    occasion: 'congratulations',
    receiverName: 'Rahul',
    senderName: 'Ananya',
    checkExistsFn: async () => false,
  });
  assert.equal(slug, 'congratulations-for-rahul');
});

test('Public occasion and template endpoints serve all 3 Congratulations templates', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const occRes = await fetch(`http://127.0.0.1:${port}/api/occasions/congratulations`);
    assert.equal(occRes.status, 200);
    const occJson = await occRes.json();
    const occSlugs = (occJson.templates || []).map((t) => t.slug);
    for (const slug of ['little-celebration', 'big-achievement', 'you-deserve-the-world']) {
      assert.ok(occSlugs.includes(slug), `Missing ${slug} in /api/occasions/congratulations`);
    }

    for (const slug of ['little-celebration', 'big-achievement', 'you-deserve-the-world']) {
      const tplRes = await fetch(`http://127.0.0.1:${port}/api/templates/${slug}`);
      assert.equal(tplRes.status, 200);
      const tplJson = await tplRes.json();
      assert.equal(tplJson.template.slug, slug);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
