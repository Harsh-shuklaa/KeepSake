import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import { validateUploadMetadata } from '../src/validators/schemas.js';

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

test('Storage DELETE requires authentication and register-asset validates body', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const delRes = await fetch(`${baseUrl}/api/storage/assets/123`, { method: 'DELETE' });
    assert.equal(delRes.status, 401);

    const badReg = await fetch(`${baseUrl}/api/storage/register-asset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bucket: 'surprise-photos', objectPath: 'a.exe', mimeType: 'application/octet-stream', sizeBytes: 100 }),
    });
    assert.equal(badReg.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
