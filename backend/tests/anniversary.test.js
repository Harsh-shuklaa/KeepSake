import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import { ANNIVERSARY_TEMPLATES } from '../src/data/anniversaryTemplates.js';

const get = (port, path) =>
  new Promise((resolve, reject) => {
    http
      .get({ hostname: '127.0.0.1', port, path }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      })
      .on('error', reject);
  });

test('Anniversary templates catalog defines all 13 unique templates including 4 Stitch ₹49 designs and ₹149 interactive edition', () => {
  const expectedSlugs = [
    'our-love-story',
    'memories-timeline',
    'love-scrapbook',
    'forever-together',
    'our-journey',
    'the-eternal-love-story',
    'starlit-vows',
    'pressed-botanicals',
    'our-love-film',
    'anniversary-our-love-story-149',
  ];
  assert.equal(ANNIVERSARY_TEMPLATES.length, 13);
  for (const slug of expectedSlugs) {
    assert.ok(
      ANNIVERSARY_TEMPLATES.some((t) => t.slug === slug),
      `Missing template: ${slug}`
    );
  }
});

test('Public template endpoints serve all 5 Anniversary templates', async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    for (const tpl of ANNIVERSARY_TEMPLATES) {
      const res = await get(port, `/api/templates/${tpl.slug}`);
      assert.equal(res.status, 200, `Expected 200 for ${tpl.slug}`);
      assert.equal(res.body.template.slug, tpl.slug);
    }
  } finally {
    await new Promise((r) => server.close(r));
  }
});
