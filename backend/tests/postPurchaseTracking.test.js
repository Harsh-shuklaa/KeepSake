import test from 'node:test';
import assert from 'node:assert/strict';
import {
  consumeEditSlotAtomic,
  getMaxEditsForPlan,
  hasMeaningfulSurpriseChanges,
  isBotUserAgent,
  isCreatorPreviewRequest,
  isSurpriseExpired,
  recordRecipientView,
  releaseEditSlotBestEffort,
} from '../src/lib/surpriseTracking.js';

test('isBotUserAgent filters known crawlers and allows real browsers', () => {
  assert.equal(isBotUserAgent('WhatsApp/2.23.20 A'), true);
  assert.equal(isBotUserAgent('facebookexternalhit/1.1'), true);
  assert.equal(isBotUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)'), true);
  assert.equal(isBotUserAgent('curl/8.4.0'), true);
  assert.equal(isBotUserAgent('Twitterbot/1.0'), true);
  assert.equal(
    isBotUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'),
    false
  );
  assert.equal(
    isBotUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36'),
    false
  );
});

test('isCreatorPreviewRequest detects preview flag, header, and authenticated owner', () => {
  const emptyParams = new URLSearchParams('');
  const previewParams = new URLSearchParams('preview=1');

  assert.equal(isCreatorPreviewRequest({ headers: {} }, previewParams, null, 'owner-1'), true);
  assert.equal(
    isCreatorPreviewRequest({ headers: { 'x-preview-mode': '1' } }, emptyParams, null, 'owner-1'),
    true
  );
  assert.equal(
    isCreatorPreviewRequest({ headers: {} }, emptyParams, { id: 'owner-1' }, 'owner-1'),
    true
  );
  assert.equal(
    isCreatorPreviewRequest({ headers: {} }, emptyParams, { id: 'other-user' }, 'owner-1'),
    false
  );
  assert.equal(isCreatorPreviewRequest({ headers: {} }, emptyParams, null, 'owner-1'), false);
});

test('hasMeaningfulSurpriseChanges ignores identical payloads and key reordering', () => {
  const existing = {
    sender_name: 'Aarav',
    receiver_name: 'Maya',
    title: 'Happy Birthday',
    letter: ['Hello Maya'],
    photos: [{ url: 'https://example.com/1.jpg', caption: 'Us' }],
    config: { theme: 'warm', occasion: 'birthday', nested: { a: 1, b: 2 } },
    password_hash: 'hash1',
    password_hint: 'Our song',
  };

  const unchangedUpdates = {
    sender_name: 'Aarav',
    receiver_name: 'Maya',
    title: 'Happy Birthday',
    letter: ['Hello Maya'],
    photos: [{ caption: 'Us', url: 'https://example.com/1.jpg' }],
    config: { nested: { b: 2, a: 1 }, occasion: 'birthday', theme: 'warm' },
    password_hint: 'Our song',
  };
  assert.equal(hasMeaningfulSurpriseChanges(existing, unchangedUpdates), false);

  assert.equal(hasMeaningfulSurpriseChanges(existing, { title: 'Happy 25th Birthday!' }), true);
  assert.equal(hasMeaningfulSurpriseChanges(existing, { password_hash: 'hash2' }), true);
  assert.equal(hasMeaningfulSurpriseChanges(existing, { password_hash: null }), true);
});

test('isSurpriseExpired respects exact timestamps and handles null', () => {
  const now = new Date('2026-12-19T10:00:00.000Z').getTime();
  assert.equal(isSurpriseExpired(null, now), false);
  assert.equal(isSurpriseExpired('2027-01-16T10:00:00.000Z', now), false);
  assert.equal(isSurpriseExpired('2026-12-19T10:00:00.000Z', now), true);
  assert.equal(isSurpriseExpired('2026-12-18T10:00:00.000Z', now), true);
});

test('getMaxEditsForPlan returns authoritative configured limits (never unlimited)', () => {
  assert.equal(getMaxEditsForPlan('basic'), 3);
  assert.equal(getMaxEditsForPlan('premium'), 10);
  assert.equal(getMaxEditsForPlan('ultimate'), 25);
  assert.equal(getMaxEditsForPlan('mini'), 3);
  assert.equal(getMaxEditsForPlan('silver'), 10);
  assert.equal(getMaxEditsForPlan('luxury'), 25);
});

