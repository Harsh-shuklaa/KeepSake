import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import { requireAdmin } from '../middleware/auth.js';
import {
  STARTING_PRICE_PAISE,
  CANONICAL_PLAN_IDS,
  normalizePlanId,
  getTemplatePlanAvailability,
  isTemplateAvailable,
  sortTemplatesByAvailabilityAndPrice,
} from '../config/pricing.js';
import { getAllCatalogTemplates } from '../lib/templateCatalog.js';

const ALL_FALLBACK_TEMPLATES = getAllCatalogTemplates();

const withGlobalPricing = (tpl) => {
  const availability = getTemplatePlanAvailability(tpl);
  const available = isTemplateAvailable(tpl);
  return {
    ...tpl,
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
};

const validateTemplateBody = (body, { isCreate = true } = {}) => {
  const name = body.name !== undefined ? sanitizeText(body.name) : undefined;
  const rawSlug =
    body.slug !== undefined
      ? sanitizeText(body.slug)
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '')
      : undefined;

  if (isCreate && (!name || name.length > 100)) {
    throw new AppError(400, 'Template name is required (max 100 chars)', 'VALIDATION_ERROR');
  }
  if (isCreate && (!rawSlug || rawSlug.length > 100)) {
    throw new AppError(400, 'Valid template slug is required', 'VALIDATION_ERROR');
  }

  const record = { updated_at: new Date().toISOString() };
  if (name !== undefined) record.name = name;
  if (rawSlug !== undefined) record.slug = rawSlug;
  if (body.occasionId !== undefined || body.occasion_id !== undefined) {
    record.occasion_id = (body.occasionId ?? body.occasion_id) || null;
  }
  if (body.description !== undefined) record.description = sanitizeText(body.description);
  if (body.thumbnailUrl !== undefined || body.thumbnail_url !== undefined) {
    record.thumbnail_url = sanitizeText(body.thumbnailUrl ?? body.thumbnail_url) || null;
  }
  if (body.previewUrl !== undefined || body.preview_url !== undefined) {
    record.preview_url = sanitizeText(body.previewUrl ?? body.preview_url) || null;
  }
  if (body.previewImageUrl !== undefined || body.preview_image_url !== undefined) {
    record.preview_image_url = sanitizeText(body.previewImageUrl ?? body.preview_image_url) || null;
  }
  if (body.tier !== undefined) {
    const tier = normalizePlanId(String(body.tier).toLowerCase());
    record.tier = tier;
  }
  // Global pricing rule: standard templates start at ₹49; preserve signature edition prices (> ₹99)
  const rawPricePaise = Number(body.price_paise ?? body.pricePaise ?? 0);
  const isSignaturePrice = Number.isInteger(rawPricePaise) && rawPricePaise > 9900;
  if (isCreate || body.price_paise !== undefined || body.pricePaise !== undefined) {
    record.price_paise = isSignaturePrice ? rawPricePaise : STARTING_PRICE_PAISE;
    record.is_premium = isSignaturePrice;
  }
  if (body.theme !== undefined) record.theme = sanitizeText(body.theme) || 'minimal';
  if (body.layoutConfiguration !== undefined || body.layout_configuration !== undefined) {
    record.layout_configuration = body.layoutConfiguration ?? body.layout_configuration;
  }
  if (body.supportedSections !== undefined || body.supported_sections !== undefined) {
    record.supported_sections = body.supportedSections ?? body.supported_sections;
  }
  if (body.customizationOptions !== undefined || body.customization_options !== undefined) {
    record.customization_options = body.customizationOptions ?? body.customization_options;
  }
  if (body.animationConfiguration !== undefined || body.animation_configuration !== undefined) {
    record.animation_configuration = body.animationConfiguration ?? body.animation_configuration;
  }
  if (body.isFeatured !== undefined || body.is_featured !== undefined) {
    record.is_featured = Boolean(body.isFeatured ?? body.is_featured);
  }
  if (body.isActive !== undefined || body.is_active !== undefined) {
    record.is_active = Boolean(body.isActive ?? body.is_active);
  }
  if (body.isPublished !== undefined || body.is_published !== undefined) {
    record.is_published = Boolean(body.isPublished ?? body.is_published);
  }
  if (body.displayOrder !== undefined || body.display_order !== undefined) {
    record.display_order = Number(body.displayOrder ?? body.display_order) || 0;
  }

  return record;
};

