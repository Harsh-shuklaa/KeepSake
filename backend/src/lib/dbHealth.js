import { supaRest } from './supabaseAdmin.js';
import { getAllCatalogTemplates, getExpectedOccasionMappings } from './templateCatalog.js';

export const EXPECTED_SCHEMA_VERSION = '013';

export const REQUIRED_TABLES = [
  { name: 'occasions', migration: '001_production_schema.sql', publicReadable: true },
  { name: 'templates', migration: '001_production_schema.sql', publicReadable: true },
  { name: 'plans', migration: '001_production_schema.sql', publicReadable: true },
  { name: 'surprises', migration: '001_production_schema.sql', publicReadable: false },
  { name: 'occasion_templates', migration: '002_occasions_system.sql', publicReadable: true },
  { name: 'coupon_redemptions', migration: '005_platform_completion.sql', publicReadable: false },
  { name: 'support_tickets', migration: '005_platform_completion.sql', publicReadable: false },
  { name: 'music_tracks', migration: '010_music_library.sql', publicReadable: true },
  { name: 'recipient_responses', migration: '011_recipient_experience.sql', publicReadable: false },
  { name: 'passcode_attempts', migration: '011_recipient_experience.sql', publicReadable: false },
  { name: 'surprise_views', migration: '012_post_purchase_tracking.sql', publicReadable: false },
  { name: 'app_schema_migrations', migration: '013_schema_metadata.sql', publicReadable: false },
];

export const REQUIRED_COLUMNS = [
  { table: 'occasions', columns: ['primary_color', 'secondary_color', 'accent_color', 'design_config'], migration: '004_occasion_design_system.sql' },
  { table: 'templates', columns: ['tier', 'layout_configuration', 'supported_sections', 'customization_options', 'animation_configuration', 'is_featured', 'is_active', 'is_published', 'display_order'], migration: '003_templates_marketplace.sql' },
  { table: 'occasion_templates', columns: ['occasion_id', 'template_id', 'display_order'], migration: '002_occasions_system.sql' },
  { table: 'surprises', columns: ['password_hint'], migration: '011_recipient_experience.sql' },
  { table: 'surprises', columns: ['view_count', 'first_opened_at', 'last_opened_at'], migration: '012_post_purchase_tracking.sql' },
];

const isMissingTableError = (err) => {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    (err?.status === 404 && (msg.includes('could not find the table') || msg.includes('does not exist')))
  );
};

const isPermissionDeniedError = (err) => {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42501' || err?.status === 401 || err?.status === 403 || msg.includes('permission denied');
};

const isNetworkOrUnavailableError = (err) => {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'CONFIG_ERROR' ||
    err?.status === 502 ||
    err?.status === 503 ||
    err?.status === 504 ||
    msg.includes('fetch failed') ||
    msg.includes('econnrefused') ||
    msg.includes('enotfound') ||
    msg.includes('timeout')
  );
};

const isMissingColumnError = (err) => {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42703' || code === 'PGRST204' || (msg.includes('column') && msg.includes('does not exist'));
};

/**
 * Computes a comprehensive, read-only database health & migration status report.
 * Suitable for Admin Dashboard diagnostics and CLI validation scripts.
 */
