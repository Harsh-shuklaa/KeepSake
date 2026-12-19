import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';

test('Admin occasion endpoints require authentication', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    for (const [method, path] of [
      ['GET', '/api/admin/occasions'],
      ['POST', '/api/admin/occasions'],
      ['PATCH', '/api/admin/occasions/reorder'],
      ['DELETE', '/api/admin/occasions/123'],
    ]) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401 without token`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
