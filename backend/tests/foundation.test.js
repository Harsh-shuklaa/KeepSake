import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';
import { sendJson } from '../src/lib/errors.js';

test('sendJson returns true and guards against double send', () => {
  let writes = 0;
  const mockRes = {
    headersSent: false,
    writableEnded: false,
    writeHead() {
      writes += 1;
      this.headersSent = true;
    },
    end() {
      this.writableEnded = true;
    },
  };
  assert.equal(sendJson(mockRes, 200, { ok: true }), true);
  assert.equal(sendJson(mockRes, 500, { error: 'dup' }), true);
  assert.equal(writes, 1);
});

test('HTTP server health, 404, and admin auth guard', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.service, 'surprise-saas-backend');

    const notFoundRes = await fetch(`${baseUrl}/api/nonexistent-route-xyz`);
    assert.equal(notFoundRes.status, 404);
    const notFound = await notFoundRes.json();
    assert.equal(notFound.code, 'NOT_FOUND');

    const adminRes = await fetch(`${baseUrl}/api/admin/analytics`);
    assert.equal(adminRes.status, 401);

    const adminTplRes = await fetch(`${baseUrl}/api/admin/templates`);
    assert.equal(adminTplRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
