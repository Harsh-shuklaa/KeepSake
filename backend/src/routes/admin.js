import { AppError, fetchWithTimeout, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest, supaStorageDelete } from '../lib/supabaseAdmin.js';
import { requireAdmin } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { checkDatabaseHealth } from '../lib/dbHealth.js';
import {
  PRICE_LIMITS,
  formatPlanForResponse,
  isCanonicalPlanId,
  mergeCanonicalPlans,
  validateAdminPlanUpdate,
} from '../config/pricing.js';

export const validateCouponInput = (body = {}) => {
  const code = sanitizeText(body.code || '').toUpperCase();
  if (!code || !/^[A-Z0-9_-]{3,40}$/.test(code)) {
    throw new AppError(400, 'Coupon code must be 3-40 alphanumeric characters', 'VALIDATION_ERROR');
  }
  const discountType = String(body.discountType ?? body.discount_type ?? 'percentage').toLowerCase();
  if (discountType !== 'percentage' && discountType !== 'flat') {
    throw new AppError(400, 'discountType must be "percentage" or "flat"', 'VALIDATION_ERROR');
  }
  const discountValue = Number(body.discountValue ?? body.discount_value);
  if (!Number.isInteger(discountValue) || discountValue <= 0) {
    throw new AppError(400, 'discountValue must be a positive integer', 'VALIDATION_ERROR');
  }
  if (discountType === 'percentage' && discountValue > 100) {
    throw new AppError(400, 'Percentage discount cannot exceed 100%', 'VALIDATION_ERROR');
  }
  const minOrderPaise = Number(body.minOrderPaise ?? body.min_order_paise ?? 0);
  if (!Number.isInteger(minOrderPaise) || minOrderPaise < 0) {
    throw new AppError(400, 'minOrderPaise must be a non-negative integer', 'VALIDATION_ERROR');
  }
  const rawMaxUses = body.maxUses ?? body.max_uses ?? null;
  let maxUses = null;
  if (rawMaxUses !== null && rawMaxUses !== '') {
    maxUses = Number(rawMaxUses);
    if (!Number.isInteger(maxUses) || maxUses < 1) {
      throw new AppError(400, 'maxUses must be a positive integer or null', 'VALIDATION_ERROR');
    }
  }
  const rawExpiresAt = body.expiresAt ?? body.expires_at ?? null;
  let expiresAt = null;
  if (rawExpiresAt) {
    const dt = new Date(rawExpiresAt);
    if (Number.isNaN(dt.getTime())) {
      throw new AppError(400, 'Invalid expiresAt date', 'VALIDATION_ERROR');
    }
    expiresAt = dt.toISOString();
  }
  return {
    code,
    discount_type: discountType,
    discount_value: discountValue,
    min_order_paise: minOrderPaise,
    max_uses: maxUses,
    expires_at: expiresAt,
    is_active: body.isActive !== undefined ? Boolean(body.isActive) : body.is_active !== undefined ? Boolean(body.is_active) : true,
  };
};

