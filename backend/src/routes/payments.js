import crypto from 'crypto';
import { env } from '../config/env.js';
import {
  DEFAULT_PLAN_MAP,
  formatPlanForResponse,
  normalizePlanId,
} from '../config/pricing.js';
import { AppError, readJsonBody, readRawBody, sanitizeText } from '../lib/errors.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import { optionalAuth } from '../middleware/auth.js';

export const verifyRazorpaySignature = (orderId, paymentId, signature, secret) => {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const sigBuf = Buffer.from(String(signature), 'utf8');
  const expBuf = Buffer.from(expectedHex, 'utf8');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
};

export const verifyWebhookSignature = (rawBody, signature, secret) => {
  if (!rawBody || !signature || !secret) return false;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const sigBuf = Buffer.from(String(signature), 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
};

const resolvePlanAndAmount = async (rawPlanId, couponCode) => {
  const planId = normalizePlanId(rawPlanId, { strict: true });
  let dbPlan = null;
  try {
    const rows = await supaRest(`plans?id=eq.${encodeURIComponent(planId)}&select=*`);
    dbPlan = rows?.[0] || null;
  } catch {
    dbPlan = null;
  }

  if (dbPlan && dbPlan.is_active === false) {
    throw new AppError(400, `Plan "${planId}" is currently inactive`, 'PLAN_INACTIVE');
  }

  const plan = formatPlanForResponse(dbPlan || DEFAULT_PLAN_MAP[planId]);
  const grossAmount = plan.price_paise;
  if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
    throw new AppError(400, `Invalid planId: ${planId}`, 'INVALID_PLAN');
  }

  let discountPaise = 0;
  let couponId = null;

  if (couponCode) {
    const code = sanitizeText(couponCode).toUpperCase();
    const coupons = await supaRest(`coupons?code=eq.${encodeURIComponent(code)}&is_active=eq.true&select=*`).catch(() => []);
    const coupon = coupons?.[0];
    if (!coupon) throw new AppError(400, 'Invalid coupon code', 'INVALID_COUPON');
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      throw new AppError(400, 'Coupon expired', 'COUPON_EXPIRED');
    }
    if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
      throw new AppError(400, 'Coupon usage limit reached', 'COUPON_EXHAUSTED');
    }
    if (grossAmount < coupon.min_order_paise) {
      throw new AppError(400, 'Minimum order amount not met for coupon', 'MIN_ORDER_NOT_MET');
    }

    couponId = coupon.id;
    discountPaise =
      coupon.discount_type === 'percentage'
        ? Math.floor((grossAmount * coupon.discount_value) / 100)
        : Math.min(coupon.discount_value, grossAmount);
  }

  return {
    plan,
    planId,
    couponId,
    grossAmount,
    discountPaise,
    finalAmount: Math.max(0, grossAmount - discountPaise),
  };
};

