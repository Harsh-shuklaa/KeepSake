import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest, supaStorageDelete } from '../lib/supabaseAdmin.js';
import { requireAdmin } from '../middleware/auth.js';
import {
  getTemplatePlanAvailability,
  isTemplateAvailable,
  sortTemplatesByAvailabilityAndPrice,
} from '../config/pricing.js';
import { BIRTHDAY_TEMPLATES } from '../data/birthdayTemplates.js';
import { ANNIVERSARY_TEMPLATES } from '../data/anniversaryTemplates.js';
import { BEST_FRIEND_TEMPLATES } from '../data/bestFriendTemplates.js';
import { VALENTINE_TEMPLATES } from '../data/valentineTemplates.js';
import { APOLOGY_TEMPLATES } from '../data/apologyTemplates.js';
import { PROPOSAL_TEMPLATES } from '../data/proposalTemplates.js';
import { LONG_DISTANCE_TEMPLATES } from '../data/longDistanceTemplates.js';
import { OPEN_WHEN_SAD_TEMPLATES } from '../data/openWhenSadTemplates.js';
import { CONGRATULATIONS_TEMPLATES } from '../data/congratulationsTemplates.js';

const extractStoragePath = (publicUrl, bucket = 'occasion-assets') => {
  if (!publicUrl || typeof publicUrl !== 'string') return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  return idx !== -1 ? publicUrl.slice(idx + marker.length) : null;
};

const cleanupIfUnreferenced = async (oldUrl, excludeId = null) => {
  const objectPath = extractStoragePath(oldUrl, 'occasion-assets');
  if (!objectPath) return;

  const filter = excludeId ? `&id=neq.${encodeURIComponent(excludeId)}` : '';
  const refs = await supaRest(
    `occasions?or=(thumbnail_url.eq.${encodeURIComponent(oldUrl)},banner_url.eq.${encodeURIComponent(oldUrl)})${filter}&select=id`
  ).catch(() => []);

  if (!Array.isArray(refs) || refs.length === 0) {
    await supaStorageDelete('occasion-assets', objectPath).catch(() => {});
  }
};

