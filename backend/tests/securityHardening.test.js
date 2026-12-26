import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import { server } from '../server.js';
import { detectVideoMimeFromBytes, signGuestSession } from '../src/routes/storage.js';
import { sendJson } from '../src/lib/errors.js';

const withServer = async (fn) => {
  const s = http.createServer(server.listeners('request')[0]);
  await new Promise((resolve) => s.listen(0, resolve));
  const { port } = s.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => s.close(resolve));
  }
};

test('detectVideoMimeFromBytes identifies MP4, QuickTime, and WebM and rejects spoofed bytes', () => {
  const mp4 = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
  const qt = Buffer.from([0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20]);
  const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x42, 0xf7, 0x81]);
  const fakeHtml = Buffer.from('<html><script>alert(1)</script></html>');
  const shortBuf = Buffer.from([0x00, 0x01, 0x02]);

  assert.equal(detectVideoMimeFromBytes(mp4), 'video/mp4');
  assert.equal(detectVideoMimeFromBytes(qt), 'video/quicktime');
  assert.equal(detectVideoMimeFromBytes(webm), 'video/webm');
  assert.equal(detectVideoMimeFromBytes(fakeHtml), null);
  assert.equal(detectVideoMimeFromBytes(shortBuf), null);
});

test('POST /api/storage/upload-media rejects spoofed audio and video magic bytes', async () => {
  const { guestToken } = signGuestSession('guest-sec-test-123456');

  await withServer(async (baseUrl) => {
    const fakeVideoRes = await fetch(`${baseUrl}/api/storage/upload-media`, {
      method: 'POST',
      headers: {
        'Content-Type': 'video/mp4',
        'x-guest-token': guestToken,
        'x-file-name': 'evil.mp4',
      },
      body: Buffer.from('<html>not a real video file at all</html>'),
    });
    assert.equal(fakeVideoRes.status, 415);
    const fakeVideoJson = await fakeVideoRes.json();
    assert.equal(fakeVideoJson.code, 'INVALID_FILE_SIGNATURE');

    const fakeAudioRes = await fetch(`${baseUrl}/api/storage/upload-media`, {
      method: 'POST',
      headers: {
        'Content-Type': 'audio/mpeg',
        'x-guest-token': guestToken,
        'x-file-name': 'evil.mp3',
      },
      body: Buffer.from('<html>not a real audio file at all</html>'),
    });
    assert.equal(fakeAudioRes.status, 415);
    const fakeAudioJson = await fakeAudioRes.json();
    assert.equal(fakeAudioJson.code, 'INVALID_FILE_SIGNATURE');
  });
});

test('sendJson omits ACAO header for disallowed origins and sets Vary for explicit origins', () => {
  const capture = () => {
    const state = { status: null, headers: null, body: null, headersSent: false, writableEnded: false };
    const res = {
      get headersSent() { return state.headersSent; },
      get writableEnded() { return state.writableEnded; },
      writeHead(status, headers) {
        state.status = status;
        state.headers = headers;
        state.headersSent = true;
      },
      end(body) {
        state.body = body;
        state.writableEnded = true;
      },
    };
    return { res, state };
  };

  const disallowed = capture();
  sendJson(disallowed.res, 200, { ok: true }, null);
  assert.equal(disallowed.state.headers['Access-Control-Allow-Origin'], undefined);

  const allowed = capture();
  sendJson(allowed.res, 200, { ok: true }, 'https://keepsake.in');
  assert.equal(allowed.state.headers['Access-Control-Allow-Origin'], 'https://keepsake.in');
  assert.equal(allowed.state.headers['Vary'], 'Origin');
});