export async function checkDatabaseHealth({
  supaQuery = supaRest,
  catalogTemplates = getAllCatalogTemplates(),
  expectedSchemaVersion = EXPECTED_SCHEMA_VERSION,
} = {}) {
  const checkedAt = new Date().toISOString();
  const missingTables = [];
  const restrictedTables = [];
  const missingColumns = [];
  const pendingMigrationSet = new Set();
  const warnings = [];
  let unavailable = false;
  let unavailableReason = null;

  // 1. Check required tables
  for (const tbl of REQUIRED_TABLES) {
    try {
      await supaQuery(`${tbl.name}?select=*&limit=1`);
    } catch (err) {
      if (isMissingTableError(err)) {
        missingTables.push(tbl.name);
        pendingMigrationSet.add(tbl.migration);
      } else if (isPermissionDeniedError(err)) {
        // Table exists, access is restricted by RLS / GRANT for current role
        if (tbl.publicReadable) {
          restrictedTables.push({
            table: tbl.name,
            reason: 'Missing SELECT grant for public/anon role (table exists)',
            migration: tbl.migration,
          });
          warnings.push(`Table "${tbl.name}" exists but is missing public SELECT grant.`);
        }
      } else if (isNetworkOrUnavailableError(err)) {
        unavailable = true;
        unavailableReason = err?.message || 'Database connection unavailable';
        break;
      } else {
        warnings.push(`Unexpected error checking table "${tbl.name}": ${err?.message || 'unknown'}`);
      }
    }
  }

  if (unavailable) {
    return {
      status: 'critical',
      state: 'DATABASE_UNAVAILABLE',
      checkedAt,
      schemaVersion: 'unknown',
      expectedSchemaVersion,
      pendingMigrations: Array.from(pendingMigrationSet),
      missingTables,
      missingColumns,
      missingTemplates: [],
      missingRelationships: [],
      invalidMappings: [],
      duplicateMappings: 0,
      restrictedTables,
      plansStatus: 'unknown',
      warnings: [unavailableReason || 'Database is unreachable. Fallback catalogs may be active.'],
      summary: {
        tablesChecked: REQUIRED_TABLES.length,
        catalogTemplatesExpected: catalogTemplates.length,
        databaseTemplatesFound: 0,
        databaseOccasionsFound: 0,
        databaseMappingsFound: 0,
      },
    };
  }

  // 2. Check required columns
  for (const check of REQUIRED_COLUMNS) {
    if (missingTables.includes(check.table)) continue;
    for (const col of check.columns) {
      try {
        await supaQuery(`${check.table}?select=${encodeURIComponent(col)}&limit=1`);
      } catch (err) {
        if (isMissingColumnError(err)) {
          missingColumns.push(`${check.table}.${col}`);
          pendingMigrationSet.add(check.migration);
        } else if (isNetworkOrUnavailableError(err)) {
          unavailable = true;
          unavailableReason = err?.message || 'Database connection lost during column check';
          break;
        }
        // Permission denied means table exists; ignore column visibility errors under restricted role
      }
    }
    if (unavailable) break;
  }

  // 3. Check app_schema_migrations version if accessible
  let recordedVersion = null;
  if (!missingTables.includes('app_schema_migrations')) {
    try {
      const migrationRows = await supaQuery('app_schema_migrations?select=version,name&order=version.desc&limit=50');
      if (Array.isArray(migrationRows) && migrationRows.length > 0) {
        recordedVersion = migrationRows[0].version;
      }
    } catch {
      // Restricted role cannot read admin-only app_schema_migrations; infer version from schema checks
    }
  }

  // 4. Inspect occasions, templates, occasion_templates, and plans
  let occasions = [];
  let templates = [];
  let links = [];
  let plans = [];

  if (!missingTables.includes('occasions')) {
    try {
      occasions = (await supaQuery('occasions?select=id,slug,name,is_active&limit=500')) || [];
    } catch (err) {
      warnings.push(`Could not query occasions: ${err?.message || 'unknown'}`);
    }
  }

  if (!missingTables.includes('templates')) {
    try {
      templates = (await supaQuery('templates?select=id,slug,name,occasion_id,is_active,is_published,tier,price_paise&limit=500')) || [];
    } catch (err) {
      warnings.push(`Could not query templates: ${err?.message || 'unknown'}`);
    }
  }

  if (!missingTables.includes('occasion_templates')) {
    try {
      links = (await supaQuery('occasion_templates?select=occasion_id,template_id,display_order&limit=1000')) || [];
    } catch (err) {
      warnings.push(`Could not query occasion_templates: ${err?.message || 'unknown'}`);
    }
  }

  if (!missingTables.includes('plans')) {
    try {
      plans = (await supaQuery('plans?select=id,name,price_paise,is_active&limit=50')) || [];
    } catch (err) {
      warnings.push(`Could not query plans: ${err?.message || 'unknown'}`);
    }
  }

  // 5. Compare JS catalog templates vs DB records
  const occById = new Map(occasions.map((o) => [o.id, o]));
  const occBySlug = new Map(occasions.map((o) => [o.slug, o]));
  const tplById = new Map(templates.map((t) => [t.id, t]));
  const tplBySlug = new Map(templates.map((t) => [t.slug, t]));

  const missingTemplates = [];
  const unpublishedCatalogTemplates = [];
  const duplicateTemplateSlugs = [];
  const seenDbSlugs = new Set();

  for (const row of templates) {
    if (seenDbSlugs.has(row.slug)) duplicateTemplateSlugs.push(row.slug);
    seenDbSlugs.add(row.slug);
  }

  for (const cat of catalogTemplates) {
    const dbRow = tplBySlug.get(cat.slug);
    if (!dbRow) {
      missingTemplates.push({
        slug: cat.slug,
        name: cat.name,
        catalogGroup: cat.catalogGroup || 'unknown',
        occasionSlug: cat.occasionSlug || null,
      });
      if (cat.catalogGroup === 'anniversary') {
        pendingMigrationSet.add('007_anniversary_templates.sql');
      } else if (cat.catalogGroup === 'birthday') {
        pendingMigrationSet.add('007_birthday_module.sql');
      } else if (cat.catalogGroup === 'best-friend') {
        pendingMigrationSet.add('008_best_friend_module.sql');
      } else if (cat.catalogGroup === 'valentine') {
        pendingMigrationSet.add('008_valentines_day_templates.sql');
      } else if (cat.catalogGroup === 'aesthetic') {
        pendingMigrationSet.add('006_aesthetic_templates_extension.sql');
      }
    } else if (!dbRow.is_published || !dbRow.is_active) {
      unpublishedCatalogTemplates.push(cat.slug);
    }
  }

  // 6. Verify occasion_templates mappings
  const linkKeySet = new Set();
  let duplicateMappings = 0;
  const orphanMappings = [];

  for (const link of links) {
    const key = `${link.occasion_id}::${link.template_id}`;
    if (linkKeySet.has(key)) {
      duplicateMappings += 1;
    } else {
      linkKeySet.add(key);
    }
    if (!occById.has(link.occasion_id) || !tplById.has(link.template_id)) {
      orphanMappings.push(link);
    }
  }

  const expectedMappings = getExpectedOccasionMappings(catalogTemplates);
  const missingRelationships = [];
  const invalidMappings = [];

  for (const mapping of expectedMappings) {
    const dbOcc = occBySlug.get(mapping.occasionSlug);
    const dbTpl = tplBySlug.get(mapping.templateSlug);
    if (!dbOcc) {
      invalidMappings.push({
        occasionSlug: mapping.occasionSlug,
        templateSlug: mapping.templateSlug,
        reason: 'OCCASION_NOT_FOUND',
      });
      continue;
    }
    if (!dbTpl) {
      // Already tracked under missingTemplates
      missingRelationships.push({
        occasionSlug: mapping.occasionSlug,
        templateSlug: mapping.templateSlug,
        reason: 'TEMPLATE_NOT_IN_DB',
      });
      continue;
    }
    const key = `${dbOcc.id}::${dbTpl.id}`;
    if (!linkKeySet.has(key)) {
      missingRelationships.push({
        occasionSlug: mapping.occasionSlug,
        templateSlug: mapping.templateSlug,
        reason: 'JUNCTION_ROW_MISSING',
      });
    }
  }

  // 7. Verify fixed global pricing plans (basic, premium, ultimate)
  const activePlanIds = new Set(plans.filter((p) => p.is_active !== false).map((p) => p.id));
  const plansHealthy =
    activePlanIds.has('basic') && activePlanIds.has('premium') && activePlanIds.has('ultimate') && activePlanIds.size === 3;
  if (!plansHealthy) {
    warnings.push('Active plans do not match the canonical 3-plan global pricing model (basic, premium, ultimate).');
  }

  // 8. Determine overall health state & inferred schema version
  const pendingMigrations = Array.from(pendingMigrationSet).sort();
  const hasSchemaIssues = missingTables.length > 0 || missingColumns.length > 0 || pendingMigrations.length > 0;
  const hasCatalogIssues =
    missingTemplates.length > 0 ||
    missingRelationships.length > 0 ||
    invalidMappings.length > 0 ||
    duplicateMappings > 0 ||
    duplicateTemplateSlugs.length > 0 ||
    orphanMappings.length > 0;

  let status = 'healthy';
  let state = 'DATABASE_HEALTHY';
  if (hasSchemaIssues) {
    status = 'warning';
    state = 'MIGRATION_PENDING';
  } else if (hasCatalogIssues || !plansHealthy) {
    status = 'warning';
    state = 'CATALOG_INCOMPLETE';
  }

  const schemaVersion =
    recordedVersion ||
    (hasSchemaIssues
      ? 'outdated'
      : expectedSchemaVersion);

  return {
    status,
    state,
    checkedAt,
    schemaVersion,
    expectedSchemaVersion,
    pendingMigrations,
    missingTables,
    missingColumns,
    missingTemplates,
    unpublishedCatalogTemplates,
    duplicateTemplateSlugs,
    missingRelationships,
    invalidMappings,
    orphanMappingsCount: orphanMappings.length,
    duplicateMappings,
    restrictedTables,
    plansStatus: plansHealthy ? 'healthy' : 'warning',
    warnings,
    summary: {
      tablesChecked: REQUIRED_TABLES.length,
      catalogTemplatesExpected: catalogTemplates.length,
      databaseTemplatesFound: templates.length,
      databaseOccasionsFound: occasions.length,
      databaseMappingsFound: links.length,
      expectedMappingsCount: expectedMappings.length,
    },
  };
}