const validateOccasionBody = (body, { isCreate = true } = {}) => {
  const name = body.name !== undefined ? sanitizeText(body.name) : undefined;
  const rawSlug = body.slug !== undefined ? sanitizeText(body.slug).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') : undefined;

  if (isCreate && (!name || name.length > 100)) {
    throw new AppError(400, 'Occasion name is required (max 100 chars)', 'VALIDATION_ERROR');
  }
  if (isCreate && (!rawSlug || rawSlug.length > 100)) {
    throw new AppError(400, 'Valid occasion slug is required', 'VALIDATION_ERROR');
  }

  const record = { updated_at: new Date().toISOString() };
  if (name !== undefined) record.name = name;
  if (rawSlug !== undefined) record.slug = rawSlug;
  if (body.description !== undefined) record.description = sanitizeText(body.description);
  if (body.shortDescription !== undefined || body.short_description !== undefined) {
    record.short_description = sanitizeText(body.shortDescription ?? body.short_description);
  }
  if (body.category !== undefined) record.category = sanitizeText(body.category) || 'Love & Relationships';
  if (body.thumbnailUrl !== undefined || body.thumbnail_url !== undefined) {
    record.thumbnail_url = sanitizeText(body.thumbnailUrl ?? body.thumbnail_url) || null;
  }
  if (body.bannerUrl !== undefined || body.banner_url !== undefined) {
    record.banner_url = sanitizeText(body.bannerUrl ?? body.banner_url) || null;
  }
  if (body.icon !== undefined) record.icon = sanitizeText(body.icon) || 'sparkles';
  if (body.themeColor !== undefined || body.theme_color !== undefined) {
    record.theme_color = sanitizeText(body.themeColor ?? body.theme_color) || '#D96C83';
  }
  if (body.primaryColor !== undefined || body.primary_color !== undefined) {
    record.primary_color = sanitizeText(body.primaryColor ?? body.primary_color) || null;
  }
  if (body.secondaryColor !== undefined || body.secondary_color !== undefined) {
    record.secondary_color = sanitizeText(body.secondaryColor ?? body.secondary_color) || null;
  }
  if (body.accentColor !== undefined || body.accent_color !== undefined) {
    record.accent_color = sanitizeText(body.accentColor ?? body.accent_color) || null;
  }
  if (body.backgroundColor !== undefined || body.background_color !== undefined) {
    record.background_color = sanitizeText(body.backgroundColor ?? body.background_color) || '#FAF8F5';
  }
  if (body.headingFont !== undefined || body.heading_font !== undefined) {
    record.heading_font = sanitizeText(body.headingFont ?? body.heading_font) || null;
  }
  if (body.bodyFont !== undefined || body.body_font !== undefined) {
    record.body_font = sanitizeText(body.bodyFont ?? body.body_font) || null;
  }
  if (body.heroLayout !== undefined || body.hero_layout !== undefined) {
    record.hero_layout = sanitizeText(body.heroLayout ?? body.hero_layout) || null;
  }
  if (body.decorativeElements !== undefined || body.decorative_elements !== undefined) {
    const rawDeco = body.decorativeElements ?? body.decorative_elements;
    record.decorative_elements = Array.isArray(rawDeco) ? rawDeco : [];
  }
  if (body.animationStyle !== undefined || body.animation_style !== undefined) {
    record.animation_style = sanitizeText(body.animationStyle ?? body.animation_style) || null;
  }
  if (body.cardStyle !== undefined || body.card_style !== undefined) {
    record.card_style = sanitizeText(body.cardStyle ?? body.card_style) || null;
  }
  if (body.sectionLayout !== undefined || body.section_layout !== undefined) {
    record.section_layout = sanitizeText(body.sectionLayout ?? body.section_layout) || null;
  }
  if (body.ctaStyle !== undefined || body.cta_style !== undefined) {
    record.cta_style = sanitizeText(body.ctaStyle ?? body.cta_style) || null;
  }
  if (body.designConfig !== undefined || body.design_config !== undefined) {
    const rawCfg = body.designConfig ?? body.design_config;
    record.design_config = rawCfg && typeof rawCfg === 'object' ? rawCfg : {};
  }
  if (body.displayOrder !== undefined || body.display_order !== undefined) {
    record.display_order = Number(body.displayOrder ?? body.display_order) || 0;
  }
  if (body.isFeatured !== undefined || body.is_featured !== undefined) {
    record.is_featured = Boolean(body.isFeatured ?? body.is_featured);
  }
  if (body.isActive !== undefined || body.is_active !== undefined) {
    record.is_active = Boolean(body.isActive ?? body.is_active);
  }

  return record;
};

