# KEEPSAKE — Backend Security & Reliability Fix Report

**Date:** 2026-12-28  
**Git Branch:** `fix/backend-security-hardening` (created before implementation; no auto-push or deploy)  
**Test Result:** **95 / 95 PASS** (`node --test tests/*.test.js` on Node `v22.16.0`, 0 failures, 0 skipped)  
**Production DB / Live Payments:** **NOT TOUCHED** (migration `023` created only as a file for staging review)

---

## 1. Audit Findings & Implementation Status Checklist

| # | Audit Finding | Affected File(s) | Status | Verification |
|---|---|---|---|---|
| 1 | Empty `UNLOCK_TOKEN_SECRET` in production allows unlock-token forgery | `src/config/env.js`, `src/lib/passcodeLimiter.js` | **FIXED AND TESTED** | `auditFixes.test.js` verifies empty/short secrets throw `CONFIG_ERROR` and >= 32-byte secrets create/verify/reject tampered tokens. |
| 2 | `verify-payment` cross-gift idempotency & swallowed `orders` lookup | `src/routes/payments.js` | **FIXED AND TESTED** | `verifyPaymentBinding` rejects missing orders (`404`), order/surprise mismatch (`409 ORDER_MISMATCH`), and reused payment IDs across surprises. `orders` & `payments` lookups fail fast (`502`). Concurrent insert handles `23505`. |
| 3 | Razorpay webhook race condition, swallowed DB errors & missing secret | `src/routes/payments.js`, `backend/.env` | **FIXED AND TESTED** (code) / **BLOCKED — REQUIRES MANUAL CONFIGURATION** (`RAZORPAY_WEBHOOK_SECRET` in `backend/.env`) | `processWebhookEvent` uses insert-first on `webhook_events` (`23505` → `duplicate: true`), releases lock row and throws `500` on transient DB failures for Razorpay retry, checks currency + amount. |
| 4 | Public gift response leaks `config.guestSessionId` | `src/routes/surprises.js` | **FIXED AND TESTED** | `sanitizePublicSurprise` / `sanitizePublicConfig` strips `guestSessionId`, `guest_session_id`, `guestToken`, `unlockToken`, `password`, `passwordHash`, `password_hash`, `pin`. |
| 5 | Post-payment template tier swap (`PATCH` after paid) | `src/routes/surprises.js` | **FIXED — TESTING PENDING** (live DB) | `PATCH /api/surprises/:id` throws `403 TEMPLATE_LOCKED` if a paid surprise tries to change `templateId` or `config.templateSlug`. `publish` no longer overwrites `template_id` or `templateSlug` on paid gifts. |
| 6 | Production env validation & silent `service_role` → `anon_key` fallback | `src/config/env.js`, `src/lib/supabaseAdmin.js`, `server.js`, `.env.example` | **FIXED AND TESTED** (code) / **BLOCKED — REQUIRES MANUAL CONFIGURATION** (prod env vars) | `validateProductionEnv()` validates all required vars, enforces >= 32-byte `UNLOCK_TOKEN_SECRET`, rejects `CORS_ORIGINS=*` in prod, and exits cleanly at startup. `supabaseAdmin.js` refuses to fall back to `anon_key` in prod without a user JWT. |
| 7 | Upload memory exhaustion (25MB RAM buffering) | `src/routes/storage.js` | **PARTIAL / MITIGATED** | Existing magic-byte, MIME, and hard size limits (5MB photo / 10MB audio / 25MB video) remain intact; full streaming/presigned upload refactor requires frontend coordination and staging Supabase verification. |
| 8 | Synchronous 1200×630 OG PNG `zlib.deflateSync` CPU DoS | `src/lib/og.js` | **FIXED AND TESTED** | `fallbackOgPngCache` caches generated PNG buffers per occasion palette; unit test confirms identical cached `Buffer` instance is returned on repeat calls. |
| 9 | Legacy `user_id IS NULL` draft takeover | `src/lib/surpriseAccess.js` | **FIXED AND TESTED** | Removed `if (user && !storedGuestId)` bypass. Now requires either matching `user_id` or matching `guestSessionId`. |
| 10 | Direct PostgREST column exposure on published `surprises` | `supabase/migrations/023_security_hardening_phase3.sql` | **FIXED — TESTING PENDING** (apply to staging) | Replaces public `SELECT` policy on `public.surprises` with owner/admin-only `SELECT` and adds restricted view `public.public_published_surprises` omitting `password_hash`, `pin`, `user_id`, `razorpay_*`, and `guestSessionId`. |
| 11 | In-memory rate limiting & spoofable `x-forwarded-for` | `src/middleware/rateLimit.js`, `src/lib/passcodeLimiter.js`, `src/routes/auth.js`, `src/routes/catalog.js`, `src/routes/payments.js` | **FIXED AND TESTED** | Only trusts `x-forwarded-for` when `TRUST_PROXY=true`. Added isolated per-route limiters (`auth-login`, `auth-register`, `auth-otp-send`, `auth-otp-verify`, `coupon-validate`, `create-order`). |
| 12 | Input sanitization & validation on `POST`/`PATCH`/`publish` surprises | `src/routes/surprises.js`, `src/validators/schemas.js` | **FIXED — TESTING PENDING** (live DB) | Hoisted `validatePhotoUrls` / `isAllowedPhotoDownloadUrl` to module scope; validates photo URLs & plan `max_photos` on `POST`; normalizes `planId` on `POST`/`PATCH`; sanitizes `senderName`, `receiverName`, `title`, `letter`, and `config` via `sanitizeText` / `sanitizeContentObject` on `PATCH` & `publish`. |
| 13 | N+1 signed URLs & missing pagination | `src/routes/responses.js`, `src/routes/surprises.js`, `src/lib/supabaseAdmin.js`, `023` migration | **FIXED — TESTING PENDING** (live DB) | Added `supaStorageSignUrlsBatch()` in `GET /api/responses`, pagination (`limit`/`offset`, max 100) on `GET /api/responses` and `GET /api/surprises/my`, and `public.get_admin_analytics()` RPC in migration `023`. |
| 14 | Admin refund does not unpublish surprise | `src/routes/admin.js` | **FIXED — TESTING PENDING** (live DB) | `POST /api/admin/payments/:id/refund` now updates `payments`, `orders`, and unpublishes `surprises` (`is_paid: false, status: 'unpublished'`) using `fetchWithTimeout`. |
| 15 | Coupon validation missing bounds/enum checks | `src/routes/admin.js`, `023` migration | **FIXED AND TESTED** | `validateCouponInput()` rejects `percentage > 100`, negatives, invalid types, bad dates/limits. Migration `023` adds DB `CHECK` constraint `coupons_percentage_max_100`. |
| 16 | PostgREST `or=(...)` filter injection in search | `src/routes/occasions.js`, `src/routes/templates.js` | **FIXED — TESTING PENDING** (live DB) | `sanitizeSearchTerm()` strips `,`, `(`, `)`, `*`, `\` and caps length to 80 chars. |
| 17 | Pricing source-of-truth conflict (`009` vs `021`/`022`) | `payments.js`, `templates.js`, migrations `009`/`021`/`022` | **DOCUMENTED** | Existing ₹49/₹79/₹99/₹149 pricing preserved as requested (no price changes made). Recommend reconciling migration `009` constraint when promoting ₹149 editions to a DB-driven column. |
| 18 | Hardcoded founder coupon & personal email in 2 files | `src/config/env.js`, `src/routes/payments.js`, `src/routes/catalog.js` | **FIXED AND TESTED** | Moved to `FOUNDER_COUPON_CODE` / `FOUNDER_EMAIL` env vars (disabled automatically if unset). Zero hardcoded personal emails or coupon codes remain in `backend/src/`. |
| 19 | Migration version drift (`020`–`022`) | `supabase/migrations/023_security_hardening_phase3.sql` | **FIXED — TESTING PENDING** | Records `020`–`023` in `app_schema_migrations`. Existing applied migrations were NOT renamed or modified. |
| 20 | Root `.env` secret hygiene | `.env`, `backend/.env` | **BLOCKED — REQUIRES MANUAL CONFIGURATION** | Confirmed neither `.env` nor `backend/.env` is tracked by git. Move `RAZORPAY_KEY_SECRET` out of root `.env` manually and rotate any secret ever committed to git history. |
| 21 | HTTP timeouts, structured logging, request IDs, logout | `src/lib/errors.js`, `src/lib/supabaseAdmin.js`, `server.js`, `src/routes/auth.js` | **FIXED AND TESTED** | Added `fetchWithTimeout()` (`AbortController`) to Supabase and Razorpay calls, `X-Request-Id` header + structured JSON error/access logs in production, and `POST /api/auth/logout`. |

---

## 2. Files Modified & Created

- **Modified:**
  - `backend/server.js`
  - `backend/.env.example`
  - `backend/src/config/env.js`
  - `backend/src/lib/errors.js`
  - `backend/src/lib/supabaseAdmin.js`
  - `backend/src/lib/passcodeLimiter.js`
  - `backend/src/lib/surpriseAccess.js`
  - `backend/src/lib/og.js`
  - `backend/src/middleware/rateLimit.js`
  - `backend/src/validators/schemas.js`
  - `backend/src/routes/auth.js`
  - `backend/src/routes/catalog.js`
  - `backend/src/routes/occasions.js`
  - `backend/src/routes/templates.js`
  - `backend/src/routes/surprises.js`
  - `backend/src/routes/payments.js`
  - `backend/src/routes/responses.js`
  - `backend/src/routes/admin.js`
- **Created:**
  - `backend/supabase/migrations/023_security_hardening_phase3.sql`
  - `backend/tests/auditFixes.test.js`
  - `KEEPSAKE_BACKEND_FIX_REPORT.md`

---

## 3. Manual Production Environment Variables Required

Configure these in your hosting environment (and local `backend/.env` for staging) — **never commit them**:

- `NODE_ENV=production`
- `PORT=5000` (or host-assigned)
- `TRUST_PROXY=true` (only behind a trusted reverse proxy)
- `CORS_ORIGINS=https://your-production-domain.com` (no `*` allowed in production)
- `PUBLIC_SITE_URL=https://your-production-domain.com`
- `SUPABASE_URL=https://<project-ref>.supabase.co`
- `SUPABASE_ANON_KEY=<anon-key>`
- `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>`
- `RAZORPAY_KEY_ID=<rzp_live_key_id>`
- `RAZORPAY_KEY_SECRET=<rzp_live_key_secret>`
- `RAZORPAY_WEBHOOK_SECRET=<rzp_webhook_secret>`
- `UNLOCK_TOKEN_SECRET=<64-char-random-hex-secret>` (minimum 32 bytes)
- *(Optional)* `FOUNDER_COUPON_CODE` / `FOUNDER_EMAIL` (leave unset to disable)
- *(Optional)* `REQUEST_TIMEOUT_MS=15000`