test('recordRecipientView skips drafts, unpaid, scheduled, and expired surprises', async () => {
  const calls = [];
  const fakeSupaRest = async (path, opts) => {
    calls.push({ path, opts });
    return [{ recorded: true, view_count: 1, first_opened_at: '2026-12-19T10:00:00Z', last_opened_at: '2026-12-19T10:00:00Z' }];
  };

  const draft = { id: 's1', status: 'draft', is_paid: false, expires_at: null, publish_at: null };
  assert.equal((await recordRecipientView(draft, 'recipient', fakeSupaRest)).recorded, false);

  const unpaid = { id: 's2', status: 'published', is_paid: false, expires_at: null, publish_at: null };
  assert.equal((await recordRecipientView(unpaid, 'recipient', fakeSupaRest)).recorded, false);

  const expired = { id: 's3', status: 'published', is_paid: true, expires_at: '2020-01-01T00:00:00Z', publish_at: null };
  assert.equal((await recordRecipientView(expired, 'recipient', fakeSupaRest)).recorded, false);

  const scheduled = { id: 's4', status: 'published', is_paid: true, expires_at: null, publish_at: '2099-01-01T00:00:00Z' };
  assert.equal((await recordRecipientView(scheduled, 'recipient', fakeSupaRest)).recorded, false);

  assert.equal(calls.length, 0);

  const active = { id: 's5', status: 'published', is_paid: true, expires_at: '2099-01-01T00:00:00Z', publish_at: null };
  const result = await recordRecipientView(active, 'unlock', fakeSupaRest);
  assert.equal(result.recorded, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, 'rpc/record_surprise_view');
  assert.equal(calls[0].opts.body.p_view_type, 'unlock');
});

test('consumeEditSlotAtomic enforces limits strictly even under concurrent calls', async () => {
  let dbEditCount = 2;
  const maxEdits = 3;

  // Simulated atomic Postgres RPC row lock
  const fakeSupaRest = async (path, opts) => {
    assert.equal(path, 'rpc/consume_surprise_edit');
    if (opts.body.p_user_id !== 'owner-1') {
      return [{ allowed: false, edit_count: dbEditCount, max_edits: maxEdits, reason: 'FORBIDDEN' }];
    }
    if (dbEditCount >= maxEdits) {
      return [{ allowed: false, edit_count: dbEditCount, max_edits: maxEdits, reason: 'EDIT_LIMIT_REACHED' }];
    }
    dbEditCount += 1;
    return [{ allowed: true, edit_count: dbEditCount, max_edits: maxEdits, reason: 'OK' }];
  };

  // Unauthorized user cannot edit
  await assert.rejects(
    () =>
      consumeEditSlotAtomic({
        surpriseId: 's-1',
        userId: 'intruder-2',
        currentEditCount: dbEditCount,
        maxEdits,
        supaRestFn: fakeSupaRest,
      }),
    (err) => err.status === 403 && err.code === 'FORBIDDEN'
  );

  // Two simultaneous requests when only 1 edit remains
  const outcomes = await Promise.allSettled([
    consumeEditSlotAtomic({
      surpriseId: 's-1',
      userId: 'owner-1',
      currentEditCount: 2,
      maxEdits,
      supaRestFn: fakeSupaRest,
    }),
    consumeEditSlotAtomic({
      surpriseId: 's-1',
      userId: 'owner-1',
      currentEditCount: 2,
      maxEdits,
      supaRestFn: fakeSupaRest,
    }),
  ]);

  const fulfilled = outcomes.filter((o) => o.status === 'fulfilled');
  const rejected = outcomes.filter((o) => o.status === 'rejected');
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].reason.code, 'EDIT_LIMIT_REACHED');
  assert.equal(dbEditCount, 3);
});

test('releaseEditSlotBestEffort restores previous edit count on failed save', async () => {
  let captured = null;
  const fakeSupaRest = async (path, opts) => {
    captured = { path, opts };
    return [];
  };
  await releaseEditSlotBestEffort('s-99', 4, fakeSupaRest);
  assert.ok(captured.path.includes('edit_count=eq.4'));
  assert.equal(captured.opts.body.edit_count, 3);
});
