import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import { AESTHETIC_TEMPLATES } from '../src/data/aestheticTemplates.js';
import { VALENTINE_TEMPLATES } from '../src/data/valentineTemplates.js';
import { validateSurprisePayload } from '../src/validators/schemas.js';

test('Aesthetic templates catalog covers all 12 distinct visual categories', () => {
  assert.equal(AESTHETIC_TEMPLATES.length, 12);
  const layouts = new Set(AESTHETIC_TEMPLATES.map((t) => t.layout_configuration.layout));
  assert.equal(layouts.size, 12, 'Every template must have a unique layout');
  for (const tpl of AESTHETIC_TEMPLATES) {
    assert.ok(Array.isArray(tpl.layout_configuration.styleTags) && tpl.layout_configuration.styleTags.length > 0);
    assert.ok(Array.isArray(tpl.supported_sections) && tpl.supported_sections.length > 0);
  }
});

test('validateSurprisePayload preserves aesthetic layout and nested config.sections', () => {
  const result = validateSurprisePayload({
    senderName: 'Aarav',
    receiverName: 'Meera',
    photos: [{ id: 'p1', url: 'https://example.com/a.jpg', caption: '' }],
    config: {
      theme: 'minimal',
      layout: 'retro-film',
      templateLayout: 'retro-film',
      layoutArrangement: 'filmstrip',
      sections: [{ id: 's1', type: 'gallery', heading: 'Frames' }],
    },
  });
  assert.equal(result.config.layout, 'retro-film');
  assert.equal(result.config.templateLayout, 'retro-film');
  assert.equal(result.config.layoutArrangement, 'filmstrip');
  assert.equal(result.config.sections.length, 1);
  assert.equal(result.photos.length, 1);
});

test('Public templates endpoints return aesthetic templates', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    const listRes = await fetch(`${baseUrl}/api/templates?style=Retro`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.templates.some((t) => t.slug === 'retro-film'));

    const singleRes = await fetch(`${baseUrl}/api/templates/pinterest-moodboard`);
    assert.equal(singleRes.status, 200);
    const singleData = await singleRes.json();
    assert.equal(singleData.template.layout_configuration.layout, 'pinterest-moodboard');

    const birthdayOccRes = await fetch(`${baseUrl}/api/occasions/birthday`);
    assert.equal(birthdayOccRes.status, 200);
    const birthdayOccData = await birthdayOccRes.json();
    const birthdaySlugs = new Set((birthdayOccData.templates || []).map((t) => t.slug));
    for (const expectedSlug of [
      'birthday-moodboard',
      'birthday-scrapbook',
      'birthday-surprise-box',
      'birthday-memories',
      'birthday-celebration',
    ]) {
      assert.ok(birthdaySlugs.has(expectedSlug), `Expected ${expectedSlug} in /api/occasions/birthday`);
    }

    const moodboardRes = await fetch(`${baseUrl}/api/templates/birthday-moodboard`);
    assert.equal(moodboardRes.status, 200);
    const moodboardData = await moodboardRes.json();
    assert.equal(moodboardData.template.slug, 'birthday-moodboard');
    assert.ok(Array.isArray(moodboardData.template.customization_options?.fields));

    const valOccRes = await fetch(`${baseUrl}/api/occasions/valentines-day`);
    assert.equal(valOccRes.status, 200);
    const valOccData = await valOccRes.json();
    const valSlugs = new Set((valOccData.templates || []).map((t) => t.slug));
    for (const expectedSlug of [
      'valentine-letter-for-you',
      'valentine-reasons-i-love-you',
      'valentine-romantic-universe',
      'valentine-be-my-valentine',
      'valentine-love-polaroids',
    ]) {
      assert.ok(valSlugs.has(expectedSlug), `Expected ${expectedSlug} in /api/occasions/valentines-day`);
    }

    const letterRes = await fetch(`${baseUrl}/api/templates/valentine-letter-for-you`);
    assert.equal(letterRes.status, 200);
    const letterData = await letterRes.json();
    assert.equal(letterData.template.slug, 'valentine-letter-for-you');
    assert.ok(Array.isArray(letterData.template.customization_options?.fields));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Valentine templates catalog has 14 unique designs (3 ₹49 + 3 ₹79 + 3 ₹99 + 5 classic) and payload validation preserves templateContent', () => {
  assert.equal(VALENTINE_TEMPLATES.length, 14);
  const layouts = new Set(VALENTINE_TEMPLATES.map((t) => t.layout_configuration.layout));
  assert.equal(layouts.size, 14);
  for (const slug of ['valentine-the-love-letter', 'valentine-our-little-world', 'valentine-midnight-romance']) {
    const found = VALENTINE_TEMPLATES.find((t) => t.slug === slug);
    assert.ok(found, `Missing Stitch ₹49 template: ${slug}`);
    assert.equal(found.price_paise, 4900, `${slug} must be priced at ₹49`);
    assert.equal(found.tier, 'mini', `${slug} must be in basic/mini ₹49 tier`);
  }
  for (const slug of ['valentine-the-royal-romance', 'valentine-the-parisian-love-story', 'valentine-the-golden-hour']) {
    const found = VALENTINE_TEMPLATES.find((t) => t.slug === slug);
    assert.ok(found, `Missing ₹79 Premium template: ${slug}`);
    assert.equal(found.price_paise, 7900, `${slug} must be priced at ₹79`);
    assert.equal(found.tier, 'premium', `${slug} must be in premium ₹79 tier`);
  }
  for (const slug of ['valentine-the-love-vault', 'valentine-the-cinematic-us', 'valentine-the-enchanted-universe']) {
    const found = VALENTINE_TEMPLATES.find((t) => t.slug === slug);
    assert.ok(found, `Missing ₹99 Signature template: ${slug}`);
    assert.equal(found.price_paise, 9900, `${slug} must be priced at ₹99`);
    assert.equal(found.tier, 'ultimate', `${slug} must be in ultimate ₹99 tier`);
  }
  for (const vt of VALENTINE_TEMPLATES) {
    assert.ok(Array.isArray(vt.customization_options?.fields) && vt.customization_options.fields.length > 0);
  }

  const parsed = validateSurprisePayload({
    senderName: 'Aarav',
    receiverName: 'Meera',
    occasionId: 'valentines-day',
    templateId: 'valentine-reasons-i-love-you',
    config: {
      templateSlug: 'valentine-reasons-i-love-you',
      templateLayout: 'valentine-reasons-i-love-you',
      templateContent: {
        reasons: ['Your smile', 'Your kindness'],
        finalSurprise: 'Dinner at 8 PM',
      },
      sections: [{ id: 's1', type: 'hero', title: 'Reasons I Love You' }],
    },
  });
  assert.equal(parsed.occasionId, null);
  assert.equal(parsed.templateId, null);
  assert.equal(parsed.config.occasion, 'valentines-day');
  assert.equal(parsed.config.templateSlug, 'valentine-reasons-i-love-you');
  assert.equal(parsed.config.templateLayout, 'valentine-reasons-i-love-you');
  assert.deepEqual(parsed.config.templateContent.reasons, ['Your smile', 'Your kindness']);
  assert.equal(parsed.config.templateContent.finalSurprise, 'Dinner at 8 PM');
});

test('Admin template endpoints require authentication', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    for (const [method, path] of [
      ['GET', '/api/admin/templates'],
      ['POST', '/api/admin/templates'],
      ['PATCH', '/api/admin/templates/reorder'],
      ['PATCH', '/api/admin/templates/123/status'],
      ['PUT', '/api/admin/templates/123'],
      ['DELETE', '/api/admin/templates/123'],
    ]) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401 without token`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
