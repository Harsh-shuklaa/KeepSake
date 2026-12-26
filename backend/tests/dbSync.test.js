import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../server.js';
import {
  checkDatabaseHealth,
  EXPECTED_SCHEMA_VERSION,
} from '../src/lib/dbHealth.js';
import {
  getAllCatalogTemplates,
  validateCatalogDefinitions,
} from '../src/lib/templateCatalog.js';
import { syncCatalog } from '../scripts/seedCatalog.js';
import { runValidation } from '../scripts/validateDb.js';

function createMockDb({
  occasions = [{ id: 'occ-1', slug: 'anniversary', name: 'Anniversary', is_active: true }],
  templates = [],
  links = [],
  plans = [
    { id: 'basic', name: 'Basic', price_paise: 4900, is_active: true },
    { id: 'premium', name: 'Premium', price_paise: 7900, is_active: true },
    { id: 'ultimate', name: 'Ultimate', price_paise: 9900, is_active: true },
  ],
  missingTables = [],
  missingColumns = [],
  unavailable = false,
  schemaVersion = EXPECTED_SCHEMA_VERSION,
} = {}) {
  const missingTableSet = new Set(missingTables);
  const missingColSet = new Set(missingColumns);
  let seq = 1;

  const query = async (path, options = {}) => {
    if (unavailable) {
      const err = new Error('fetch failed');
      err.code = 'CONFIG_ERROR';
      throw err;
    }

    const [tablePart, qs = ''] = path.split('?');
    const table = tablePart.trim();

    if (missingTableSet.has(table)) {
      const err = new Error(`Could not find the table 'public.${table}' in the schema cache`);
      err.status = 404;
      err.code = 'PGRST205';
      throw err;
    }

    // Column check probe
    const selectMatch = qs.match(/select=([^&]+)/);
    if (selectMatch && !options.method) {
      const cols = decodeURIComponent(selectMatch[1]).split(',').map((s) => s.trim());
      for (const c of cols) {
        if (c !== '*' && missingColSet.has(`${table}.${c}`)) {
          const err = new Error(`column ${table}.${c} does not exist`);
          err.status = 400;
          err.code = '42703';
          throw err;
        }
      }
    }

    if (options.method === 'POST') {
      if (table === 'templates') {
        const body = options.body;
        if (templates.some((t) => t.slug === body.slug)) return [];
        const created = { id: `tpl-${seq++}`, ...body };
        templates.push(created);
        return [created];
      }
      if (table === 'occasion_templates') {
        const body = options.body;
        const exists = links.some((l) => l.occasion_id === body.occasion_id && l.template_id === body.template_id);
        if (!exists) links.push({ ...body });
        return exists ? [] : [body];
      }
    }

    if (table === 'occasions') return occasions;
    if (table === 'templates') return templates;
    if (table === 'occasion_templates') return links;
    if (table === 'plans') return plans;
    if (table === 'app_schema_migrations') return [{ version: schemaVersion, name: 'latest' }];
    return [];
  };

  return { query, getState: () => ({ occasions, templates, links, plans }) };
}

const sampleCatalog = [
  {
    id: 'tpl-anniv-1',
    slug: 'our-love-story',
    name: 'Our Love Story',
    catalogGroup: 'anniversary',
    occasionSlug: 'anniversary',
    layout_configuration: { layout: 'our-love-story' },
    is_active: true,
    is_published: true,
    display_order: 1,
  },
];

test('Catalog definitions have no duplicate IDs/slugs and all required fields', () => {
  const all = getAllCatalogTemplates();
  const result = validateCatalogDefinitions(all);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.equal(all.length, 66);
});

test('SCENARIO A: All migrations applied and catalog synced reports Healthy', async () => {
  const db = createMockDb({
    templates: [{ id: 't1', slug: 'our-love-story', name: 'Our Love Story', occasion_id: 'occ-1', is_active: true, is_published: true }],
    links: [{ occasion_id: 'occ-1', template_id: 't1', display_order: 1 }],
  });

  const health = await checkDatabaseHealth({ supaQuery: db.query, catalogTemplates: sampleCatalog });
  assert.equal(health.status, 'healthy');
  assert.equal(health.state, 'DATABASE_HEALTHY');
  assert.equal(health.pendingMigrations.length, 0);
  assert.equal(health.missingTables.length, 0);
  assert.equal(health.missingColumns.length, 0);
  assert.equal(health.missingTemplates.length, 0);
  assert.equal(health.missingRelationships.length, 0);
});

