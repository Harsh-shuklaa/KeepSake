import { BIRTHDAY_TEMPLATES } from '../lib/birthdayTemplates';
import { ANNIVERSARY_TEMPLATES } from '../lib/anniversaryTemplates';
import { BEST_FRIEND_TEMPLATES } from '../lib/bestFriendTemplates';
import { VALENTINE_TEMPLATES } from '../lib/valentineTemplates';
import { APOLOGY_TEMPLATES } from '../lib/apologyTemplates';
import { PROPOSAL_TEMPLATES } from '../lib/proposalTemplates';
import { LONG_DISTANCE_TEMPLATES } from '../lib/longDistanceTemplates';
import { OPEN_WHEN_SAD_TEMPLATES } from '../lib/openWhenSadTemplates';
import { THANK_YOU_TEMPLATES } from '../lib/thankYouTemplates';
import { CONGRATULATIONS_TEMPLATES } from '../lib/congratulationsTemplates';
import { AESTHETIC_LAYOUT_CATEGORIES } from '../lib/aestheticTemplates';
import { getTemplatePlanAvailability, isTemplateAvailable } from '../lib/pricing';

// Component family keys mapped in UniversalTemplateRenderer
export const REGISTERED_COMPONENT_KEYS = new Set([
  'birthday',
  'anniversary',
  'best-friend',
  'valentine',
  'apology',
  'proposal',
  'long-distance',
  'open-when-sad',
  'thank-you',
  'congratulations',
  'aesthetic',
]);

// Dedicated end-to-end template families (not generic shared aesthetic layouts)
export const DEDICATED_COMPONENT_KEYS = new Set([
  'birthday',
  'anniversary',
  'best-friend',
  'valentine',
  'apology',
  'proposal',
  'long-distance',
  'open-when-sad',
  'thank-you',
  'congratulations',
]);

/**
 * Returns true only when a template has a dedicated implemented frontend component,
 * editable fields, and is active. Prevents marketplace cards from routing users to
 * generic or unfinished experiences.
 */
export function isTemplateReadyForCustomize(tpl) {
  if (!tpl) return false;
  const resolved = resolveTemplate(
    tpl?.slug || tpl?.id || tpl?.layout_configuration?.layout,
    tpl
  );
  if (!resolved || !resolved.isActive) return false;
  if (!DEDICATED_COMPONENT_KEYS.has(resolved.componentKey)) return false;
  return Array.isArray(resolved.editableFields) && resolved.editableFields.length > 0;
}

