import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import {
  MUSIC_TRACKS,
  MUSIC_OCCASIONS,
  filterMusicTracks,
  isBlockedDemoAudioUrl,
  isValidCustomAudioPath,
} from '../src/data/musicLibrary.js';
import { validateSurprisePayload, validateUploadMetadata } from '../src/validators/schemas.js';

test('Centralized music library contains all required occasions and no SoundHelix URLs', () => {
  const occasionIds = MUSIC_OCCASIONS.map((o) => o.id);
  for (const required of ['birthday', 'anniversary', 'best-friend', 'valentines-day', 'apology']) {
    assert.ok(occasionIds.includes(required), `Missing occasion: ${required}`);
    const tracks = filterMusicTracks({ occasion: required, includeInactive: true });
    assert.ok(tracks.length >= 3, `Expected at least 3 tracks for ${required}`);
  }

  for (const track of MUSIC_TRACKS) {
    assert.ok(track.id && track.name && track.mood && track.storagePath);
    assert.ok(track.storagePath.startsWith('library/'), `Track ${track.id} must use library/ storage path`);
    assert.equal(isBlockedDemoAudioUrl(track.storagePath), false);
    assert.equal(typeof track.license, 'string');
    assert.equal(typeof track.isActive, 'boolean');
  }
});

test('Custom audio path validation enforces scoped MP3 paths and rejects traversal/external URLs', () => {
  assert.equal(isValidCustomAudioPath('custom/user-123/170000-abc-song.mp3'), true);
  assert.equal(isValidCustomAudioPath('custom/guest-xyz/170000-abc-song.mp3'), true);
  assert.equal(isValidCustomAudioPath('library/birthday/happy-celebration.mp3'), true);

  assert.equal(isValidCustomAudioPath('../secret/song.mp3'), false);
  assert.equal(isValidCustomAudioPath('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'), false);
  assert.equal(isValidCustomAudioPath('custom/user-123/song.exe'), false);
  assert.equal(isValidCustomAudioPath('/custom/user-123/song.mp3'), false);
});

test('validateSurprisePayload preserves stable music fields and strips SoundHelix URLs', () => {
  const payload = validateSurprisePayload({
    senderName: 'Aarav',
    receiverName: 'Meera',
    config: {
      musicEnabled: true,
      musicSource: 'custom',
      musicStoragePath: 'custom/user-123/12345-my-song.mp3',
      musicFileName: 'my-song.mp3',
      musicDurationSec: 142,
      musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
  });

  assert.equal(payload.config.musicEnabled, true);
  assert.equal(payload.config.musicSource, 'custom');
  assert.equal(payload.config.musicStoragePath, 'custom/user-123/12345-my-song.mp3');
  assert.equal(payload.config.musicFileName, 'my-song.mp3');
  assert.equal(payload.config.musicDurationSec, 142);
  assert.equal(payload.config.musicUrl, '');
});

test('validateUploadMetadata enforces MP3 MIME and extension for music-assets bucket', () => {
  assert.doesNotThrow(() =>
    validateUploadMetadata({
      bucket: 'music-assets',
      mimeType: 'audio/mpeg',
      sizeBytes: 2 * 1024 * 1024,
      objectPath: 'custom/user-1/track.mp3',
    })
  );
  assert.throws(
    () =>
      validateUploadMetadata({
        bucket: 'music-assets',
        mimeType: 'audio/ogg',
        sizeBytes: 1024,
        objectPath: 'custom/user-1/track.ogg',
      }),
    /MP3/
  );
  assert.throws(
    () =>
      validateUploadMetadata({
        bucket: 'music-assets',
        mimeType: 'audio/mpeg',
        sizeBytes: 1024,
        objectPath: 'custom/user-1/track.exe',
      }),
    /extension/
  );
});

test('GET /api/music/tracks serves centralized library and cleanup-abandoned requires admin auth', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const res = await fetch(`${baseUrl}/api/music/tracks?includeInactive=true&occasion=birthday`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.bucket, 'music-assets');
    assert.ok(Array.isArray(data.tracks));
    assert.ok(data.tracks.length >= 3);
    assert.ok(data.tracks.every((t) => t.occasion === 'birthday'));

    const cleanupRes = await fetch(`${baseUrl}/api/storage/cleanup-abandoned`, { method: 'POST' });
    assert.equal(cleanupRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
