import { env } from '../config/env.js';
import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaAuthRequest, supaRest } from '../lib/supabaseAdmin.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { validateEmail } from '../validators/schemas.js';
import { mergeCanonicalPlans, normalizePlanId } from '../config/pricing.js';
import { getAllCatalogTemplates } from '../lib/templateCatalog.js';
import { isSurpriseExpired } from '../lib/surpriseTracking.js';

export function enrichDashboardSurprises({
  rawSurprises = [],
  orders = [],
  payments = [],
  dbPlans = [],
  catalogTemplates = getAllCatalogTemplates(),
  nowMs = Date.now(),
} = {}) {
  const plans = mergeCanonicalPlans(dbPlans, { includeInactive: true });
  const planMap = Object.fromEntries(plans.map((p) => [p.id, p]));
  const tplBySlug = new Map();
  for (const t of catalogTemplates || []) {
    if (t?.slug) tplBySlug.set(t.slug, t);
    if (t?.id) tplBySlug.set(t.id, t);
  }

  // Index most recent captured payment and paid order per surprise_id
  const paidPaymentBySurprise = new Map();
  for (const p of payments || []) {
    if (!p?.surprise_id || p.status !== 'captured') continue;
    if (!paidPaymentBySurprise.has(p.surprise_id)) {
      paidPaymentBySurprise.set(p.surprise_id, p);
    }
  }
  const paidOrderBySurprise = new Map();
  for (const o of orders || []) {
    if (!o?.surprise_id || o.status !== 'paid') continue;
    if (!paidOrderBySurprise.has(o.surprise_id)) {
      paidOrderBySurprise.set(o.surprise_id, o);
    }
  }

  return (rawSurprises || []).map((s) => {
    const normalizedPlanId = normalizePlanId(s.plan_id || 'basic');
    const plan = planMap[normalizedPlanId] || planMap.basic;
    const editCount = Math.max(0, Number(s.edit_count || 0));
    const maxEdits = Number.isFinite(Number(plan?.max_edits)) ? Number(plan.max_edits) : 3;
    const remainingEdits = Math.max(0, maxEdits - editCount);
    const viewCount = Math.max(0, Number(s.view_count || 0));
    const cfg = s.config && typeof s.config === 'object' ? s.config : {};
    const templateSlug = cfg.templateSlug || cfg.templateLayout || cfg.layout || null;
    const catalogTpl = templateSlug ? tplBySlug.get(templateSlug) : null;

    const payment = paidPaymentBySurprise.get(s.id) || null;
    const order = paidOrderBySurprise.get(s.id) || null;
    const hasHistoricalAmount =
      payment && Number.isFinite(Number(payment.amount_paise))
        ? true
        : order && Number.isFinite(Number(order.final_amount_paise));
    const paidAmountPaise = payment && Number.isFinite(Number(payment.amount_paise))
      ? Number(payment.amount_paise)
      : order && Number.isFinite(Number(order.final_amount_paise))
      ? Number(order.final_amount_paise)
      : null;

    return {
      ...s,
      edit_count: editCount,
      max_edits: maxEdits,
      remaining_edits: remainingEdits,
      validity_days: plan?.validity_days ?? null,
      view_count: viewCount,
      first_opened_at: s.first_opened_at || null,
      last_opened_at: s.last_opened_at || null,
      is_opened: viewCount > 0 || Boolean(s.first_opened_at),
      is_expired: isSurpriseExpired(s.expires_at, nowMs),
      occasion: cfg.occasion || null,
      template_slug: templateSlug,
      template_name: cfg.templateName || catalogTpl?.name || null,
      paid_amount_paise: hasHistoricalAmount ? paidAmountPaise : null,
      paid_currency: payment?.currency || order?.currency || 'INR',
      purchased_at: payment?.created_at || order?.created_at || (s.is_paid ? s.created_at : null),
    };
  });
}

const otpSendLimiter = rateLimit({ windowMs: 15 * 60_000, max: 5, namespace: 'auth-otp-send' });
const otpVerifyLimiter = rateLimit({ windowMs: 15 * 60_000, max: 10, namespace: 'auth-otp-verify' });
const loginLimiter = rateLimit({ windowMs: 60_000, max: 15, namespace: 'auth-login' });
const registerLimiter = rateLimit({ windowMs: 15 * 60_000, max: 10, namespace: 'auth-register' });

