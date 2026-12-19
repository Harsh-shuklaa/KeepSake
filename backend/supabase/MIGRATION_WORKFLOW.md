# Safe Database Migration & Catalog Synchronization Workflow

## Separation of Responsibilities
- **Schema migrations** (`backend/supabase/migrations/*.sql`): Structural changes only (tables, columns, indexes, constraints, RLS policies, grants, functions).
- **Seed scripts** (`backend/supabase/seeds/*.sql` and `backend/scripts/seedCatalog.js`): Idempotent reference/catalog data synchronization (`occasions`, `templates`, `occasion_templates`).

## Standard Workflow (Development & Production)
1. **Create a new sequentially numbered migration** (`014_<descriptive_name>.sql` — never reuse an existing numeric prefix).
2. **Review the generated SQL** carefully for:
   - Non-destructive DDL (`ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, `ON CONFLICT ... DO NOTHING`).
   - Explicit grants matching RLS policies.
   - Matching column names (e.g., `occasion_templates.display_order`, not `sort_order`).
   - Respecting global pricing (`price_paise = 4900`, `is_premium = false` on `templates`; active plans limited to `basic`, `premium`, `ultimate`).
3. **Apply migration in development** (Supabase SQL Editor or `supabase db push` when linked via CLI).
4. **Verify migration status**:
   ```bash
   npm --prefix backend run db:validate
   ```
5. **Execute catalog synchronization**:
   - Dry run first:
     ```bash
     npm --prefix backend run db:sync:dry-run
     ```
   - Apply via `backend/supabase/seeds/001_catalog_sync.sql` in Supabase SQL Editor, or (when `SUPABASE_SERVICE_ROLE_KEY` is configured):
     ```bash
     npm --prefix backend run db:sync
     ```
6. **Verify template records and `occasion_templates` mappings**:
   ```bash
   npm --prefix backend run db:validate
   ```
7. **Run application tests**:
   ```bash
   npm --prefix backend test
   ```
8. **Deploy** only after validation and tests pass.
9. **Check Admin Dashboard**: Verify the **Database Status** banner displays `Healthy` (green).

## Safety Rules
- Never automatically run destructive migrations on application startup.
- Never commit or expose `SUPABASE_SERVICE_ROLE_KEY` or database passwords.
- Never reset the production database to fix migration drift.
- Never delete existing migration history to hide inconsistencies.
- Do not blindly map every template to every occasion; use explicit catalog definitions.
- Historical duplicate-prefix files in this repo (`004a/004b`, `007a/007b`, `008a/008b`) are tracked explicitly in `013_schema_metadata.sql` (`app_schema_migrations`) rather than renaming history that may already be referenced externally.

## Remaining Manual Steps for Current Production State
Based on the live audit of `wcvdybzwbiqbzvzoeexv.supabase.co`, run these SQL files in order in the **Supabase SQL Editor**:
1. `backend/supabase/migrations/007_anniversary_templates.sql` *(fixed `sort_order` → `display_order` and global pricing `4900`)*
2. `backend/supabase/migrations/012_post_purchase_tracking.sql` *(creates `surprise_views`, `view_count`, `first_opened_at`, `last_opened_at`, and atomic RPCs)*
3. `backend/supabase/migrations/013_schema_metadata.sql` *(creates `app_schema_migrations` and fixes `music_tracks` public SELECT grant)*
4. `backend/supabase/seeds/001_catalog_sync.sql` *(idempotently syncs missing templates and `occasion_templates` mappings)*
