import crypto from 'crypto';
import { env } from '../config/env.js';
import {
  DEFAULT_PLAN_MAP,
  formatPlanForResponse,
  getTemplatePlanAvailability,
  normalizePlanId,
} from '../config/pricing.js';
import { getAllCatalogTemplates } from '../lib/templateCatalog.js';
import { AppError, readJsonBody, readRawBody, sanitizeText } from '../lib/errors.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import { assertSurpriseOwnerOrGuest, extractGuestSessionId } from '../lib/surpriseAccess.js';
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

const FOUNDER_COUPON_CODE = 'CEOOFKEEPSAKE';
const FOUNDER_EMAIL = 'harsh9468121516@gmail.com';

const resolvePlanAndAmount = async (rawPlanId, couponCode, userEmail = null) => {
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

  let isLifetimeFree = false;

  if (couponCode) {
    const code = sanitizeText(couponCode).toUpperCase();
    if (code === FOUNDER_COUPON_CODE) {
      const normalizedEmail = String(userEmail || '').trim().toLowerCase();
      if (!normalizedEmail || normalizedEmail !== FOUNDER_EMAIL) {
        throw new AppError(403, 'This coupon is restricted to an authorized account.', 'COUPON_RESTRICTED');
      }
      isLifetimeFree = true;
      discountPaise = grossAmount;
      return {
        plan,
        planId,
        couponId: null,
        grossAmount,
        discountPaise,
        finalAmount: 0,
        isLifetimeFree,
      };
    }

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
      isLifetimeFree,
    };
};

