import crypto from 'crypto';
import { env } from '../config/env.js';
import {
  DEFAULT_PLAN_MAP,
  formatPlanForResponse,
  getTemplatePlanAvailability,
  isTemplateAvailable,
  normalizePlanId,
} from '../config/pricing.js';
import { getAllCatalogTemplates } from '../lib/templateCatalog.js';
import { AppError, fetchWithTimeout, readJsonBody, readRawBody, sanitizeText } from '../lib/errors.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import { assertSurpriseOwnerOrGuest, extractGuestSessionId } from '../lib/surpriseAccess.js';
import { optionalAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const createOrderLimiter = rateLimit({ windowMs: 60_000, max: 10, namespace: 'create-order' });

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

const isUniqueViolation = (err) => {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '23505' || err?.status === 409 || msg.includes('duplicate key') || msg.includes('unique constraint');
};

export const verifyPaymentBinding = ({
  order,
  existingPayment = null,
  surpriseId,
  razorpayOrderId,
}) => {
  if (!order) {
    throw new AppError(404, 'Order record not found for verification', 'ORDER_NOT_FOUND');
  }
  if (order.surprise_id && String(order.surprise_id) !== String(surpriseId)) {
    throw new AppError(409, 'Order does not match this surprise', 'ORDER_MISMATCH');
  }
  if (order.razorpay_order_id && String(order.razorpay_order_id) !== String(razorpayOrderId)) {
    throw new AppError(409, 'Order ID mismatch', 'ORDER_MISMATCH');
  }
  if (existingPayment) {
    if (existingPayment.surprise_id && String(existingPayment.surprise_id) !== String(surpriseId)) {
      throw new AppError(409, 'This payment has already been used for another surprise', 'ORDER_MISMATCH');
    }
    if (
      existingPayment.razorpay_order_id &&
      String(existingPayment.razorpay_order_id) !== String(razorpayOrderId)
    ) {
      throw new AppError(409, 'This payment does not belong to the specified order', 'ORDER_MISMATCH');
    }
  }
  return true;
};

const isFounderCouponEnabled = () => Boolean(env.founderCouponCode && env.founderEmail);

const derivePlanIdFromPrice = (pricePaise, tpl = null) => {
  const num = Number(pricePaise || 0);
  if (num >= 9900) return 'ultimate';
  if (num >= 7900) return 'premium';
  if (tpl?.tier) return normalizePlanId(tpl.tier);
  return 'basic';
};

/**
 * Single source of truth for template pricing & availability.
 * Queries the database `templates` table first (falling back to the local catalog
 * only when the DB is unavailable), validates availability, and returns the exact
 * authoritative price in paise.
 */
export const resolveAuthoritativeTemplatePrice = async ({
  templateId = null,
  templateSlug = null,
  supaRestFn = supaRest,
} = {}) => {
  let dbTpl = null;
  const isUuid = (val) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || ''));

  if (templateId && isUuid(templateId)) {
    const rows = await supaRestFn(
      `templates?id=eq.${encodeURIComponent(templateId)}&select=*`
    ).catch(() => []);
    dbTpl = Array.isArray(rows) ? rows[0] || null : null;
  }

  if (!dbTpl && templateSlug) {
    const rows = await supaRestFn(
      `templates?slug=eq.${encodeURIComponent(templateSlug)}&select=*`
    ).catch(() => []);
    dbTpl = Array.isArray(rows) ? rows[0] || null : null;
  }

  const catalogTpl =
    getAllCatalogTemplates().find(
      (t) =>
        (templateSlug && (t.slug === templateSlug || t.id === templateSlug)) ||
        (templateId && (t.id === templateId || t.slug === templateId)) ||
        (dbTpl?.slug && t.slug === dbTpl.slug)
    ) || null;

  const tpl = dbTpl || catalogTpl;
  if (!tpl) {
    return null;
  }

  if (!isTemplateAvailable(tpl)) {
    throw new AppError(
      400,
      'This template is coming soon and cannot be purchased yet.',
      'TEMPLATE_UNAVAILABLE'
    );
  }

  const rawPrice = Number(tpl.price_paise);
  const pricePaise =
    Number.isFinite(rawPrice) && rawPrice > 0
      ? Math.round(rawPrice)
      : getTemplatePlanAvailability(tpl).startingPricePaise;

  const planId = derivePlanIdFromPrice(pricePaise, tpl);
  const plan = formatPlanForResponse(DEFAULT_PLAN_MAP[planId]);

  return {
    template: tpl,
    templateId: dbTpl?.id || tpl.id || null,
    templateSlug: tpl.slug || templateSlug || null,
    templateName: tpl.name || tpl.slug || 'Custom Template',
    pricePaise,
    planId,
    plan,
    source: dbTpl ? 'database' : 'catalog',
  };
};