const sanitizeSearchTerm = (raw) =>
  String(raw || '')
    .replace(/[,()*\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);

export async function handleOccasionRoutes(req, res, url, query, send) {
  // --------------------------------------------------------------------------
  // PUBLIC OCCASION APIS
  // --------------------------------------------------------------------------
  if (req.method === 'GET' && url === '/api/occasions') {
    const category = query.get('category');
    const search = sanitizeSearchTerm(query.get('search'));
    const limit = Math.min(Number(query.get('limit') || 100), 200);
    const offset = Math.max(Number(query.get('offset') || 0), 0);

    let filter = 'is_active=eq.true';
    if (category && category !== 'all') {
      filter += `&category=eq.${encodeURIComponent(category)}`;
    }
    if (search) {
      filter += `&or=(name.ilike.*${encodeURIComponent(search)}*,description.ilike.*${encodeURIComponent(search)}*)`;
    }

    const rows = await supaRest(
      `occasions?${filter}&order=display_order.asc,name.asc&limit=${limit}&offset=${offset}&select=*`
    );
    return send(200, { occasions: rows || [] });
  }

  if (req.method === 'GET' && url === '/api/occasions/featured') {
    const rows = await supaRest(
      'occasions?is_active=eq.true&is_featured=eq.true&order=display_order.asc,name.asc&select=*'
    );
    return send(200, { occasions: rows || [] });
  }

  if (req.method === 'GET' && url === '/api/occasions/categories') {
    const rows = await supaRest('occasions?is_active=eq.true&select=category');
    const counts = {};
    for (const r of rows || []) {
      const cat = r.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    const categories = Object.entries(counts).map(([name, count]) => ({ name, count }));
    return send(200, { categories });
  }

  if (req.method === 'GET' && /^\/api\/occasions\/[^/]+$/.test(url)) {
    const slug = url.split('/').pop();
    const rows = await supaRest(
      `occasions?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true&select=*`
    ).catch(() => []);
    let occasion = rows?.[0];
    if (!occasion && slug === 'birthday') {
      occasion = {
        id: 'birthday',
        slug: 'birthday',
        name: 'Birthday',
        description: 'Celebrate their special day with personalized birthday keepsakes.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'valentines-day') {
      occasion = {
        id: 'valentines-day',
        slug: 'valentines-day',
        name: "Valentine's Day",
        description: 'Celebrate love with curated memories, heartfelt letters, and interactive reveals.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'apology') {
      occasion = {
        id: 'apology',
        slug: 'apology',
        name: 'Say Sorry',
        description: 'Say I am sorry with honesty, memories, and a gentle question.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'proposal') {
      occasion = {
        id: 'proposal',
        slug: 'proposal',
        name: 'Proposal',
        description: 'A cinematic interactive experience leading up to the moment you ask forever.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'long-distance') {
      occasion = {
        id: 'long-distance',
        slug: 'long-distance',
        name: 'Long Distance Love',
        description: 'Countdowns, voice notes, and shared memories for long-distance couples.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'open-when-sad') {
      occasion = {
        id: 'open-when-sad',
        slug: 'open-when-sad',
        name: 'Open When You Are Sad',
        description: 'Comforting letters, compliments, and happy memories whenever they need a lift.',
        is_active: true,
      };
    }
    if (!occasion && slug === 'congratulations') {
      occasion = {
        id: 'congratulations',
        slug: 'congratulations',
        name: 'Congratulations',
        description: 'Celebrate their achievements and make their special moment unforgettable.',
        is_active: true,
      };
    }
    if (!occasion) throw new AppError(404, 'Occasion not found', 'NOT_FOUND');

    // Fetch linked templates via junction table + direct occasion_id
    const [junctionRows, directTemplates, plans] = await Promise.all([
      supaRest(`occasion_templates?occasion_id=eq.${encodeURIComponent(occasion.id)}&order=display_order.asc&select=template_id`).catch(() => []),
      supaRest(`templates?occasion_id=eq.${encodeURIComponent(occasion.id)}&is_published=eq.true&select=*`).catch(() => []),
      supaRest('plans?is_active=eq.true&order=sort_order.asc&select=*').catch(() => []),
    ]);

    const linkedIds = (junctionRows || []).map((j) => j.template_id).filter(Boolean);
    let junctionTemplates = [];
    if (linkedIds.length > 0) {
      junctionTemplates = await supaRest(
        `templates?id=in.(${linkedIds.map((id) => encodeURIComponent(id)).join(',')})&is_published=eq.true&select=*`
      ).catch(() => []);
    }

    const mergedMap = new Map();
    for (const t of [...junctionTemplates, ...(directTemplates || [])]) {
      mergedMap.set(t.slug || t.id, { ...t, _source: 'database' });
    }
    let fallbackAdded = 0;
    const addFallbacks = (list) => {
      for (const ft of list) {
        if (!mergedMap.has(ft.slug)) {
          mergedMap.set(ft.slug, { ...ft, _source: 'fallback' });
          fallbackAdded += 1;
        }
      }
    };
    if (slug === 'birthday') addFallbacks(BIRTHDAY_TEMPLATES);
    if (slug === 'anniversary') addFallbacks(ANNIVERSARY_TEMPLATES);
    if (slug === 'best-friend') addFallbacks(BEST_FRIEND_TEMPLATES);
    if (slug === 'valentines-day') addFallbacks(VALENTINE_TEMPLATES);
    if (slug === 'apology') addFallbacks(APOLOGY_TEMPLATES);
    if (slug === 'proposal') addFallbacks(PROPOSAL_TEMPLATES);
    if (slug === 'long-distance') addFallbacks(LONG_DISTANCE_TEMPLATES);
    if (slug === 'open-when-sad') addFallbacks(OPEN_WHEN_SAD_TEMPLATES);
    if (slug === 'congratulations') addFallbacks(CONGRATULATIONS_TEMPLATES);

    if (fallbackAdded > 0) {
      console.warn(`[CATALOG_FALLBACK] GET /api/occasions/${slug} supplemented ${fallbackAdded} template(s) from fallback catalog.`);
    }

    const templates = sortTemplatesByAvailabilityAndPrice(
      Array.from(mergedMap.values()).map((t) => {
        const availability = getTemplatePlanAvailability(t, plans || []);
        const available = isTemplateAvailable(t);
        return {
          ...t,
          price_paise: availability.startingPricePaise,
          starting_price_paise: availability.startingPricePaise,
          starting_price_inr: availability.startingPriceInr,
          available_plans: availability.availablePlans,
          min_plan: availability.minPlanId,
          availability_label: available ? availability.availabilityLabel : 'Coming Soon',
          badge_label: available ? availability.badgeLabel : 'Coming Soon',
          availability_status: available ? 'available' : 'coming_soon',
          is_available: available,
          is_premium: availability.startingPricePaise > 9900,
        };
      }),
      plans || []
    );

    return send(200, {
      occasion,
      templates,
      plans: plans || [],
      dataSource: fallbackAdded > 0 ? (mergedMap.size === fallbackAdded ? 'fallback' : 'mixed') : 'database',
      fallbackCount: fallbackAdded,
    });
  }

  // --------------------------------------------------------------------------
  // ADMIN OCCASION APIS (Server-Side Admin Verified)
  // --------------------------------------------------------------------------
  if (!url.startsWith('/api/admin/occasions')) return false;

  await requireAdmin(req);

  if (req.method === 'GET' && url === '/api/admin/occasions') {
    const category = query.get('category');
    const status = query.get('status'); // all | active | inactive
    const search = query.get('search')?.trim();
    const limit = Math.min(Number(query.get('limit') || 50), 200);
    const offset = Math.max(Number(query.get('offset') || 0), 0);

    const filters = [];
    if (category && category !== 'all') filters.push(`category=eq.${encodeURIComponent(category)}`);
    if (status === 'active') filters.push('is_active=eq.true');
    if (status === 'inactive') filters.push('is_active=eq.false');
    if (search) filters.push(`or=(name.ilike.*${encodeURIComponent(search)}*,slug.ilike.*${encodeURIComponent(search)}*)`);

    const filterQuery = filters.length > 0 ? `${filters.join('&')}&` : '';
    const rows = await supaRest(
      `occasions?${filterQuery}order=display_order.asc,name.asc&limit=${limit}&offset=${offset}&select=*`
    );
    return send(200, { occasions: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/admin/occasions') {
    const body = await readJsonBody(req);
    const record = validateOccasionBody(body, { isCreate: true });

    const existing = await supaRest(`occasions?slug=eq.${encodeURIComponent(record.slug)}&select=id`);
    if (Array.isArray(existing) && existing.length > 0) {
      throw new AppError(409, `An occasion with slug "${record.slug}" already exists`, 'DUPLICATE_SLUG');
    }

    const created = await supaRest('occasions', {
      method: 'POST',
      prefer: 'return=representation',
      body: record,
    });
    return send(201, { occasion: created?.[0] || null });
  }

  if (req.method === 'PATCH' && url === '/api/admin/occasions/reorder') {
    const body = await readJsonBody(req);
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) throw new AppError(400, 'items array is required', 'VALIDATION_ERROR');

    await Promise.all(
      items.map((item) =>
        supaRest(`occasions?id=eq.${encodeURIComponent(item.id)}`, {
          method: 'PATCH',
          body: { display_order: Number(item.display_order ?? item.displayOrder ?? 0), updated_at: new Date().toISOString() },
        })
      )
    );
    return send(200, { reordered: true });
  }

  if (req.method === 'PATCH' && /^\/api\/admin\/occasions\/[^/]+\/status$/.test(url)) {
    const id = url.split('/')[4];
    const body = await readJsonBody(req);
    const updated = await supaRest(`occasions?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { is_active: Boolean(body.isActive ?? body.is_active), updated_at: new Date().toISOString() },
    });
    if (!updated?.length) throw new AppError(404, 'Occasion not found', 'NOT_FOUND');
    return send(200, { occasion: updated[0] });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && /^\/api\/admin\/occasions\/[^/]+$/.test(url)) {
    const id = url.split('/').pop();
    const body = await readJsonBody(req);
    const updates = validateOccasionBody(body, { isCreate: false });

    const existingRows = await supaRest(`occasions?id=eq.${encodeURIComponent(id)}&select=*`);
    const existing = existingRows?.[0];
    if (!existing) throw new AppError(404, 'Occasion not found', 'NOT_FOUND');

    if (updates.slug && updates.slug !== existing.slug) {
      const dup = await supaRest(`occasions?slug=eq.${encodeURIComponent(updates.slug)}&id=neq.${encodeURIComponent(id)}&select=id`);
      if (Array.isArray(dup) && dup.length > 0) {
        throw new AppError(409, `Slug "${updates.slug}" is already in use`, 'DUPLICATE_SLUG');
      }
    }

    const updated = await supaRest(`occasions?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: updates,
    });

    if (updates.thumbnail_url !== undefined && existing.thumbnail_url && updates.thumbnail_url !== existing.thumbnail_url) {
      await cleanupIfUnreferenced(existing.thumbnail_url, id);
    }
    if (updates.banner_url !== undefined && existing.banner_url && updates.banner_url !== existing.banner_url) {
      await cleanupIfUnreferenced(existing.banner_url, id);
    }

    return send(200, { occasion: updated?.[0] || null });
  }

  if (req.method === 'DELETE' && /^\/api\/admin\/occasions\/[^/]+$/.test(url)) {
    const id = url.split('/').pop();
    const existingRows = await supaRest(`occasions?id=eq.${encodeURIComponent(id)}&select=*`);
    const existing = existingRows?.[0];
    if (!existing) throw new AppError(404, 'Occasion not found', 'NOT_FOUND');

    await supaRest(`occasions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });

    if (existing.thumbnail_url) await cleanupIfUnreferenced(existing.thumbnail_url, id);
    if (existing.banner_url) await cleanupIfUnreferenced(existing.banner_url, id);

    return send(200, { deleted: true });
  }

  // Get assigned templates for occasion
  if (req.method === 'GET' && /^\/api\/admin\/occasions\/[^/]+\/templates$/.test(url)) {
    const occasionId = url.split('/')[4];
    const rows = await supaRest(
      `occasion_templates?occasion_id=eq.${encodeURIComponent(occasionId)}&order=display_order.asc&select=template_id,display_order`
    ).catch(() => []);
    return send(200, { links: rows || [] });
  }

  // Assign template to occasion
  if (req.method === 'POST' && /^\/api\/admin\/occasions\/[^/]+\/templates$/.test(url)) {
    const occasionId = url.split('/')[4];
    const body = await readJsonBody(req);
    if (!body.templateId) throw new AppError(400, 'templateId is required', 'VALIDATION_ERROR');

    const created = await supaRest('occasion_templates', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: {
        occasion_id: occasionId,
        template_id: body.templateId,
        display_order: Number(body.displayOrder || 0),
      },
    });
    return send(201, { link: created?.[0] || null });
  }

  // Unassign template from occasion
  if (req.method === 'DELETE' && /^\/api\/admin\/occasions\/[^/]+\/templates\/[^/]+$/.test(url)) {
    const parts = url.split('/');
    const occasionId = parts[4];
    const templateId = parts[6];
    await supaRest(
      `occasion_templates?occasion_id=eq.${encodeURIComponent(occasionId)}&template_id=eq.${encodeURIComponent(templateId)}`,
      { method: 'DELETE' }
    );
    return send(200, { removed: true });
  }

  return false;
}
