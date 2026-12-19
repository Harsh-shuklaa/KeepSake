-- ============================================================================
-- Migration 009: Fixed Global Pricing System (₹49 / ₹79 / ₹99)
-- Idempotent & Non-Destructive (preserves existing drafts and orders)
-- ============================================================================

-- 1. Upsert the exact three canonical global plans
insert into public.plans (
  id, name, slug, price_paise, currency, max_photos, max_edits,
  allow_music, allow_timeline, allow_custom_slug, validity_days, features, is_active, sort_order
)
values
  (
    'basic', 'Basic', 'basic', 4900, 'INR', 6, 3,
    false, false, false, 60,
    '["Personalized template", "Recipient and sender names", "Personal message", "Up to 6 photo uploads", "Standard template animations", "Unique published URL"]'::jsonb,
    true, 1
  ),
  (
    'premium', 'Premium', 'premium', 7900, 'INR', 18, 10,
    true, true, true, 180,
    '["Everything in Basic", "Up to 18 photo uploads", "Additional captions and memory sections", "Premium animations", "Music selection where supported", "Additional customization options"]'::jsonb,
    true, 2
  ),
  (
    'ultimate', 'Ultimate', 'ultimate', 9900, 'INR', 40, 25,
    true, true, true, 365,
    '["Everything in Premium", "All supported template-specific features", "Up to 40 photo uploads", "Advanced interactive elements", "Additional memory and content sections", "Premium visual experiences"]'::jsonb,
    true, 3
  )
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  price_paise = excluded.price_paise,
  currency = excluded.currency,
  max_photos = excluded.max_photos,
  max_edits = excluded.max_edits,
  allow_music = excluded.allow_music,
  allow_timeline = excluded.allow_timeline,
  allow_custom_slug = excluded.allow_custom_slug,
  validity_days = excluded.validity_days,
  features = excluded.features,
  is_active = true,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 2. Deactivate legacy plan rows without deleting them (keeps existing orders/drafts intact)
update public.plans
set is_active = false,
    updated_at = now()
where id not in ('basic', 'premium', 'ultimate');

-- 3. Enforce ₹49 - ₹99 price bounds for all active plans at DB level
alter table public.plans drop constraint if exists plans_active_price_range_check;
alter table public.plans
  add constraint plans_active_price_range_check
  check (not is_active or (price_paise >= 4900 and price_paise <= 9900));

-- 4. Normalize all templates to starting price ₹49 (global pricing governs actual checkout price)
update public.templates
set price_paise = 4900,
    is_premium = false,
    updated_at = now()
where price_paise is distinct from 4900;

notify pgrst, 'reload schema';