test('SCENARIO B: Missing migration table/columns reports Migration Pending', async () => {
  const db = createMockDb({
    missingTables: ['surprise_views', 'app_schema_migrations'],
    missingColumns: ['surprises.view_count'],
    templates: [{ id: 't1', slug: 'our-love-story', name: 'Our Love Story', occasion_id: 'occ-1', is_active: true, is_published: true }],
    links: [{ occasion_id: 'occ-1', template_id: 't1', display_order: 1 }],
  });

  const health = await checkDatabaseHealth({ supaQuery: db.query, catalogTemplates: sampleCatalog });
  assert.equal(health.status, 'warning');
  assert.equal(health.state, 'MIGRATION_PENDING');
  assert.ok(health.missingTables.includes('surprise_views'));
  assert.ok(health.missingColumns.includes('surprises.view_count'));
  assert.ok(health.pendingMigrations.includes('012_post_purchase_tracking.sql'));
});

test('SCENARIO C: Catalog templates missing from DB are identified', async () => {
  const db = createMockDb({ templates: [], links: [] });
  const health = await checkDatabaseHealth({ supaQuery: db.query, catalogTemplates: sampleCatalog });
  assert.equal(health.missingTemplates.length, 1);
  assert.equal(health.missingTemplates[0].slug, 'our-love-story');
  assert.ok(health.pendingMigrations.includes('007_anniversary_templates.sql'));
});

test('SCENARIO D & E: Empty occasion_templates gets populated idempotently across double run', async () => {
  const db = createMockDb({
    templates: [{ id: 't1', slug: 'our-love-story', name: 'Our Love Story', occasion_id: 'occ-1', is_active: true, is_published: true }],
    links: [],
  });

  const first = await syncCatalog({ supaQuery: db.query, catalogTemplates: sampleCatalog, apply: true, log: () => {} });
  assert.equal(first.templatesInserted, 0);
  assert.equal(first.mappingsInserted, 1);
  assert.equal(db.getState().links.length, 1);

  const second = await syncCatalog({ supaQuery: db.query, catalogTemplates: sampleCatalog, apply: true, log: () => {} });
  assert.equal(second.templatesInserted, 0);
  assert.equal(second.mappingsInserted, 0);
  assert.equal(second.mappingsAlreadyPresent, 1);
  assert.equal(db.getState().links.length, 1);
});

test('SCENARIO F: Database unavailable reports critical DATABASE_UNAVAILABLE', async () => {
  const db = createMockDb({ unavailable: true });
  const health = await checkDatabaseHealth({ supaQuery: db.query, catalogTemplates: sampleCatalog });
  assert.equal(health.status, 'critical');
  assert.equal(health.state, 'DATABASE_UNAVAILABLE');
});

test('SCENARIO G: Invalid occasion mapping is reported without creating bogus records', async () => {
  const badCatalog = [
    {
      id: 'tpl-bad',
      slug: 'bad-occ-template',
      name: 'Bad Occasion Template',
      catalogGroup: 'anniversary',
      occasionSlug: 'nonexistent-occasion',
      layout_configuration: { layout: 'bad' },
      is_active: true,
      is_published: true,
      display_order: 99,
    },
  ];
  const db = createMockDb({ templates: [], links: [] });
  const result = await syncCatalog({ supaQuery: db.query, catalogTemplates: badCatalog, apply: true, log: () => {} });
  assert.equal(result.templatesInserted, 0);
  assert.equal(result.mappingsInserted, 0);
  assert.equal(result.invalidMappings.length, 1);
  assert.equal(db.getState().templates.length, 0);
  assert.equal(db.getState().links.length, 0);
});

test('Validation runner fails clearly when schema is out of sync', async () => {
  const db = createMockDb({ missingTables: ['surprise_views'] });
  const report = await runValidation({ supaQuery: db.query, catalogTemplates: sampleCatalog });
  assert.equal(report.ok, false);
  assert.ok(report.failedCount > 0);
});

test('GET /api/admin/db-health enforces admin authentication', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  try {
    const status = await new Promise((resolve, reject) => {
      const req = http.get(`http://127.0.0.1:${port}/api/admin/db-health`, (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode));
      });
      req.on('error', reject);
    });
    assert.equal(status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