export async function handleAdminRoutes(req, res, url, query, send) {
  if (!url.startsWith('/api/admin')) return false;

  // Enforce server-side admin verification on all /api/admin/* endpoints
  await requireAdmin(req);

  // 1. Platform Analytics & BI (prefers PostgreSQL RPC `get_admin_analytics` from migration 023)
  if (req.method === 'GET' && url === '/api/admin/analytics') {
    let rpcCounts = null;
    try {
      const rpcRes = await supaRest('rpc/get_admin_analytics', { method: 'POST', body: {} });
      if (rpcRes && typeof rpcRes === 'object' && !Array.isArray(rpcRes)) {
        rpcCounts = rpcRes;
      }
    } catch {
      rpcCounts = null;
    }

    if (rpcCounts) {
      const totalUsers = Number(rpcCounts.totalUsers || 0);
      const totalSurprises = Number(rpcCounts.totalSurprises || 0);
      const publishedSurprises = Number(rpcCounts.publishedSurprises || 0);
      const totalOrders = Number(rpcCounts.totalOrders || 0);
      const successfulPayments = Number(rpcCounts.successfulPayments || 0);
      const failedPayments = Number(rpcCounts.failedPayments || 0);
      const revenuePaise = Number(rpcCounts.revenuePaise || 0);
      const conversionRate =
        totalSurprises > 0 ? Number(((publishedSurprises / totalSurprises) * 100).toFixed(2)) : 0;
      const averageOrderValuePaise =
        successfulPayments > 0 ? Math.round(revenuePaise / successfulPayments) : 0;

      return send(200, {
        analytics: {
          totalUsers,
          totalSurprises,
          publishedSurprises,
          totalOrders,
          successfulPayments,
          failedPayments,
          revenuePaise,
          revenueInr: Number((revenuePaise / 100).toFixed(2)),
          conversionRatePercent: conversionRate,
          averageOrderValuePaise,
          popularOccasions: [],
          popularTemplates: [],
          orderStatusBreakdown: {},
          source: 'rpc',
        },
      });
    }

    // Fallback when migration 023 RPC is not yet deployed
    const [profiles, surprises, orders, payments, occasions, templates] = await Promise.all([
      supaRest('profiles?select=id'),
      supaRest('surprises?select=id,status,occasion_id,template_id,is_paid'),
      supaRest('orders?select=id,status,final_amount_paise'),
      supaRest('payments?select=id,status,amount_paise'),
      supaRest('occasions?select=id,name,slug'),
      supaRest('templates?select=id,name,slug'),
    ]);

    const totalUsers = profiles?.length || 0;
    const totalSurprises = surprises?.length || 0;
    const publishedSurprises = (surprises || []).filter((s) => s.status === 'published' || s.is_paid).length;
    const totalOrders = orders?.length || 0;

    const successfulPayments = (payments || []).filter((p) => p.status === 'captured');
    const failedPayments = (payments || []).filter((p) => p.status === 'failed');
    const revenuePaise = successfulPayments.reduce((sum, p) => sum + (p.amount_paise || 0), 0);

    const conversionRate = totalSurprises > 0 ? Number(((publishedSurprises / totalSurprises) * 100).toFixed(2)) : 0;
    const averageOrderValuePaise =
      successfulPayments.length > 0 ? Math.round(revenuePaise / successfulPayments.length) : 0;

    const occasionCounts = {};
    const templateCounts = {};
    for (const s of surprises || []) {
      if (s.occasion_id) occasionCounts[s.occasion_id] = (occasionCounts[s.occasion_id] || 0) + 1;
      if (s.template_id) templateCounts[s.template_id] = (templateCounts[s.template_id] || 0) + 1;
    }

    const occasionMap = Object.fromEntries((occasions || []).map((o) => [o.id, o.name]));
    const templateMap = Object.fromEntries((templates || []).map((t) => [t.id, t.name]));

    const popularOccasions = Object.entries(occasionCounts)
      .map(([id, count]) => ({ id, name: occasionMap[id] || id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const popularTemplates = Object.entries(templateCounts)
      .map(([id, count]) => ({ id, name: templateMap[id] || id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const orderStatusBreakdown = {};
    for (const o of orders || []) {
      const st = o.status || 'created';
      orderStatusBreakdown[st] = (orderStatusBreakdown[st] || 0) + 1;
    }

    return send(200, {
      analytics: {
        totalUsers,
        totalSurprises,
        publishedSurprises,
        totalOrders,
        successfulPayments: successfulPayments.length,
        failedPayments: failedPayments.length,
        revenuePaise,
        revenueInr: Number((revenuePaise / 100).toFixed(2)),
        conversionRatePercent: conversionRate,
        averageOrderValuePaise,
        popularOccasions,
        popularTemplates,
        orderStatusBreakdown,
      },
    });
  }

  // 1b. Database Health & Migration Sync Diagnostics (Admin-Only)
  if (req.method === 'GET' && url === '/api/admin/db-health') {
    const report = await checkDatabaseHealth();
    return send(200, report);
  }

  // 2. Occasion Management handled in occasions.js

  // 3. Template Management handled in templates.js

  // 4. Centralized Fixed Global Plan Management (Basic / Premium / Ultimate, ₹49–₹99)
  if (req.method === 'GET' && url === '/api/admin/plans') {
    const rows = await supaRest('plans?order=sort_order.asc&select=*').catch(() => []);
    return send(200, {
      plans: mergeCanonicalPlans(rows || [], { includeInactive: true }),
      limits: {
        minPricePaise: PRICE_LIMITS.MIN_PAISE,
        maxPricePaise: PRICE_LIMITS.MAX_PAISE,
        minPriceInr: PRICE_LIMITS.MIN_INR,
        maxPriceInr: PRICE_LIMITS.MAX_INR,
      },
    });
  }

  if (req.method === 'POST' && url === '/api/admin/plans') {
    throw new AppError(
      400,
      'This platform uses a fixed 3-plan global pricing system (Basic, Premium, Ultimate). Update existing plans instead.',
      'FIXED_PLAN_SYSTEM'
    );
  }

  if (req.method === 'PATCH' && url.startsWith('/api/admin/plans/')) {
    const id = String(url.split('/').pop() || '').toLowerCase();
    if (!isCanonicalPlanId(id)) {
      throw new AppError(400, 'Only Basic, Premium, and Ultimate plans can be modified', 'INVALID_PLAN');
    }
    const body = await readJsonBody(req);
    const patch = validateAdminPlanUpdate(body);
    const updated = await supaRest(`plans?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: patch,
    });
    return send(200, { plan: updated?.[0] ? formatPlanForResponse(updated[0]) : null });
  }

  // 5. Coupon Management
  if (req.method === 'GET' && url === '/api/admin/coupons') {
    const rows = await supaRest('coupons?order=created_at.desc&select=*');
    return send(200, { coupons: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/admin/coupons') {
    const body = await readJsonBody(req);
    const record = validateCouponInput(body);
    const created = await supaRest('coupons', {
      method: 'POST',
      prefer: 'return=representation',
      body: record,
    });
    return send(201, { coupon: created?.[0] || null });
  }

  if (req.method === 'PATCH' && url.startsWith('/api/admin/coupons/')) {
    const id = url.split('/').pop();
    const body = await readJsonBody(req);
    const updated = await supaRest(`coupons?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { is_active: Boolean(body.isActive ?? body.is_active) },
    });
    return send(200, { coupon: updated?.[0] || null });
  }

  if (req.method === 'DELETE' && url.startsWith('/api/admin/coupons/')) {
    const id = url.split('/').pop();
    await supaRest(`coupons?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    return send(200, { deleted: true });
  }

  // 6. Users, Orders, Payments, Surprises, Reviews (Paginated)
  const limit = Math.min(Number(query.get('limit') || 50), 200);
  const offset = Math.max(Number(query.get('offset') || 0), 0);

  if (req.method === 'GET' && url === '/api/admin/users') {
    const profileRows = await supaRest(
      `profiles?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`
    ).catch(() => []);

    // Also pull from Supabase Auth Admin API so users without a profiles row are never hidden
    let authUsers = [];
    if (env.supabaseUrl && env.supabaseServiceKey) {
      try {
        const page = Math.floor(offset / limit) + 1;
        const authRes = await fetchWithTimeout(
          `${env.supabaseUrl}/auth/v1/admin/users?page=${page}&per_page=${limit}`,
          {
            method: 'GET',
            headers: {
              apikey: env.supabaseServiceKey,
              Authorization: `Bearer ${env.supabaseServiceKey}`,
            },
          },
          env.requestTimeoutMs
        );
        if (authRes.ok) {
          const parsed = await authRes.json().catch(() => null);
          if (Array.isArray(parsed?.users)) authUsers = parsed.users;
        }
      } catch {
        // Fall back to profiles rows only
      }
    }

    if (authUsers.length === 0) {
      return send(200, { users: profileRows || [], total: (profileRows || []).length });
    }

    const profileById = new Map((profileRows || []).map((p) => [p.id, p]));
    const merged = authUsers.map((u) => {
      const p = profileById.get(u.id);
      return {
        id: u.id,
        email: p?.email || u.email || '',
        full_name: p?.full_name || u.user_metadata?.full_name || u.user_metadata?.name || '',
        avatar_url: p?.avatar_url || u.user_metadata?.avatar_url || u.user_metadata?.picture || null,
        phone: p?.phone || u.phone || null,
        created_at: p?.created_at || u.created_at,
        updated_at: p?.updated_at || u.updated_at || u.created_at,
        last_sign_in_at: u.last_sign_in_at || null,
        has_profile: Boolean(p),
      };
    });

    // Include any profile rows not returned in this auth page (safety)
    const seen = new Set(merged.map((m) => m.id));
    for (const p of profileRows || []) {
      if (!seen.has(p.id)) merged.push({ ...p, has_profile: true });
    }

    merged.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return send(200, { users: merged, total: merged.length });
  }
  if (req.method === 'GET' && url === '/api/admin/orders') {
    const rows = await supaRest(`orders?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`);
    return send(200, { orders: rows || [] });
  }
  if (req.method === 'GET' && url === '/api/admin/payments') {
    const rows = await supaRest(`payments?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`);
    return send(200, { payments: rows || [] });
  }
  if (req.method === 'POST' && /^\/api\/admin\/payments\/[^/]+\/refund$/.test(url)) {
    const paymentId = url.split('/')[4];
    if (!env.razorpayKeyId || !env.razorpayKeySecret) {
      throw new AppError(500, 'Razorpay keys missing in backend/.env', 'CONFIG_ERROR');
    }
    const rows = await supaRest(`payments?id=eq.${encodeURIComponent(paymentId)}&select=*`);
    const pay = rows?.[0];
    if (!pay) throw new AppError(404, 'Payment not found', 'NOT_FOUND');
    if (pay.status === 'refunded') throw new AppError(400, 'Payment already refunded', 'ALREADY_REFUNDED');

    const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');
    const rzpRes = await fetchWithTimeout(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(pay.razorpay_payment_id)}/refund`,
      {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: pay.amount_paise }),
      },
      env.requestTimeoutMs
    );
    const rzpData = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok) {
      throw new AppError(rzpRes.status, rzpData?.error?.description || 'Razorpay refund failed', 'RAZORPAY_ERROR');
    }
    await supaRest(`payments?id=eq.${encodeURIComponent(pay.id)}`, {
      method: 'PATCH',
      body: { status: 'refunded' },
    });
    if (pay.order_id) {
      await supaRest(`orders?id=eq.${encodeURIComponent(pay.order_id)}`, {
        method: 'PATCH',
        body: { status: 'refunded', updated_at: new Date().toISOString() },
      });
    }
    if (pay.surprise_id) {
      await supaRest(`surprises?id=eq.${encodeURIComponent(pay.surprise_id)}`, {
        method: 'PATCH',
        body: { is_paid: false, status: 'unpublished', updated_at: new Date().toISOString() },
      });
    }
    return send(200, { refunded: true, refund: rzpData });
  }
  if (req.method === 'GET' && url === '/api/admin/surprises') {
    const rows = await supaRest(`surprises?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`);
    return send(200, { surprises: rows || [] });
  }
  if (req.method === 'GET' && url === '/api/admin/reviews') {
    const rows = await supaRest(`reviews?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`);
    return send(200, { reviews: rows || [] });
  }
  if (req.method === 'PATCH' && url.startsWith('/api/admin/reviews/')) {
    const id = url.split('/').pop();
    const body = await readJsonBody(req);
    const updated = await supaRest(`reviews?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { is_approved: Boolean(body.isApproved) },
    });
    return send(200, { review: updated?.[0] || null });
  }

  if (req.method === 'GET' && url === '/api/admin/support') {
    const rows = await supaRest(`support_tickets?order=created_at.desc&limit=${limit}&offset=${offset}&select=*`).catch(() => []);
    return send(200, { tickets: rows || [] });
  }

  if (req.method === 'PATCH' && url.startsWith('/api/admin/support/')) {
    const id = url.split('/').pop();
    const body = await readJsonBody(req);
    const updated = await supaRest(`support_tickets?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.adminNotes !== undefined ? { admin_notes: body.adminNotes } : {}),
        updated_at: new Date().toISOString(),
      },
    });
    return send(200, { ticket: updated?.[0] || null });
  }

  // 7. Cleanup Abandoned Draft Assets (older than 7 days, not linked to any surprise)
  if (req.method === 'POST' && url === '/api/admin/storage/cleanup') {
    const cutoff = new Date(Date.now() - 7 * 86400_000).toISOString();
    const orphans = await supaRest(
      `surprise_assets?surprise_id=is.null&created_at=lt.${encodeURIComponent(cutoff)}&limit=100&select=*`
    );

    let deletedCount = 0;
    for (const asset of orphans || []) {
      await supaStorageDelete(asset.bucket, asset.object_path).catch(() => {});
      await supaRest(`surprise_assets?id=eq.${encodeURIComponent(asset.id)}`, { method: 'DELETE' }).catch(() => {});
      deletedCount += 1;
    }

    return send(200, { cleanedAssets: deletedCount });
  }

  return false;
}
