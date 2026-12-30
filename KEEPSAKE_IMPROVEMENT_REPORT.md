# KEEPSAKE — Full-Stack Improvement Report

**Date:** 2026-12-28  
**Branch:** `improvement/full-stack-production-readiness`  
**Status:** **Staging-Ready After Manual Env Setup & Migration 023; NOT Yet Verified Against Live Production Services**

---

## 1. Completed Improvements (Implemented & Verified)

1. **Paid Gift Autosave Bug Fixed (`frontend/src/pages/CreateSurprise.jsx`)**
   - Added `!isPaid` guard to the debounced 2.5s server autosave `useEffect` and `if (silent && isPaid) return null;` inside `saveDraft()`.
   - Paid/published gifts can **no longer** silently consume limited edit slots during typing/editing.
2. **Photo Download Proxy Scope & Upstream Error Fix (`backend/src/routes/surprises.js`, `backend/src/lib/supabaseAdmin.js`)**
   - `isAllowedPhotoDownloadUrl()` and `validatePhotoUrls()` are hoisted to module scope (SSRF-safe, restricted to Supabase Storage origin).
   - Wrapped `supaRest` network errors in `AppError(502, ..., 'DB_UNAVAILABLE')` so unreachable DB never surfaces as `500 INTERNAL_ERROR`.
3. **64 Personal WhatsApp JPEGs Removed (`frontend/public/photos/`)**
   - Deleted all 64 personal WhatsApp JPEG images (34 root + 20 in `1st date/` + 10 in `2nd date/`) from the public folder.
   - Updated `LoveMemoryGame.jsx` to reference generic template images instead of personal photo paths.
4. **Admin Asset Uploads Routed Through Authenticated Backend (`backend/src/routes/storage.js`, `frontend/src/pages/AdminDashboard.jsx`)**
   - Added `POST /api/admin/storage/upload` with `requireAdmin()`, bucket allowlist, MIME & magic-byte validation, and 5MB cap.
   - Replaced direct `anon`-key `uploadBucketFile()` calls in `AdminDashboard.jsx`.
5. **Admin Dashboard Uses Authoritative Admin Plans Endpoint (`frontend/src/pages/AdminDashboard.jsx`)**
   - Switched `apiRequest('/api/plans')` to `apiRequest('/api/admin/plans', { auth: true })`.
6. **Frontend 401 Token Refresh-and-Retry + Support Auth Header (`frontend/src/lib/apiClient.js`)**
   - Added single-flight `refreshAccessToken()` with `_retried` guard to prevent infinite loops.
   - Added `/api/support` to authenticated `Authorization: Bearer` header routing.
7. **Backend Security, Payment & Reliability Hardening**
   - Startup `validateProductionEnv()` in `server.js` (requires `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_*`, >= 32-byte `UNLOCK_TOKEN_SECRET`, non-wildcard `CORS_ORIGINS`, `PUBLIC_SITE_URL`).
   - Removed silent `service_role` → `anon_key` fallback in `supabaseAdmin.js`.
   - Fixed `verify-payment` cross-surprise idempotency & stopped swallowing `orders`/`payments` lookup failures.
   - Switched Razorpay webhooks to atomic insert-first (`23505` → `duplicate: true`) with lock release and `500` retry on transient DB failures.
   - Stripped `guestSessionId` and internal keys from `sanitizePublicSurprise()`.
   - Locked `templateId`/`templateSlug` after payment (`403 TEMPLATE_LOCKED`).
   - Blocked random authenticated users from claiming legacy `user_id IS NULL` drafts.
   - Cached 1200×630 fallback OG PNGs per occasion palette (`og.js`).
   - Added isolated per-route rate limiters, `TRUST_PROXY`-gated `x-forwarded-for`, `fetchWithTimeout()`, `X-Request-Id`, structured JSON logs in prod, `POST /api/auth/logout`, coupon validation bounds, PostgREST search sanitization, and admin refund unpublishing.
   - Removed hardcoded founder coupon/email from `catalog.js` and `payments.js`.
   - Created safe, reversible migration `backend/supabase/migrations/023_security_hardening_phase3.sql`.

## 2. Remaining Work (Follow-Up Phases)
- Refactor giant `CreateSurprise.jsx` (3,722 lines) into modular components/hooks.
- Build a shared `PlansContext` consuming `GET /api/plans` across all customer-facing pages and replace static `UPCOMING_MOMENTS` (`UserDashboard.jsx`) and `QUICK_START_OCCASIONS` (`MyGiftsPage.jsx`) with live API data.
- Stream/presign 25MB video uploads to avoid Node.js RAM buffering under high concurrency.
- Clean up ESLint warnings/errors in `frontend/` and add Vitest + Playwright E2E suites.
- Apply migration `023` to **staging** and run live Supabase RLS + Razorpay test-mode verification.
- Remove `RAZORPAY_KEY_SECRET` from root `.env` and rotate any secret previously exposed outside secure storage.

## 3. Staging / Production Verdict
- **Ready for Staging?** **YES**, once required environment variables are set and migration `023` is applied to staging.
- **Ready for Commercial Production?** **NO** — complete live staging verification (Supabase RLS, Razorpay test-mode payments/webhooks/refunds, photo/video uploads, and manual paid-edit save flows) first.