const sanitizeSearchTerm = (raw) =>
  String(raw || '')
    .replace(/[,()*\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);

export async function handleTemplateRoutes(req, res, url, query, send) {
  // --------------------------------------------------------------------------
  // PUBLIC MARKETPLACE APIS
  // --------------------------------------------------------------------------
  if (req.method === 'GET' && url === '/api/templates') {
    const tier = query.get('tier');
    const style = query.get('style');
    const priceType = query.get('priceType'); // free | paid
    const occasionId = query.get('occasionId');
    const featured = query.get('featured');
    const search = sanitizeSearchTerm(query.get('search'));
    const sort = query.get('sort') || 'order'; // order | popular | newest | price-asc
    const limit = Math.min(Number(query.get('limit') || 100), 200);
    const offset = Math.max(Number(query.get('offset') || 0), 0);

    const filters = ['is_published=eq.true'];
    if (tier && tier !== 'all') filters.push(`tier=eq.${encodeURIComponent(tier)}`);
    if (priceType === 'free') filters.push('price_paise=eq.0');
    if (priceType === 'paid') filters.push('price_paise=gt.0');
    if (occasionId && occasionId !== 'all') filters.push(`occasion_id=eq.${encodeURIComponent(occasionId)}`);
    if (featured === 'true') filters.push('is_featured=eq.true');
    if (search) {
      filters.push(`or=(name.ilike.*${encodeURIComponent(search)}*,description.ilike.*${encodeURIComponent(search)}*)`);
    }

    const orderMap = {
      popular: 'popularity_score.desc,display_order.asc',
      newest: 'created_at.desc',
      'price-asc': 'price_paise.asc,display_order.asc',
      order: 'display_order.asc,created_at.desc',
    };
    const orderBy = orderMap[sort] || orderMap.order;

    let dbAvailable = true;
    let dbError = null;
    const dbRows = await supaRest(
      `templates?${filters.join('&')}&order=${orderBy}&limit=${limit}&offset=${offset}&select=*`
    ).catch((err) => {
      dbAvailable = false;
      dbError = err?.message || 'Database unavailable';
      console.warn(`[CATALOG_FALLBACK] GET /api/templates fell back due to DB error: ${dbError}`);
      return [];
    });

    const taggedDbRows = (dbRows || []).map((r) => ({ ...r, _source: 'database' }));
    const seenSlugs = new Set(taggedDbRows.map((r) => r.slug));
    const filteredExtension = ALL_FALLBACK_TEMPLATES.filter((t) => {
      if (t.is_published === false) return false;
      if (seenSlugs.has(t.slug)) return false;
      if (tier && tier !== 'all' && t.tier !== tier) return false;
      if (priceType === 'free' && t.price_paise !== 0) return false;
      if (priceType === 'paid' && t.price_paise <= 0) return false;
      if (occasionId && occasionId !== 'all' && t.occasion_id !== occasionId && t.occasionSlug !== occasionId) return false;
      if (featured === 'true' && !t.is_featured) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      }
      return true;
    }).map((t) => ({ ...t, _source: 'fallback' }));

    let merged = [...taggedDbRows, ...filteredExtension].map(withGlobalPricing);
    if (style && style !== 'all') {
      merged = merged.filter((t) => (t.layout_configuration?.styleTags || []).includes(style));
    }
    if (sort === 'popular') {
      merged.sort((a, b) => {
        const availA = isTemplateAvailable(a);
        const availB = isTemplateAvailable(b);
        if (availA !== availB) return availA ? -1 : 1;
        return (b.popularity_score || 0) - (a.popularity_score || 0);
      });
    } else if (sort === 'newest') {
      merged.sort((a, b) => {
        const availA = isTemplateAvailable(a);
        const availB = isTemplateAvailable(b);
        if (availA !== availB) return availA ? -1 : 1;
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      });
    } else {
      merged = sortTemplatesByAvailabilityAndPrice(merged);
    }

    const dataSource = !dbAvailable
      ? 'fallback'
      : filteredExtension.length > 0
        ? 'mixed'
        : 'database';
    const healthState = !dbAvailable
      ? 'DATABASE_UNAVAILABLE'
      : filteredExtension.length > 0
        ? 'CATALOG_INCOMPLETE'
        : 'DATABASE_HEALTHY';

    return send(200, {
      templates: merged,
      startingPricePaise: STARTING_PRICE_PAISE,
      availablePlans: CANONICAL_PLAN_IDS,
      dataSource,
      healthState,
      fallbackCount: filteredExtension.length,
    });
  }

  if (req.method === 'GET' && /^\/api\/templates\/[^/]+$/.test(url)) {
    const slug = url.split('/').pop();
    let dbAvailable = true;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const filter = isUuid
      ? `or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})`
      : `slug=eq.${encodeURIComponent(slug)}`;
    const rows = await supaRest(
      `templates?${filter}&is_published=eq.true&is_active=eq.true&select=*`
    ).catch((err) => {
      dbAvailable = false;
      console.warn(`[CATALOG_FALLBACK] GET /api/templates/${slug} fell back due to DB error: ${err?.message || 'unknown'}`);
      return [];
    });
    const isFromDb = Boolean(rows?.[0]);
    const fallbackMatch = ALL_FALLBACK_TEMPLATES.find(
      (t) => t.slug === (rows?.[0]?.slug || slug) || t.id === slug
    );
    let template = null;
    if (isFromDb) {
      const dbRow = rows[0];
      const mergedCustomOpts =
        Array.isArray(dbRow.customization_options?.fields)
          ? dbRow.customization_options
          : {
              ...(fallbackMatch?.customization_options || {}),
              ...(dbRow.customization_options || {}),
              ...(Array.isArray(fallbackMatch?.customization_options?.fields)
                ? { fields: fallbackMatch.customization_options.fields }
                : {}),
            };
      template = {
        ...dbRow,
        customization_options: mergedCustomOpts,
        _source: 'database',
      };
    } else if (fallbackMatch) {
      template = { ...fallbackMatch, _source: 'fallback' };
    }
    if (!template) throw new AppError(404, 'Template not found', 'NOT_FOUND');

    let occasion = null;
    if (template.occasion_id) {
      const occs = await supaRest(`occasions?id=eq.${encodeURIComponent(template.occasion_id)}&select=*`).catch(() => []);
      occasion = occs?.[0] || null;
    }

    return send(200, {
      template: withGlobalPricing(template),
      occasion,
      dataSource: isFromDb ? 'database' : 'fallback',
      healthState: !dbAvailable ? 'DATABASE_UNAVAILABLE' : isFromDb ? 'DATABASE_HEALTHY' : 'CATALOG_INCOMPLETE',
    });
  }

  // --------------------------------------------------------------------------
  // ADMIN TEMPLATE MANAGEMENT APIS
  // --------------------------------------------------------------------------
  if (!url.startsWith('/api/admin/templates')) return false;

  await requireAdmin(req);

  if (req.method === 'GET' && url === '/api/admin/templates') {
    const rows = await supaRest('templates?order=display_order.asc,created_at.desc&select=*');
    return send(200, { templates: rows || [] });
  }

  if (req.method === 'POST' && url === '/api/admin/templates') {
    const body = await readJsonBody(req);
    const record = validateTemplateBody(body, { isCreate: true });

    const dup = await supaRest(`templates?slug=eq.${encodeURIComponent(record.slug)}&select=id`);
    if (Array.isArray(dup) && dup.length > 0) {
      throw new AppError(409, `Template slug "${record.slug}" already exists`, 'DUPLICATE_SLUG');
    }

    const created = await supaRest('templates', {
      method: 'POST',
      prefer: 'return=representation',
      body: record,
    });

    if (record.occasion_id && created?.[0]?.id) {
      await supaRest('occasion_templates', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: { occasion_id: record.occasion_id, template_id: created[0].id, display_order: record.display_order || 0 },
      }).catch(() => {});
    }

    return send(201, { template: created?.[0] || null });
  }

  if (req.method === 'PATCH' && url === '/api/admin/templates/reorder') {
    const body = await readJsonBody(req);
    const items = Array.isArray(body.items) ? body.items : [];
    await Promise.all(
      items.map((item) =>
        supaRest(`templates?id=eq.${encodeURIComponent(item.id)}`, {
          method: 'PATCH',
          body: { display_order: Number(item.display_order ?? item.displayOrder ?? 0), updated_at: new Date().toISOString() },
        })
      )
    );
    return send(200, { reordered: true });
  }

  if (req.method === 'PATCH' && /^\/api\/admin\/templates\/[^/]+\/status$/.test(url)) {
    const id = url.split('/')[4];
    const body = await readJsonBody(req);
    const updates = { updated_at: new Date().toISOString() };
    if (body.isPublished !== undefined) updates.is_published = Boolean(body.isPublished);
    if (body.isActive !== undefined) updates.is_active = Boolean(body.isActive);
    const updated = await supaRest(`templates?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: updates,
    });
    if (updates.occasion_id && updated?.[0]?.id) {
      await supaRest('occasion_templates', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: { occasion_id: updates.occasion_id, template_id: updated[0].id, display_order: updated[0].display_order || 0 },
      }).catch(() => {});
    }
    return send(200, { template: updated?.[0] || null });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && /^\/api\/admin\/templates\/[^/]+$/.test(url)) {
    const id = url.split('/').pop();
    const body = await readJsonBody(req);
    const updates = validateTemplateBody(body, { isCreate: false });
    const updated = await supaRest(`templates?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: updates,
    });
    if (updates.occasion_id && updated?.[0]?.id) {
      await supaRest('occasion_templates', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: { occasion_id: updates.occasion_id, template_id: updated[0].id, display_order: updated[0].display_order || 0 },
      }).catch(() => {});
    }
    return send(200, { template: updated?.[0] || null });
  }

  if (req.method === 'DELETE' && /^\/api\/admin\/templates\/[^/]+$/.test(url)) {
    const id = url.split('/').pop();
    await supaRest(`templates?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    return send(200, { deleted: true });
  }

  return false;
}
