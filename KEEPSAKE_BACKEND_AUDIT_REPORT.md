# KEEPSAKE — Comprehensive Backend & Security Audit Report

**Audit Date:** 2026-12-28  
**Audit Mode:** Read-Only Static Code Review, Configuration Hygiene Check, and Safe Offline Automated Test Execution  
**Scope:** `backend/` (Node.js ESM HTTP server, routes, middleware, libs, validators, SQL migrations 001–022, test suite) + relevant `frontend/src/lib/` API/Storage clients  
**Status Note:** No source code, database schemas, migrations, environment variables, or production records were modified. Live Supabase database access, live RLS testing, and live Razorpay calls were **not** available in this sandboxed environment; therefore all DB/RLS findings are explicitly marked **Code-Inspected (Not Live-Verified)**.

---

## A. Executive Summary

- **Overall Backend Quality:** **Above-average for an early-stage MVP, not yet hardened for commercial production launch.**
- **Production Readiness:** **CONDITIONAL NO (Fix Critical & High Issues First).**
- **Major Strengths:**
  - Zero third-party Express/npm dependency bloat — pure Node.js ESM (`node:http`, `node:crypto`, `fetch`, `zlib`) keeps supply-chain attack surface minimal.
  - Strong foundational payment practices: server-side order creation, server-side pricing computation, HMAC-SHA256 `timingSafeEqual` signature verification for both checkout callbacks and webhooks, and `webhook_events` table idempotency.
  - Careful security hygiene in several modules: `scrypt` password hashing with per-user salt, `timingSafeEqual` PIN/token checks, magic-byte validation on image/audio/video uploads, SSRF protection on photo download proxy, HTML escaping on Open Graph metadata, and owner-scoped atomic RPCs (`record_surprise_view`, `consume_surprise_edit`, `increment_coupon_usage`).
  - All **86/86 offline automated tests** pass (`node --test tests/*.test.js` on Node `v22.16.0`).
