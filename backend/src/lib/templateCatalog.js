import { AESTHETIC_TEMPLATES } from '../data/aestheticTemplates.js';
import { ANNIVERSARY_TEMPLATES } from '../data/anniversaryTemplates.js';
import { BEST_FRIEND_TEMPLATES } from '../data/bestFriendTemplates.js';
import { BIRTHDAY_TEMPLATES } from '../data/birthdayTemplates.js';
import { VALENTINE_TEMPLATES } from '../data/valentineTemplates.js';
import { STARTING_PRICE_PAISE } from '../config/pricing.js';

export const CORE_OCCASION_SLUGS = ['valentines-day', 'anniversary', 'birthday', 'best-friend'];

/**
 * Single source of truth aggregating all JavaScript template catalogs.
 * Every entry retains a stable `slug` (used as the unique DB conflict key) and
 * an explicit `occasionSlug` when it belongs to an occasion.
 */
export function getAllCatalogTemplates() {
  return [
    ...VALENTINE_TEMPLATES.map((t) => ({ ...t, catalogGroup: 'valentine', occasionSlug: t.occasionSlug || 'valentines-day' })),
    ...BEST_FRIEND_TEMPLATES.map((t) => ({ ...t, catalogGroup: 'best-friend', occasionSlug: t.occasionSlug || 'best-friend' })),
    ...ANNIVERSARY_TEMPLATES.map((t) => ({ ...t, catalogGroup: 'anniversary', occasionSlug: t.occasionSlug || 'anniversary' })),
    ...BIRTHDAY_TEMPLATES.map((t) => ({ ...t, catalogGroup: 'birthday', occasionSlug: t.occasionSlug || 'birthday' })),
    ...AESTHETIC_TEMPLATES.map((t) => ({ ...t, catalogGroup: 'aesthetic', occasionSlug: t.occasionSlug || null })),
  ];
}

export function getExpectedOccasionMappings(templates = getAllCatalogTemplates()) {
  const mappings = [];
  for (const tpl of templates) {
    if (tpl.occasionSlug) {
      mappings.push({
        occasionSlug: tpl.occasionSlug,
        templateSlug: tpl.slug,
        displayOrder: Number(tpl.display_order || 0),
      });
    }
  }
  return mappings;
}

/**
 * Validates all code-defined template catalogs for duplicate IDs/slugs,
 * missing identifiers, or invalid definitions.
 */
export function validateCatalogDefinitions(templates = getAllCatalogTemplates(), validOccasionSlugs = null) {
  const errors = [];
  const seenSlugs = new Set();
  const seenIds = new Set();

  for (const tpl of templates) {
    if (!tpl.id || typeof tpl.id !== 'string') {
      errors.push({ type: 'MISSING_ID', slug: tpl.slug || 'unknown', message: 'Template is missing a stable id' });
    } else if (seenIds.has(tpl.id)) {
      errors.push({ type: 'DUPLICATE_ID', id: tpl.id, slug: tpl.slug, message: `Duplicate template id "${tpl.id}"` });
    } else {
      seenIds.add(tpl.id);
    }

    if (!tpl.slug || typeof tpl.slug !== 'string') {
      errors.push({ type: 'MISSING_SLUG', id: tpl.id || 'unknown', message: 'Template is missing a stable slug' });
    } else if (seenSlugs.has(tpl.slug)) {
      errors.push({ type: 'DUPLICATE_SLUG', slug: tpl.slug, message: `Duplicate template slug "${tpl.slug}"` });
    } else {
      seenSlugs.add(tpl.slug);
    }

    if (!tpl.name || !tpl.layout_configuration?.layout) {
      errors.push({
        type: 'INCOMPLETE_TEMPLATE',
        slug: tpl.slug || tpl.id,
        message: `Template "${tpl.slug || tpl.id}" is missing name or layout_configuration.layout`,
      });
    }

    if (validOccasionSlugs && tpl.occasionSlug && !validOccasionSlugs.has(tpl.occasionSlug)) {
      errors.push({
        type: 'INVALID_OCCASION_MAPPING',
        slug: tpl.slug,
        occasionSlug: tpl.occasionSlug,
        message: `Template "${tpl.slug}" references unknown occasion slug "${tpl.occasionSlug}"`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    totalTemplates: templates.length,
    errors,
  };
}

/**
 * Builds a clean, idempotent DB record payload for a catalog template.
 * Always aligns with the fixed global pricing rule (₹49 starting price).
 */
export function toTemplateDbRecord(tpl, occasionId = null) {
  return {
    name: tpl.name,
    slug: tpl.slug,
    occasion_id: occasionId,
    description: tpl.description || '',
    tier: tpl.tier || 'classic',
    price_paise: STARTING_PRICE_PAISE,
    is_premium: false,
    theme: tpl.theme || 'minimal',
    layout_configuration: tpl.layout_configuration || {},
    supported_sections: Array.isArray(tpl.supported_sections) ? tpl.supported_sections : [],
    customization_options: tpl.customization_options || {},
    animation_configuration: tpl.animation_configuration || {},
    is_featured: Boolean(tpl.is_featured),
    is_active: tpl.is_active !== false,
    is_published: tpl.is_published !== false,
    display_order: Number(tpl.display_order || 0),
    popularity_score: Number(tpl.popularity_score || 0),
  };
}