const applyCouponToAmount = async ({ grossAmount, couponCode, userEmail = null }) => {
  let discountPaise = 0;
  let couponId = null;
  let isLifetimeFree = false;

  if (couponCode) {
    const code = sanitizeText(couponCode).toUpperCase();
    if (isFounderCouponEnabled() && code === env.founderCouponCode) {
      const normalizedEmail = String(userEmail || '').trim().toLowerCase();
      if (!normalizedEmail || normalizedEmail !== env.founderEmail) {
        throw new AppError(403, 'This coupon is restricted to an authorized account.', 'COUPON_RESTRICTED');
      }
      isLifetimeFree = true;
      discountPaise = grossAmount;
      return {
        couponId: null,
        discountPaise,
        finalAmount: 0,
        isLifetimeFree,
      };
    }

    const coupons = await supaRest(
      `coupons?code=eq.${encodeURIComponent(code)}&is_active=eq.true&select=*`
    ).catch(() => []);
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
    couponId,
    discountPaise,
    finalAmount: Math.max(0, grossAmount - discountPaise),
    isLifetimeFree,
  };
};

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

  const couponResult = await applyCouponToAmount({ grossAmount, couponCode, userEmail });
  return {
    plan,
    planId,
    grossAmount,
    ...couponResult,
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
    createOrderLimiter(req);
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

    const surpriseRows = await supaRest(
      `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,slug,user_id,is_paid,status,title,config,plan_id,template_id`
    );
    const surprise = surpriseRows?.[0];
    if (!surprise) {
      throw new AppError(404, 'Surprise draft not found', 'NOT_FOUND');
    }
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    // Authoritative template-based pricing (DB price is the single source of truth).
    const tplSlug = surprise.config?.templateSlug || null;
    const tplAuth = await resolveAuthoritativeTemplatePrice({
      templateId: surprise.template_id || null,
      templateSlug: tplSlug,
    });

    let plan;
    let planId;
    let couponId;
    let grossAmount;
    let discountPaise;
    let finalAmount;
    let isLifetimeFree;
    let templateName;

    if (tplAuth) {
      grossAmount = tplAuth.pricePaise;
      planId = tplAuth.planId;
      plan = tplAuth.plan;
      templateName = tplAuth.templateName;
      const couponRes = await applyCouponToAmount({
        grossAmount,
        couponCode,
        userEmail: user?.email || null,
      });
      couponId = couponRes.couponId;
      discountPaise = couponRes.discountPaise;
      finalAmount = couponRes.finalAmount;
      isLifetimeFree = couponRes.isLifetimeFree;
    } else {
      const legacyRes = await resolvePlanAndAmount(rawPlanId, couponCode, user?.email || null);
      plan = legacyRes.plan;
      planId = legacyRes.planId;
      couponId = legacyRes.couponId;
      grossAmount = legacyRes.grossAmount;
      discountPaise = legacyRes.discountPaise;
      finalAmount = legacyRes.finalAmount;
      isLifetimeFree = legacyRes.isLifetimeFree;
      templateName = surprise.config?.templateName || tplSlug || surprise.title || 'Custom Template';
    }

    // Never trust any price/amount sent by the frontend — reject tampered amounts immediately.
    const clientSentAmount =
      body.amount ?? body.amountPaise ?? body.pricePaise ?? body.finalAmountPaise ?? null;
    if (clientSentAmount !== null && clientSentAmount !== undefined) {
      const parsedClient = Number(clientSentAmount);
      if (!Number.isFinite(parsedClient) || Math.round(parsedClient) !== finalAmount) {
        throw new AppError(
          400,
          'Submitted amount does not match the authoritative template price.',
          'PRICE_MISMATCH',
          { expectedAmountPaise: finalAmount }
        );
      }
    }

    const occasion = surprise.config?.occasion || 'surprise';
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

    const rzpRes = await fetchWithTimeout(
      'https://api.razorpay.com/v1/orders',
      {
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
      },
      env.requestTimeoutMs
    );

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

    // Fetch authoritative order record (NEVER swallow DB lookup failures)
    let orders;
    try {
      orders = await supaRest(
        `orders?razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&select=*`
      );
    } catch (err) {
      console.error(`[PAYMENT] Failed to fetch order ${razorpay_order_id}: ${err.message}`);
      throw new AppError(502, 'Could not verify order state. Please retry shortly.', 'ORDER_LOOKUP_FAILED');
    }
    const order = Array.isArray(orders) ? orders[0] : null;
    verifyPaymentBinding({
      order,
      surpriseId,
      razorpayOrderId: razorpay_order_id,
    });

    const effectivePlanId = normalizePlanId(order.plan_id || surprise?.plan_id || 'basic');
    const plans = await supaRest(`plans?id=eq.${encodeURIComponent(effectivePlanId)}&select=*`).catch(() => []);
    const plan = formatPlanForResponse(plans?.[0] || DEFAULT_PLAN_MAP[effectivePlanId]);
    const amountPaise = Number(order.final_amount_paise);
    const currency = order.currency || 'INR';
    const occasion = surprise?.config?.occasion || 'surprise';
    const templateName = surprise?.config?.templateName || surprise?.config?.templateSlug || surprise?.title || 'Custom Template';
    const currentStatus = surprise?.status === 'published' ? 'published' : 'draft';

    // Idempotency check bound to BOTH payment ID and surprise ID
    let existingPayRows;
    try {
      existingPayRows = await supaRest(
        `payments?razorpay_payment_id=eq.${encodeURIComponent(razorpay_payment_id)}&select=id,status,amount_paise,currency,surprise_id,razorpay_order_id`
      );
    } catch (err) {
      console.error(`[PAYMENT] Failed to check existing payment ${razorpay_payment_id}: ${err.message}`);
      throw new AppError(502, 'Could not verify payment state. Please retry shortly.', 'PAYMENT_LOOKUP_FAILED');
    }
    const existingPay = Array.isArray(existingPayRows) ? existingPayRows[0] : null;
    if (existingPay) {
      verifyPaymentBinding({
        order,
        existingPayment: existingPay,
        surpriseId,
        razorpayOrderId: razorpay_order_id,
      });
      if (existingPay.status === 'captured') {
        return send(200, {
          verified: true,
          idempotent: true,
          surpriseId,
          transactionId: razorpay_payment_id,
          orderId: razorpay_order_id,
          amountPaise: existingPay.amount_paise ?? amountPaise,
          currency: existingPay.currency || currency,
          planId: effectivePlanId,
          planName: plan.name,
          occasion,
          templateName,
          status: currentStatus,
          slug: surprise?.slug || surpriseId,
        });
      }
    }

    const expiresAt = plan?.validity_days
      ? new Date(Date.now() + plan.validity_days * 86400_000).toISOString()
      : null;

    // Insert payment record FIRST (unique constraint on razorpay_payment_id guards concurrency)
    try {
      await supaRest('payments', {
        method: 'POST',
        body: {
          order_id: order.id,
          user_id: user?.id || order.user_id || null,
          surprise_id: surpriseId,
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          amount_paise: amountPaise,
          currency,
          status: 'captured',
        },
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        // Re-fetch to verify ownership binding on concurrent race
        const raceRows = await supaRest(
          `payments?razorpay_payment_id=eq.${encodeURIComponent(razorpay_payment_id)}&select=id,status,amount_paise,currency,surprise_id,razorpay_order_id`
        );
        const racePay = Array.isArray(raceRows) ? raceRows[0] : null;
        verifyPaymentBinding({
          order,
          existingPayment: racePay,
          surpriseId,
          razorpayOrderId: razorpay_order_id,
        });
        return send(200, {
          verified: true,
          idempotent: true,
          surpriseId,
          transactionId: razorpay_payment_id,
          orderId: razorpay_order_id,
          amountPaise: racePay?.amount_paise ?? amountPaise,
          currency: racePay?.currency || currency,
          planId: effectivePlanId,
          planName: plan.name,
          occasion,
          templateName,
          status: currentStatus,
          slug: surprise?.slug || surpriseId,
        });
      }
      console.error(`[PAYMENT] Failed to persist payment ${razorpay_payment_id}: ${err.message}`);
      throw new AppError(502, 'Could not record payment. Please contact support with your payment ID.', 'PAYMENT_PERSIST_ERROR');
    }

    // Update order & increment coupon usage atomically
    await supaRest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
      method: 'PATCH',
      body: { status: 'paid', updated_at: new Date().toISOString() },
    });
    if (order.coupon_id) {
      await incrementCouponUsageAtomic(order.coupon_id).catch((err) => {
        console.error(`[PAYMENT] Coupon usage increment error: ${err.message}`);
      });
    }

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
      currency,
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
      `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=id,slug,user_id,status,is_paid,title,config,plan_id,template_id,razorpay_order_id,razorpay_payment_id,updated_at`
    );
    const surprise = rows?.[0];
    assertSurpriseOwnerOrGuest(surprise, user, guestSessionId);

    const tplAuth = await resolveAuthoritativeTemplatePrice({
      templateId: surprise.template_id || null,
      templateSlug: surprise.config?.templateSlug || null,
    }).catch(() => null);

    const effectivePlanId = tplAuth?.planId || normalizePlanId(surprise.plan_id || 'basic');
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
      amountPaise: payment?.amount_paise ?? tplAuth?.pricePaise ?? plan.price_paise ?? 0,
      currency: payment?.currency || 'INR',
      planId: effectivePlanId,
      planName: plan.name,
      occasion: surprise.config?.occasion || 'surprise',
      templateName: tplAuth?.templateName || surprise.config?.templateName || surprise.config?.templateSlug || surprise.title || 'Custom Template',
      updatedAt: surprise.updated_at,
    });
  }

  // 3. Razorpay Webhook Handler (Atomic Idempotency, Signature Verified, Retry-Safe)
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

    let event;
    try {
      event = JSON.parse(rawBody);
    } catch {
      throw new AppError(400, 'Invalid JSON webhook payload', 'INVALID_JSON');
    }

    const result = await processWebhookEvent({ event, eventId, supaRestFn: supaRest });
    return send(result.status || 200, result.body);
  }

  return false;
}