const normalizeTemplateEntry = (raw, componentKey, defaultOccasion) => {
  const layoutConfig = raw.layout_configuration || {};
  const custOpts = raw.customization_options || {};
  const slug = raw.slug || raw.id;

  return {
    id: raw.id || slug,
    slug,
    name: raw.name,
    occasionId: raw.occasion_id || raw.occasionSlug || defaultOccasion || 'general',
    occasionSlug: raw.occasionSlug || defaultOccasion || 'general',
    description: raw.description || '',
    thumbnail: raw.thumbnail_url || raw.preview_image_url || null,
    previewImages: Array.isArray(raw.preview_images) ? raw.preview_images : [],
    category: raw.category || layoutConfig.category || 'Aesthetic',
    styleTags: layoutConfig.styleTags || [raw.category || 'Aesthetic'],
    componentKey,
    componentId: layoutConfig.layout || slug,
    layoutConfiguration: layoutConfig,
    stylingConfiguration: {
      theme: raw.theme || 'minimal',
      palette: layoutConfig.palette || { bg: '#FAF8F5', accent: '#D96C83', text: '#24211F' },
      imageFirst: Boolean(layoutConfig.imageFirst),
    },
    typographyConfiguration: {
      headingFont: layoutConfig.headingFont || 'Playfair Display',
      bodyFont: layoutConfig.bodyFont || 'Manrope',
    },
    animationConfiguration: raw.animation_configuration || { preset: 'smooth' },
    defaultContent: layoutConfig.demo || {},
    editableFields: Array.isArray(custOpts.fields) ? custOpts.fields : [],
    supportedInteractions: Array.isArray(raw.supported_sections) ? raw.supported_sections : [],
    supportedFeatures: Array.isArray(raw.includedFeatures) ? raw.includedFeatures : [],
    responsiveConfiguration: { mobile: true, tablet: true, desktop: true },
    musicConfig: (() => {
      const hasMusicField = Array.isArray(custOpts.fields) && custOpts.fields.some((f) => f.type === 'music');
      const supportsMusic =
        custOpts.supportsMusic !== undefined
          ? Boolean(custOpts.supportsMusic)
          : Boolean(custOpts.allowMusic || hasMusicField);
      return {
        supportsMusic,
        supportsBuiltInMusic:
          supportsMusic && (custOpts.supportsBuiltInMusic !== undefined ? Boolean(custOpts.supportsBuiltInMusic) : true),
        supportsCustomMusic:
          supportsMusic && (custOpts.supportsCustomMusic !== undefined ? Boolean(custOpts.supportsCustomMusic) : true),
        defaultMusic: custOpts.defaultMusic || layoutConfig.demo?.musicTrackId || null,
        musicPlacement: custOpts.musicPlacement || 'floating',
      };
    })(),
    pricingCompatibility: (() => {
      const avail = getTemplatePlanAvailability(raw);
      return {
        tier: avail.minPlanId,
        minPlanId: avail.minPlanId,
        availablePlans: avail.availablePlans,
        pricePaise: avail.startingPricePaise,
        badgeLabel: avail.badgeLabel,
        availabilityLabel: avail.availabilityLabel,
        maxPhotos: custOpts.maxPhotos ?? 15,
        allowMusic: Boolean(custOpts.allowMusic),
        allowTimeline: Boolean(custOpts.allowTimeline),
      };
    })(),
    isActive: raw.is_active !== false,
    isPublished: raw.is_published !== false,
    isAvailable: isTemplateAvailable(raw),
    availabilityStatus: isTemplateAvailable(raw) ? 'available' : 'coming_soon',
    isFeatured: Boolean(raw.is_featured),
    displayOrder: Number(raw.display_order ?? 999),
    // Keep raw fields for backward compatibility with existing pages
    raw,
  };
};

const aestheticEntries = AESTHETIC_LAYOUT_CATEGORIES.map((cat) =>
  normalizeTemplateEntry(
    {
      id: cat.id,
      slug: cat.id,
      name: cat.name,
      occasionSlug: 'general',
      category: cat.styleTags?.[0] || 'Aesthetic',
      description: cat.description,
      tier: cat.tier,
      price_paise: cat.pricePaise,
      theme: cat.theme,
      includedFeatures: cat.styleTags,
      layout_configuration: {
        layout: cat.id,
        category: cat.styleTags?.[0] || 'Aesthetic',
        styleTags: cat.styleTags,
        imageFirst: cat.imageFirst,
        palette: cat.palette,
        demo: cat.demo,
      },
      supported_sections: cat.supportedSections,
      customization_options: {
        maxPhotos: 20,
        allowMusic: true,
        allowTimeline: true,
        fields: [
          { key: 'senderName', label: 'Your Name', type: 'text', required: true, maxLength: 60 },
          { key: 'recipientName', label: 'Recipient Name', type: 'text', required: true, maxLength: 60 },
          { key: 'heading', label: 'Heading', type: 'text', required: true, maxLength: 100 },
          { key: 'message', label: 'Personal Message', type: 'textarea', required: false, maxLength: 600 },
          { key: 'photos', label: 'Photographs & Captions', type: 'photos', required: false, allowCaptions: true, maxPhotos: 20 },
        ],
      },
      is_active: true,
    },
    'aesthetic',
    'general'
  )
);

export const ALL_REGISTERED_TEMPLATES = [
  ...BIRTHDAY_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'birthday', 'birthday')),
  ...ANNIVERSARY_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'anniversary', 'anniversary')),
  ...BEST_FRIEND_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'best-friend', 'best-friend')),
  ...VALENTINE_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'valentine', 'valentines-day')),
  ...APOLOGY_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'apology', 'apology')),
  ...PROPOSAL_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'proposal', 'proposal')),
  ...LONG_DISTANCE_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'long-distance', 'long-distance')),
  ...OPEN_WHEN_SAD_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'open-when-sad', 'open-when-sad')),
  ...THANK_YOU_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'thank-you', 'thank-you')),
  ...CONGRATULATIONS_TEMPLATES.map((t) => normalizeTemplateEntry(t, 'congratulations', 'congratulations')),
  ...aestheticEntries,
];

