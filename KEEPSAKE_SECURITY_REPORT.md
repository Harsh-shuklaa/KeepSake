# KEEPSAKE — Security Improvement Report

**Date:** 2026-12-28  
**Branch:** `improvement/full-stack-production-readiness`  
**Scope:** Backend API, Supabase Auth/RLS/Storage, Razorpay Payments/Webhooks, Frontend API/Upload Clients, Public Asset Hygiene

---

## 1. Authentication & Session Security
- **`UNLOCK_TOKEN_SECRET` Hardening (`backend/src/config/env.js`, `backend/src/lib/passcodeLimiter.js`):**
  - Eliminated empty-string production fallback.
  - Enforced >= 32-byte cryptographically strong secret via `getUnlockTokenSecret()` and `validateProductionEnv()`.
  - Startup exits cleanly (`process.exit(1)`) in `NODE_ENV=production` when missing or too short.
- **401 Token Refresh-and-Retry (`frontend/src/lib/apiClient.js`):**
  - Implemented single-flight `refreshAccessToken()` with `_retried` guard to prevent infinite refresh loops.
  - Added `/api/support` to authenticated `Authorization: Bearer` header routing.
- **Logout Endpoint (`backend/src/routes/auth.js`):**
  - Added `POST /api/auth/logout` delegating to Supabase GoTrue `/logout` (authenticated via `requireAuth`).
- **Rate Limiting (`backend/src/middleware/rateLimit.js`, `auth.js`, `catalog.js`, `payments.js`):**
  - Added isolated namespaces and `TRUST_PROXY`-gated `x-forwarded-for` resolution.
  - Per-route limits: `auth-login` (15/min), `auth-register` (10/15min), `auth-otp-send` (5/15min), `auth-otp-verify` (10/15min), `coupon-validate` (15/min), `create-order` (10/min).

## 2. Authorization & Ownership Protection
- **Legacy Unowned Draft Takeover Blocked (`backend/src/lib/surpriseAccess.js`):**
  - Removed the bypass allowing any authenticated user to read/claim drafts where `user_id IS NULL && !guestSessionId`.
  - Ownership now strictly requires `surprise.user_id === user.id` OR matching `guestSessionId`.
- **Public Gift Data Leak Fixed (`backend/src/routes/surprises.js`):**
  - `sanitizePublicSurprise()` / `sanitizePublicConfig()` strips `guestSessionId`, `guest_session_id`, `guestToken`, `unlockToken`, `password`, `passwordHash`, `password_hash`, and `pin`.
- **Post-Payment Template Lock (`backend/src/routes/surprises.js`):**
  - Paid surprises reject `templateId` or `config.templateSlug` changes with `403 TEMPLATE_LOCKED`.
  - `POST /api/surprises/:id/publish` no longer overwrites `template_id` or `templateSlug` on paid gifts.
- **Founder Coupon Hardcoding Removed (`env.js`, `catalog.js`, `payments.js`):**
  - Hardcoded personal Gmail and coupon code moved to `FOUNDER_COUPON_CODE` / `FOUNDER_EMAIL` env vars (disabled automatically when unset).

## 3. Storage & Asset Security
- **Admin Uploads Moved Server-Side (`backend/src/routes/storage.js`, `frontend/src/pages/AdminDashboard.jsx`):**
  - Added `POST /api/admin/storage/upload` gated by `requireAdmin(req)`, validating allowed admin buckets (`occasion-assets`, `template-previews`), MIME type, magic bytes, and 5MB cap.
  - Removed direct `anon`-key `uploadBucketFile()` calls from `AdminDashboard.jsx`.
- **Personal WhatsApp Photos Removed (`frontend/public/photos/`):**
  - Removed all **64 personal WhatsApp JPEG images** (34 root + 20 in `1st date/` + 10 in `2nd date/`) from the public static folder.
  - Replaced references in `LoveMemoryGame.jsx` with generic template image paths.
- **Photo Download Proxy Scope & SSRF Fix (`backend/src/routes/surprises.js`):**
  - `isAllowedPhotoDownloadUrl()` and `validatePhotoUrls()` hoisted to module scope; restricted to configured Supabase Storage origin and blocks localhost/private IPs.

## 4. Database RLS & Schema Hardening (`023_security_hardening_phase3.sql`)
- Tightened `public.surprises` `SELECT` RLS policy to owner/admin only (removing direct `anon` table reads of `password_hash`, `pin`, `user_id`, `razorpay_*`, and `guestSessionId`).
- Added restricted public view `public.public_published_surprises` omitting sensitive columns.
- Added unique partial index on `public.surprises(razorpay_payment_id)` to block reusing one payment across multiple surprises.
- Added `coupons_percentage_max_100` `CHECK` constraint and missing indexes on `payments(razorpay_order_id)` and `payments(surprise_id)`.
- Added `public.get_admin_analytics()` RPC for server-side aggregation.
- *Status:* Migration file created and ready for staging — **not applied to production**.

## 5. Payment & Webhook Security (`backend/src/routes/payments.js`)
- `verifyPaymentBinding()` enforces order existence (`404`), order/surprise binding (`409 ORDER_MISMATCH`), and cross-surprise payment ID reuse rejection.
- Stopped silently swallowing `orders`/`payments` DB lookup failures.
- `processWebhookEvent()` uses **insert-first** on `webhook_events` (`23505` → `duplicate: true`), validates amount and currency, releases the event claim and returns `500` on transient DB failures so Razorpay retries cleanly.
- Admin refund (`POST /api/admin/payments/:id/refund`) now unpublishes the gift (`is_paid: false, status: 'unpublished'`) consistently with the `refund.processed` webhook.

## 6. Secrets & Environment Hygiene
- `validateProductionEnv()` validates `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `UNLOCK_TOKEN_SECRET`, `CORS_ORIGINS` (no `*`), and `PUBLIC_SITE_URL`.
- Removed silent `SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_ANON_KEY` fallback in `supabaseAdmin.js`.
- Verified `.env` and `backend/.env` are ignored by git and not tracked.

## 7. Remaining Vulnerabilities / Follow-Up Items
- Live Supabase RLS and Razorpay test-mode verification must be run in staging once env vars and migration `023` are applied.
- Streaming/direct presigned uploads for 25MB videos (`storage.js`) remain a recommended follow-up to remove Node RAM buffering under heavy concurrency.
- Rotate `RAZORPAY_KEY_SECRET` (currently present in root `.env`) and remove it from root `.env` manually.
- Migrate `localStorage` JWT storage to `HttpOnly; Secure; SameSite` cookies if XSS risk tolerance is tightened further.
- Distributed rate limiting (Redis or `passcode_attempts` DB backing) is recommended for multi-instance deployments.
