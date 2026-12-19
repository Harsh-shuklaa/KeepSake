import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import { handleOgRoutes } from '../src/routes/og.js';
import { sendJson } from '../src/lib/errors.js';
import {
  isPublicCrawlerSafeImageUrl,
  renderFallbackOgPng,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
} from '../src/lib/og.js';

const MOCK_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Keepsake — Personalized Digital Surprises</title>
    <meta name="description" content="Generic description" />
    <meta property="og:title" content="Generic OG Title" />
    <meta property="og:description" content="Generic OG Description" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body><div id="root"></div><script type="module" src="/assets/app.js"></script></body>
</html>`;

const MOCK_SURPRISES = {
  'bday-rahul-priya': {
    row: {
      id: 'bday-rahul-priya',
      slug: 'bday-rahul-priya',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: [{ src: 'https://cdn.example.com/photos/birthday-cover.jpg' }],
      letter: ['SECRET_PRIVATE_LETTER_DO_NOT_EXPOSE'],
      config: { occasion: 'birthday' },
    },
    occasionSlug: 'birthday',
  },
  'anniv-rahul-priya': {
    row: {
      id: 'anniv-rahul-priya',
      slug: 'anniv-rahul-priya',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/anniv-cover.png'],
      config: { occasion: 'anniversary' },
    },
    occasionSlug: 'anniversary',
  },
  'bestie-rahul-priya': {
    row: {
      id: 'bestie-rahul-priya',
      slug: 'bestie-rahul-priya',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/bestie-cover.webp'],
      config: { occasion: 'best-friend' },
    },
    occasionSlug: 'best-friend',
  },
  'rahul-for-priya': {
    row: {
      id: 'rahul-for-priya',
      slug: 'rahul-for-priya',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/valentine-cover.jpg'],
      letter: ['SUPER_PRIVATE_NOTE'],
      config: {
        occasion: 'valentines-day',
        ogImage: 'https://cdn.example.com/photos/valentine-og-1200x630.jpg',
      },
    },
    occasionSlug: 'valentines-day',
  },
  'apology-rahul': {
    row: {
      id: 'apology-rahul',
      slug: 'apology-rahul',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/apology-cover.jpg'],
      config: { occasion: 'apology' },
    },
    occasionSlug: 'apology',
  },
  'no-cover-surprise': {
    row: {
      id: 'no-cover-surprise',
      slug: 'no-cover-surprise',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: [],
      config: { occasion: 'valentines-day' },
    },
    occasionSlug: 'valentines-day',
  },
  'signed-only-surprise': {
    row: {
      id: 'signed-only-surprise',
      slug: 'signed-only-surprise',
      sender_name: 'Rahul',
      receiver_name: 'Priya',
      status: 'published',
      is_paid: true,
      photos: ['https://abc.supabase.co/storage/v1/object/sign/surprise-photos/x.jpg?token=expiring123'],
      config: { occasion: 'birthday' },
    },
    occasionSlug: 'birthday',
  },
  'xss-emoji-surprise': {
    row: {
      id: 'xss-emoji-surprise',
      slug: 'xss-emoji-surprise',
      sender_name: 'R"ahul <script>alert(1)</script> 💖',
      receiver_name: "Priya & 'Friends' ✨",
      status: 'published',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/safe.jpg'],
      config: { occasion: 'birthday' },
    },
    occasionSlug: 'birthday',
  },
  'unpublished-draft': {
    row: {
      id: 'unpublished-draft',
      slug: 'unpublished-draft',
      sender_name: 'SecretSender',
      receiver_name: 'SecretReceiver',
      status: 'draft',
      is_paid: false,
      photos: ['https://cdn.example.com/photos/secret-draft.jpg'],
      config: { occasion: 'valentines-day' },
    },
    occasionSlug: 'valentines-day',
  },
  'unpublished-paid': {
    row: {
      id: 'unpublished-paid',
      slug: 'unpublished-paid',
      sender_name: 'HiddenSender',
      receiver_name: 'HiddenReceiver',
      status: 'unpublished',
      is_paid: true,
      photos: ['https://cdn.example.com/photos/hidden.jpg'],
      config: { occasion: 'anniversary' },
    },
    occasionSlug: 'anniversary',
  },
  'expired-surprise': {
    row: {
      id: 'expired-surprise',
      slug: 'expired-surprise',
      sender_name: 'OldSender',
      receiver_name: 'OldReceiver',
      status: 'published',
      is_paid: true,
      expires_at: '2020-01-01T00:00:00.000Z',
      photos: ['https://cdn.example.com/photos/expired.jpg'],
      config: { occasion: 'birthday' },
    },
    occasionSlug: 'birthday',
  },
};

function createTestServer() {
  return http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, 'https://keepsake.example.com');
    const send = (status, data) => sendJson(res, status, data, '*');
    const handled = await handleOgRoutes(req, res, parsedUrl.pathname, parsedUrl.searchParams, send, {
      lookupSurprise: async (slug) => MOCK_SURPRISES[slug] || { row: null, occasionSlug: '' },
      indexHtml: MOCK_INDEX_HTML,
    });
    if (handled === false && !res.headersSent) {
      send(404, { error: 'Not found' });
    }
  });
}

function getMetaTag(html, attr, key) {
  const regex = new RegExp(`<meta\\s+[^>]*${attr}="${key}"[^>]*content="([^"]*)"[^>]*>`, 'i');
  const match = html.match(regex);
  return match ? match[1] : null;
}