export async function handlePaymentRoutes(req, res, url, send) {
  // 1. Create Razorpay Order (Server calculates amount — never trusts frontend)
  if (req.method === 'POST' && url === '/api/create-order') {
    if (!env.razorpayKeyId || !env.razorpayKeySecret) {
      throw new AppError(500, 'Razorpay keys missing in backend/.env', 'CONFIG_ERROR');
    }

    const user = await optionalAuth(req);
    const body = await readJsonBody(req);
    const surpriseId = sanitizeText(body.surpriseId);
    const rawPlanId = sanitizeText(body.planId || 'basic').toLowerCase();
    const couponCode = body.couponCode ? sanitizeText(body.couponCode) : null;

    if (!surpriseId) {
      throw new AppError(400, 'surpriseId is required', 'VALIDATION_ERROR');
    }

    const surpriseRows = await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,user_id,is_paid,title,config,plan_id`);
    const surprise = surpriseRows?.[0];
    if (!surprise) {
      throw new AppError(404, 'Surprise draft not found', 'NOT_FOUND');
    }
    if (surprise.user_id && surprise.user_id !== user?.id) {
      throw new AppError(403, 'Forbidden', 'FORBIDDEN');
    }

    const { plan, planId, couponId, grossAmount, discountPaise, finalAmount } = await resolvePlanAndAmount(rawPlanId, couponCode);
    const occasion = surprise.config?.occasion || 'surprise';
    const templateName = surprise.config?.templateSlug || surprise.title || 'Custom Template';
    if (finalAmount === 0) {
      const freeOrderId = `free_${crypto.randomBytes(6).toString('hex')}`;
      await supaRest('orders', {
        method: 'POST',
        body: {
          user_id: user?.id || null,
          surprise_id: surpriseId,
          plan_id: planId,
          coupon_id: couponId,
          gross_amount_paise: grossAmount,
          discount_paise: discountPaise,
          final_amount_paise: 0,
          currency: 'INR',
          razorpay_order_id: freeOrderId,
          status: 'paid',
        },
      }).catch(() => {});
      await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
        method: 'PATCH',
        body: { is_paid: true, plan_id: planId, status: 'published', razorpay_order_id: freeOrderId, updated_at: new Date().toISOString() },
      });
      return send(200, {
        freeUnlocked: true,
        orderId: freeOrderId,
        amount: 0,
        baseAmount: grossAmount,
        discountPaise,
        currency: 'INR',
        planId,
        planName: plan.name,
        occasion,
        templateName,
      });
    }
    const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: finalAmount,
        currency: 'INR',
        receipt: `surprise_${surpriseId}`.slice(0, 40),
        notes: { surpriseId, planId, userId: user?.id || 'guest' },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      throw new AppError(rzpRes.status, rzpData?.error?.description || 'Razorpay order failed', 'RAZORPAY_ERROR');
    }

    // Record order in DB (non-blocking if migration not yet applied)
    await supaRest('orders', {
      method: 'POST',
      body: {
        user_id: user?.id || null,
        surprise_id: surpriseId,
        plan_id: planId,
        coupon_id: couponId,
        gross_amount_paise: grossAmount,
        discount_paise: discountPaise,
        final_amount_paise: finalAmount,
        currency: 'INR',
        razorpay_order_id: rzpData.id,
        status: 'created',
      },
    }).catch(() => {});

    return send(200, {
      orderId: rzpData.id,
      amount: rzpData.amount,
      baseAmount: grossAmount,
      discountPaise,
      currency: rzpData.currency,
      keyId: env.razorpayKeyId,
      planId,
      planName: plan.name,
      occasion,
      templateName,
    });
  }

  // 2. Verify Razorpay Payment Signature (Server-Side)
  if (req.method === 'POST' && url === '/api/verify-payment') {
    if (!env.razorpayKeySecret) {
      throw new AppError(500, 'RAZORPAY_KEY_SECRET missing in backend/.env', 'CONFIG_ERROR');
    }

    const user = await optionalAuth(req);
    const body = await readJsonBody(req);
    const { surpriseId, razorpay_order_id, razorpay_payment_id, razorpay_signature, planId = 'basic' } = body;

    if (!surpriseId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new AppError(400, 'Missing payment verification fields', 'VALIDATION_ERROR');
    }

    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, env.razorpayKeySecret)) {
      throw new AppError(400, 'Invalid payment signature', 'INVALID_SIGNATURE');
    }

    // Idempotency check
    const existingPay = await supaRest(
      `payments?razorpay_payment_id=eq.${encodeURIComponent(razorpay_payment_id)}&select=id,status`
    ).catch(() => []);
    if (Array.isArray(existingPay) && existingPay.length > 0 && existingPay[0].status === 'captured') {
      return send(200, { verified: true, idempotent: true });
    }

    // Fetch order & plan details
    const orders = await supaRest(
      `orders?razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&select=*`
    ).catch(() => []);
    const order = orders?.[0] || null;
    const effectivePlanId = normalizePlanId(order?.plan_id || planId);

    const plans = await supaRest(`plans?id=eq.${encodeURIComponent(effectivePlanId)}&select=*`).catch(() => []);
    const plan = formatPlanForResponse(plans?.[0] || DEFAULT_PLAN_MAP[effectivePlanId]);
    const expiresAt = plan?.validity_days
      ? new Date(Date.now() + plan.validity_days * 86400_000).toISOString()
      : null;

    // Update order & increment coupon usage if applicable
    if (order) {
      await supaRest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        body: { status: 'paid', updated_at: new Date().toISOString() },
      }).catch(() => {});
      if (order.coupon_id) {
        const cRows = await supaRest(`coupons?id=eq.${encodeURIComponent(order.coupon_id)}&select=used_count`).catch(() => []);
        const currentUses = cRows?.[0]?.used_count || 0;
        await supaRest(`coupons?id=eq.${encodeURIComponent(order.coupon_id)}`, {
          method: 'PATCH',
          body: { used_count: currentUses + 1 },
        }).catch(() => {});
      }
    }

    // Insert payment record
    await supaRest('payments', {
      method: 'POST',
      body: {
        order_id: order?.id || null,
        user_id: user?.id || order?.user_id || null,
        surprise_id: surpriseId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        amount_paise: order?.final_amount_paise ?? plan.price_paise ?? 4900,
        currency: 'INR',
        status: 'captured',
      },
    }).catch(() => {});

    // Unlock & publish surprise
    await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
      method: 'PATCH',
      body: {
        is_paid: true,
        plan_id: effectivePlanId,
        status: 'published',
        razorpay_order_id,
        razorpay_payment_id,
        ...(expiresAt ? { expires_at: expiresAt } : {}),
        updated_at: new Date().toISOString(),
      },
    });

    return send(200, { verified: true, planId: effectivePlanId });
  }

  // 3. Razorpay Webhook Handler (Idempotent & Signature Verified)
  if (req.method === 'POST' && url === '/api/webhooks/razorpay') {
    if (!env.razorpayWebhookSecret) {
      throw new AppError(500, 'RAZORPAY_WEBHOOK_SECRET not configured', 'CONFIG_ERROR');
    }

    const signature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'];
    const rawBody = await readRawBody(req);

    if (!signature) {
      throw new AppError(400, 'Missing webhook signature', 'INVALID_SIGNATURE');
    }

    if (!verifyWebhookSignature(rawBody, signature, env.razorpayWebhookSecret)) {
      throw new AppError(400, 'Webhook signature mismatch', 'INVALID_SIGNATURE');
    }

    const event = JSON.parse(rawBody);

    // Idempotency check
    if (eventId) {
      const seen = await supaRest(`webhook_events?event_id=eq.${encodeURIComponent(eventId)}&select=event_id`).catch(() => []);
      if (Array.isArray(seen) && seen.length > 0) {
        return send(200, { received: true, duplicate: true });
      }
      await supaRest('webhook_events', {
        method: 'POST',
        body: { event_id: eventId, event_type: event.event, payload: event },
      }).catch(() => {});
    }

    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (event.event === 'payment.captured' && orderId) {
      await supaRest(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'paid', updated_at: new Date().toISOString() },
      }).catch(() => {});

      const surpriseId = paymentEntity?.notes?.surpriseId;
      if (surpriseId) {
        await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
          method: 'PATCH',
          body: { is_paid: true, status: 'published', razorpay_order_id: orderId, razorpay_payment_id: paymentId },
        }).catch(() => {});
      }
    } else if (event.event === 'payment.failed' && orderId) {
      await supaRest(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'failed', updated_at: new Date().toISOString() },
      }).catch(() => {});
    } else if (event.event === 'refund.processed' && paymentId) {
      await supaRest(`payments?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}`, {
        method: 'PATCH',
        body: { status: 'refunded' },
      }).catch(() => {});
      if (orderId) {
        await supaRest(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
          method: 'PATCH',
          body: { status: 'refunded', updated_at: new Date().toISOString() },
        }).catch(() => {});
      }
    }

    return send(200, { received: true });
  }

  return false;
}
