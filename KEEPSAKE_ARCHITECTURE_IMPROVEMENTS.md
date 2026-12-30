# KEEPSAKE — Architecture Improvements

**Date:** 2026-12-28  
**Branch:** `improvement/full-stack-production-readiness`

---

## 1. Before / After Overview

| Layer | Before | After |
|---|---|---|
| **Startup & Env** | Silent fallbacks (`unlockTokenSecret = ''` in prod, `service_role → anon_key`, `CORS_ORIGINS = '*'`) | Fail-fast `validateProductionEnv()` in `server.js`; strict `getUnlockTokenSecret()` >= 32 bytes; no silent `service_role` fallback |
| **Payment & Webhook** | Check-then-insert webhook race, swallowed DB errors, cross-surprise idempotency gap | Atomic insert-first `webhook_events` (`23505`), retryable `500` on DB error, `verifyPaymentBinding()`, admin refund unpublishes gift |
| **Admin Uploads** | Direct client-to-Supabase `anon` uploads (`uploadBucketFile`) | Authenticated backend `POST /api/admin/storage/upload` with `requireAdmin` + MIME + magic-byte validation |
| **Admin Plans** | `AdminDashboard` fetched public `GET /api/plans` | `AdminDashboard` fetches authenticated `GET /api/admin/plans` |
| **Frontend API Auth** | No 401 refresh-and-retry; `/api/support` missing auth header | Single-flight `refreshAccessToken()` with `_retried` loop guard; `/api/support` authenticated |
| **Paid Gift Editing** | Debounced 2.5s server `PATCH` autosave silently consumed paid edit slots | Disabled automatic server `PATCH` for paid gifts (effect guard + `saveDraft` guard); manual save preserved |
| **OG Fallback PNG** | Synchronous `zlib.deflateSync` 1200×630 generation on every request | Cached per canonical occasion palette in `fallbackOgPngCache` |
| **External HTTP** | Unbounded `fetch()` calls to Supabase & Razorpay | `AbortController`-backed `fetchWithTimeout()` + `X-Request-Id` + structured JSON logs in prod |
| **Public Assets** | 64 personal WhatsApp JPEGs shipped in `frontend/public/photos/` | Removed from public bundle; `LoveMemoryGame.jsx` updated to generic image paths |

## 2. Database Changes (`backend/supabase/migrations/023_security_hardening_phase3.sql`)
- `idx_surprises_razorpay_payment_id_unique` (prevents payment reuse across gifts).
- `idx_payments_razorpay_order_id` and `idx_payments_surprise_id` (query performance).
- `coupons_percentage_max_100` `CHECK` constraint.
- Restricted `public.public_published_surprises` view + owner/admin-only `SELECT` RLS on `public.surprises`.
- `public.get_admin_analytics()` RPC for PostgreSQL-side analytics aggregation.
- Recorded migrations `020`–`023` in `app_schema_migrations`.
- Full rollback SQL documented in the migration file.

## 3. Recommended Next Architectural Steps (Follow-Up)
1. **Single Catalog & Pricing Context:** Introduce a shared React `PlansContext` consuming `GET /api/plans` across `CheckoutPublishPage`, `UserDashboard`, `MyGiftsPage`, `CreateSurprise`, and `LandingPage`, keeping static pricing strictly as an offline fallback.
2. **Modularize `CreateSurprise.jsx` (3,715 lines):** Split into focused modules (`StudioHeader`, `PhotoSlotManager`, `TextStyleToolbar`, `SaveManager`, `PaidEditConfirmModal`) with dedicated Vitest/RTL tests.
3. **Remove Fake/Static Dashboard Cards:** Replace `UPCOMING_MOMENTS` (`UserDashboard.jsx`) and `QUICK_START_OCCASIONS` (`MyGiftsPage.jsx`) with live `GET /api/occasions` data.
4. **Standardize Guest Auth Token:** Unify `x-guest-session` and HMAC-signed `x-guest-token` across draft creation, editing, and checkout.
5. **Streaming/Presigned Video Uploads:** Move 25MB video uploads to direct presigned Supabase Storage URLs so Node.js never buffers video payloads in memory.
