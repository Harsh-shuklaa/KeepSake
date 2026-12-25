import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import { validateUploadMetadata } from '../src/validators/schemas.js';
import {
  detectImageMimeFromBytes,
  signGuestSession,
  verifyGuestToken,
} from '../src/routes/storage.js';

test('Upload metadata validation rejects invalid buckets, mimes, and sizes', () => {
  assert.doesNotThrow(() =>
    validateUploadMetadata({ bucket: 'surprise-photos', mimeType: 'image/jpeg', sizeBytes: 1024 })
  );
  assert.doesNotThrow(() =>
    validateUploadMetadata({ bucket: 'music-assets', mimeType: 'audio/mpeg', sizeBytes: 8 * 1024 * 1024 })
  );
  assert.throws(
    () => validateUploadMetadata({ bucket: 'invalid-bucket', mimeType: 'image/jpeg', sizeBytes: 1024 }),
    /Invalid storage bucket/
  );
  assert.throws(
    () => validateUploadMetadata({ bucket: 'surprise-photos', mimeType: 'application/x-msdownload', sizeBytes: 1024 }),
    /Unsupported file type/
  );
  assert.throws(
    () => validateUploadMetadata({ bucket: 'surprise-photos', mimeType: 'image/jpeg', sizeBytes: 6 * 1024 * 1024 }),
    /File size/
  );
});

test('Guest session tokens sign, verify, and reject tampered or expired tokens', () => {
  const session = signGuestSession('guest-abc123456789');
  assert.equal(verifyGuestToken(session.guestToken), 'guest-abc123456789');

  // Tampered signature
  const [payload] = session.guestToken.split('.');
  assert.equal(verifyGuestToken(`${payload}.tampered_sig`), null);

  // Expired token
  const expired = signGuestSession('guest-abc123456789', -1000);
  assert.equal(verifyGuestToken(expired.guestToken), null);
});

test('Magic-byte image signature detector identifies valid images and rejects spoofed files', () => {
  const jpegBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const webpBytes = Buffer.from('RIFF\x24\x00\x00\x00WEBP', 'latin1');
  const exeBytes = Buffer.from('MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00', 'latin1');

  assert.equal(detectImageMimeFromBytes(jpegBytes), 'image/jpeg');
  assert.equal(detectImageMimeFromBytes(pngBytes), 'image/png');
  assert.equal(detectImageMimeFromBytes(webpBytes), 'image/webp');
  assert.equal(detectImageMimeFromBytes(exeBytes), null);
});

test('Storage endpoints enforce guest/auth session, mime, magic bytes, size limit, and admin cleanup', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. DELETE requires authentication
    const delRes = await fetch(`${baseUrl}/api/storage/assets/123`, { method: 'DELETE' });
    assert.equal(delRes.status, 401);

    // 2. Cleanup requires admin
    const cleanupRes = await fetch(`${baseUrl}/api/storage/cleanup-abandoned`, { method: 'POST' });
    assert.equal(cleanupRes.status, 401);

    // 3. register-asset rejects executable
    const badReg = await fetch(`${baseUrl}/api/storage/register-asset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bucket: 'surprise-photos', objectPath: 'a.exe', mimeType: 'application/octet-stream', sizeBytes: 100 }),
    });
    assert.equal(badReg.status, 400);

    // 4. Upload without auth or guest token -> 401
    const unauthUpload = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/png' },
      body: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]),
    });
    assert.equal(unauthUpload.status, 401);

    // 5. Issue valid guest session
    const sessRes = await fetch(`${baseUrl}/api/storage/guest-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(sessRes.status, 200);
    const sess = await sessRes.json();
    assert.match(sess.guestId, /^guest-/);
    assert.ok(sess.guestToken);

    // 6. Upload invalid mime type with valid guest token -> 415
    const badMimeUpload = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-msdownload',
        'x-guest-token': sess.guestToken,
      },
      body: Buffer.from('MZ123456789012'),
    });
    assert.equal(badMimeUpload.status, 415);

    // 7. Upload spoofed JPEG header with non-image bytes -> 415
    const spoofedUpload = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'image/jpeg',
        'x-guest-token': sess.guestToken,
      },
      body: Buffer.from('not-actually-a-jpeg-file'),
    });
    assert.equal(spoofedUpload.status, 415);

    // 8. Upload oversized file (> 5MB) -> 413
    const bigBuf = Buffer.alloc(5 * 1024 * 1024 + 64, 0xff);
    bigBuf[0] = 0xff;
    bigBuf[1] = 0xd8;
    bigBuf[2] = 0xff;
    const bigUpload = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'image/jpeg',
        'x-guest-token': sess.guestToken,
      },
      body: bigBuf,
    });
    assert.equal(bigUpload.status, 413);

    // 9. Expired guest token -> 401
    const expiredSess = signGuestSession('guest-expiredtest123', -1000);
    const expUpload = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'image/png',
        'x-guest-token': expiredSess.guestToken,
      },
      body: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]),
    });
    assert.equal(expUpload.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
