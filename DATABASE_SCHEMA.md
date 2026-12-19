# DATABASE SCHEMA — Keepsake Digital Gifting Platform

**Database:** PostgreSQL (Supabase)  
**Migrations Directory:** `backend/supabase/migrations/`

---

## 1. Existing Migrations

| File | Purpose | Notes |
|---|---|---|
| `001_production_schema.sql` | Core tables, RLS policies, initial plans (`basic`, `silver`, `premium`, `ultimate`) and 12 occasions | Base schema |
| `002_occasions_system.sql` | Extends `occasions`, adds `occasion_templates`, seeds 39 occasions | Uses `display_order` alongside `sort_order` |
| `003_templates_marketplace.sql` | Extends `templates` (`tier`, `layout_configuration`, `supported_sections`, `customization_options`), seeds 15 templates | References `animation_configuration` |
| `004_occasion_design_system.sql` | Extends `occasions` with colors, fonts, layouts, animations, `design_config`; seeds 10 core occasion identities | Covers Birthday, Valentine, Anniversary, Apology, Best Friend, Miss You, Proposal, Long Distance, Parents & Family, Just Because |
| `004_security_and_fixes.sql` | Adds `animation_configuration` column, tightens `surprises`/`surprise_sections` RLS (`status = 'published' and is_paid = true`), adds `handle_new_user()` trigger, adds `storage.objects` RLS | Hardening migration |

---

## 2. Core Entities & Relationships

### Identity & Access
- **`profiles`** (`id` PK → `auth.users.id`, `email`, `full_name`, `avatar_url`, `phone`, `preferences` jsonb, timestamps). Auto-populated via `on_auth_user_created` trigger.
- **`admin_users`** (`user_id` PK → `auth.users.id`, `role` in `super_admin | admin | moderator`). Checked by `public.is_admin()`.

### Catalog & Design Configuration
- **`occasions`** (`id` uuid PK, `name`, `slug` unique, `short_description`, `description`, `category`, `icon`, `thumbnail_url`, `theme_color`, `background_color`, `primary_color`, `secondary_color`, `accent_color`, `heading_font`, `body_font`, `hero_layout`, `decorative_elements` jsonb, `animation_style`, `card_style`, `section_layout`, `cta_style`, `design_config` jsonb, `is_featured`, `is_active`, `sort_order`, `display_order`).
- **`templates`** (`id` uuid PK, `name`, `slug` unique, `occasion_id` FK → `occasions`, `tier`, `description`, `preview_image_url`, `thumbnail_url`, `theme_config` jsonb, `animation_config` jsonb, `animation_configuration` jsonb, `layout_configuration` jsonb, `supported_sections` jsonb, `customization_options` jsonb, `supported_fields` jsonb, `is_premium`, `price_paise`, `is_featured`, `is_published`, `is_active`).
- **`occasion_templates`** (`occasion_id` FK → `occasions`, `template_id` FK → `templates`, `sort_order`, composite PK).
- **`plans`** (`id` text PK, `name`, `slug` unique, `price_paise`, `currency`, `max_photos`, `max_edits`, `allow_music`, `allow_timeline`, `allow_custom_slug`, `validity_days`, `features` jsonb, `is_active`, `sort_order`).

### Customer Surprises & Assets
- **`surprises`** (`id` text PK, `slug` unique, `user_id` FK → `auth.users`, `sender_name`, `receiver_name`, `title`, `occasion_id` FK, `template_id` FK, `plan_id` FK → `plans`, `status` in `draft | published | unpublished`, `is_paid` boolean, `letter` text[], `photos` jsonb, `config` jsonb, `password_hash`, `pin`, `razorpay_order_id`, `razorpay_payment_id`, `publish_at`, `expires_at`, `edit_count`, timestamps).
- **`surprise_sections`** (`id` uuid PK, `surprise_id` FK → `surprises.id` ON DELETE CASCADE, `section_type` in `hero | personal_message | gallery | timeline | letter | reasons | question | gift_reveal | countdown | music | final_message`, `sort_order`, `payload` jsonb, `is_enabled`).
- **`surprise_assets`** (`id` uuid PK, `user_id` FK, `surprise_id` FK, `bucket`, `object_path`, `public_url`, `mime_type`, `size_bytes`).

### Commerce, Coupons & Engagement
- **`orders`** (`id` uuid PK, `user_id` FK, `surprise_id` FK → `surprises`, `plan_id` FK → `plans`, `coupon_id` FK → `coupons`, `gross_amount_paise`, `discount_paise`, `final_amount_paise`, `currency`, `razorpay_order_id` unique, `status` in `created | pending | paid | failed | refunded`).
- **`payments`** (`id` uuid PK, `order_id` FK, `user_id` FK, `surprise_id` FK, `razorpay_order_id`, `razorpay_payment_id` unique, `razorpay_signature`, `amount_paise`, `currency`, `method`, `status` in `captured | failed | pending | refunded`, `raw_payload` jsonb).
- **`webhook_events`** (`event_id` text PK, `event_type`, `payload` jsonb, `processed_at`).
- **`coupons`** (`id` uuid PK, `code` unique, `discount_type` in `percentage | flat`, `discount_value`, `min_order_paise`, `max_uses`, `used_count`, `expires_at`, `is_active`).
- **`reviews`** (`id` uuid PK, `user_id` FK, `surprise_id` FK, `occasion_id` FK, `rating` 1..5, `comment`, `is_approved`).
- **`wishlists`** (`id` uuid PK, `user_id` FK, `template_id` FK, `occasion_id` FK, unique `(user_id, template_id)`).

---

## 3. Planned Migration (`005_platform_completion.sql`)

To support all remaining platform requirements cleanly:
1. **Canonical Plans Alignment**: Ensure `mini` (₹49), `classic` (₹99), `premium` (₹199), and `luxury` (₹399) rows exist in `public.plans` with accurate `max_photos`, `max_edits`, `allow_music`, `allow_timeline`, `allow_custom_slug`, `validity_days`, and `features`.
2. **`coupon_redemptions` table**: Track per-order / per-user coupon redemptions (`id`, `coupon_id` FK, `order_id` FK, `user_id` FK, `discount_paise`, `redeemed_at`) and atomic `used_count` increment.
3. **`support_tickets` table**: Enable Customer Dashboard support submission & Admin Support Management (`id`, `user_id` FK, `email`, `subject`, `category`, `message`, `status` in `open | in_progress | resolved | closed`, `admin_notes`, `created_at`, `updated_at`) with RLS policies.
4. **Occasion-Template Linking**: Ensure all seeded occasions & templates have clean `occasion_templates` mappings.

---

## 4. Storage Buckets & Policies
- `surprise-photos` — User-uploaded surprise photos (public read, authenticated/anon upload).
- `music-assets` — Background music tracks (public read, authenticated upload).
- `profile-images` — User avatars (public read, authenticated upload).
- `template-previews` — Template preview thumbnails (public read, admin-only write).
- `occasion-assets` — Occasion hero images (public read, admin-only write).
