import { fileURLToPath } from 'url';
import { env } from '../src/config/env.js';
import { supaRest } from '../src/lib/supabaseAdmin.js';
import {
  getAllCatalogTemplates,
  getExpectedOccasionMappings,
  validateCatalogDefinitions,
  toTemplateDbRecord,
} from '../src/lib/templateCatalog.js';

/**
 * Pure, testable synchronization planner/executor.
 * Separates schema migrations from reference catalog data seeding.
 *
 * - Never deletes existing valid records or mappings.
 * - Never modifies surprises, orders, payments, or published user content.
 * - Uses slug as stable unique key and reports invalid occasion mappings.
 */
export async function syncCatalog({
  supaQuery = supaRest,
  catalogTemplates = getAllCatalogTemplates(),
  apply = false,
  log = console.log,
} = {}) {
  const result = {
    mode: apply ? 'apply' : 'dry-run',
    templatesInserted: 0,
    templatesAlreadyPresent: 0,
    mappingsInserted: 0,
    mappingsAlreadyPresent: 0,
    invalidMappings: [],
    errors: [],
    actions: [],
  };

  // 1. Fetch existing occasions, templates, and mappings
  const occasions = (await supaQuery('occasions?select=id,slug,name&limit=500')) || [];
  const dbTemplates = (await supaQuery('templates?select=id,slug,name,occasion_id,is_active,is_published&limit=500')) || [];
  const existingLinks = (await supaQuery('occasion_templates?select=occasion_id,template_id,display_order&limit=1000')) || [];

  const occBySlug = new Map(occasions.map((o) => [o.slug, o]));
  const tplBySlug = new Map(dbTemplates.map((t) => [t.slug, t]));
  const validOccSlugs = new Set(occasions.map((o) => o.slug));

  // 2. Validate catalog definitions before touching anything
  const validation = validateCatalogDefinitions(catalogTemplates, validOccSlugs);
  if (!validation.valid) {
    for (const err of validation.errors) {
      if (err.type === 'INVALID_OCCASION_MAPPING') {
        result.invalidMappings.push(err);
      } else {
        result.errors.push(err);
      }
      log(`[WARN] ${err.type}: ${err.message}`);
    }
  }

  // 3. Synchronize missing templates (INSERT only — never overwrite existing records)
  for (const tpl of catalogTemplates) {
    if (tpl.is_active === false || tpl.is_published === false) {
      // Do not automatically publish incomplete templates
      continue;
    }
    const existing = tplBySlug.get(tpl.slug);
    if (existing) {
      result.templatesAlreadyPresent += 1;
      continue;
    }

    const occ = tpl.occasionSlug ? occBySlug.get(tpl.occasionSlug) : null;
    if (tpl.occasionSlug && !occ) {
      log(`[SKIP] Cannot insert template "${tpl.slug}" with unknown occasion "${tpl.occasionSlug}"`);
      continue;
    }

    const record = toTemplateDbRecord(tpl, occ ? occ.id : null);
    result.actions.push({ type: 'INSERT_TEMPLATE', slug: tpl.slug, occasionSlug: tpl.occasionSlug || null });

    if (apply) {
      const inserted = await supaQuery('templates', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates,return=representation',
        body: record,
      });
      if (Array.isArray(inserted) && inserted[0]) {
        tplBySlug.set(tpl.slug, inserted[0]);
        result.templatesInserted += 1;
        log(`[INSERT] Template "${tpl.slug}"`);
      } else {
        result.templatesAlreadyPresent += 1;
      }
    } else {
      result.templatesInserted += 1;
      log(`[DRY-RUN] Would insert template "${tpl.slug}"`);
    }
  }

  // 4. Synchronize missing occasion_templates junction rows
  const linkSet = new Set(existingLinks.map((l) => `${l.occasion_id}::${l.template_id}`));
  const expectedMappings = getExpectedOccasionMappings(catalogTemplates);

  for (const mapping of expectedMappings) {
    const occ = occBySlug.get(mapping.occasionSlug);
    const tpl = tplBySlug.get(mapping.templateSlug);

    if (!occ) {
      const exists = result.invalidMappings.some(
        (m) => m.occasionSlug === mapping.occasionSlug && (m.templateSlug === mapping.templateSlug || m.slug === mapping.templateSlug)
      );
      if (!exists) {
        result.invalidMappings.push({
          type: 'INVALID_OCCASION_MAPPING',
          occasionSlug: mapping.occasionSlug,
          templateSlug: mapping.templateSlug,
          message: `Occasion "${mapping.occasionSlug}" not found for template "${mapping.templateSlug}"`,
        });
      }
      continue;
    }

    if (!tpl) {
      // In dry-run mode, a template scheduled to be inserted won't have a DB UUID yet
      result.actions.push({
        type: 'INSERT_MAPPING',
        occasionSlug: mapping.occasionSlug,
        templateSlug: mapping.templateSlug,
      });
      result.mappingsInserted += 1;
      log(`[${apply ? 'SKIP' : 'DRY-RUN'}] Mapping ${mapping.occasionSlug} <-> ${mapping.templateSlug} (pending template insert)`);
      continue;
    }

    const key = `${occ.id}::${tpl.id}`;
    if (linkSet.has(key)) {
      result.mappingsAlreadyPresent += 1;
      continue;
    }

    result.actions.push({
      type: 'INSERT_MAPPING',
      occasionSlug: mapping.occasionSlug,
      templateSlug: mapping.templateSlug,
    });

    if (apply) {
      await supaQuery('occasion_templates', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates',
        body: {
          occasion_id: occ.id,
          template_id: tpl.id,
          display_order: mapping.displayOrder,
        },
      });
      linkSet.add(key);
      result.mappingsInserted += 1;
      log(`[INSERT] Mapping ${mapping.occasionSlug} <-> ${mapping.templateSlug}`);
    } else {
      result.mappingsInserted += 1;
      log(`[DRY-RUN] Would insert mapping ${mapping.occasionSlug} <-> ${mapping.templateSlug}`);
    }
  }

  return result;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const apply = process.argv.includes('--apply');
  if (apply && !env.supabaseServiceKey) {
    console.error('[ERROR] --apply requires SUPABASE_SERVICE_ROLE_KEY in backend/.env.');
    console.error('Use --dry-run to inspect changes, or run backend/supabase/seeds/001_catalog_sync.sql in Supabase SQL Editor.');
    process.exit(1);
  }

  syncCatalog({ apply })
    .then((res) => {
      console.log('\n=== Catalog Sync Summary ===');
      console.log(JSON.stringify(res, null, 2));
      if (res.errors.length > 0 || res.invalidMappings.length > 0) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error(`[ERROR] Catalog sync failed: ${err.message}`);
      process.exit(1);
    });
}
