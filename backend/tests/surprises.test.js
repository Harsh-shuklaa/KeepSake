import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';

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

test('Surprise owner endpoints require auth and unlock validates passcode', async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();

  try {
    const getOwned = await request(port, '/api/surprises/demo-id', 'GET');
    assert.equal(getOwned.status, 401);

    const dupOwned = await request(port, '/api/surprises/demo-id/duplicate', 'POST');
    assert.equal(dupOwned.status, 401);

    const delOwned = await request(port, '/api/surprises/demo-id', 'DELETE');
    assert.equal(delOwned.status, 401);

    const unlockEmpty = await request(port, '/api/public/surprises/demo-slug/unlock', 'POST', { password: '' });
    assert.equal(unlockEmpty.status, 400);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