const incrementCouponUsageAtomic = async (couponId) => {
  if (!couponId) return;
  // Prefer transactional PostgreSQL RPC from migration 019 when deployed
  try {
    const rpcRes = await supaRest('rpc/increment_coupon_usage', {
      method: 'POST',
      body: { p_coupon_id: couponId },
    });
    const row = Array.isArray(rpcRes) ? rpcRes[0] : rpcRes;
    if (row && typeof row.ok === 'boolean') {
      if (!row.ok && row.reason === 'COUPON_EXHAUSTED') {
        throw new AppError(400, 'Coupon usage limit reached', 'COUPON_EXHAUSTED');
      }
      if (row.ok) return;
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    // Fallback to optimistic CAS loop if RPC isn't yet deployed in older DBs
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    const cRows = await supaRest(`coupons?id=eq.${encodeURIComponent(couponId)}&select=used_count,max_uses`).catch(() => []);
    const coupon = cRows?.[0];
    if (!coupon) return;
    const currentUses = Number(coupon.used_count || 0);
    if (coupon.max_uses !== null && currentUses >= coupon.max_uses) {
      throw new AppError(400, 'Coupon usage limit reached', 'COUPON_EXHAUSTED');
    }
    const updated = await supaRest(
      `coupons?id=eq.${encodeURIComponent(couponId)}&used_count=eq.${currentUses}`,
      {
        method: 'PATCH',
        prefer: 'return=representation',
        body: { used_count: currentUses + 1 },
      }
    ).catch(() => null);
    if (Array.isArray(updated) && updated.length > 0) return;
  }
  console.error(`[PAYMENT] Failed to atomically increment coupon ${couponId}`);
};

export async function handlePaymentRoutes(req, res, url, send) {
  // 1. Create Razorpay Order (Server calculates amount — never trusts frontend)
  if (req.method === 'POST' && url === '/api/create-order') {
    if (!env.razorpayKeyId || !env.razorpayKeySecret) {
      throw new AppError(500, 'Razorpay keys missing in backend/.env', 'CONFIG_ERROR');
    }

    const user = await optionalAuth(req);
    const guestSessionId = extractGuestSessionId(req);
    const body = await readJsonBody(req);
    const surpriseId = sanitizeText(body.surpriseId);
    const rawPlanId = sanitizeText(body.planId || 'basic').toLowerCase();
    const couponCode = body.couponCode ? sanitizeText(body.couponCode) : null;

    if (!surpriseId) {
      throw new AppError(400, 'surpriseId is required', 'VALIDATION_ERROR');
    }

    const surpriseRows = await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,slug,user_id,is_paid,status,title,config,plan_id`);
    const surprise = surpriseRows?.[0];
    if (!surprise) {
      throw new AppError(404, 'Surprise draft not found', 'NOT_FOUND');
    }
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    const { plan, planId, couponId, grossAmount, discountPaise, finalAmount, isLifetimeFree } = await resolvePlanAndAmount(rawPlanId, couponCode, user?.email || null);
    const tplSlug = surprise.config?.templateSlug;
    if (tplSlug) {
      const catalogTpl = getAllCatalogTemplates().find((t) => t.slug === tplSlug || t.id === tplSlug);
      if (catalogTpl) {
        const availability = getTemplatePlanAvailability(catalogTpl);
        if (!availability.availablePlans.includes(planId)) {
          throw new AppError(
            400,
            `This template requires the ${availability.minPlanId} plan or higher (${availability.availabilityLabel})`,
            'PLAN_TIER_REQUIRED'
          );
        }
      }
    }
    const occasion = surprise.config?.occasion || 'surprise';
    const templateName = surprise.config?.templateName || surprise.config?.templateSlug || surprise.title || 'Custom Template';
    if (finalAmount === 0) {
      if (couponId) {
        await incrementCouponUsageAtomic(couponId);
      }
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
      });
      const nextStatus = surprise.status === 'published' ? 'published' : 'draft';
      await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
        method: 'PATCH',
        body: {
          is_paid: true,
          plan_id: planId,
          status: nextStatus,
          razorpay_order_id: freeOrderId,
          razorpay_payment_id: freeOrderId,
          ...(isLifetimeFree ? { expires_at: null } : {}),
          updated_at: new Date().toISOString(),
        },
      });
      return send(200, {
        freeUnlocked: true,
        surpriseId,
        orderId: freeOrderId,
        transactionId: freeOrderId,
        amount: 0,
        amountPaise: 0,
        baseAmount: grossAmount,
        discountPaise,
        currency: 'INR',
        planId,
        planName: plan.name,
        occasion,
        templateName,
        status: nextStatus,
        slug: surprise.slug || surpriseId,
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

    // Record order in DB (fail fast so verify-payment always has an authoritative order row)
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
    });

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
    const guestSessionId = extractGuestSessionId(req);
    const body = await readJsonBody(req);
    const { surpriseId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!surpriseId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new AppError(400, 'Missing payment verification fields', 'VALIDATION_ERROR');
    }

    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, env.razorpayKeySecret)) {
      throw new AppError(400, 'Invalid payment signature', 'INVALID_SIGNATURE');
    }

    const surpriseRows = await supaRest(
      `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,slug,user_id,status,is_paid,title,config,plan_id,razorpay_payment_id`
    );
    const surprise = surpriseRows?.[0] || null;
    if (!surprise) {
      throw new AppError(404, 'Surprise draft not found', 'NOT_FOUND');
    }
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    // Fetch order & plan details
    const orders = await supaRest(
      `orders?razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&select=*`
    ).catch((err) => {
      console.error(`[PAYMENT] Failed to fetch order ${razorpay_order_id}: ${err.message}`);
      return [];
    });
    const order = orders?.[0] || null;
    if (order && order.surprise_id && order.surprise_id !== surpriseId) {
      throw new AppError(400, 'Order does not match this surprise', 'ORDER_MISMATCH');
    }
    const effectivePlanId = normalizePlanId(order?.plan_id || surprise?.plan_id || 'basic');

    const plans = await supaRest(`plans?id=eq.${encodeURIComponent(effectivePlanId)}&select=*`).catch(() => []);
    const plan = formatPlanForResponse(plans?.[0] || DEFAULT_PLAN_MAP[effectivePlanId]);
    const amountPaise = order?.final_amount_paise ?? plan.price_paise ?? 4900;
    const occasion = surprise?.config?.occasion || 'surprise';
    const templateName = surprise?.config?.templateName || surprise?.config?.templateSlug || surprise?.title || 'Custom Template';
    const currentStatus = surprise?.status === 'published' ? 'published' : 'draft';

    // Idempotency check
    const existingPay = await supaRest(
      `payments?razorpay_payment_id=eq.${encodeURIComponent(razorpay_payment_id)}&select=id,status,amount_paise`
    ).catch(() => []);
    if (Array.isArray(existingPay) && existingPay.length > 0 && existingPay[0].status === 'captured') {
      return send(200, {
        verified: true,
        idempotent: true,
        surpriseId,
        transactionId: razorpay_payment_id,
        orderId: razorpay_order_id,
        amountPaise: existingPay[0].amount_paise ?? amountPaise,
        currency: 'INR',
        planId: effectivePlanId,
        planName: plan.name,
        occasion,
        templateName,
        status: currentStatus,
        slug: surprise?.slug || surpriseId,
      });
    }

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
        await incrementCouponUsageAtomic(order.coupon_id).catch((err) => {
          console.error(`[PAYMENT] Coupon usage increment error: ${err.message}`);
        });
      }
    }

    // Insert payment record (do not silently swallow persistence failures)
    await supaRest('payments', {
      method: 'POST',
      body: {
        order_id: order?.id || null,
        user_id: user?.id || order?.user_id || null,
        surprise_id: surpriseId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        amount_paise: amountPaise,
        currency: 'INR',
        status: 'captured',
      },
    }).catch((err) => {
      console.error(`[PAYMENT] Failed to persist payment ${razorpay_payment_id}: ${err.message}`);
      throw new AppError(502, 'Could not record payment. Please contact support with your payment ID.', 'PAYMENT_PERSIST_ERROR');
    });

    // Mark surprise as paid (keep status as draft until user clicks Publish Your Website, or preserve if already published)
    await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
      method: 'PATCH',
      body: {
        is_paid: true,
        plan_id: effectivePlanId,
        status: currentStatus,
        razorpay_order_id,
        razorpay_payment_id,
        ...(expiresAt ? { expires_at: expiresAt } : {}),
        updated_at: new Date().toISOString(),
      },
    });

    return send(200, {
      verified: true,
      surpriseId,
      transactionId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amountPaise,
      currency: 'INR',
      planId: effectivePlanId,
      planName: plan.name,
      occasion,
      templateName,
      status: currentStatus,
      slug: surprise?.slug || surpriseId,
    });
  }

  // 2b. Get Verified Payment Status for a Surprise (survives refresh / browser close)
  if (req.method === 'GET' && /^\/api\/surprises\/[^/]+\/payment-status$/.test(url)) {
    const user = await optionalAuth(req);
    const guestSessionId = extractGuestSessionId(req);
    if (!user && !guestSessionId) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }

    const surpriseId = url.split('/')[3];
    const rows = await supaRest(
      `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,slug,user_id,status,is_paid,title,config,plan_id,razorpay_order_id,razorpay_payment_id,updated_at`
    );
    const surprise = rows?.[0];
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    const effectivePlanId = normalizePlanId(surprise.plan_id || 'basic');
    const plans = await supaRest(`plans?id=eq.${encodeURIComponent(effectivePlanId)}&select=*`).catch(() => []);
    const plan = formatPlanForResponse(plans?.[0] || DEFAULT_PLAN_MAP[effectivePlanId]);

    const payRows = await supaRest(
      `payments?surprise_id=eq.${encodeURIComponent(surpriseId)}&status=eq.captured&order=created_at.desc&limit=1&select=razorpay_payment_id,razorpay_order_id,amount_paise,currency`
    ).catch(() => []);
    const payment = payRows?.[0] || null;

    return send(200, {
      surpriseId: surprise.id,
      isPaid: Boolean(surprise.is_paid),
      status: surprise.status,
      slug: surprise.slug || surprise.id,
      transactionId: payment?.razorpay_payment_id || surprise.razorpay_payment_id || null,
      orderId: payment?.razorpay_order_id || surprise.razorpay_order_id || null,
      amountPaise: payment?.amount_paise ?? plan.price_paise ?? 0,
      currency: payment?.currency || 'INR',
      planId: effectivePlanId,
      planName: plan.name,
      occasion: surprise.config?.occasion || 'surprise',
      templateName: surprise.config?.templateName || surprise.config?.templateSlug || surprise.title || 'Custom Template',
      updatedAt: surprise.updated_at,
    });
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
      const orderRows = await supaRest(
        `orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}&select=id,user_id,surprise_id,plan_id,final_amount_paise,currency`
      ).catch(() => []);
      const order = orderRows?.[0] || null;

      if (
        order &&
        Number.isFinite(Number(paymentEntity?.amount)) &&
        Number(paymentEntity.amount) !== Number(order.final_amount_paise)
      ) {
        console.error(
          `[WEBHOOK] Amount mismatch for order ${orderId}: expected ${order.final_amount_paise}, got ${paymentEntity.amount}`
        );
        return send(400, { error: 'Payment amount mismatch', code: 'AMOUNT_MISMATCH' });
      }

      await supaRest(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'paid', updated_at: new Date().toISOString() },
      }).catch(() => {});

      const surpriseId = order?.surprise_id || paymentEntity?.notes?.surpriseId;
      if (paymentId) {
        const existingPay = await supaRest(
          `payments?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}&select=id`
        ).catch(() => []);
        if (!Array.isArray(existingPay) || existingPay.length === 0) {
          await supaRest('payments', {
            method: 'POST',
            body: {
              order_id: order?.id || null,
              user_id: order?.user_id || null,
              surprise_id: surpriseId || null,
              razorpay_order_id: orderId,
              razorpay_payment_id: paymentId,
              amount_paise: Number(paymentEntity?.amount ?? order?.final_amount_paise ?? 0),
              currency: paymentEntity?.currency || order?.currency || 'INR',
              method: paymentEntity?.method || null,
              status: 'captured',
            },
          }).catch((err) => {
            console.error(`[WEBHOOK] Failed to persist payment ${paymentId}: ${err.message}`);
          });
        }
      }

      if (surpriseId) {
        const existingRows = await supaRest(
          `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=status,plan_id`
        ).catch(() => []);
        const nextStatus = existingRows?.[0]?.status === 'published' ? 'published' : 'draft';
        const effectivePlanId = normalizePlanId(order?.plan_id || existingRows?.[0]?.plan_id || 'basic');
        const plan = formatPlanForResponse(DEFAULT_PLAN_MAP[effectivePlanId]);
        const expiresAt = plan?.validity_days
          ? new Date(Date.now() + plan.validity_days * 86400_000).toISOString()
          : null;

        await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
          method: 'PATCH',
          body: {
            is_paid: true,
            plan_id: effectivePlanId,
            status: nextStatus,
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            ...(expiresAt ? { expires_at: expiresAt } : {}),
            updated_at: new Date().toISOString(),
          },
        }).catch((err) => {
          console.error(`[WEBHOOK] Failed to mark surprise ${surpriseId} paid: ${err.message}`);
        });
      }
    } else if (event.event === 'payment.failed' && orderId) {
      await supaRest(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'failed', updated_at: new Date().toISOString() },
      }).catch(() => {});
    } else if (event.event === 'refund.processed' && paymentId) {
      const payRows = await supaRest(
        `payments?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}&select=surprise_id,order_id`
      ).catch(() => []);
      const surpriseId = payRows?.[0]?.surprise_id || paymentEntity?.notes?.surpriseId || null;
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
      if (surpriseId) {
        await supaRest(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
          method: 'PATCH',
          body: { is_paid: false, status: 'unpublished', updated_at: new Date().toISOString() },
        }).catch(() => {});
      }
    }

    return send(200, { received: true });
  }

  return false;
}
