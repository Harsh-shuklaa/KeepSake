import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import {
  ALLOWED_REACTIONS,
  detectAudioFormatFromBytes,
  validateRecipientResponsePayload,
  validateSurprisePayload,
} from '../src/validators/schemas.js';
import {
  assertPasscodeNotLocked,
  clearFailedPasscodeAttempts,
  createUnlockToken,
  recordFailedPasscodeAttempt,
  resetAllPasscodeAttemptsForTest,
  verifyUnlockToken,
} from '../src/lib/passcodeLimiter.js';

const request = (port, path, method = 'GET', body = null) =>
  new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path, method }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.setHeader('Content-Type', 'application/json');
      req.write(JSON.stringify(body));
    }
    req.end();
  });

test('validateSurprisePayload preserves and caps optional passwordHint', () => {
  const payload = validateSurprisePayload({
    senderName: 'Harsh',
    receiverName: 'Priya',
    password: 'secret',
    passwordHint: 'Our special date',
  });
  assert.equal(payload.passwordHint, 'Our special date');

  const longHint = validateSurprisePayload({
    senderName: 'Harsh',
    receiverName: 'Priya',
    passwordHint: 'a'.repeat(240),
  });
  assert.equal(longHint.passwordHint.length, 160);
});

test('validateRecipientResponsePayload enforces reactions, length limits, and voice path safety', () => {
  const validReaction = validateRecipientResponsePayload({ reaction: ALLOWED_REACTIONS[0] }, { surpriseId: 's1' });
  assert.equal(validReaction.responseType, 'reaction');

  const combined = validateRecipientResponsePayload(
    {
      reaction: ALLOWED_REACTIONS[1],
      message: 'This made my day!',
      voiceStoragePath: 's1/12345-abc.webm',
      voiceMimeType: 'audio/webm',
      voiceSizeBytes: 2048,
      voiceDurationSec: 12,
    },
    { surpriseId: 's1', maxVoiceBytes: 5 * 1024 * 1024, maxVoiceSec: 120 }
  );
  assert.equal(combined.responseType, 'combined');

  assert.throws(
    () => validateRecipientResponsePayload({}, { surpriseId: 's1' }),
    /reaction|message|voice/i
  );

  assert.throws(
    () => validateRecipientResponsePayload({ reaction: 'Fake reaction' }, { surpriseId: 's1' }),
    /valid reaction/i
  );

  assert.throws(
    () => validateRecipientResponsePayload({ message: 'x'.repeat(1001) }, { surpriseId: 's1' }),
    /1000/i
  );

  assert.throws(
    () =>
      validateRecipientResponsePayload(
        { voiceStoragePath: 'other-surprise/clip.webm', voiceMimeType: 'audio/webm' },
        { surpriseId: 's1' }
      ),
    /Invalid voice note reference/i
  );

  assert.throws(
    () =>
      validateRecipientResponsePayload(
        { voiceStoragePath: 's1/../secret.webm', voiceMimeType: 'audio/webm' },
        { surpriseId: 's1' }
      ),
    /Invalid voice note/i
  );
});

test('detectAudioFormatFromBytes verifies real audio signatures and rejects spoofed files', () => {
  const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(detectAudioFormatFromBytes(webm), 'audio/webm');

  const ogg = Buffer.from('OggS\x00\x02\x00\x00\x00\x00\x00\x00', 'binary');
  assert.equal(detectAudioFormatFromBytes(ogg), 'audio/ogg');

  const wav = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ', 'binary');
  assert.equal(detectAudioFormatFromBytes(wav), 'audio/wav');

  const mp4 = Buffer.from('\x00\x00\x00\x18ftypM4A \x00\x00\x00\x00', 'binary');
  assert.equal(detectAudioFormatFromBytes(mp4), 'audio/mp4');

  const mp3 = Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x00\x00\x00', 'binary');
  assert.equal(detectAudioFormatFromBytes(mp3), 'audio/mpeg');

  const fake = Buffer.from('<html><script>alert(1)</script></html>');
  assert.equal(detectAudioFormatFromBytes(fake), null);
});

test('passcodeLimiter enforces brute-force lockout and HMAC unlock tokens stay scoped', () => {
  resetAllPasscodeAttemptsForTest();
  const fakeReq = { headers: { 'x-forwarded-for': '203.0.113.10' }, socket: {} };
  const slug = 'locked-test-slug';

  for (let i = 1; i <= 4; i += 1) {
    assertPasscodeNotLocked(fakeReq, slug);
    const res = recordFailedPasscodeAttempt(fakeReq, slug);
    assert.equal(res.failedCount, i);
    assert.equal(res.lockedUntil, null);
  }

  const locked = recordFailedPasscodeAttempt(fakeReq, slug);
  assert.equal(locked.remainingAttempts, 0);
  assert.ok(locked.lockedUntil);

  assert.throws(() => assertPasscodeNotLocked(fakeReq, slug), (err) => err.status === 429 && err.code === 'PASSCODE_LOCKED');

  clearFailedPasscodeAttempts(fakeReq, slug);
  assert.doesNotThrow(() => assertPasscodeNotLocked(fakeReq, slug));

  const token = createUnlockToken('surprise-123');
  assert.equal(verifyUnlockToken(token, 'surprise-123'), true);
  assert.equal(verifyUnlockToken(token, 'other-surprise'), false);
  assert.equal(verifyUnlockToken(`${token}tampered`, 'surprise-123'), false);
});

test('Response endpoints enforce auth for sender routes and expose public config', async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();

  try {
    const cfg = await request(port, '/api/public/response-config', 'GET');
    assert.equal(cfg.status, 200);
    assert.ok(cfg.body.maxVoiceNoteBytes > 0);
    assert.ok(cfg.body.maxVoiceNoteSec > 0);
    assert.equal(cfg.body.maxMessageLength, 1000);

    const listRes = await request(port, '/api/responses', 'GET');
    assert.equal(listRes.status, 401);

    const markOneRes = await request(port, '/api/responses/resp-1/read', 'PATCH', { isRead: true });
    assert.equal(markOneRes.status, 401);

    const markAllRes = await request(port, '/api/responses/mark-all-read', 'POST');
    assert.equal(markAllRes.status, 401);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
