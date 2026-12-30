import { env } from '../config/env.js';
import {
  DEFAULT_PLAN_MAP,
  getPublicPricingPayload,
  normalizePlanId,
} from '../config/pricing.js';
import { resolveAuthoritativeTemplatePrice } from './payments.js';
import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const couponLimiter = rateLimit({ windowMs: 60_000, max: 15, namespace: 'coupon-validate' });
const isFounderCouponEnabled = () => Boolean(env.founderCouponCode && env.founderEmail);

export async function handleCatalogRoutes(req, res, url, query, send) {
  if (req.method === 'GET' && url === '/api/plans') {
    const rows = await supaRest('plans?order=sort_order.asc&select=*').catch(() => []);
    return send(200, getPublicPricingPayload(rows || []));
  }

  if (req.method === 'GET' && url === '/api/reviews') {
    const occasionId = query.get('occasionId');
    const filter = occasionId ? `&occasion_id=eq.${encodeURIComponent(occasionId)}` : '';
    const rows = await supaRest(`reviews?is_approved=eq.true${filter}&order=created_at.desc&limit=50&select=*`);
    return send(200, { reviews: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/reviews') {
    const user = await requireAuth(req);
    const body = await readJsonBody(req);
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError(400, 'Rating must be between 1 and 5', 'VALIDATION_ERROR');
    }
    const created = await supaRest('reviews', {
      method: 'POST',
      token: user.accessToken,
      prefer: 'return=representation',
      body: {
        user_id: user.id,
        surprise_id: body.surpriseId || null,
        occasion_id: body.occasionId || null,
        rating,
        comment: sanitizeText(body.comment || ''),
      },
    });
    return send(201, { review: created?.[0] || null });
  }

  if (req.method === 'GET' && url === '/api/wishlists') {
    const user = await requireAuth(req);
    const rows = await supaRest(`wishlists?user_id=eq.${encodeURIComponent(user.id)}&select=*,templates(id,name,slug,tier,price_paise,description,thumbnail_url)`, {
      token: user.accessToken,
    });
    return send(200, { wishlists: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/wishlists') {
    const user = await requireAuth(req);
    const body = await readJsonBody(req);
    if (!body.templateId) throw new AppError(400, 'templateId is required', 'VALIDATION_ERROR');
    const created = await supaRest('wishlists', {
      method: 'POST',
      token: user.accessToken,
      prefer: 'resolution=merge-duplicates,return=representation',
      body: {
        user_id: user.id,
        template_id: body.templateId,
        occasion_id: body.occasionId || null,
      },
    });
    return send(201, { item: created?.[0] || null });
  }

  if (req.method === 'DELETE' && url.startsWith('/api/wishlists/')) {
    const user = await requireAuth(req);
    const templateId = url.split('/').pop();
    await supaRest(
      `wishlists?user_id=eq.${encodeURIComponent(user.id)}&template_id=eq.${encodeURIComponent(templateId)}`,
      { method: 'DELETE', token: user.accessToken }
    );
    return send(200, { removed: true });
  }

  if (req.method === 'POST' && url === '/api/coupons/validate') {
    couponLimiter(req);
    const body = await readJsonBody(req);
    const code = sanitizeText(body.code).toUpperCase();
    const templateId = body.templateId ? sanitizeText(body.templateId) : null;
    const templateSlug = body.templateSlug ? sanitizeText(body.templateSlug) : null;
    const planId = normalizePlanId(body.planId || 'basic', { strict: true });
    if (!code) throw new AppError(400, 'Coupon code is required', 'VALIDATION_ERROR');

    // Resolve authoritative template price when templateId or templateSlug is supplied
    const tplAuth =
      templateId || templateSlug
        ? await resolveAuthoritativeTemplatePrice({ templateId, templateSlug })
        : null;

    if (isFounderCouponEnabled() && code === env.founderCouponCode) {
      const user = await optionalAuth(req);
      const email = String(user?.email || '').trim().toLowerCase();
      if (!email || email !== env.founderEmail) {
        throw new AppError(403, 'This coupon is restricted to an authorized account.', 'COUPON_RESTRICTED');
      }
      const plans = tplAuth ? [] : await supaRest(`plans?id=eq.${encodeURIComponent(planId)}&select=*`).catch(() => []);
      const plan = plans?.[0] || DEFAULT_PLAN_MAP[planId];
      if (!tplAuth && !plan) throw new AppError(404, 'Plan not found', 'NOT_FOUND');
      const grossAmountPaise = tplAuth ? tplAuth.pricePaise : plan.price_paise;
      return send(200, {
        valid: true,
        code: env.founderCouponCode,
        planId: tplAuth ? tplAuth.planId : planId,
        templateSlug: tplAuth?.templateSlug || templateSlug || null,
        grossAmountPaise,
        discountPaise: grossAmountPaise,
        finalAmountPaise: 0,
        lifetimeFree: true,
      });
    }

    const [coupons, plans] = await Promise.all([
      supaRest(`coupons?code=eq.${encodeURIComponent(code)}&is_active=eq.true&select=*`).catch(() => []),
      tplAuth ? Promise.resolve([]) : supaRest(`plans?id=eq.${encodeURIComponent(planId)}&select=*`).catch(() => []),
    ]);

    const coupon = coupons?.[0];
    const dbPlan = plans?.[0];
    if (!tplAuth && dbPlan && dbPlan.is_active === false) {
      throw new AppError(400, 'Selected plan is currently inactive', 'PLAN_INACTIVE');
    }
    const plan = dbPlan || DEFAULT_PLAN_MAP[planId];
    if (!coupon) throw new AppError(404, 'Invalid or inactive coupon code', 'INVALID_COUPON');
    if (!tplAuth && !plan) throw new AppError(404, 'Plan not found', 'NOT_FOUND');

    const grossAmountPaise = tplAuth ? tplAuth.pricePaise : plan.price_paise;

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      throw new AppError(400, 'Coupon has expired', 'COUPON_EXPIRED');
    }
    if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
      throw new AppError(400, 'Coupon usage limit reached', 'COUPON_EXHAUSTED');
    }
    if (grossAmountPaise < coupon.min_order_paise) {
      throw new AppError(400, 'Order amount does not meet minimum for this coupon', 'MIN_ORDER_NOT_MET');
    }

    const discountPaise =
      coupon.discount_type === 'percentage'
        ? Math.floor((grossAmountPaise * coupon.discount_value) / 100)
        : Math.min(coupon.discount_value, grossAmountPaise);

    return send(200, {
      valid: true,
      code: coupon.code,
      planId: tplAuth ? tplAuth.planId : planId,
      templateSlug: tplAuth?.templateSlug || templateSlug || null,
      grossAmountPaise,
      discountPaise,
      finalAmountPaise: Math.max(0, grossAmountPaise - discountPaise),
    });
  }

  if (req.method === 'GET' && url === '/api/support/tickets') {
    const user = await requireAuth(req);
    const rows = await supaRest(`support_tickets?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&select=*`, {
      token: user.accessToken,
    }).catch(() => []);
    return send(200, { tickets: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/support/tickets') {
    const user = await requireAuth(req);
    const body = await readJsonBody(req);
    const subject = sanitizeText(body.subject);
    const message = sanitizeText(body.message);
    if (!subject || !message) {
      throw new AppError(400, 'Subject and message are required', 'VALIDATION_ERROR');
    }
    const created = await supaRest('support_tickets', {
      method: 'POST',
      token: user.accessToken,
      prefer: 'return=representation',
      body: {
        user_id: user.id,
        email: user.email || sanitizeText(body.email || ''),
        subject,
        category: sanitizeText(body.category || 'general'),
        message,
        status: 'open',
      },
    });
    return send(201, { ticket: created?.[0] || null });
  }

  return false;
}