---

## 4. Recommended Deployment Order & Rollback

1. Back up the staging database and apply `backend/supabase/migrations/023_security_hardening_phase3.sql` in **staging first**.
2. Set all required environment variables listed above in staging.
3. Deploy the backend from branch `fix/backend-security-hardening` after code review.
4. Run staging smoke tests against real Supabase Auth/RLS and Razorpay **test mode**:
   - Auth signup/login/logout/OTP rate limits.
   - Guest draft creation → photo upload → checkout → payment verification → publish → public view (verify no `guestSessionId` in JSON).
   - Attempt cross-user draft read/edit (`403`), cross-surprise payment verification (`409`), duplicate/concurrent webhooks (`200 duplicate: true`), and admin refund (`is_paid: false, status: 'unpublished'`).
5. Promote migration `023` and backend to production only after staging passes.
6. **Rollback:** Revert the backend deployment and run the commented rollback SQL block at the bottom of `023_security_hardening_phase3.sql`.

---

## 5. Remaining Risks Requiring Follow-Up
- **Live DB/RLS/Razorpay integration tests** have not yet been executed in this sandboxed environment.
- **Direct/streaming media uploads** for 25MB videos (`storage.js`) should be planned as a follow-up to remove Node RAM buffering completely under high concurrency.
- **Distributed rate limiting & passcode lockout** (Redis or DB-backed `passcode_attempts`) is recommended if running multiple backend replicas.
- **Remove `RAZORPAY_KEY_SECRET` from root `.env`** and rotate any credentials previously exposed anywhere outside secure secret storage.
