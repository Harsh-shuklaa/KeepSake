import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRTHDAY_TEMPLATES, BIRTHDAY_TEMPLATE_CATEGORIES } from '../src/data/birthdayTemplates.js';
import { validateSurprisePayload } from '../src/validators/schemas.js';
import { server } from '../server.js';

const EXPECTED_SLUGS = [
  'birthday-moodboard',
  'birthday-scrapbook',
  'birthday-surprise-box',
  'birthday-memories',
  'birthday-celebration',
  'birthday-box',
  'birthday-dream-gallery',
  'birthday-enchanted-garden',
  'birthday-nocturnal-luxury',
];

test('Birthday templates catalog defines all 9 distinct templates with field schemas', () => {
  assert.equal(BIRTHDAY_TEMPLATES.length, 9);
  assert.equal(BIRTHDAY_TEMPLATE_CATEGORIES.length, 6);

  const slugs = BIRTHDAY_TEMPLATES.map((t) => t.slug);
  for (const expected of EXPECTED_SLUGS) {
    assert.ok(slugs.includes(expected), `Missing birthday template: ${expected}`);
  }

  for (const tpl of BIRTHDAY_TEMPLATES) {
    assert.ok(tpl.name);
    assert.ok(tpl.category);
    assert.ok(Array.isArray(tpl.customization_options?.fields));
    assert.ok(tpl.customization_options.fields.length >= 5);
    assert.ok(tpl.layout_configuration?.layout === tpl.slug);
  }
});

test('validateSurprisePayload preserves birthday templateSlug and nested content fields', () => {
  const payload = validateSurprisePayload({
    senderName: 'Harsh',
    receiverName: 'Mallika',
    occasion: 'birthday',
    templateSlug: 'birthday-surprise-box',
    layout: 'birthday-surprise-box',
    content: {
      senderName: 'Harsh',
      recipientName: 'Mallika',
      giftBoxMessage: 'Tap to unwrap!',
      hiddenMessage: 'Happy Birthday Mallika!',
      personalNote: 'Best wishes forever.',
      finalGreeting: 'Celebrate big!',
      memories: ['Road trip', 'Midnight cake'],
    },
  });

  assert.equal(payload.config.templateSlug, 'birthday-surprise-box');
  assert.equal(payload.config.layout, 'birthday-surprise-box');
  assert.equal(payload.config.content.giftBoxMessage, 'Tap to unwrap!');
  assert.equal(payload.config.content.hiddenMessage, 'Happy Birthday Mallika!');
  assert.deepEqual(payload.config.content.memories, ['Road trip', 'Midnight cake']);
});

test('Public template endpoints serve all 5 Birthday templates', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const listRes = await fetch(`${baseUrl}/api/templates`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    const returnedSlugs = new Set((listData.templates || []).map((t) => t.slug));
    for (const slug of EXPECTED_SLUGS) {
      assert.ok(returnedSlugs.has(slug), `GET /api/templates missing ${slug}`);
    }

    for (const slug of EXPECTED_SLUGS) {
      const singleRes = await fetch(`${baseUrl}/api/templates/${slug}`);
      assert.equal(singleRes.status, 200, `GET /api/templates/${slug} failed`);
      const singleData = await singleRes.json();
      assert.equal(singleData.template?.slug, slug);
      assert.ok(Array.isArray(singleData.template?.customization_options?.fields));
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
