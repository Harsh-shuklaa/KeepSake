import { fileURLToPath } from 'url';
import { checkDatabaseHealth } from '../src/lib/dbHealth.js';
import { getAllCatalogTemplates, validateCatalogDefinitions } from '../src/lib/templateCatalog.js';

/**
 * Automated validation script checking:
 * 1. Code catalog integrity (no duplicate IDs/slugs, complete definitions)
 * 2. Required DB tables exist
 * 3. Required DB columns exist
 * 4. Expected templates exist in DB
 * 5. Expected occasions exist
 * 6. Expected occasion_templates mappings exist
 * 7. No duplicate template slugs
 * 8. No duplicate occasion_templates mappings
 * 9. No orphan/invalid FK relationships
 * 10. Schema version matches expected version
 */
export async function runValidation(options = {}) {
  const catalog = getAllCatalogTemplates();
  const catalogCheck = validateCatalogDefinitions(catalog);
  const health = await checkDatabaseHealth(options);

  const checks = [
    { name: 'Catalog definitions valid', pass: catalogCheck.valid, detail: catalogCheck.valid ? `${catalogCheck.totalTemplates} templates` : `${catalogCheck.errors.length} error(s)` },
    { name: 'Database reachable', pass: health.state !== 'DATABASE_UNAVAILABLE', detail: health.state },
    { name: 'Required tables exist', pass: health.missingTables.length === 0, detail: health.missingTables.length === 0 ? `${health.summary.tablesChecked} checked` : health.missingTables.join(', ') },
    { name: 'Required columns exist', pass: health.missingColumns.length === 0, detail: health.missingColumns.length === 0 ? 'OK' : health.missingColumns.join(', ') },
    { name: 'Expected templates exist in DB', pass: health.missingTemplates.length === 0, detail: health.missingTemplates.length === 0 ? `${health.summary.catalogTemplatesExpected} synced` : health.missingTemplates.map((t) => t.slug).join(', ') },
    { name: 'No duplicate template slugs', pass: (health.duplicateTemplateSlugs || []).length === 0, detail: (health.duplicateTemplateSlugs || []).join(', ') || 'OK' },
    { name: 'Expected occasion_templates mappings exist', pass: health.missingRelationships.length === 0, detail: health.missingRelationships.length === 0 ? `${health.summary.expectedMappingsCount} synced` : `${health.missingRelationships.length} missing` },
    { name: 'No duplicate occasion_templates mappings', pass: health.duplicateMappings === 0, detail: health.duplicateMappings === 0 ? 'OK' : `${health.duplicateMappings} duplicate(s)` },
    { name: 'No invalid/orphan FK relationships', pass: health.invalidMappings.length === 0 && (health.orphanMappingsCount || 0) === 0, detail: `invalid=${health.invalidMappings.length}, orphan=${health.orphanMappingsCount || 0}` },
    { name: 'Schema version up to date', pass: health.pendingMigrations.length === 0 && health.schemaVersion === health.expectedSchemaVersion, detail: `current=${health.schemaVersion}, expected=${health.expectedSchemaVersion}` },
  ];

  const failed = checks.filter((c) => !c.pass);
  return {
    ok: failed.length === 0,
    checks,
    failedCount: failed.length,
    health,
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runValidation()
    .then((report) => {
      console.log('\n=== Database Migration & Catalog Validation ===');
      for (const c of report.checks) {
        console.log(`${c.pass ? 'PASS' : 'FAIL'} | ${c.name} (${c.detail})`);
      }
      if (report.health.pendingMigrations.length > 0) {
        console.log('\nPending migrations:', report.health.pendingMigrations.join(', '));
      }
      if (!report.ok) {
        console.error(`\nValidation failed (${report.failedCount} check(s) failed).`);
        process.exit(1);
      }
      console.log('\nAll validation checks passed.');
    })
    .catch((err) => {
      console.error(`[ERROR] Validation crashed: ${err.message}`);
      process.exit(1);
    });
}