function assertAllRequiredTags(html) {
  assert.match(html, /<title>[^<]+<\/title>/i);
  assert.ok(getMetaTag(html, 'name', 'description'), 'missing meta description');
  assert.ok(getMetaTag(html, 'property', 'og:type'), 'missing og:type');
  assert.ok(getMetaTag(html, 'property', 'og:title'), 'missing og:title');
  assert.ok(getMetaTag(html, 'property', 'og:description'), 'missing og:description');
  assert.ok(getMetaTag(html, 'property', 'og:image'), 'missing og:image');
  assert.ok(getMetaTag(html, 'property', 'og:url'), 'missing og:url');
  assert.ok(getMetaTag(html, 'property', 'og:site_name'), 'missing og:site_name');
  assert.equal(getMetaTag(html, 'property', 'og:image:width'), String(OG_IMAGE_WIDTH));
  assert.equal(getMetaTag(html, 'property', 'og:image:height'), String(OG_IMAGE_HEIGHT));
  assert.equal(getMetaTag(html, 'name', 'twitter:card'), 'summary_large_image');
  assert.ok(getMetaTag(html, 'name', 'twitter:title'), 'missing twitter:title');
  assert.ok(getMetaTag(html, 'name', 'twitter:description'), 'missing twitter:description');
  assert.ok(getMetaTag(html, 'name', 'twitter:image'), 'missing twitter:image');
}