- **Major Weaknesses:**
  - **Empty-key HMAC vulnerability** if `UNLOCK_TOKEN_SECRET` is omitted in production (`env.js` returns `''` and `passcodeLimiter.js` signs/verifies with `''` without throwing).
  - **Silent `service_role` fallback & missing `env` guardrails**: `supabaseAdmin.js` silently falls back to `SUPABASE_ANON_KEY` if `SUPABASE_SERVICE_ROLE_KEY` is missing; `backend/.env` is missing `RAZORPAY_WEBHOOK_SECRET`, `UNLOCK_TOKEN_SECRET`, `CORS_ORIGINS`, `PUBLIC_SITE_URL`, and `NODE_ENV`.
  - **Payment flow integrity gaps**: `verify-payment` can proceed if `order` row lookup fails (`if (order && ...)`), silently swallowing order-lookup errors and trusting `surprise.plan_id`; `create-order` ignores DB template pricing for ₹149 editions and reads from the static JS catalog; `POST /api/verify-payment` does not reject an already-used `razorpay_payment_id` mapped to a *different* `surpriseId` (wait — it checks `payments?razorpay_payment_id=eq...`, which returns `verified: true, idempotent: true` for the caller's `surpriseId`!).
  - **Broken authorization edge case on `guestSessionId` & `PATCH /api/surprises/:id`**: A user supplying an arbitrary `user` token can claim a legacy `user_id IS NULL` draft that lacks a `guestSessionId`; `POST /api/storage/register-asset` lets unauthenticated callers register arbitrary metadata under `guest-*` folders; `POST /api/surprises` silently ignores invalid/expired `coupon` or non-UUID values and lacks request-level body validation on `photos` (URL check only exists in `PATCH`, not `POST`!).
  - **In-memory rate limiting & passcode lockout** (`Map`-based, trusts spoofable `x-forwarded-for` first hop) will not hold across restarts or multiple instances.
  - **Database migration hygiene issues**: Duplicate numeric prefixes (`004_`, `007_`, `008_`), `EXPECTED_SCHEMA_VERSION = '019'` while migrations extend to `022`, and pricing model conflict between migration `009` (₹49–₹99 enforced DB constraint) and migrations `021`/`022` (₹149 templates).

---

## B. Architecture Review

### Stack & Runtime
- **Runtime:** Node.js `v22.16.0` (ESM, `"type": "module"`).
- **HTTP Framework:** Raw built-in `http.createServer` in [server.js](file:///d:/projects/Keepsake/backend/server.js) — no Express/Fastify.
- **Database & Auth & Storage:** Supabase (PostgreSQL + PostgREST + GoTrue Auth + Supabase Storage) accessed via raw `fetch()` wrappers in [supabaseAdmin.js](file:///d:/projects/Keepsake/backend/src/lib/supabaseAdmin.js).
- **Payments:** Razorpay REST API (`/v1/orders`, `/v1/payments/:id/refund`) + HMAC-SHA256 webhooks.
- **External Dependencies:** **0** npm runtime dependencies in [package.json](file:///d:/projects/Keepsake/backend/package.json).
- **Background Jobs:** None (abandoned asset cleanup is manual via `POST /api/admin/storage/cleanup` and `POST /api/storage/cleanup-abandoned`).
- **Logging:** Unstructured `console.log` / `console.error` / `console.warn` (no JSON logs, no request IDs, no external sink).

### Request Flow
```mermaid
flowchart LR
    Client["React SPA / Social Crawler"] --> HTTP["Node http.createServer\n(server.js)"]
    HTTP --> CORS["Inline CORS Headers"]
    CORS --> RL["Global In-Memory\nrateLimit (120/min/IP)"]
    RL --> Router["Sequential if/else\nRoute Chain (11 modules)"]
    Router --> Auth["auth.js\n(optionalAuth / requireAuth / requireAdmin)"]
    Auth --> GoTrue["Supabase GoTrue\n/auth/v1/user"]
    Router --> Supa["supabaseAdmin.js\n(supaRest / supaStorage*)"]
    Supa --> PG["Supabase PostgREST\n(service_role by default!)"]
    Supa --> Bucket["Supabase Storage"]
    Router --> RZP["Razorpay API\n(orders / refunds)"]
    Router --> Err["Centralized catch\n(AppError -> sendJson)"]
```

### Architectural Weaknesses Identified
| Issue | Evidence |
|---|---|
| **No service/controller separation** | Business logic, DB queries, Razorpay calls, and HTTP parsing live directly inside large route files (`surprises.js`: 878 lines, `payments.js`: 630 lines, `occasions.js`: 440 lines, `storage.js`: 418 lines). |
| **Hardcoded founder coupon & email** | `FOUNDER_COUPON_CODE = 'CEOOFKEEPSAKE'` and a hardcoded personal Gmail address appear in **both** [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L36-L37) and [catalog.js](file:///d:/projects/Keepsake/backend/src/routes/catalog.js#L10-L11) (duplicate logic + hardcoded business secret). |
| **Duplicate helper definitions** | `UUID_REGEX` / `toUuidOrNull` defined in `schemas.js` AND twice inside `surprises.js` (lines 285 and 552). `readRawBinaryBody` in `storage.js` duplicates `readRawBodyBuffer` in `responses.js`. Two separate cleanup endpoints exist (`POST /api/storage/cleanup-abandoned` and `POST /api/admin/storage/cleanup`) with different cutoffs (24h vs 7d). |
| **Duplicate `recordRecipientView` call** | In `surprises.js` (lines 790–805), check the unlock handler for duplicated tail logic — lines 795–799 appear to contain the end of the unlock block cleanly, while the `validatePhotoUrls` / `isAllowedPhotoDownloadUrl` helpers are declared **inside** the `PATCH /api/surprises/:id` handler block instead of module scope (lines 285–336), relying on JS hoisting/scoping. |
| **Dual source of truth for catalog & pricing** | Catalog templates live in 10 JS files (`src/data/*.js`) AND PostgreSQL (`templates`), with silent fallback to JS on DB errors. `payments.js` reads ₹149 prices from JS while `templates.js` overwrites template `price_paise` to `4900`. |
| **Fallback `supaRest` uses `service_role` by default** | When `token` is omitted in `supaRest()`, it sends `SUPABASE_SERVICE_ROLE_KEY`, bypassing PostgreSQL RLS entirely. Several routes omit `token` on sensitive reads/writes and rely solely on JS checks. |
| **Missing HTTP timeouts & retries** | Every `fetch()` call to Supabase and Razorpay lacks an `AbortController` timeout and retry/backoff strategy. |

---

## C. API Audit

All endpoints discovered across the 11 route modules in `backend/src/routes/`:

| Endpoint | Purpose | Authentication | Validation | Security | Status |
|---|---|---|---|---|---|
| `GET /` & `GET /api/health` | Health check | None | N/A | Leaks `env`, `supabaseConfigured`, `razorpayConfigured` booleans (minor) | Code-Inspected (OK) |
| `POST /api/auth/otp/send` | Send email OTP | None | `validateEmail` | Global RL only (no per-email/OTP send throttle!) | Medium Risk |
| `POST /api/auth/otp/verify` | Verify email OTP | None | Email + token len >= 6 | Global RL only (brute-forceable OTP if Supabase RL isn't strict) | Medium Risk |
| `GET /api/auth/oauth/google` | Return Google OAuth URL | None | None | **Open redirect** via arbitrary `redirect_to` query param (relies on Supabase allowlist) | Low–Medium |
| `POST /api/auth/register` | Signup | None | Email, password >= 6 | Weak password policy (6 chars); global RL only | Medium Risk |
| `POST /api/auth/login` | Login | None | Email, non-empty password | Global RL only (no per-account lockout/throttle) | Medium Risk |
| `POST /api/auth/refresh` | Refresh JWT | None (refresh token) | Non-empty `refreshToken` | Proxies to Supabase | Code-Inspected (OK) |
| `POST /api/auth/forgot-password` | Password reset email | None | `validateEmail` | Non-enumerating message; global RL only | Low Risk |
| `POST /api/auth/resend-verification` | Resend signup email | None | `validateEmail` | Global RL only | Low Risk |
| `GET /api/auth/me` | Current user + admin flag | `requireAuth` | N/A | Uses user token for `profiles` & `admin_users` | Code-Inspected (OK) |
| `PATCH /api/profile` | Update user profile | `requireAuth` | Basic `sanitizeText` | Allows arbitrary `preferences` JSON without size/schema check; `avatarUrl` not URL-validated | Low–Medium |
| `GET /api/dashboard` | User dashboard aggregate | `requireAuth` | N/A | Owner-scoped via `user.id` + `token`; `plans` fetched w/ service_role; `.in()` filter on `ownedIds` unbounded | Low–Medium |
| `GET /api/plans` | Public pricing plans | None | N/A | Returns canonical 3 plans | Code-Inspected (OK) |
| `GET /api/reviews` | Approved reviews | None | Optional `occasionId` | `select=*` exposes `user_id` of reviewers | Low Risk |
| `POST /api/reviews` | Create review | `requireAuth` | Rating int 1..5 | Does not verify user actually owns/paid for `surpriseId`; auto-approved (`is_approved: true` default in DB!) | Medium Risk |
| `GET /api/wishlists` | User wishlist | `requireAuth` | N/A | Owner-scoped + user token | Code-Inspected (OK) |
| `POST /api/wishlists` | Add wishlist item | `requireAuth` | Non-empty `templateId` | Missing UUID validation | Low Risk |
| `DELETE /api/wishlists/:templateId` | Remove wishlist item | `requireAuth` | Path param | Owner-scoped + user token | Code-Inspected (OK) |
| `POST /api/coupons/validate` | Validate coupon code | Optional (Founder only) | Code + strict `planId` | Hardcoded founder coupon/email; no dedicated RL (coupon enumeration) | Medium Risk |
| `GET /api/support/tickets` | User tickets | `requireAuth` | N/A | Owner-scoped + user token | Code-Inspected (OK) |
| `POST /api/support/tickets` | Create support ticket | `requireAuth` | Subject + message | No length caps; `category` unsanitized enum | Low Risk |
| `GET /api/occasions` | List active occasions | None | `limit`<=200, `offset`>=0 | PostgREST `search` interpolated into `or=(...)` (encoded, low risk but allows wildcard/filter chars like `,`, `)`) | Medium Risk |
| `GET /api/occasions/featured` | Featured occasions | None | N/A | Safe | Code-Inspected (OK) |
| `GET /api/occasions/categories` | Occasion category counts | None | N/A | Safe | Code-Inspected (OK) |
| `GET /api/occasions/:slug` | Occasion + templates | None | Slug | Falls back to JS catalog | Code-Inspected (OK) |
| `GET /api/templates` | List templates | None | `limit`<=200, `offset`>=0 | PostgREST `or=(name.ilike.*...*)` filter injection risk via `,` / `)` | Medium Risk |
| `GET /api/templates/:slug` | Template detail | None | Slug/UUID | Falls back to JS catalog | Code-Inspected (OK) |
| `GET /api/music/tracks` | Music tracks | None | Query params | Safe | Code-Inspected (OK) |
| `GET /api/music/tracks/:id` | Single music track | None | Path param | Safe | Code-Inspected (OK) |
| `POST /api/surprises` | Create draft surprise | `optionalAuth` / Guest | `validateSurprisePayload` | **Missing photo URL & photo count validation on POST**; `user_id: null` allowed w/o `guestSessionId` | High Risk |
| `GET /api/surprises/my` | List own surprises | `requireAuth` | N/A | `select=*` leaks `password_hash`, `pin`, `razorpay_payment_id`? (Sanitized by `sanitizePublicSurprise` — OK); **no pagination** | Low Risk |
| `GET /api/surprises/:id` | Get draft/owned surprise | `optionalAuth` / Guest | `assertSurpriseOwnerOrGuest` | Legacy `user_id IS NULL && !guestSessionId` readable by **any** logged-in user! | High Risk |
| `PATCH /api/surprises/:id` | Update surprise | `optionalAuth` / Guest | Ownership + photo limit + atomic edit slot | **Skips `sanitizeText` on `senderName`, `receiverName`, `title`, `config`, `letter` in PATCH**; `planId` not normalized/validated on unpaid draft | High Risk |
| `POST /api/surprises/:id/duplicate` | Duplicate surprise | `requireAuth` | Owner check | Good (`is_paid: false, status: draft`) | Code-Inspected (OK) |
| `DELETE /api/surprises/:id` | Delete surprise | `requireAuth` | Owner check | Does not delete associated Storage objects (orphan files) | Low–Medium |
| `POST /api/surprises/:id/publish` | Publish paid surprise | `optionalAuth` / Guest | `is_paid` + owner check | Good (`402` if unpaid); skips `sanitizeContentObject` on `body.config` | Medium Risk |
| `POST /api/surprises/:id/unpublish` | Unpublish surprise | `requireAuth` | Owner check | Safe | Code-Inspected (OK) |
| `GET /api/public/surprises/:slug` | Public gift view | None | Status + paid + schedule + expiry + lock | Returns `locked: true` without content when password-protected; bot/preview-filtered view tracking | Code-Inspected (OK) |
| `GET /api/public/surprises/:slug/hint` | Passcode hint | None | Status + paid + schedule + expiry | Safe | Code-Inspected (OK) |
| `POST /api/public/surprises/:slug/unlock` | Unlock gift w/ passcode | None | `assertPasscodeNotLocked` | **Empty HMAC secret risk in prod**; in-memory lockout; spoofable `x-forwarded-for` | Critical Risk |
| `GET /api/public/surprises/:slug/photos/:idx/download` | Proxy download photo | None (unlock token if locked) | SSRF check restricts to Supabase Storage origin | Good SSRF restriction; buffers entire image in memory; `Access-Control-Allow-Origin: *` hardcoded | Low–Medium |
| `GET /api/public/response-config` | Voice upload limits | None | N/A | Safe | Code-Inspected (OK) |
| `POST /api/public/surprises/:slug/voice-note` | Upload recipient voice note | None (unlock token if locked) | `voiceUploadLimiter` (10/min), MIME + magic bytes + size | Good; orphaned files if response submit fails | Low Risk |
| `POST /api/public/surprises/:slug/responses` | Submit reaction/reply/voice | None (unlock token if locked) | `responseSubmitLimiter` (20/min) + schema check | Good; verify `voiceStoragePath` actually exists? (Not checked) | Low Risk |
| `GET /api/responses` | List sender's responses | `requireAuth` | N/A | Owner-scoped; **N+1** `supaStorageSignUrl` calls (no pagination!) | Medium Risk |
| `PATCH /api/responses/:id/read` | Mark response read | `requireAuth` | Owner check via surprise | Good | Code-Inspected (OK) |
| `POST /api/responses/mark-all-read` | Mark all read | `requireAuth` | Owner-scoped | Good | Code-Inspected (OK) |
| `POST /api/create-order` | Create Razorpay order | `optionalAuth` / Guest | Owner check + plan + template tier | **Uses static JS catalog for ₹149 pricing**; no rate limit beyond global 120/min; `freeOrderId` path skips `orders` idempotency | High Risk |
| `POST /api/verify-payment` | Verify Razorpay signature | `optionalAuth` / Guest | HMAC-SHA256 `timingSafeEqual` + owner check | **Idempotency bug**: returns `verified: true` even if `razorpay_payment_id` belongs to a *different* `surpriseId`! Also ignores failed `orders` lookup. | Critical Risk |
| `GET /api/surprises/:id/payment-status` | Poll payment status | `optionalAuth` / Guest | Owner check | Good | Code-Inspected (OK) |
| `POST /api/webhooks/razorpay` | Razorpay webhook | HMAC Signature | `x-razorpay-signature` + `event_id` idempotency | **Webhook secret missing in `backend/.env`**; `webhook_events` insert race condition (check-then-insert instead of insert-first conflict check); swallows DB errors and returns `200 OK`! | Critical Risk |
| `POST /api/storage/guest-session` | Mint guest upload token | None | Verifies existing token if provided | Falls back to `SUPABASE_ANON_KEY` or literal dev secret if `service_role` & `razorpayKeySecret` missing | Medium Risk |
| `POST /api/storage/upload` | Upload photo | `requireAuth` or Guest token | MIME + magic bytes + 5MB cap | Good; no per-user quota/rate limit (global 120/min only) | Medium Risk |
| `POST /api/storage/upload-media` | Upload audio/video | `requireAuth` or Guest token | MIME + magic bytes + 10MB/25MB cap | Good; buffers 25MB in RAM per upload (OOM risk under concurrency!) | High Risk |
| `POST /api/storage/register-asset` | Register asset metadata | `optionalAuth` | `validateUploadMetadata` | Allows unauthenticated registration of `guest-*` paths without `x-guest-token` | Medium Risk |
| `POST /api/storage/cleanup-abandoned` | Cleanup abandoned assets (24h) | `requireAdmin` | `olderThanHours` >= 1 | Duplicate of `/api/admin/storage/cleanup` | Low Risk |
| `DELETE /api/storage/assets/:id` | Delete own asset | `requireAuth` | Owner check | Good | Code-Inspected (OK) |
| `GET /api/og-meta/:slug` | JSON OG metadata | None | `evaluateSurpriseVisibility` | Good privacy filtering | Code-Inspected (OK) |
| `GET /api/og-image/:slug` | Dynamic PNG/SVG OG card | None | `evaluateSurpriseVisibility` | **CPU DoS risk**: pure-JS 1200×630 PNG `zlib.deflateSync` runs synchronously on event loop per uncached slug! | High Risk |
| `GET /s/:slug` & `/surprise/:slug` | SSR OG HTML wrapper | None | `evaluateSurpriseVisibility` | Escaped HTML; good | Code-Inspected (OK) |
| `GET /api/admin/*`, `POST/PATCH/DELETE /api/admin/*` | Admin dashboard, plans, coupons, users, orders, payments, refunds, reviews, support, db-health, occasions, templates | `requireAdmin` | Server-side `admin_users` lookup | **All admin endpoints protected**; `/api/admin/analytics` loads full tables into RAM (no SQL `COUNT`/`SUM`); `POST /api/admin/coupons` lacks enum/bounds checks on `discount_value` (e.g. >100% percentage!); `POST /api/admin/payments/:id/refund` does not unpublish the associated surprise (unlike webhook!) | High Risk |

---

## D. Database Audit

### Core Tables & Migration Observations (Code-Inspected)
All 24 SQL migration files under `backend/supabase/migrations/` were inspected:
- Core tables: `profiles`, `admin_users`, `occasions`, `plans`, `templates`, `occasion_templates`, `coupons`, `coupon_redemptions`, `surprises`, `surprise_sections`, `surprise_assets`, `orders`, `payments`, `webhook_events`, `reviews`, `wishlists`, `support_tickets`, `music_tracks`, `recipient_responses`, `passcode_attempts`, `surprise_views`, `app_schema_migrations`.

### Specific Migration & Schema Issues
1. **Duplicate Numeric Migration Prefixes** — Risk of out-of-order execution in automated tooling:
   - `004_occasion_design_system.sql` and `004_security_and_fixes.sql`
   - `007_anniversary_templates.sql` and `007_birthday_module.sql`
   - `008_best_friend_module.sql` and `008_valentines_day_templates.sql`
2. **Schema Version Drift**:
   - [dbHealth.js](file:///d:/projects/Keepsake/backend/src/lib/dbHealth.js#L4) sets `EXPECTED_SCHEMA_VERSION = '019'`, while migrations `020`, `021`, and `022` exist and do **not** record themselves in `app_schema_migrations`.
3. **Pricing Model Contradiction (Migration 009 vs 021/022)**:
   - `009_fixed_global_pricing.sql` enforces `plans_active_price_range_check` (`4900..9900`) and normalizes every template to `price_paise = 4900`, `is_premium = false`.
   - `021_birthday_nocturnal_luxury.sql` and `022_anniversary_149_our_love_story.sql` insert `14900` (₹149) templates with `is_premium = true`.
4. **Missing Indexes & Constraints**:
   - `payments(razorpay_order_id)` and `payments(surprise_id)` lack indexes (queried by `payment-status` and webhooks).
   - `surprises(razorpay_payment_id)` lacks a `UNIQUE` index (allows one payment ID on multiple surprises if an application bug occurs).
   - `surprises.slug` has a partial unique index (`idx_surprises_slug_unique`), **good**, but `id` and `slug` are queried with `or=(slug.eq.X,id.eq.X)`, meaning a user's `slug` could collide with another row's `id`.
   - `coupons.discount_value` check is only `> 0`, missing `<= 100` when `discount_type = 'percentage'`.
   - `surprises.pin` plaintext legacy column still exists in the schema (`001_production_schema.sql`) and `unlock` still accepts plaintext comparison against it.
   - `orders.plan_id` has a FK to `plans(id)` while `templates` checkout logic for ₹149 templates charges `14900` against `plan_id = 'ultimate'` (which is ₹99 in `plans`).
5. **Migration 006 & 008 Inspection**:
   - `006_aesthetic_templates_extension.sql`: Idempotent (`on conflict (slug) do update`), inserts 12 aesthetic templates with `occasion_id = null` and legacy `price_paise` (`4900`..`39900`). Does **not** link them in `occasion_templates`.
   - `008_best_friend_module.sql` & `008_valentines_day_templates.sql`: Idempotent inserts with `occasion_templates` links, also using legacy `price_paise` (`4900`..`39900`) — requires `009` to run after them to normalize prices. Note both share prefix `008_` and are safe to run in either order, but automated runners sorting by number prefix may behave inconsistently.
6. **Live DB Consistency:** **NOT VERIFIED** (no live Supabase connection available from sandbox).

---

## E. Authentication and Authorization

| Critical Security Test | Result (Code-Inspected) | Details |
|---|---|---|
| **1. Can User A access User B's gifts?** | **NO** for owned gifts; **YES for legacy unowned drafts** | Owned gifts (`user_id` set) are blocked with `403 FORBIDDEN` by `assertSurpriseOwnerOrGuest`. However, if a draft has `user_id IS NULL` AND no `guestSessionId`, [surpriseAccess.js](file:///d:/projects/Keepsake/backend/src/lib/surpriseAccess.js#L29-L31) grants access to **any** authenticated user. |
| **2. Can User A edit another user's gift?** | **NO** for owned gifts; **YES for legacy unowned drafts** | Same edge case in `assertSurpriseOwnerOrGuest` — any logged-in user can PATCH and claim (`updates.user_id = user.id`) a `user_id IS NULL` draft that lacks `guestSessionId`. |
| **3. Can a user access another user's uploaded images?** | **YES (by URL)** | `surprise-photos`, `profile-images`, and `music-assets` are **public** Supabase Storage buckets (by design for published gifts). Anyone with the URL can read them, including unpublished draft photos and guest photos. `recipient-voice-notes` is properly **private** with 1-hour signed URLs. |
| **4. Can an unauthenticated user access protected APIs?** | **NO** | `/api/auth/me`, `/api/profile`, `/api/dashboard`, `/api/surprises/my`, `/api/responses*`, `/api/wishlists*`, `/api/support/tickets*`, and all `/api/admin/*` routes call `requireAuth` / `requireAdmin` and return `401` (verified in unit tests). |
| **5. Can someone modify ownership fields through API requests?** | **NO** on `surprises` / `profiles` | `user_id`, `is_paid`, `status`, `edit_count`, and `razorpay_*` are not accepted from `PATCH /api/surprises/:id` body. However, `PATCH /api/surprises/:id` on an unpaid draft accepts arbitrary `body.planId` without validating it through `normalizePlanId`. |
| **6. Are authorization checks performed on the backend?** | **YES** | Backend checks JWTs against Supabase GoTrue (`GET /auth/v1/user`) and checks `admin_users` server-side for all `/api/admin/*` routes. |

**Additional Auth Findings:**
- `POST /api/auth/login`, `POST /api/auth/otp/send`, and `POST /api/auth/otp/verify` have **no route-specific rate limiting** (only global 120 req/min/IP).
- `POST /api/auth/register` allows 6-character passwords.
- No `POST /api/auth/logout` endpoint (token revocation) or account deletion / GDPR data export endpoint exists.
- Access/refresh tokens are stored in browser `localStorage` ([apiClient.js](file:///d:/projects/Keepsake/frontend/src/lib/apiClient.js#L3-L4)) rather than `HttpOnly` cookies (increases XSS token-theft impact).

---

## F. RLS and Storage Security (Code-Inspected)

### Table-Level RLS Summary (after migrations `001`–`019`)
| Table | RLS Enabled | Public/Anon Read | Write Protection | Notes |
|---|---|---|---|---|
| `profiles` | Yes | No | Own row (`auth.uid() = id`) | Secure |
| `admin_users` | Yes | No | **No policies** (service_role only) | Secure (verify `auth/me` query works with user token — it catches error and defaults `isAdmin: false`, **potential bug** if user can't SELECT own row in `admin_users`!) |
| `occasions` / `templates` / `occasion_templates` | Yes | Active/published only | Admin only | Secure |
| `plans` | Yes | Active only | Service role | Secure |
| `coupons` | Yes | No | Service role | Secure |
| `surprises` | Yes | `status='published' AND is_paid=true` (fixed in `004`) | Owner update/delete | **Gap:** Direct PostgREST read of published surprises still returns `password_hash`, `pin`, and `user_id` columns if a client queries Supabase directly with `anon` key! (Migration `004` controls *rows*, not *columns*.) |
| `surprise_sections` | Yes | Published+paid or owner | Owner/admin | Secure |
| `surprise_assets` | Yes | Owner/admin | Owner/admin | Secure |
| `orders` / `payments` | Yes | Owner/admin | Service role | Secure |
| `webhook_events` | Yes | No | Service role | Secure |
| `recipient_responses` | Yes | No | Anon INSERT only for **unlocked** published+paid+non-expired (fixed in `019`); Owner SELECT/UPDATE | Secure |
| `passcode_attempts` | Yes | No | Service role only | Secure |
| `surprise_views` | Yes | No | Owner SELECT; RPC/service_role INSERT | Secure |
| `app_schema_migrations` | Yes | No | Admin SELECT | Secure |

### Storage Bucket Policies (after migration `019`)
| Bucket | Public | Upload Policy | Delete/Update Policy | Risk |
|---|---|---|---|---|
| `surprise-photos` | **Yes** | Authenticated own folder `<uid>/...` (guest uploads via backend `service_role`) | Owner own folder `<uid>/...` | Unpublished draft photos are world-readable if URL is guessed/leaked |
| `profile-images` | **Yes** | Authenticated own folder `<uid>/...` | Missing explicit DELETE/UPDATE policy in inspected migrations | Low |
| `music-assets` | **Yes** | Authenticated `custom/<uid>/...` or admin `library/...` | Owner `custom/<uid>/...` or admin | Low |
| `occasion-assets` / `template-previews` | **Yes** | Admin only | Admin only | Safe |
| `recipient-voice-notes` | **No (Private)** | Backend `service_role` only | Admin DELETE; Owner SELECT via signed URL | Strong design |

> **Important Note on `storage` client fallback:** [frontend/src/lib/supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js) still includes a direct-to-Supabase upload fallback path (`uploadBucketFile` and `uploadSurprisePhoto` fallback), which will fail cleanly for guests after migration `019` removes `anon` INSERT.

---

## G. Razorpay Payment Security Audit

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Order created on backend? | **YES** | `POST /api/create-order` calls Razorpay `/v1/orders` server-side. |
| 2 | Amount calculated on server? | **YES (with drift)** | Uses `plans.price_paise` from DB or `DEFAULT_PLAN_MAP`, minus validated coupon. **Risk:** ₹149 surcharge reads from static JS catalog, not DB. |
| 3 | Can users manipulate amount from frontend? | **NO** | Frontend only sends `surpriseId`, `planId`, `couponCode`. |
| 4 | Payment signature verified correctly? | **YES** | HMAC-SHA256 of `${orderId}\|${paymentId}` compared via `crypto.timingSafeEqual`. |
| 5 | Webhook signature verified? | **YES (code) / NO (env)** | `verifyWebhookSignature` uses raw body + `timingSafeEqual`, **but `RAZORPAY_WEBHOOK_SECRET` is missing from `backend/.env`!** |
| 6 | Duplicate webhooks handled? | **PARTIAL** | Checks `webhook_events` before inserting (check-then-insert race condition under simultaneous delivery!). Should `INSERT` first and treat `23505` conflict as duplicate. |
| 7 | Payment status stored reliably? | **PARTIAL** | `verify-payment` fails fast on `payments` insert error (good), **but** silently ignores `orders` update error and webhooks swallow **all** DB errors and return `200 OK` (preventing Razorpay retries!). |
| 8 | Can gift be published without payment? | **NO** | `POST /api/surprises/:id/publish` returns `402 PAYMENT_REQUIRED` if `!surprise.is_paid`. |
| 9 | Can same payment unlock multiple gifts? | **POSSIBLE (CRITICAL)** | In [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L329-L355), `verify-payment` queries `payments?razorpay_payment_id=eq.X` **without** checking `existingPay[0].surprise_id === surpriseId`, and returns `verified: true, idempotent: true` for the caller's `surpriseId`. Worse, if `orders` lookup fails (`catch(() => [])`), `if (order && order.surprise_id !== surpriseId)` is skipped! |
| 10 | Can users change template after payment? | **YES (LIMITED)** | `PATCH /api/surprises/:id` allows modifying `templateId` and `config.templateSlug` even when `existing.is_paid === true` (consumes 1 edit slot). A user could pay ₹49 (Basic) and swap `templateSlug` to a ₹149 Signature template! |
| 11 | Replay attack protection? | **PARTIAL** | `payments.razorpay_payment_id` has a `UNIQUE` DB constraint, which prevents duplicate payment rows, but the early idempotency return bug above weakens API-level guarantees. |
| 12 | Failed & pending payments handled? | **PARTIAL** | Webhook marks orders `failed` on `payment.failed`. No explicit handling for `payment.authorized` or `order.paid` events. |
| 13 | Refund handling implemented? | **YES (inconsistent)** | `refund.processed` webhook unpublishes the surprise and sets `is_paid = false`, **but** `POST /api/admin/payments/:id/refund` does **not** set `is_paid = false` or `status = 'unpublished'` on the surprise! |

---

## H. Gift Publishing & Sharing Audit

- **Unpublished gifts accessible publicly?** **NO** — `/api/public/surprises/:slug`, `/hint`, `/unlock`, `/photos/:idx/download`, `/api/og-meta/:slug`, `/api/og-image/:slug`, and `/s/:slug` all require `status === 'published' && is_paid === true`.
- **Expired gifts openable?** **NO** — `isSurpriseExpired(row.expires_at)` returns `410 EXPIRED` on public view, hint, unlock, photo download, and OG endpoints.
- **Can one user edit another user's published gift?** **NO** (assuming `user_id` is set).
- **Public gift pages exposing private user info?** **NO** via backend API (`sanitizePublicSurprise` strips `user_id`, `password_hash`, `pin`, `razorpay_*`, `config.guestSessionId` — **WAIT:** `sanitizePublicSurprise` returns `config: row.config || {}` verbatim, which **WILL** leak `guestSessionId` for guest-created published surprises!!).
- **Duplicate slugs possible?** **NO** — `idx_surprises_slug_unique` partial unique index prevents duplicate slugs at the DB level; `generatePublicPublishSlug` retries with numeric/hex suffixes.
- **Publishing after payment:** Reliable and idempotent (`alreadyPublished: true` on duplicate POST).
- **View tracking:** Properly skips bots and creator previews, uses atomic PostgreSQL RPC `record_surprise_view`.
- **Social preview (OG) metadata:** Properly escaped HTML, rejects `data:`/`blob:`/`javascript:` and signed URLs.

---

## I. Performance & Scalability

*All items below are **theoretical/code-inspected** bottlenecks. No live load testing was performed.*

| Scenario | Predicted Behavior / Bottleneck |
|---|---|
| **100 concurrent users** | Generally fine for catalog/API reads, **except** if uncached `GET /api/og-image/:slug` or multiple 25MB video uploads hit simultaneously. |
| **500 concurrent users** | Synchronous `zlib.deflateSync` PNG generation (1200×630) in `og.js` blocks Node's single event loop. Global in-memory rate limiter (`120/min/IP`) will throttle legitimate users sharing office/mobile NAT IPs. |
| **1,000 concurrent users** | No response caching, no CDN headers on `/api/plans` or `/api/templates`, no connection pooling beyond Node's default `fetch` agent, and synchronous `console.log` per request. |
| **10,000 published gifts** | `/api/admin/analytics` loads **every row** of `profiles`, `surprises`, `orders`, `payments` into memory (O(N) RAM & payload!). `GET /api/responses` runs N+1 `supaStorageSignUrl` HTTP requests with no pagination. `GET /api/surprises/my` has no pagination. |
| **100 simultaneous photo/video uploads** | `storage.js` buffers entire upload in RAM (`Buffer.concat(chunks)`): 100 × 25MB videos = **2.5 GB RAM spike** (guaranteed OOM crash on typical 512MB–1GB containers!). |
| **Multiple concurrent webhooks** | `webhook_events` check-then-insert creates a race condition where two simultaneous identical webhooks both proceed; webhook returns `200 OK` even when DB writes fail. |

---

## J. Security Findings Summary (OWASP ASVS & API Security Top 10)

| Severity | Count | Key Categories |
|---|---|---|
| **CRITICAL** | 3 | Empty HMAC secret in prod (`UNLOCK_TOKEN_SECRET`); Payment verification/webhook integrity gaps; Guest session ID leak in public `config` response |
| **HIGH** | 6 | Template tier swap after payment; Missing `RAZORPAY_WEBHOOK_SECRET` & env guardrails in `backend/.env`; Memory-buffering 25MB uploads (DoS/OOM); Synchronous 1200×630 PNG generation (Event-loop DoS); Legacy `user_id IS NULL` draft takeover; Direct PostgREST column exposure (`password_hash`/`pin`) |
| **MEDIUM** | 8 | In-memory rate limit & spoofable `x-forwarded-for`; No per-route auth/OTP/coupon rate limits; Missing `sanitizeText` on `PATCH /api/surprises/:id`; Missing `POST /api/surprises` photo URL/limit validation; `GET /api/responses` N+1 & missing pagination; `admin/payments/:id/refund` doesn't unpublish surprise; `admin/coupons` missing `discount_value <= 100` check; PostgREST `or=(...)` filter interpolation |
| **LOW** | 5 | Hardcoded founder coupon/email duplicated in 2 files; Duplicate migration prefixes & schema version drift; `root .env` contains `RAZORPAY_KEY_SECRET`; `localStorage` JWT storage; Missing HTTP timeouts/structured logging/logout endpoint |

---

## K. Testing Results

| Suite | Command | Result |
|---|---|---|
| Backend automated tests | `node --test tests/*.test.js` (Node `v22.16.0`) | **86 / 86 PASS** (0 fail, 0 skipped, ~3.56s) |
| Live Supabase DB / RLS tests | N/A | **NOT TESTED** (no live DB access in sandbox) |
| Live Razorpay sandbox/test payments | N/A | **NOT TESTED** (forbidden by audit rules) |
| Live load/stress testing | N/A | **NOT TESTED** (theoretical analysis only) |

**Major Testing Blind Spot:** All 86 tests run offline without a real Supabase instance (logs show `fetch failed` falling back to static JS catalogs). There are no integration tests covering live RLS policies, concurrent payment webhooks, authenticated cross-user IDOR attempts against PostgreSQL, or end-to-end Storage bucket policies.

---

## L. Priority-Based Fix Plan

### CRITICAL

1. **Empty `UNLOCK_TOKEN_SECRET` in Production Allows Unlock-Token Forgery**
   - **Affected File:** [env.js](file:///d:/projects/Keepsake/backend/src/config/env.js#L46-L49), [passcodeLimiter.js](file:///d:/projects/Keepsake/backend/src/lib/passcodeLimiter.js#L106-L139)
   - **Evidence:** If `NODE_ENV=production` and `UNLOCK_TOKEN_SECRET` is unset, `env.unlockTokenSecret` evaluates to `''`. `createUnlockToken` / `verifyUnlockToken` compute HMAC-SHA256 with `''` without throwing.
   - **Business Impact:** Attackers can bypass passcode protection on any locked gift in production.
   - **Recommended Fix:** Fail fast at startup (or throw `500 CONFIG_ERROR` inside `passcodeLimiter.js`) whenever `unlockTokenSecret` is empty or shorter than 32 characters.
   - **Verification:** Unit test asserting `verifyUnlockToken` throws when secret is missing.

2. **`verify-payment` Cross-Surprise Idempotency & Swallowed Order Lookup**
   - **Affected File:** [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L317-L355)
   - **Evidence:** `orders` lookup catches errors and returns `[]`, skipping `order.surprise_id !== surpriseId`. Idempotency lookup checks `razorpay_payment_id` without checking `surprise_id`.
   - **Business Impact:** Incorrect `verified: true` responses across surprises and weakened replay/binding guarantees.
   - **Recommended Fix:** Fail fast if `order` lookup fails or returns no row; select `surprise_id` in `existingPay` check and reject mismatches with `409 ORDER_MISMATCH`; add `UNIQUE` index on `surprises(razorpay_payment_id)`.
   - **Verification:** Integration test sending a captured `razorpay_payment_id` for Surprise A with `surpriseId: B` and asserting `409`.

3. **Razorpay Webhook Race Condition, Swallowed DB Errors & Missing Secret**
   - **Affected File:** [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L482-L545), `backend/.env`
   - **Evidence:** `RAZORPAY_WEBHOOK_SECRET` is absent from `backend/.env`. Webhook uses check-then-insert on `webhook_events` and swallows DB update errors while returning `200 OK`.
   - **Business Impact:** Webhooks will fail with `500` in production; if DB briefly fails, Razorpay marks event delivered and the customer's paid gift stays unpaid!
   - **Recommended Fix:** Configure `RAZORPAY_WEBHOOK_SECRET`; insert into `webhook_events` *first* and handle Postgres `23505` unique violation as `duplicate: true`; return `500` on transient DB failures so Razorpay retries.
   - **Verification:** Test duplicate concurrent webhook delivery and DB failure returning `500`.

### HIGH

4. **Public Gift Response Leaks `config.guestSessionId`**
   - **Affected File:** [surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L88-L103)
   - **Evidence:** `sanitizePublicSurprise` returns `config: row.config || {}` verbatim without stripping `guestSessionId`.
   - **Business Impact:** Anyone viewing a guest-created public gift URL gets the creator's `guestSessionId` token and can call `GET`/`PATCH`/`publish` on their gift!
   - **Recommended Fix:** Strip `guestSessionId` (and any internal keys) inside `sanitizePublicSurprise` and store `guestSessionId` in a dedicated DB column rather than public `config` JSON.
   - **Verification:** Unit test asserting `GET /api/public/surprises/:slug` never contains `guestSessionId`.

5. **Post-Payment Template Tier Swap Bypass**
   - **Affected File:** [surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L350-L370)
   - **Evidence:** `PATCH /api/surprises/:id` allows changing `templateId` and `config.templateSlug` even when `is_paid === true`.
   - **Business Impact:** Revenue leakage — customer pays ₹49 (Basic) and swaps to a ₹149 Signature template.
   - **Recommended Fix:** Lock `templateId` and `config.templateSlug` once `is_paid === true`, or validate the new template's required plan/price against the paid order.
   - **Verification:** Test asserting `PATCH` with a higher-tier `templateSlug` on a paid ₹49 surprise returns `403`.

6. **Missing Production Env Vars & Silent `service_role` Fallback**
   - **Affected File:** `backend/.env`, [supabaseAdmin.js](file:///d:/projects/Keepsake/backend/src/lib/supabaseAdmin.js#L4), [env.js](file:///d:/projects/Keepsake/backend/src/config/env.js)
   - **Evidence:** `backend/.env` lacks `RAZORPAY_WEBHOOK_SECRET`, `UNLOCK_TOKEN_SECRET`, `CORS_ORIGINS`, `PUBLIC_SITE_URL`, `NODE_ENV`. `getServiceKey()` silently falls back to `SUPABASE_ANON_KEY`.
   - **Recommended Fix:** Add startup environment validation in `NODE_ENV=production` requiring all critical secrets and disallowing `CORS_ORIGINS=*`. Never fall back `service_role` to `anon_key`.

7. **Memory Exhaustion (OOM) & Event-Loop DoS Risks**
   - **Affected File:** [storage.js](file:///d:/projects/Keepsake/backend/src/routes/storage.js#L101-L120), [og.js](file:///d:/projects/Keepsake/backend/src/lib/og.js#L510-L628)
   - **Evidence:** `storage.js` buffers up to 25MB per upload in RAM. `og.js` runs synchronous `zlib.deflateSync` over 1200×630 RGB pixels on every cache miss.
   - **Recommended Fix:** Stream uploads or enforce lower limits/direct presigned upload URLs; cache fallback PNGs per occasion (there are only ~6 static occasion palettes — precompute once at startup!).

8. **Legacy `user_id IS NULL` Draft Takeover**
   - **Affected File:** [surpriseAccess.js](file:///d:/projects/Keepsake/backend/src/lib/surpriseAccess.js#L29-L31)
   - **Evidence:** Any authenticated user can read/edit/claim any draft where `user_id IS NULL && !storedGuestId`.
   - **Recommended Fix:** Require either `user_id === user.id` or matching `guestSessionId`; never allow claiming unowned drafts without proof of ownership.

9. **Direct PostgREST Column Exposure on Published `surprises`**
   - **Affected File:** [004_security_and_fixes.sql](file:///d:/projects/Keepsake/backend/supabase/migrations/004_security_and_fixes.sql#L20-L27)
   - **Evidence:** RLS allows `anon` to `SELECT *` on published paid surprises, exposing `password_hash`, `pin`, and `user_id` if queried directly via Supabase REST API.
   - **Recommended Fix:** Expose public reads via a restricted PostgreSQL view (omitting `password_hash`, `pin`, `user_id`, `razorpay_*`, and `guestSessionId`) or remove `anon` SELECT policy on `public.surprises` since the backend already proxies public reads with `service_role`.

### MEDIUM

10. **Rate Limiting & Passcode Lockout In-Memory + Spoofable IP** ([rateLimit.js](file:///d:/projects/Keepsake/backend/src/middleware/rateLimit.js), [passcodeLimiter.js](file:///d:/projects/Keepsake/backend/src/lib/passcodeLimiter.js)) — Back passcode lockout with the existing `passcode_attempts` table, add Redis/distributed rate limiting, and add strict per-route limits on `/api/auth/login`, `/api/auth/otp/*`, `/api/coupons/validate`, and `/api/create-order`.
11. **Missing Input Sanitization / Validation on `PATCH` & `POST` Surprises** ([surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js)) — Run `validatePhotoUrls` and plan photo-limit check on `POST /api/surprises`, run `sanitizeText` / `sanitizeContentObject` on `PATCH /api/surprises/:id` and `publish`, and normalize `planId` on unpaid drafts.
12. **N+1 Queries & Missing Pagination** ([responses.js](file:///d:/projects/Keepsake/backend/src/routes/responses.js), [admin.js](file:///d:/projects/Keepsake/backend/src/routes/admin.js#L21-L35)) — Paginate `GET /api/responses`, batch signed URLs, and compute `/api/admin/analytics` using SQL aggregation/RPC instead of fetching entire tables into Node RAM.
13. **Admin Refund Doesn't Unpublish Gift** ([admin.js](file:///d:/projects/Keepsake/backend/src/routes/admin.js#L186-L216)) — Match the webhook handler by setting `is_paid: false, status: 'unpublished'`.
14. **Coupon `discount_value` Validation** ([admin.js](file:///d:/projects/Keepsake/backend/src/routes/admin.js#L140-L157)) — Reject percentage > 100 or negative values both in API and DB `CHECK` constraint.
15. **PostgREST `or=(...)` Filter Character Injection** ([occasions.js](file:///d:/projects/Keepsake/backend/src/routes/occasions.js#L147-L149), [templates.js](file:///d:/projects/Keepsake/backend/src/routes/templates.js#L118-L120)) — Strip `,`, `(`, `)`, `*` from `search` before interpolating into PostgREST `or=(...)`.
16. **Pricing Source-of-Truth Conflict (`009` vs `021`/`022`)** — Reconcile DB pricing constraint and `templates.js` `validateTemplateBody` so ₹149 Signature editions are DB-authoritative rather than hardcoded in JS.

### LOW

17. **Deduplicate hardcoded founder coupon/email** into env/DB config (or remove before launch).
18. **Clean up duplicate migration prefixes** (`004_`, `007_`, `008_`), update `EXPECTED_SCHEMA_VERSION` to `022`, and record `020`–`022` in `app_schema_migrations`.
19. **Move `RAZORPAY_KEY_SECRET` out of root `.env`**.
20. **Add `AbortController` timeouts** to all Supabase and Razorpay `fetch()` calls, add structured JSON logging + request IDs, and remove duplicate cleanup endpoints.
21. **Add live integration & RLS tests** against a staging Supabase project.

---

## M. Backend Quality Scores

| Category | Score (/10) | Rationale |
|---|---:|---|
| Architecture | **6.5** | Clean zero-dep ESM design, but large monolithic route handlers & dual JS/DB catalog |
| API Design | **6.5** | Clear RESTful structure, inconsistent pagination & sanitization on `PATCH` |
| Database Design | **6.5** | Good normalization & RPCs, hurt by duplicate migration prefixes, missing indexes, pricing conflict |
| Authentication | **7.0** | Proper Supabase JWT validation, weak password min length (6), no per-route auth RL or logout |
| Authorization | **6.0** | Strong owner/admin checks overall, hurt by `user_id IS NULL` draft edge case & template swap |
| RLS Security | **6.5** | Thoughtful migrations (`004`, `010`, `011`, `014`, `019`), but published `surprises` exposes columns directly |
| Payment Security | **6.0** | Strong HMAC crypto, but missing webhook secret, swallowed errors, and idempotency/swap bugs |
| Storage Security | **7.5** | Magic-byte checks & private voice bucket are great; public draft photos & 25MB RAM buffering |
| Error Handling | **6.0** | Good `AppError` wrapper, but webhooks swallow errors & no fetch timeouts |
| Performance | **5.5** | Sync 1200×630 PNG deflate, full-table analytics load, N+1 signed URLs |
| Scalability | **4.5** | In-memory rate limits/lockouts, 25MB RAM upload buffering, single-node assumptions |
| Test Coverage | **5.5** | 86 passing unit/validation tests, zero live DB/RLS/payment integration tests |
| **Overall Backend Readiness** | **6.2 / 10** | **Not yet ready for commercial launch without resolving Critical & High items** |

---

## N. Final Verdict

1. **Would you approve this backend for production?** **No — not as-is.** Resolve the 3 Critical and top High issues first (takes roughly 2–4 focused engineering days).
2. **Is it safe to accept real customer payments?** **Not yet.** Configure `RAZORPAY_WEBHOOK_SECRET`, fix webhook error swallowing + race condition, fix `verify-payment` cross-surprise idempotency, and lock paid template tiers first.
3. **Can customers' gifts and personal data be protected?** **Mostly, with key gaps.** Strip `guestSessionId` from public responses, enforce a non-empty `UNLOCK_TOKEN_SECRET`, restrict direct `anon` column reads on `surprises`, and close the `user_id IS NULL` draft takeover edge case.
4. **Five biggest backend risks:**
   1. Empty `UNLOCK_TOKEN_SECRET` allowing unlock-token forgery in production.
   2. Public gift responses leaking `config.guestSessionId` (gift takeover).
   3. Missing `RAZORPAY_WEBHOOK_SECRET` + swallowed webhook errors / race condition.
   4. `verify-payment` cross-surprise idempotency + post-payment template tier swap.
   5. 25MB RAM-buffered uploads and synchronous PNG generation causing OOM/event-loop DoS.
5. **What should be fixed before launch?** All 3 Critical items + High items #4–#9 + configure all required production environment variables (`NODE_ENV`, `CORS_ORIGINS`, `PUBLIC_SITE_URL`, `RAZORPAY_WEBHOOK_SECRET`, `UNLOCK_TOKEN_SECRET`).
6. **What could fail when traffic increases?** `og-image` CPU spikes, `upload-media` OOM crashes, `/api/admin/analytics` memory limits, `GET /api/responses` N+1 latency, and spoofable/in-memory rate limiting across instances.
7. **Is the current architecture maintainable for future growth?** **Yes, with moderate refactoring.** Extracting a service layer out of `surprises.js`/`payments.js`, adopting a single DB-authoritative pricing/catalog model, and adding a real staging integration test suite will make it very maintainable.
