# KEEPSAKE — Full-Stack Integration & Production Readiness Audit

**Audit Date:** 2026-12-28  
**Scope:** Full-stack audit of frontend, backend, API integration, Supabase/database, Razorpay payments, auth/authorization, file storage, customization editor, admin dashboard, deployment config, performance, security, and tests.  
**Mode:** Audit-only (zero source code modified, zero DB records altered, zero payments triggered).

---

## 1. Executive Summary

Keepsake is **genuinely integrated across its core happy paths** (Auth, Occasion/Template browsing, Gift creation, Customization Editor, Server-verified Razorpay checkout, Publishing, Public Gift Viewing, Passcode Unlock, Recipient Responses, and Admin Dashboard). It is **not** a mock frontend.

However, the audit uncovered **several concrete runtime bugs, silent security/trust gaps, widespread catalog/pricing duplication, and dead/unrouted code** that prevent it from being cleanly launch-ready:

- **Runtime Crash (Critical):** In [surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L322-L383), `isAllowedPhotoDownloadUrl` is declared with `const` *inside* the `PATCH /api/surprises/:id` block, yet called *outside* that block inside `GET /api/public/surprises/:slug/photos/:index/download` (line 847). Calling the photo download proxy throws `ReferenceError: isAllowedPhotoDownloadUrl is not defined`.
- **Autosave Edit-Slot Drain (Critical):** In [CreateSurprise.jsx](file:///d:/projects/Keepsake/frontend/src/pages/CreateSurprise.jsx#L1336-L1342), debounced server autosave (`saveDraft(true)` after 2.5s) runs unconditionally whenever `user && surpriseId` are set—even on **paid/published** gifts—calling `PATCH /api/surprises/:id`, which consumes a customer's limited edit slot on every typing pause.
- **Hardcoded Production Secrets / Identities (High):** `FOUNDER_COUPON_CODE = 'CEOOFKEEPSAKE'` and `FOUNDER_EMAIL = 'harsh9468121516@gmail.com'` are hardcoded in both [catalog.js](file:///d:/projects/Keepsake/backend/src/routes/catalog.js#L10-L11) and [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L37-L38), ignoring `env.founderCouponCode` and `env.founderEmail` defined in [env.js](file:///d:/projects/Keepsake/backend/src/config/env.js#L54-L55).
- **Direct Anon-Key Storage Uploads (High):** [AdminDashboard.jsx](file:///d:/projects/Keepsake/frontend/src/pages/AdminDashboard.jsx#L249) and [AdminDashboard.jsx](file:///d:/projects/Keepsake/frontend/src/pages/AdminDashboard.jsx#L403) use `uploadBucketFile()` in [supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js#L45-L78), uploading directly to Supabase Storage with `VITE_SUPABASE_ANON_KEY` and `x-upsert: true`, bypassing backend auth and admin checks. `uploadMusicAsset()` in [supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js#L343-L415) does the same for `music-assets`.
- **Inconsistent Guest Session Security (High):** Photo/media upload routes verify a **signed HMAC token** (`x-guest-token` via `verifyGuestToken()`), while surprise create/edit/checkout/publish routes accept an **unsigned plain string** (`x-guest-session` / `body.guestSessionId`).
- **Stale Client-Side Pricing & Missing Production Env Validation (Medium-High):** [CheckoutPublishPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/CheckoutPublishPage.jsx#L86), [UserDashboard.jsx](file:///d:/projects/Keepsake/frontend/src/pages/UserDashboard.jsx#L9), and [MyGiftsPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/MyGiftsPage.jsx#L14) read hardcoded `GLOBAL_PLANS` instead of `/api/plans`. Meanwhile, [server.js](file:///d:/projects/Keepsake/backend/server.js) never calls `validateProductionEnv()`.
- **Massive Static Asset Leak / Bloat (Medium-High):** `frontend/public/photos/` contains **64 personal WhatsApp JPEG images** shipped publicly in the repo.
- **Zero Frontend Automated Tests & Failing ESLint (Medium-High):** Backend passes **86/86** `node --test` tests. Frontend has **zero automated tests**, and `npm run lint` exits with **1,392 problems (1,358 errors, 34 warnings)**.

---

## 2. Architecture Overview

- **Frontend:** React 18 + Vite 5 + React Router v6 + Tailwind CSS 3 + Framer Motion + Lucide/Heroicons + `html2canvas` + `jspdf` + `canvas-confetti`. Deployed with Vercel SPA/OG rewrites ([vercel.json](file:///d:/projects/Keepsake/frontend/vercel.json)) and serverless OG endpoints ([frontend/api/og.js](file:///d:/projects/Keepsake/frontend/api/og.js), [frontend/api/og-image.js](file:///d:/projects/Keepsake/frontend/api/og-image.js)).
- **Backend:** Pure Node.js ESM `http.createServer` ([server.js](file:///d:/projects/Keepsake/backend/server.js)) with **zero runtime npm dependencies**. Manual regex routing, custom HMAC/scrypt crypto, in-memory rate limiter, and `fetch`-based Supabase REST/Auth/Storage adapter ([supabaseAdmin.js](file:///d:/projects/Keepsake/backend/src/lib/supabaseAdmin.js)).
- **Database & Storage:** Supabase (PostgreSQL + RLS + RPC + Auth + Storage buckets: `surprise-photos`, `music-assets`, `occasion-assets`, `template-previews`, `recipient-voice-notes`).
- **Payments:** Razorpay Orders API, Checkout.js modal, server-side HMAC signature verification, and webhook handler.
- **Rendering Engine:** Single shared engine (`SurpriseRenderer.jsx` → `UniversalTemplateRenderer.jsx` → occasion-specific renderers) used for Marketplace Preview, Studio Live Preview, and Published Gift Viewing.

```mermaid
flowchart LR
    U[User / Recipient Browser] --> FE["React 18 + Vite SPA (Vercel)"]
    FE -->|apiRequest + Bearer / X-Guest-Session| BE["Node.js HTTP Backend (server.js)"]
    FE -.->|"Fallback/Direct Anon Key (bypass risk)"| SB_ST["Supabase Storage"]
    FE -->|Checkout.js modal| RZP["Razorpay Gateway"]
    RZP -->|POST /api/webhooks/razorpay HMAC| BE
    BE -->|REST / RPC / Auth / Storage| SB["Supabase (Postgres + Auth + Storage)"]
    BE -->|POST /v1/orders & /refund| RZP
    CRAWLER["WhatsApp / Social Crawlers"] -->|"/s/:slug rewrite"| OG["Vercel api/og.js / Backend og.js"]
    OG --> SB
```

**Major Architectural Duplications:**
- **11 template catalog files** duplicated between `backend/src/data/` and `frontend/src/lib/` (plus `thankYouTemplates.js` exists only on the frontend).
- **Pricing config** duplicated between [backend/src/config/pricing.js](file:///d:/projects/Keepsake/backend/src/config/pricing.js) and [frontend/src/lib/pricing.js](file:///d:/projects/Keepsake/frontend/src/lib/pricing.js).
- **Two separate guest session systems:** `keepsake_guest_session_id` (`guest_<uuid>`, unsigned) in [apiClient.js](file:///d:/projects/Keepsake/frontend/src/lib/apiClient.js#L5-L18) vs `keepsake_guest_upload_session` (`guest-<hex>`, HMAC-signed) in [supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js#L80-L148).
- **Two admin storage cleanup endpoints:** `POST /api/storage/cleanup-abandoned` and `POST /api/admin/storage/cleanup`.

---

## 3. Frontend-to-Backend API Mapping

| Frontend Feature | Frontend File | API Endpoint | Backend File | DB / Service | Status |
|---|---|---|---|---|---|
| Email OTP Send/Verify | `AuthContext.jsx` | `POST /api/auth/otp/send`, `/verify` | `routes/auth.js` | Supabase Auth, `profiles` | **Fully Integrated** |
| Email/Password Login & Register | `AuthContext.jsx` | `POST /api/auth/login`, `/register` | `routes/auth.js` | Supabase Auth, `profiles` | **Fully Integrated** |
| Token Refresh | `AuthContext.jsx` | `POST /api/auth/refresh` | `routes/auth.js` | Supabase Auth | **Partially Integrated** (only runs on app load, not on mid-session 401s) |
| Forgot / Resend Verification | `AuthContext.jsx` | `POST /api/auth/forgot-password`, `/resend-verification` | `routes/auth.js` | Supabase Auth | **Fully Integrated** |
| Google OAuth | `AuthContext.jsx` | `GET /api/auth/oauth/google` | `routes/auth.js` | Supabase Auth | **Partially Integrated** (frontend builds direct URL if `VITE_SUPABASE_URL` is set) |
| Session Check | `AuthContext.jsx` | `GET /api/auth/me` | `routes/auth.js` | `profiles`, `admin_users` | **Fully Integrated** |
| Profile Update | — | `PATCH /api/profile` | `routes/auth.js` | `profiles` | **Unused** |
| User Dashboard | `UserDashboard.jsx`, `MyGiftsPage.jsx` | `GET /api/dashboard` | `routes/auth.js` | `surprises`, `orders`, `payments`, `plans`, `recipient_responses` | **Fully Integrated** |
| List Public Plans | `LandingPage.jsx`, `AnniversaryLandingPage.jsx`, `CreateSurprise.jsx`, `AdminDashboard.jsx` | `GET /api/plans` | `routes/catalog.js` | `plans` | **Partially Integrated** (`CheckoutPublishPage`, `MyGiftsPage`, `UserDashboard` skip it) |
| Occasions List & Detail | `LandingPage.jsx`, `OccasionsPage.jsx`, `OccasionDetailPage.jsx`, occasion pages | `GET /api/occasions`, `/api/occasions/:slug` | `routes/occasions.js` | `occasions`, `templates`, `occasion_templates`, `plans` | **Fully Integrated** |
| Featured Occasions & Categories | — | `GET /api/occasions/featured`, `/categories` | `routes/occasions.js` | `occasions` | **Unused** |
| Templates List & Detail | `ExploreTemplates.jsx`, `TemplatePreview.jsx`, `CreateSurprise.jsx` | `GET /api/templates`, `/api/templates/:slug` | `routes/templates.js` | `templates`, `occasions` + fallback catalog | **Fully Integrated** |
| Wishlists CRUD | `ExploreTemplates.jsx` | `GET/POST/DELETE /api/wishlists` | `routes/catalog.js` | `wishlists` | **Fully Integrated** |
| Coupon Validation | `CreateSurprise.jsx` | `POST /api/coupons/validate` | `routes/catalog.js` | `coupons`, `plans` | **Partially Integrated** (not wired on `CheckoutPublishPage.jsx`) |
| Reviews (Public Submit/List) | — | `GET/POST /api/reviews` | `routes/catalog.js` | `reviews` | **Unused** |
| Support Tickets (User) | — | `GET/POST /api/support/tickets` | `routes/catalog.js` | `support_tickets` | **Unused** |
| Music Tracks List | `MusicSelector.jsx` | `GET /api/music/tracks?includeInactive=true` | `routes/music.js` | `music_tracks` + static fallback | **Fully Integrated** |
| Music Single Track | — | `GET /api/music/tracks/:id` | `routes/music.js` | `music_tracks` | **Unused** |
| Create / Edit / Get / Delete / Duplicate Draft | `CreateSurprise.jsx`, `CheckoutPublishPage.jsx`, `MyGiftsPage.jsx` | `POST/PATCH/GET/DELETE /api/surprises[/:id]`, `/duplicate` | `routes/surprises.js` | `surprises`, `surprise_sections`, `plans` | **Partially Integrated** (autosave drains edit slots on paid gifts) |
| List Own Surprises | — | `GET /api/surprises/my` | `routes/surprises.js` | `surprises` | **Unused** (superseded by `/api/dashboard`) |
| Publish Surprise | `CreateSurprise.jsx`, `CheckoutPublishPage.jsx` | `POST /api/surprises/:id/publish` | `routes/surprises.js` | `surprises`, `surprise_sections` | **Fully Integrated** |
| Unpublish Surprise | — | `POST /api/surprises/:id/unpublish` | `routes/surprises.js` | `surprises` | **Unused** |
| Public Gift View / Unlock / Hint | `SharedSurprise.jsx` | `GET /api/public/surprises/:slug`, `/hint`, `POST /unlock` | `routes/surprises.js` | `surprises`, HMAC unlock token | **Fully Integrated** |
| Original Photo Download | `KeepsakeDownloadBar.jsx`, `keepsakeContent.js` | `GET /api/public/surprises/:slug/photos/:idx/download` | `routes/surprises.js` | Supabase Storage proxy | **Incorrectly Integrated (Runtime Crash: `ReferenceError`)** |
| Response Config & Voice Upload | `RecipientResponseSection.jsx` | `GET /api/public/response-config`, `POST .../voice-note` | `routes/responses.js` | `recipient-voice-notes` bucket | **Fully Integrated** |
| Submit / List / Read Responses | `RecipientResponseSection.jsx`, `RecipientGiftExperience.jsx`, `UserDashboard.jsx` | `POST .../responses`, `GET /api/responses`, `PATCH /api/responses/:id/read` | `routes/responses.js` | `recipient_responses`, signed URLs | **Fully Integrated** |
| Mark All Responses Read | — | `POST /api/responses/mark-all-read` | `routes/responses.js` | `recipient_responses` | **Unused** |
| Payment Order / Verify / Status | `CreateSurprise.jsx`, `CheckoutPublishPage.jsx` | `POST /api/create-order`, `/api/verify-payment`, `GET /api/surprises/:id/payment-status` | `routes/payments.js` | Razorpay API, `orders`, `payments`, `surprises` | **Fully Integrated** |
| Razorpay Webhook | External (Razorpay) | `POST /api/webhooks/razorpay` | `routes/payments.js` | `webhook_events`, `orders`, `payments`, `surprises` | **Fully Integrated** (needs fallback idempotency when `x-razorpay-event-id` absent) |
| Guest Upload Session & Photo Upload | `supabaseClient.js` | `POST /api/storage/guest-session`, `/api/storage/upload` | `routes/storage.js` | `surprise-photos`, `surprise_assets` | **Partially Integrated** (falls back to direct anon upload on network error) |
| Signature Audio/Video Upload | `SignatureMediaBlock.jsx` | `POST /api/storage/upload-media` | `routes/storage.js` | `surprise-photos`, `surprise_assets` | **Fully Integrated** |
| Register Asset Metadata | `MusicSelector.jsx` | `POST /api/storage/register-asset` | `routes/storage.js` | `surprise_assets` | **Partially Integrated** (`CongratulationsStudioWizard.jsx` omits it) |
| Delete Asset / Cleanup Abandoned | — | `DELETE /api/storage/assets/:id`, `POST /api/storage/cleanup-abandoned` | `routes/storage.js` | `surprise_assets`, Storage | **Unused** |
| Admin Analytics, DB Health, CRUD, Refund, Support, Cleanup | `AdminDashboard.jsx` | `/api/admin/*` | `routes/admin.js`, `occasions.js`, `templates.js` | All tables, Razorpay Refund | **Partially Integrated** (Admin calls `/api/plans` instead of `/api/admin/plans`; skips `/api/admin/templates/reorder`) |
| OG Meta & Image | Social Crawlers / Vercel | `GET /api/og-meta/:slug`, `/api/og-image/:slug`, `/s/:slug` | `routes/og.js` & `frontend/api/` | `surprises` | **Server/Crawler Route** |

---

## 4. Unused Backend Functionality

1. **`PATCH /api/profile`** ([auth.js](file:///d:/projects/Keepsake/backend/src/routes/auth.js#L223)) — No frontend profile editor exists. Users cannot update name, phone, or avatar.
2. **`GET /api/reviews` & `POST /api/reviews`** ([catalog.js](file:///d:/projects/Keepsake/backend/src/routes/catalog.js#L19-L46)) — Admin can moderate reviews, but customers have no UI to submit or view them.
3. **`GET /api/support/tickets` & `POST /api/support/tickets`** ([catalog.js](file:///d:/projects/Keepsake/backend/src/routes/catalog.js#L148-L178)) — Admin can view/update tickets, but customers have no UI to submit support tickets.
4. **`POST /api/surprises/:id/unpublish`** ([surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L653)) — Users can publish and delete drafts, but cannot unpublish live gifts from `MyGiftsPage.jsx`.
5. **`POST /api/responses/mark-all-read`** ([responses.js](file:///d:/projects/Keepsake/backend/src/routes/responses.js#L272)) — Dashboard only exposes per-note read toggle.
6. **`GET /api/admin/plans`** ([admin.js](file:///d:/projects/Keepsake/backend/src/routes/admin.js#L100)) — `AdminDashboard.jsx` calls public `GET /api/plans` instead, hiding inactive plans from admins.
7. **`PATCH /api/admin/templates/reorder`** ([templates.js](file:///d:/projects/Keepsake/backend/src/routes/templates.js#L281)) — Admin UI lacks template reorder controls.
8. **`GET /api/occasions/featured` & `/categories`** ([occasions.js](file:///d:/projects/Keepsake/backend/src/routes/occasions.js#L142-L158)) — Frontend filters `/api/occasions` client-side instead.
9. **`GET /api/surprises/my`** ([surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L193)) — Redundant because `/api/dashboard` returns surprises.
10. **`GET /api/music/tracks/:id`** ([music.js](file:///d:/projects/Keepsake/backend/src/routes/music.js#L59)) — Frontend looks up tracks from the full list.
11. **`POST /api/storage/cleanup-abandoned` & `DELETE /api/storage/assets/:id`** ([storage.js](file:///d:/projects/Keepsake/backend/src/routes/storage.js#L362-L415)) — Admin uses duplicate `POST /api/admin/storage/cleanup`; users deleting photos never remove orphan storage objects.
12. **`env.founderCouponCode` & `env.founderEmail`** ([env.js](file:///d:/projects/Keepsake/backend/src/config/env.js#L54-L55)) — Parsed from `.env` but ignored in favor of hardcoded strings.

---

## 5. Frontend Dummy Data and Hardcoded Logic

| File | Hardcoded / Dummy Value | Purpose | Problem | Recommended Source |
|---|---|---|---|---|
| `src/lib/pricing.js` | `GLOBAL_PLANS` (₹49 / ₹79 / ₹99, limits, validity) | Fallback pricing mirror | `CheckoutPublishPage`, `MyGiftsPage`, `UserDashboard` use it directly without calling `/api/plans` | Fetch `/api/plans` via shared hook/context |
| `src/pages/UserDashboard.jsx` (L12-16) | `UPCOMING_MOMENTS` static array | Suggested celebrations card | Hardcoded Diwali / New Year / Best Friend promos | Backend featured occasions or curated config |
| `src/pages/MyGiftsPage.jsx` (L17-36) | `QUICK_START_OCCASIONS` (`8 templates`, `4 templates`, `5 templates`) | Quick-start cards | Hardcoded template counts drift from real catalog | Derive from `/api/occasions` or backend count |
| `src/lib/*Templates.js` (12 files) | Full template definitions, prices, default content | Local registry + offline fallback | Duplicates `backend/src/data/*`; `thankYouTemplates.js` missing from backend | Backend DB + single shared package/seed |
| `src/components/sections/CertificateSection.jsx` (L88) | `Math.random().toString(36).substr(2, 9)` | Certificate ID | Changes on every re-render; not persisted | Derive deterministically from `surprise.id` |
| `frontend/public/photos/` | 64 `WhatsApp Image 2026-12-18...jpeg` files | Demo/local sample photos | Personal images committed and bundled publicly | Remove or replace with licensed compressed assets |
| `src/components/games/*.jsx` | `Math.random()` dice, shuffle, quiz, wheel | Interactive gift mini-games | Legitimate design content | Keep as-is |
| `src/lib/stitchOccasionImages.js` | Static image paths | Design artwork | Legitimate design content | Keep (or serve from CDN/storage) |

---

## 6. Duplicated Business Logic

1. **Plan Pricing & Limits:** Duplicated in [backend/src/config/pricing.js](file:///d:/projects/Keepsake/backend/src/config/pricing.js) and [frontend/src/lib/pricing.js](file:///d:/projects/Keepsake/frontend/src/lib/pricing.js). Both compute `getTemplatePlanAvailability` and special prices (`> 9900` paise). Backend is authoritative on `/api/create-order`, **good**—but checkout/dashboard UI can drift from admin price edits.
2. **Template Catalogs:** 11 files duplicated between `backend/src/data/` and `frontend/src/lib/`. `thankYouTemplates.js` exists only on the frontend.
3. **Founder Coupon Logic:** Hardcoded identically in [catalog.js](file:///d:/projects/Keepsake/backend/src/routes/catalog.js#L10-L11) and [payments.js](file:///d:/projects/Keepsake/backend/src/routes/payments.js#L37-L38). Should read `env.founderCouponCode` / `env.founderEmail` from a single helper.
4. **Storage Cleanup Logic:** Duplicated across `POST /api/storage/cleanup-abandoned` (24h cutoff) and `POST /api/admin/storage/cleanup` (7d cutoff).
5. **UUID & URL Validation:** `UUID_REGEX` / `toUuidOrNull` duplicated inside `surprises.js` (L322 and L561) and `validators/schemas.js` (L68).

**Single Source of Truth Recommendation:** Backend DB (`plans`, `templates`, `occasions`, `coupons`) for all pricing, limits, and catalogs; frontend consumes `/api/plans`, `/api/templates`, `/api/occasions` with a single cached catalog context.

---

## 7. Customer Journey Analysis

- **A. New User (Auth → Dashboard):** Works end-to-end via Email/Password, Email OTP, and Google OAuth. Gap: `apiClient.js` does not auto-refresh expired JWTs on 401 mid-session, and `/api/support` is omitted from its auto-auth prefix list.
- **B. Gift Creation & Editing:** Works end-to-end. Individual photo slots (`photo_1`, `photo_2`, ...) are stored cleanly with independent IDs and indexes. Restores `config.content`, `photos`, `musicSelection`, and `sections`. **Critical Gap:** Debounced backend autosave fires on paid/published surprises, risking silent edit-slot consumption.
- **C. Payment (Razorpay):** Both `CreateSurprise.jsx` and `CheckoutPublishPage.jsx` create server-side orders, open Razorpay Checkout.js, verify HMAC signature via `POST /api/verify-payment`, and persist to `orders`/`payments`/`surprises`. **Gap:** `CheckoutPublishPage.jsx` lacks `/api/coupons/validate` preview button and reads hardcoded `GLOBAL_PLANS`.
- **D. Publishing & Recipient Experience:** Publish generates a unique public slug, enforces `is_paid === true`, and renders through the exact same `SurpriseRenderer` → `UniversalTemplateRenderer` engine. Passcode lock/hint/unlock uses timing-safe comparison, brute-force lockout, and signed HMAC `unlockToken`. Recipient reactions, text, and voice notes work end-to-end. **Critical Gap:** Photo download proxy crashes with `ReferenceError`.
- **E. Dashboard (`UserDashboard.jsx` & `MyGiftsPage.jsx`):** Fetches real `/api/dashboard` and `/api/responses` data. Duplicate draft, delete draft, copy link, and mark-as-read work. **Gap:** No unpublish button, no profile edit UI, and hardcoded `UPCOMING_MOMENTS` / `QUICK_START_OCCASIONS`.

---

## 8. Customization Editor Integration

Examined [CreateSurprise.jsx](file:///d:/projects/Keepsake/frontend/src/pages/CreateSurprise.jsx) (3,715 lines), [StudioEditContext.jsx](file:///d:/projects/Keepsake/frontend/src/components/studio/StudioEditContext.jsx), [MusicSelector.jsx](file:///d:/projects/Keepsake/frontend/src/components/studio/MusicSelector.jsx), [SurpriseRenderer.jsx](file:///d:/projects/Keepsake/frontend/src/components/SurpriseRenderer.jsx), and [UniversalTemplateRenderer.jsx](file:///d:/projects/Keepsake/frontend/src/engine/UniversalTemplateRenderer.jsx):

1. **Independent photo slots:** **YES** — `runFramedUploads` assigns `slotId = photo_${targetIdx + 1}` and `slotIndex` per item without overwriting unrelated slots.
2. **Photo URL persistence & restore:** **YES** — uploaded Supabase URLs are stored in `photos` array and restored on `?edit=<id>`.
3. **Live preview & formatting:** **YES** — `EditableText` applies inline font, size, alignment, bold, italic, underline, strikethrough, letterSpacing, lineHeight, color, highlight, opacity, and shadow styles that beat Tailwind defaults in both preview and published mode.
4. **Shared renderer parity:** **YES** — Studio preview, Marketplace preview, and `SharedSurprise` all render through `UniversalTemplateRenderer`.
5. **Keystroke API throttling:** **YES** — 900ms localStorage debounce + 2500ms server debounce + 180ms preview debounce.
6. **Bug Found — Autosave on Paid Gifts:** [CreateSurprise.jsx:L1336-L1342](file:///d:/projects/Keepsake/frontend/src/pages/CreateSurprise.jsx#L1336-L1342) triggers `saveDraft(true)` after 2.5s even when `isPaid === true`, consuming limited edit slots on the backend automatically!
7. **Maintainability Risk:** `CreateSurprise.jsx` is 3,715 lines long and triggers multiple `react-hooks/exhaustive-deps` ESLint warnings.

---

## 9. Database and Supabase Integration

- **Migration Hygiene Issue:** Duplicate migration sequence prefixes in `backend/supabase/migrations/`:
  - `004_occasion_design_system.sql` & `004_security_and_fixes.sql`
  - `007_anniversary_templates.sql` & `007_birthday_module.sql`
  - `008_best_friend_module.sql` & `008_valentines_day_templates.sql`
- **Direct Client-to-Supabase Bypass:** `uploadBucketFile()` (used by `AdminDashboard.jsx`) and `uploadMusicAsset()` (used by `MusicSelector.jsx` and `CongratulationsStudioWizard.jsx`) upload directly using `VITE_SUPABASE_ANON_KEY`, bypassing backend validation and admin auth.
- **Dead DB Helpers:** `createSurpriseRecord()` and `getSurpriseById()` in [supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js#L417-L459) are never called anywhere.
- **Fallback Masking:** `GET /api/templates` and `GET /api/occasions/:slug` gracefully fall back to static arrays on DB failure (good for uptime, includes `dataSource` and `healthState` fields), and the admin dashboard checks `/api/admin/db-health`.

---

## 10. Razorpay Integration

- **Order Creation (`POST /api/create-order`):** Server-side amount calculation from `plans` table + coupon validation + signature template price check (`> 9900` paise). Never trusts frontend price.
- **Signature Verification (`POST /api/verify-payment`):** HMAC-SHA256 using `crypto.timingSafeEqual`. Checks order-to-surprise binding (`ORDER_MISMATCH`), idempotency (`existingPay`), persists `payments` row before marking `surprises.is_paid = true`.
- **Webhook (`POST /api/webhooks/razorpay`):** Verifies raw body HMAC-SHA256 signature, validates amount mismatch, handles `payment.captured`, `payment.failed`, and `refund.processed`. **Gap:** Idempotency check only runs if `x-razorpay-event-id` header is present.
- **Refund Flow:** Admin-only `POST /api/admin/payments/:id/refund` calls Razorpay refund API and updates `payments` and `orders`.
- **No Fake Frontend Payment Success Found:** Both `CreateSurprise.jsx` and `CheckoutPublishPage.jsx` require backend `verify-payment` (or `freeUnlocked` from backend `create-order`) before transitioning to paid/published state.

---

## 11. Security and Authorization

- **Strong Areas:** Server-side `requireAdmin` against `admin_users`, scrypt password hashing + timing-safe compare, passcode brute-force lockout, signed HMAC `unlockToken`, magic-byte validation on image/audio/video backend uploads, strict CORS in production env config, `X-Content-Type-Options`/`X-Frame-Options` headers.
- **Vulnerabilities / Gaps:**
  1. `validateProductionEnv()` in `env.js` is **never invoked** in `server.js`.
  2. `FOUNDER_COUPON_CODE` and `FOUNDER_EMAIL` hardcoded in `catalog.js` and `payments.js`.
  3. Direct Supabase Storage uploads via `VITE_SUPABASE_ANON_KEY` in `AdminDashboard.jsx` (`x-upsert: true`) and `MusicSelector.jsx`/`CongratulationsStudioWizard.jsx`.
  4. Unsigned `x-guest-session` header accepted on surprise CRUD/checkout/publish routes, unlike signed `x-guest-token` on storage upload routes.
  5. `PATCH /api/surprises/:id` assigns `updates.plan_id = body.planId` without `normalizePlanId()` validation (though `/api/create-order` re-normalizes).
  6. In-memory rate limiter and passcode attempt store reset on restart and do not share state across multiple server instances.

---

## 12. Performance Issues

- **`CreateSurprise.jsx` (3,715 lines):** Single giant chunk loaded on `/create`, heavy re-render surface (though mitigated by 180ms preview debounce).
- **`frontend/public/photos/`:** 64 uncompressed WhatsApp JPEGs committed in `public/`.
- **Admin Dashboard Fan-Out:** [AdminDashboard.jsx:L170-L185](file:///d:/projects/Keepsake/frontend/src/pages/AdminDashboard.jsx#L170-L185) fires **12 parallel API requests** on mount, loading all tabs upfront regardless of active tab.
- **Missing Pagination in UI:** Backend supports `limit`/`offset` on `/api/admin/users`, `/orders`, `/payments`, `/surprises`, `/reviews`, `/support`, and `/api/templates`, but the frontend only requests fixed slices with no pagination controls.
- **Manual Chunks Configured:** `vite.config.js` splits `vendor-react`, `vendor-motion`, and `vendor-icons` cleanly.

---

## 13. Unused and Duplicate Code

- **5 Unrouted, Unreferenced Dead Pages:**
  - [AnniversaryTemplatesPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/AnniversaryTemplatesPage.jsx)
  - [BestFriendTemplatesPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/BestFriendTemplatesPage.jsx)
  - [BirthdayTemplatesPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/BirthdayTemplatesPage.jsx)
  - [PreferencesForm.jsx](file:///d:/projects/Keepsake/frontend/src/pages/PreferencesForm.jsx)
  - [ValentineTemplatesPage.jsx](file:///d:/projects/Keepsake/frontend/src/pages/ValentineTemplatesPage.jsx)
- **Dead Functions:** `createSurpriseRecord()` and `getSurpriseById()` in [supabaseClient.js](file:///d:/projects/Keepsake/frontend/src/lib/supabaseClient.js#L417-L459); dead `if (updates.occasion_id && ...)` block inside `PATCH /api/admin/templates/:id/status` in [templates.js](file:///d:/projects/Keepsake/backend/src/routes/templates.js#L305-L311).
- **Duplicate Endpoints:** `/api/storage/cleanup-abandoned` vs `/api/admin/storage/cleanup`.
- **Duplicate Data Files:** 11 template files mirrored across `backend/src/data/` and `frontend/src/lib/`.

---

## 14. Missing Tests & Automated Check Results

- **Backend Tests (`npm test`):** **Executed — 86/86 passed** (duration ~5.0s). Note: tests hit fallback catalog when Supabase is unreachable (`fetch failed`).
- **Frontend Tests:** **None exist** (no Vitest/Jest/Playwright scripts in `frontend/package.json`).
- **Frontend ESLint (`npm run lint`):** **Executed — Failed** with **1,392 problems (1,358 errors, 34 warnings)**. Mostly `react/prop-types`, `no-unused-vars`, `no-undef` (`process`/`Buffer` in `frontend/api/*.js`), and `react-hooks/exhaustive-deps` warnings.
- **Not Tested:** Live Supabase DB mutations, live Razorpay checkout/webhook delivery, real browser E2E flows, and production Vercel deployment.

**Key Missing Tests:** Frontend/backend API contract tests, E2E Playwright journey (Create → Upload → Pay → Publish → View → Respond), `GET /api/public/surprises/:slug/photos/:idx/download` (would have caught the `ReferenceError`), autosave behavior on paid gifts, and mid-session JWT refresh.

---

## 15. Critical Issues

1. **Photo Download Proxy `ReferenceError`**
   - **File:** [surprises.js](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L340) & [surprises.js:L847](file:///d:/projects/Keepsake/backend/src/routes/surprises.js#L847)
   - **Root Cause:** `isAllowedPhotoDownloadUrl`, `isPrivateOrLocalHost`, `UUID_REGEX`, `toUuidOrNull`, and `validatePhotoUrls` are block-scoped inside `if (req.method === 'PATCH' ...)`.
   - **Impact:** Every proxied original photo download crashes with HTTP 500.
   - **Fix:** Hoist those helper functions to module scope in `surprises.js`.
   - **Verify:** Call `GET /api/public/surprises/:slug/photos/0/download` in an integration test.

2. **Autosave Drains Customer Edit Slots on Paid Gifts**
   - **File:** [CreateSurprise.jsx](file:///d:/projects/Keepsake/frontend/src/pages/CreateSurprise.jsx#L1336-L1342)
   - **Root Cause:** Debounced `saveDraft(true)` runs unconditionally when `user && surpriseId` are truthy, ignoring `isPaid`.
   - **Impact:** Editing a paid gift silently burns through `max_edits` every time the user pauses typing for 2.5 seconds.
   - **Fix:** Gate server autosave with `if (isPaid) return;` and show an explicit "Save Changes (uses 1 edit)" button for paid gifts.
   - **Verify:** Unit/E2E test verifying `PATCH /api/surprises/:id` is not auto-fired when `isPaid === true`.

---

## 16. High Priority Issues

3. **Hardcoded Founder Coupon & Email** — Move to `env.founderCouponCode` / `env.founderEmail` in `catalog.js` and `payments.js`.
4. **Direct Anon-Key Storage Uploads** — Route `AdminDashboard.jsx` and `MusicSelector.jsx`/`CongratulationsStudioWizard.jsx` uploads through backend authenticated endpoints instead of `supabaseClient.js` direct uploads.
5. **Unsigned Guest Session Header on Surprise/Payment Routes** — Unify guest auth around the HMAC-signed `x-guest-token` already used by `/api/storage/upload`.
6. **Production Env Validation Not Called** — Call `validateProductionEnv()` at startup in `backend/server.js`.
7. **In-App Pricing Drift** — Fetch `/api/plans` in `CheckoutPublishPage.jsx`, `UserDashboard.jsx`, and `MyGiftsPage.jsx` instead of reading static `GLOBAL_PLANS`.

---

## 17. Medium Priority Issues

8. Add `POST /api/coupons/validate` preview button to `CheckoutPublishPage.jsx`.
9. Add automatic 401 token-refresh retry inside `frontend/src/lib/apiClient.js`, and add `/api/support` to its auth header prefix list.
10. Remove the 64 personal WhatsApp JPEGs from `frontend/public/photos/`.
11. Resolve duplicate migration prefixes (`004_`, `007_`, `008_`) in `backend/supabase/migrations/` (document or clean workflow).
12. Add fallback idempotency key (`${event.event}:${orderId}:${paymentId}`) in Razorpay webhook handler when `x-razorpay-event-id` is missing.
13. Normalize `body.planId` via `normalizePlanId()` in `PATCH /api/surprises/:id`.
14. Fix `CertificateSection.jsx` random ID on render; derive deterministically from `surprise.id`.
15. Add `register-asset` call in `CongratulationsStudioWizard.jsx` after audio upload.

---

## 18. Low Priority Issues

16. Remove 5 unrouted page files (`AnniversaryTemplatesPage.jsx`, `BestFriendTemplatesPage.jsx`, `BirthdayTemplatesPage.jsx`, `PreferencesForm.jsx`, `ValentineTemplatesPage.jsx`).
17. Remove dead helpers `createSurpriseRecord`, `getSurpriseById` in `supabaseClient.js` and dead `occasion_id` block in `templates.js:L305-L311`.
18. Consolidate duplicate cleanup endpoints (`/api/storage/cleanup-abandoned` vs `/api/admin/storage/cleanup`).
19. Fix ESLint configuration (add Node env for `frontend/api/*.js`, configure/resolve `react/prop-types`, remove unused imports).
20. Wire or remove unused backend routes (`PATCH /api/profile`, `/api/reviews`, `/api/support/tickets`, `/unpublish`, `/mark-all-read`).
21. Add pagination controls to `AdminDashboard.jsx` and lazy-load tab data.

---

## 19. Recommended Fix Order

1. **Immediate (Before Launch):** Hoist `isAllowedPhotoDownloadUrl` (+ helpers) in `surprises.js`; disable silent server autosave on `isPaid` gifts in `CreateSurprise.jsx`; remove hardcoded founder coupon/email; call `validateProductionEnv()` in `server.js`; remove personal WhatsApp photos from `frontend/public/photos/`.
2. **Pre-Launch Security & Consistency:** Route admin/music uploads through backend auth endpoints; unify signed guest tokens across all routes; fetch `/api/plans` globally instead of using static `GLOBAL_PLANS`; add coupon validation button to `CheckoutPublishPage.jsx`.
3. **Reliability & QA:** Add 401 refresh retry to `apiClient.js`; add webhook fallback idempotency; add Vitest/Playwright smoke tests covering core journeys and photo download; fix ESLint errors.
4. **Cleanup & Maintainability:** Split `CreateSurprise.jsx` into focused hooks/components; delete 5 unrouted pages & dead `supabaseClient.js` functions; add UI for `/unpublish`, `/profile`, `/support/tickets`, or deprecate unused endpoints.

---

## Final Scores (out of 10)

| Category | Score | Notes |
|---|---|---|
| Frontend Code Quality | **5.5 / 10** | Strong UX/rendering architecture, but 3,715-LOC `CreateSurprise.jsx`, 5 dead pages, 1,358 ESLint errors |
| Backend Code Quality | **7.0 / 10** | Clean zero-dep Node architecture, but `surprises.js` scope bug, hardcoded founder coupon, no startup env check |
| API Integration | **7.5 / 10** | Core flows genuinely connected; several unused routes and skipped `/api/plans` calls |
| Database Integration | **7.0 / 10** | Good schema/fallback health reporting; duplicate migration numbers and direct client upload bypasses |
| Payment Integration | **8.0 / 10** | Server-side pricing, HMAC signature verification, webhooks, refunds; lacks coupon button on CheckoutPublishPage |
| Authentication & Authorization | **7.0 / 10** | Solid JWT/OTP/OAuth & admin checks; guest token inconsistency and no mid-session 401 refresh |
| Customization Editor | **7.5 / 10** | Independent photo slots, live formatting, shared renderer; critical autosave edit-slot drain bug on paid gifts |
| Performance | **6.0 / 10** | Route lazy-loading & manual chunks good; 64 public WhatsApp photos & 12-call admin mount fan-out hurt |
| Security | **6.5 / 10** | Strong crypto/magic-bytes/lockout; direct anon storage uploads & hardcoded founder coupon lower score |
| Maintainability | **5.5 / 10** | Heavy template/pricing duplication across frontend & backend; giant `CreateSurprise.jsx` |
| Testing Coverage | **4.5 / 10** | 86/86 backend unit tests pass; 0 frontend/E2E tests; live photo download bug slipped through |
| **Overall Full-Stack Readiness** | **6.7 / 10** | **Genuine commercial product core; fix Critical/High items before public launch** |

---

## Answers to the 12 Final Questions

1. **Is my frontend properly using the backend?** Mostly yes for core user journeys (auth, catalog, drafts, payments, publish, public viewer, responses, admin), with notable gaps (`CheckoutPublishPage`/`MyGiftsPage`/`UserDashboard` skipping `/api/plans`, direct storage uploads bypassing backend, and ~15 unused routes).
2. **Which backend APIs are unused?** `PATCH /api/profile`, `GET/POST /api/reviews`, `GET/POST /api/support/tickets`, `GET /api/music/tracks/:id`, `GET /api/occasions/featured`, `GET /api/occasions/categories`, `GET /api/surprises/my`, `POST /api/surprises/:id/unpublish`, `POST /api/responses/mark-all-read`, `GET /api/admin/plans`, `PATCH /api/admin/templates/reorder`, `POST /api/storage/cleanup-abandoned`, and `DELETE /api/storage/assets/:id`.
3. **Which frontend features are using dummy data?** `UPCOMING_MOMENTS` (`UserDashboard.jsx`), `QUICK_START_OCCASIONS` template counts (`MyGiftsPage.jsx`), random Certificate IDs (`CertificateSection.jsx`), and personal WhatsApp photos in `frontend/public/photos/`. Core dashboards, gifts, payments, and replies use **real backend data**.
4. **Where is business logic unnecessarily duplicated?** Pricing/limits (`backend/src/config/pricing.js` vs `frontend/src/lib/pricing.js`), 11 template catalog files, founder coupon constants (`catalog.js` vs `payments.js`), storage cleanup endpoints, and UUID helpers.
5. **Is frontend maintaining data that should come from backend?** Yes: `GLOBAL_PLANS` on Checkout/Dashboard/MyGifts, template counts on MyGifts, and full duplicate template catalogs (including `thankYouTemplates.js` missing from backend).
6. **Are frontend and backend request/response structures consistent?** Generally yes for all wired flows, with one broken runtime path (`GET /api/public/surprises/:slug/photos/:idx/download` throws `ReferenceError`) and minor inconsistency where `PATCH /api/surprises/:id` does not normalize `planId`.
7. **Are there unnecessary files, components, dependencies or API calls?** Yes: 5 unrouted page files, 2 dead `supabaseClient.js` DB helpers, 1 dead block in `templates.js`, 64 WhatsApp photos in `public/photos/`, duplicate cleanup endpoint, and 12 eager parallel admin calls on mount.
8. **Does the customization editor save and restore data correctly?** Yes for manual saves, local guest autosave, photo slots, formatting, and music. **However**, silent server autosave on **paid/published** gifts consumes limited edit slots every 2.5s.
9. **Is Razorpay fully integrated end-to-end?** Yes (server order creation, Checkout.js modal, HMAC signature verification, DB persistence, webhook handling, admin refund). No fake frontend success bypasses exist. Add coupon validation UI on `CheckoutPublishPage.jsx` and webhook fallback idempotency.
10. **Can the project handle actual customers without obvious integration failures?** **Not quite yet** — customers clicking "Download Original Photo" will hit a 500 `ReferenceError`, and paid customers editing their gift will lose edit slots to silent autosave.
11. **What must be fixed before launch?** Fix `surprises.js` scope bug, stop server autosave when `isPaid === true`, move founder coupon/email to env vars, call `validateProductionEnv()`, remove personal WhatsApp photos from `public/photos/`, eliminate direct anon-key admin/music uploads, and fetch `/api/plans` on Checkout/Dashboard/MyGifts.
12. **What can safely remain as it is?** Node.js zero-dependency backend architecture, shared `UniversalTemplateRenderer` engine, Razorpay HMAC verification & timing-safe passcode unlock flow, magic-byte upload validation, and legitimate mini-game randomness/design artwork.