export const TEMPLATE_REGISTRY = new Map();
for (const entry of ALL_REGISTERED_TEMPLATES) {
  TEMPLATE_REGISTRY.set(entry.slug, entry);
  TEMPLATE_REGISTRY.set(entry.id, entry);
  if (entry.componentId) {
    TEMPLATE_REGISTRY.set(entry.componentId, entry);
  }
}

/**
 * Resolves a unified template definition from a template ID, slug, layout key, or DB row.
 * Never loses component identity when DB metadata (like pricing or active status) is overlaid.
 */
export function resolveTemplate(identifier, dbTemplate = null) {
  const candidates = [
    identifier,
    dbTemplate?.slug,
    dbTemplate?.layout_configuration?.layout,
    dbTemplate?.id,
  ].filter(Boolean);

  let registered = null;
  for (const key of candidates) {
    if (TEMPLATE_REGISTRY.has(key)) {
      registered = TEMPLATE_REGISTRY.get(key);
      break;
    }
  }

  if (!registered && !dbTemplate) return null;
  if (!registered) {
    return normalizeTemplateEntry(dbTemplate, 'aesthetic', dbTemplate.occasion_id || 'general');
  }
  if (!dbTemplate) return registered;

  const mergedRaw = {
    ...(registered.raw || {}),
    ...dbTemplate,
  };
  const available = isTemplateAvailable(mergedRaw);

  return {
    ...registered,
    id: dbTemplate.id || registered.id,
    name: dbTemplate.name || registered.name,
    description: dbTemplate.description || registered.description,
    thumbnail: dbTemplate.thumbnail_url || dbTemplate.preview_image_url || registered.thumbnail,
    occasionId: dbTemplate.occasion_id || registered.occasionId,
    isActive: dbTemplate.is_active !== false,
    isPublished: dbTemplate.is_published !== false,
    isAvailable: available,
    availabilityStatus: available ? 'available' : 'coming_soon',
    displayOrder: Number(dbTemplate.display_order ?? registered.displayOrder ?? 999),
    pricingCompatibility: {
      ...registered.pricingCompatibility,
      tier: (dbTemplate.tier || registered.pricingCompatibility.tier).toLowerCase(),
      pricePaise: Number(dbTemplate.price_paise ?? registered.pricingCompatibility.pricePaise),
    },
    editableFields:
      Array.isArray(dbTemplate.customization_options?.fields) && dbTemplate.customization_options.fields.length > 0
        ? dbTemplate.customization_options.fields
        : registered.editableFields,
    raw: mergedRaw,
  };
}

/**
 * Validates that a template is complete and safe to activate.
 * Checks: ID, registered component, required config, editable fields, and default content.
 */
export function validateTemplateDefinition(tpl) {
  const errors = [];
  const resolved = resolveTemplate(tpl?.slug || tpl?.id || tpl?.layout_configuration?.layout, tpl);

  if (!resolved || !resolved.id) {
    errors.push('Template ID is missing.');
  }
  if (!resolved || !REGISTERED_COMPONENT_KEYS.has(resolved.componentKey)) {
    errors.push('No registered template component found for this layout.');
  }
  if (!resolved?.layoutConfiguration || !resolved.layoutConfiguration.layout) {
    errors.push('Required layout_configuration.layout is missing.');
  }
  if (!Array.isArray(resolved?.editableFields) || resolved.editableFields.length === 0) {
    errors.push('At least one editable field must be configured.');
  } else {
    for (const f of resolved.editableFields) {
      if (!f.key || !f.type || !f.label) {
        errors.push(`Invalid editable field definition (${f.key || 'unknown'}).`);
      }
    }
  }
  if (!resolved?.defaultContent || Object.keys(resolved.defaultContent).length === 0) {
    errors.push('Default demo content is missing.');
  }

  return {
    valid: errors.length === 0,
    errors,
    resolved,
  };
}