export async function handleAuthRoutes(req, res, url, send) {
  if (req.method === 'POST' && url === '/api/auth/otp/send') {
    otpSendLimiter(req);
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    const fullName = sanitizeText(body.fullName || body.full_name || '');

    await supaAuthRequest('otp', {
      method: 'POST',
      body: {
        email,
        create_user: true,
        ...(fullName ? { data: { full_name: fullName } } : {}),
      },
    });

    return send(200, {
      sent: true,
      message: 'We sent a 6-digit verification code to your email.',
    });
  }

  if (req.method === 'POST' && url === '/api/auth/otp/verify') {
    otpVerifyLimiter(req);
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    const token = String(body.token || body.otp || '').replace(/\s+/g, '');

    if (!token || token.length < 6) {
      throw new AppError(400, 'Please enter a valid 6-digit code', 'VALIDATION_ERROR');
    }

    const authData = await supaAuthRequest('verify', {
      method: 'POST',
      body: {
        type: 'email',
        email,
        token,
      },
    });

    if (authData?.user?.id) {
      const fullName =
        sanitizeText(body.fullName || body.full_name || '') ||
        authData.user.user_metadata?.full_name ||
        '';
      await supaRest('profiles', {
        method: 'POST',
        token: authData.access_token || null,
        prefer: 'resolution=merge-duplicates,return=representation',
        body: {
          id: authData.user.id,
          email,
          ...(fullName ? { full_name: fullName } : {}),
        },
      }).catch(() => {});
    }

    return send(200, {
      accessToken: authData.access_token,
      refreshToken: authData.refresh_token,
      expiresIn: authData.expires_in,
      user: authData.user,
    });
  }

  if (req.method === 'GET' && url.startsWith('/api/auth/oauth/google')) {
    if (!env.supabaseUrl) {
      throw new AppError(500, 'Supabase URL is not configured', 'CONFIG_ERROR');
    }
    const parsed = new URL(req.url, 'http://localhost');
    const redirectTo = parsed.searchParams.get('redirect_to') || env.siteUrl || '';
    const params = new URLSearchParams({ provider: 'google' });
    if (redirectTo) params.set('redirect_to', redirectTo);
    return send(200, {
      url: `${env.supabaseUrl}/auth/v1/authorize?${params.toString()}`,
    });
  }

  if (req.method === 'POST' && url === '/api/auth/register') {
    registerLimiter(req);
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    const password = String(body.password || '');
    const fullName = sanitizeText(body.fullName || body.full_name || '');

    if (password.length < 6) {
      throw new AppError(400, 'Password must be at least 6 characters', 'VALIDATION_ERROR');
    }

    const authData = await supaAuthRequest('signup', {
      method: 'POST',
      body: { email, password, data: { full_name: fullName } },
    });

    if (authData?.user?.id) {
      await supaRest('profiles', {
        method: 'POST',
        token: authData.session?.access_token || null,
        prefer: 'resolution=merge-duplicates,return=representation',
        body: { id: authData.user.id, email, full_name: fullName },
      }).catch(() => {});
    }

    return send(201, {
      user: authData.user,
      session: authData.session || null,
      message: authData.session ? 'Registered successfully' : 'Check email to confirm account',
    });
  }

  if (req.method === 'POST' && url === '/api/auth/login') {
    loginLimiter(req);
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    const password = String(body.password || '');
    if (!password) throw new AppError(400, 'Password is required', 'VALIDATION_ERROR');

    const authData = await supaAuthRequest('token?grant_type=password', {
      method: 'POST',
      body: { email, password },
    });

    return send(200, {
      accessToken: authData.access_token,
      refreshToken: authData.refresh_token,
      expiresIn: authData.expires_in,
      user: authData.user,
    });
  }

  if (req.method === 'POST' && url === '/api/auth/logout') {
    const user = await requireAuth(req);
    await supaAuthRequest('logout', {
      method: 'POST',
      token: user.accessToken,
    }).catch(() => {});
    return send(200, { ok: true, message: 'Signed out successfully.' });
  }

  if (req.method === 'POST' && url === '/api/auth/refresh') {
    const body = await readJsonBody(req);
    const refreshToken = String(body.refreshToken || body.refresh_token || '').trim();
    if (!refreshToken) throw new AppError(400, 'refreshToken is required', 'VALIDATION_ERROR');

    const authData = await supaAuthRequest('token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });

    return send(200, {
      accessToken: authData.access_token,
      refreshToken: authData.refresh_token,
      expiresIn: authData.expires_in,
      user: authData.user,
    });
  }

  if (req.method === 'POST' && url === '/api/auth/forgot-password') {
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    await supaAuthRequest('recover', {
      method: 'POST',
      body: { email },
    });
    return send(200, { sent: true, message: 'If an account exists for this email, a password reset link has been sent.' });
  }

  if (req.method === 'POST' && url === '/api/auth/resend-verification') {
    const body = await readJsonBody(req);
    const email = validateEmail(body.email);
    await supaAuthRequest('resend', {
      method: 'POST',
      body: { type: 'signup', email },
    });
    return send(200, { sent: true, message: 'Confirmation email resent.' });
  }

  if (req.method === 'GET' && url === '/api/auth/me') {
    const user = await requireAuth(req);
    const profiles = await supaRest(`profiles?id=eq.${encodeURIComponent(user.id)}&select=*`, {
      token: user.accessToken,
    }).catch(() => []);
    // Query admin_users with service_role (matching requireAdmin middleware), since RLS hides admin_users from user JWTs
    const admins = await supaRest(`admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=role`).catch(() => []);

    let profile = profiles?.[0] || null;
    const metaName = sanitizeText(user.user_metadata?.full_name || user.user_metadata?.name || '');
    const metaAvatar = sanitizeText(user.user_metadata?.avatar_url || user.user_metadata?.picture || '');

    // Auto-sync Google/OAuth name & avatar into profiles when missing
    if ((!profile || !profile.full_name) && metaName) {
      const updatedProfiles = await supaRest('profiles', {
        method: 'POST',
        token: user.accessToken,
        prefer: 'resolution=merge-duplicates,return=representation',
        body: {
          id: user.id,
          email: user.email,
          full_name: metaName,
          ...(metaAvatar && !profile?.avatar_url ? { avatar_url: metaAvatar } : {}),
        },
      }).catch(() => null);
      if (updatedProfiles?.[0]) {
        profile = updatedProfiles[0];
      } else {
        profile = {
          ...(profile || { id: user.id, email: user.email }),
          full_name: metaName,
          ...(metaAvatar && !profile?.avatar_url ? { avatar_url: metaAvatar } : {}),
        };
      }
    }

    return send(200, {
      user: {
        id: user.id,
        email: user.email,
        fullName: profile?.full_name || metaName || '',
        avatarUrl: profile?.avatar_url || metaAvatar || '',
        profile,
        isAdmin: Array.isArray(admins) && admins.length > 0,
      },
    });
  }

  if (req.method === 'PATCH' && url === '/api/profile') {
    const user = await requireAuth(req);
    const body = await readJsonBody(req);
    const updates = {
      updated_at: new Date().toISOString(),
    };
    if (body.fullName !== undefined) updates.full_name = sanitizeText(body.fullName);
    if (body.phone !== undefined) updates.phone = sanitizeText(body.phone);
    if (body.avatarUrl !== undefined) updates.avatar_url = sanitizeText(body.avatarUrl);
    if (body.preferences && typeof body.preferences === 'object') updates.preferences = body.preferences;

    const updated = await supaRest(`profiles?id=eq.${encodeURIComponent(user.id)}`, {
      method: 'PATCH',
      token: user.accessToken,
      prefer: 'return=representation',
      body: updates,
    });

    return send(200, { profile: updated?.[0] || null });
  }

  if (req.method === 'GET' && url === '/api/dashboard') {
    const user = await requireAuth(req);

    const richSelect =
      'id,slug,title,receiver_name,sender_name,status,is_paid,plan_id,occasion_id,template_id,config,expires_at,publish_at,edit_count,view_count,first_opened_at,last_opened_at,created_at,updated_at';
    const fallbackSelect =
      'id,slug,title,receiver_name,sender_name,status,is_paid,plan_id,occasion_id,template_id,config,expires_at,publish_at,edit_count,created_at,updated_at';

    const fetchSurprises = async () => {
      try {
        return await supaRest(
          `surprises?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&select=${richSelect}`,
          { token: user.accessToken }
        );
      } catch {
        // Fallback if migration 012 tracking columns are not yet applied
        return await supaRest(
          `surprises?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&select=${fallbackSelect}`,
          { token: user.accessToken }
        ).catch(() => []);
      }
    };

    const [rawSurprises, orders, payments, dbPlans] = await Promise.all([
      fetchSurprises(),
      supaRest(`orders?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&select=id,surprise_id,plan_id,final_amount_paise,currency,status,razorpay_order_id,created_at`, {
        token: user.accessToken,
      }).catch(() => []),
      supaRest(`payments?user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&select=id,order_id,surprise_id,razorpay_order_id,razorpay_payment_id,amount_paise,currency,status,created_at`, {
        token: user.accessToken,
      }).catch(() => []),
      supaRest('plans?select=id,name,max_edits,validity_days,is_active').catch(() => []),
    ]);

    const surprises = enrichDashboardSurprises({
      rawSurprises,
      orders,
      payments,
      dbPlans,
      nowMs: Date.now(),
    });

    const ownedIds = surprises.map((s) => s.id);
    let unreadResponsesCount = 0;
    if (ownedIds.length > 0) {
      const inFilter = ownedIds.map((id) => encodeURIComponent(id)).join(',');
      const unreadRows = await supaRest(
        `recipient_responses?surprise_id=in.(${inFilter})&is_read=eq.false&select=id`
      ).catch(() => []);
      unreadResponsesCount = Array.isArray(unreadRows) ? unreadRows.length : 0;
    }

    return send(200, {
      surprises,
      orders: orders || [],
      payments: payments || [],
      unreadResponsesCount,
    });
  }

  return false;
}
