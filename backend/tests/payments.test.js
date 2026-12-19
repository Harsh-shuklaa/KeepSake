import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import { server } from '../server.js';
import { verifyRazorpaySignature, verifyWebhookSignature } from '../src/routes/payments.js';

test('Razorpay payment and webhook HMAC signature verification', () => {
  const secret = 'test_rzp_secret_123';
  const orderId = 'order_ABC123';
  const paymentId = 'pay_XYZ789';
  const validSig = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');

  assert.equal(verifyRazorpaySignature(orderId, paymentId, validSig, secret), true);
  assert.equal(verifyRazorpaySignature(orderId, paymentId, 'bad_sig', secret), false);
  assert.equal(verifyRazorpaySignature(orderId, paymentId, validSig, 'wrong_secret'), false);

  const rawBody = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: paymentId } } } });
  const whSig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  assert.equal(verifyWebhookSignature(rawBody, whSig, secret), true);
  assert.equal(verifyWebhookSignature(rawBody, 'tampered', secret), false);
});

test('Payment endpoints validate required fields', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const badOrder = await fetch(`${baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: 'mini' }),
    });
    assert.equal(badOrder.status, 400);

    const badVerify = await fetch(`${baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ surpriseId: 's1' }),
    });
    assert.equal(badVerify.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
