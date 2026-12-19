import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import { BEST_FRIEND_TEMPLATES, BEST_FRIEND_TEMPLATE_CATEGORIES } from '../src/data/bestFriendTemplates.js';
import { validateSurprisePayload } from '../src/validators/schemas.js';

const EXPECTED_SLUGS = [
  'best-friend-crazy-memories',
  'best-friend-scrapbook',
  'best-friend-quiz',
  'best-friend-unbreakable-duo',
  'best-friend-open-when',
];

test('Best Friend templates catalog defines all 5 distinct templates and 7 filter categories', () => {
  assert.equal(BEST_FRIEND_TEMPLATES.length, 5);
  assert.equal(BEST_FRIEND_TEMPLATE_CATEGORIES.length, 7);

  const slugs = BEST_FRIEND_TEMPLATES.map((t) => t.slug);
  for (const expected of EXPECTED_SLUGS) {
    assert.ok(slugs.includes(expected), `Missing best friend template: ${expected}`);
  }

  for (const tpl of BEST_FRIEND_TEMPLATES) {
    assert.ok(tpl.name);
    assert.ok(tpl.category);
    assert.ok(Array.isArray(tpl.customization_options?.fields));
    assert.ok(tpl.customization_options.fields.length >= 5);
    assert.equal(tpl.layout_configuration?.layout, tpl.slug);
  }
});

test('validateSurprisePayload preserves nested Best Friend quiz, letters, storySections, and timeline', () => {
  const payload = validateSurprisePayload({
    senderName: 'Sam',
    receiverName: 'Aisha',
    occasion: 'best-friend',
    templateSlug: 'best-friend-quiz',
    layout: 'best-friend-quiz',
    content: {
      senderName: 'Sam',
      recipientName: 'Aisha',
      stickers: ['chaos', 'coffee'],
      questions: [
        {
          question: 'Favorite snack?',
          options: ['Fries', 'Tacos', 'Momos', 'Pizza'],
          correctIndex: 2,
        },
      ],
      letters: [
        {
          category: "Open when you're sad",
          title: 'Smile!',
          message: 'Call me right now.',
        },
      ],
      storySections: [{ heading: 'Chapter 1', body: 'Met in college.' }],
      timeline: [{ date: '2020', text: 'First road trip' }],
    },
  });

  assert.equal(payload.config.templateSlug, 'best-friend-quiz');
  assert.deepEqual(payload.config.content.stickers, ['chaos', 'coffee']);
  assert.equal(payload.config.content.questions.length, 1);
  assert.equal(payload.config.content.questions[0].correctIndex, 2);
  assert.equal(payload.config.content.letters[0].category, "Open when you're sad");
  assert.equal(payload.config.content.storySections[0].heading, 'Chapter 1');
  assert.equal(payload.config.content.timeline[0].date, '2020');
});

test('Public template endpoints serve all 5 Best Friend templates', async () => {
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
