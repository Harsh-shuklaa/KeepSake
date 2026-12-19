import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../server.js';

test('Auth validation and protected endpoints', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Invalid email on register
    const badReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: 'password123' }),
    });
    assert.equal(badReg.status, 400);

    // Short password on register
    const shortPw = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: '123' }),
    });
    assert.equal(shortPw.status, 400);

    // Missing password on login
    const noPw = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com' }),
    });
    assert.equal(noPw.status, 400);

    // Missing refreshToken
    const noRef = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(noRef.status, 400);

    // Invalid email on forgot-password
    const badForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad' }),
    });
    assert.equal(badForgot.status, 400);

    // Protected endpoints require auth
    for (const [method, path] of [
      ['GET', '/api/auth/me'],
      ['PATCH', '/api/profile'],
      ['GET', '/api/dashboard'],
    ]) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