/**
 * Atomically records and processes a verified Razorpay webhook event.
 * - Uses insert-first on `webhook_events` so concurrent identical deliveries collide on PK (23505).
 * - Never swallows DB errors during processing: releases the lock row on failure so Razorpay retries (5xx).
 */
export async function processWebhookEvent({ event, eventId = null, supaRestFn = supaRest }) {
  let claimedEvent = false;

  if (eventId) {
    try {
      await supaRestFn('webhook_events', {
        method: 'POST',
        body: { event_id: eventId, event_type: event?.event || 'unknown', payload: event || {} },
      });
      claimedEvent = true;
    } catch (err) {
      if (isUniqueViolation(err)) {
        return { status: 200, body: { received: true, duplicate: true } };
      }
      console.error(`[WEBHOOK] Failed to record event ${eventId}: ${err.message}`);
      throw new AppError(500, 'Failed to record webhook event', 'WEBHOOK_DB_ERROR');
    }
  }

  const releaseClaimBestEffort = async () => {
    if (!claimedEvent || !eventId) return;
    await supaRestFn(`webhook_events?event_id=eq.${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  try {
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (event?.event === 'payment.captured' && orderId) {
      const orderRows = await supaRestFn(
        `orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}&select=id,user_id,surprise_id,plan_id,final_amount_paise,currency`
      );
      const order = Array.isArray(orderRows) ? orderRows[0] : null;

      if (
        order &&
        Number.isFinite(Number(paymentEntity?.amount)) &&
        Number(paymentEntity.amount) !== Number(order.final_amount_paise)
      ) {
        console.error(
          `[WEBHOOK] Amount mismatch for order ${orderId}: expected ${order.final_amount_paise}, got ${paymentEntity.amount}`
        );
        return { status: 400, body: { error: 'Payment amount mismatch', code: 'AMOUNT_MISMATCH' } };
      }

      if (
        order &&
        paymentEntity?.currency &&
        order.currency &&
        String(paymentEntity.currency).toUpperCase() !== String(order.currency).toUpperCase()
      ) {
        return { status: 400, body: { error: 'Payment currency mismatch', code: 'CURRENCY_MISMATCH' } };
      }

      await supaRestFn(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'paid', updated_at: new Date().toISOString() },
      });

      const surpriseId = order?.surprise_id || paymentEntity?.notes?.surpriseId;
      if (paymentId) {
        try {
          await supaRestFn('payments', {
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
          });
        } catch (err) {
          if (!isUniqueViolation(err)) {
            throw err;
          }
        }
      }

      if (surpriseId) {
        const existingRows = await supaRestFn(
          `surprises?id=eq.${encodeURIComponent(surpriseId)}&select=status,plan_id`
        );
        const existingRow = Array.isArray(existingRows) ? existingRows[0] : null;
        const nextStatus = existingRow?.status === 'published' ? 'published' : 'draft';
        const effectivePlanId = normalizePlanId(order?.plan_id || existingRow?.plan_id || 'basic');
        const plan = formatPlanForResponse(DEFAULT_PLAN_MAP[effectivePlanId]);
        const expiresAt = plan?.validity_days
          ? new Date(Date.now() + plan.validity_days * 86400_000).toISOString()
          : null;

        await supaRestFn(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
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
        });
      }
    } else if (event?.event === 'payment.failed' && orderId) {
      await supaRestFn(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: { status: 'failed', updated_at: new Date().toISOString() },
      });
    } else if (event?.event === 'refund.processed' && paymentId) {
      const payRows = await supaRestFn(
        `payments?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}&select=surprise_id,order_id`
      );
      const payRow = Array.isArray(payRows) ? payRows[0] : null;
      const surpriseId = payRow?.surprise_id || paymentEntity?.notes?.surpriseId || null;

      await supaRestFn(`payments?razorpay_payment_id=eq.${encodeURIComponent(paymentId)}`, {
        method: 'PATCH',
        body: { status: 'refunded' },
      });
      if (orderId) {
        await supaRestFn(`orders?razorpay_order_id=eq.${encodeURIComponent(orderId)}`, {
          method: 'PATCH',
          body: { status: 'refunded', updated_at: new Date().toISOString() },
        });
      } else if (payRow?.order_id) {
        await supaRestFn(`orders?id=eq.${encodeURIComponent(payRow.order_id)}`, {
          method: 'PATCH',
          body: { status: 'refunded', updated_at: new Date().toISOString() },
        });
      }
      if (surpriseId) {
        await supaRestFn(`surprises?id=eq.${encodeURIComponent(surpriseId)}`, {
          method: 'PATCH',
          body: { is_paid: false, status: 'unpublished', updated_at: new Date().toISOString() },
        });
      }
    }

    return { status: 200, body: { received: true } };
  } catch (err) {
    await releaseClaimBestEffort();
    console.error(`[WEBHOOK] Processing failed for event ${eventId || event?.event}: ${err.message}`);
    throw new AppError(500, 'Webhook processing failed; please retry', 'WEBHOOK_PROCESSING_FAILED');
  }
}