async function fetchFrom(server, reqPath) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${addr.port}${reqPath}`);
    const body = Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, body, text: body.toString('utf8') };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('1. Birthday surprise returns personalized OG HTML', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/bday-rahul-priya');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.equal(getMetaTag(text, 'property', 'og:title'), 'Rahul made a Birthday surprise for Priya 🎂');
  assert.equal(getMetaTag(text, 'property', 'og:image'), 'https://cdn.example.com/photos/birthday-cover.jpg');
  assert.ok(!text.includes('SECRET_PRIVATE_LETTER_DO_NOT_EXPOSE'));
  assert.ok(text.includes('<div id="root"></div>'), 'SPA root preserved');
});

test('2. Anniversary surprise returns personalized OG HTML', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/anniv-rahul-priya');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.equal(getMetaTag(text, 'property', 'og:title'), 'Rahul created a special anniversary surprise for Priya ❤️');
  assert.equal(getMetaTag(text, 'property', 'og:image'), 'https://cdn.example.com/photos/anniv-cover.png');
});

test('3. Best Friend surprise returns personalized OG HTML', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/bestie-rahul-priya');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.equal(getMetaTag(text, 'property', 'og:title'), 'A special surprise from Rahul for Priya 🥳');
  assert.equal(getMetaTag(text, 'property', 'og:image'), 'https://cdn.example.com/photos/bestie-cover.webp');
});

test('4. Valentine surprise prefers dedicated ogImage and canonical /s/:slug URL', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/rahul-for-priya');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.equal(getMetaTag(text, 'property', 'og:title'), 'Rahul made a Valentine surprise for Priya ❤️');
  assert.equal(getMetaTag(text, 'property', 'og:description'), 'A little surprise made with love. Open to discover it.');
  assert.equal(getMetaTag(text, 'property', 'og:image'), 'https://cdn.example.com/photos/valentine-og-1200x630.jpg');
  assert.match(getMetaTag(text, 'property', 'og:url'), /\/s\/rahul-for-priya$/);
  assert.ok(!text.includes('SUPER_PRIVATE_NOTE'));
});

test('5. Apology surprise returns heartfelt personalized OG HTML', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/apology-rahul');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.equal(getMetaTag(text, 'property', 'og:title'), 'A heartfelt surprise from Rahul ❤️');
});

test('6. Surprise with no cover image uses dynamic branded fallback endpoint (1200x630 PNG)', async () => {
  const htmlRes = await fetchFrom(createTestServer(), '/s/no-cover-surprise');
  assert.equal(htmlRes.status, 200);
  assertAllRequiredTags(htmlRes.text);
  const ogImg = getMetaTag(htmlRes.text, 'property', 'og:image');
  assert.match(ogImg, /\/api\/og-image\/no-cover-surprise$/);

  const imgRes = await fetchFrom(createTestServer(), '/api/og-image/no-cover-surprise');
  assert.equal(imgRes.status, 200);
  assert.equal(imgRes.headers.get('content-type'), 'image/png');
  // Verify PNG signature & IHDR dimensions 1200x630
  assert.equal(imgRes.body.readUInt32BE(0), 0x89504e47);
  assert.equal(imgRes.body.readUInt32BE(16), OG_IMAGE_WIDTH);
  assert.equal(imgRes.body.readUInt32BE(20), OG_IMAGE_HEIGHT);

  const svgRes = await fetchFrom(createTestServer(), '/api/og-image/no-cover-surprise?format=svg');
  assert.equal(svgRes.status, 200);
  assert.match(svgRes.headers.get('content-type'), /^image\/svg\+xml/);
  assert.match(svgRes.text, /Rahul → Priya/);
});

test('6b. Signed/expiring URLs are rejected in favor of fallback OG image', async () => {
  assert.equal(isPublicCrawlerSafeImageUrl('https://abc.supabase.co/storage/v1/object/sign/b/a.jpg?token=xyz'), null);
  assert.equal(isPublicCrawlerSafeImageUrl('https://bucket.s3.amazonaws.com/a.jpg?X-Amz-Signature=123'), null);
  assert.equal(isPublicCrawlerSafeImageUrl('data:image/png;base64,AAAA'), null);
  const { status, text } = await fetchFrom(createTestServer(), '/s/signed-only-surprise');
  assert.equal(status, 200);
  assert.match(getMetaTag(text, 'property', 'og:image'), /\/api\/og-image\/signed-only-surprise$/);
});

test('7. Special characters and emojis are safely HTML-escaped', async () => {
  const { status, text } = await fetchFrom(createTestServer(), '/s/xss-emoji-surprise');
  assert.equal(status, 200);
  assertAllRequiredTags(text);
  assert.ok(!text.includes('<script>alert(1)</script>'), 'raw script tag must be escaped');
  assert.ok(text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(text.includes('💖'));
  assert.ok(text.includes('✨'));
  assert.ok(text.includes('&amp;'));
});

test('8. Unpublished draft and unpublished paid surprises return 404 without leaking names/images', async () => {
  for (const slug of ['unpublished-draft', 'unpublished-paid']) {
    const res = await fetchFrom(createTestServer(), `/s/${slug}`);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.ok(!res.text.includes('SecretSender'));
    assert.ok(!res.text.includes('SecretReceiver'));
    assert.ok(!res.text.includes('HiddenSender'));
    assert.ok(!res.text.includes('HiddenReceiver'));
    assert.ok(!res.text.includes('secret-draft.jpg'));
    assert.ok(!res.text.includes('hidden.jpg'));
    assert.match(res.text, /noindex, nofollow/i);

    const imgRes = await fetchFrom(createTestServer(), `/api/og-image/${slug}?format=svg`);
    assert.equal(imgRes.status, 404);
    assert.ok(!imgRes.text.includes('SecretSender'));
    assert.ok(!imgRes.text.includes('HiddenSender'));
  }
});

test('9. Deleted / non-existent and expired surprises do not serve old metadata', async () => {
  const delRes = await fetchFrom(createTestServer(), '/s/deleted-surprise-xyz');
  assert.equal(delRes.status, 404);
  assert.equal(delRes.headers.get('cache-control'), 'no-store');

  const expRes = await fetchFrom(createTestServer(), '/s/expired-surprise');
  assert.equal(expRes.status, 410);
  assert.equal(expRes.headers.get('cache-control'), 'no-store');
  assert.ok(!expRes.text.includes('OldSender'));
  assert.ok(!expRes.text.includes('expired.jpg'));
});

test('10. Invalid slug returns 404 safely', async () => {
  const badRes = await fetchFrom(createTestServer(), '/s/%E0%A4%A');
  assert.equal(badRes.status, 404);
  assert.equal(badRes.headers.get('cache-control'), 'no-store');

  const png = renderFallbackOgPng({ occasion: 'valentines-day' });
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
