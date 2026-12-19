# PROJECT AUDIT — Keepsake Digital Gifting Platform

**Date:** 2026-12-18  
**Repository:** `d:\projects\mtto`  
**Stack:** React 18 + Vite 5 + Tailwind CSS 3 (`valentine/`), Node.js native `http` ESM server (`backend/`), Supabase (Auth, PostgREST, Storage), Razorpay.

---

## 1. Repository Structure Overview

- **`backend/`**: Custom Node.js ESM HTTP server (`server.js`) with modular route handlers in `src/routes/` (`auth.js`, `occasions.js`, `templates.js`, `catalog.js`, `surprises.js`, `payments.js`, `storage.js`, `admin.js`), env config (`src/config/env.js`), Supabase REST/Auth/Storage wrapper (`src/lib/supabaseAdmin.js`), auth/rate-limit middleware (`src/middleware/`), validation/crypto helpers (`src/validators/schemas.js`), 5 SQL migrations (`supabase/migrations/`), and `node --test` unit tests (`tests/`).
- **`valentine/`**: React 18 + Vite SPA with `react-router-dom` v6, `AuthContext`, `apiClient.js`, `supabaseClient.js`, occasion design system (`src/lib/occasionDesigns.js`, `src/components/occasions/`), SaaS pages (`LandingPage`, `OccasionsPage`, `OccasionDetailPage`, `ExploreTemplates`, `TemplatePreview`, `CreateSurprise`, `SharedSurprise`, `UserDashboard`, `AdminDashboard`, `AuthPage`, `InfoPage`), and preserved personal Valentine experience (`/mtto`, `/name`, `/proposal`, `/love-quiz`, `/date-selection`, `/secret-moon`, `/preferences`, `/final`).

---

## 2. What Is Already Working (Verified)

- **Backend Server & Tests**: `npm test` in `backend/` passes 5/5 tests (`foundation.test.js`, `auth.test.js`, `occasions.test.js`, `templates.test.js`). All 8 route modules are mounted in `backend/server.js`.
- **Frontend Build**: `npm run build` in `valentine/` compiles cleanly (`vite build`, 0 errors).
- **Authentication**: Register, login, token refresh, forgot-password, resend-verification, `/api/auth/me`, profile update, and `?redirect=` handling work via Supabase Auth REST.
- **Occasions & Design System**: 39 seeded occasions (`002_occasions_system.sql`) + 10 bespoke visual identities (`004_occasion_design_system.sql`), dynamic `OccasionHero`, `OccasionInteractiveDemo`, `OccasionTemplateCard`, and `OccasionDetailPage`.
- **Template API & Marketplace Base**: `templates.js` is mounted, `003_templates_marketplace.sql` seeds 15 templates, `ExploreTemplates.jsx` filters by tier/occasion/search/sort.
- **Legacy Personal Gift Flow**: `/mtto` through `/final` preserved with interactive games and music player.

---

## 3. What Is Incomplete or Broken (Verified in Code)

### Critical / Security
1. **Public Draft Exposure in `backend/src/routes/surprises.js`**: Line 204 only blocks `row.status === 'unpublished'`, allowing unpaid `status === 'draft'` surprises to be viewed publicly via `GET /api/public/surprises/:slug`.
2. **Missing `SUPABASE_SERVICE_ROLE_KEY` & `RAZORPAY_WEBHOOK_SECRET` in `backend/.env`**: `supabaseAdmin.js` falls back to `anon` key, so backend admin/order/payment/webhook writes will be blocked by RLS unless `SUPABASE_SERVICE_ROLE_KEY` is configured.
3. **Insecure Legacy Fallback in `SharedSurprise.jsx`**: Falls back to `getSurpriseById` using the `anon` key when backend returns an error.

### Functional Gaps by Module
4. **Homepage & Navigation (`LandingPage.jsx`, `Navbar.jsx`)**:
   - Navbar lacks `Home` and `My Surprises` links; uses `Explore Experiences` instead of `Occasions` + `How It Works` + `Pricing` + `My Surprises`.
   - Hero heading does not match `"Turn Your Feelings Into Beautiful Experiences."` and lacks `"Explore Occasions"` CTA.
5. **Template Previews (`TemplatePreview.jsx`, `App.jsx`)**:
   - Route is `/templates/:slug` instead of `/templates/:slug/demo` (should support `/templates/:slug/demo` with a clear `DEMO` label).
   - Only 4 demo layouts are hardcoded in `TemplatePreview.jsx`; does not share a unified rendering engine with Studio & Public view.
6. **Pricing & Plans (`001_production_schema.sql`, `catalog.js`, `AdminDashboard.jsx`)**:
   - DB seeds `basic`, `silver`, `premium`, `ultimate`, while UI & `payments.js` reference `mini`, `classic`, `premium`, `luxury`.
   - Admin cannot create new plans or delete/toggle plans from UI.
7. **Customization Studio (`CreateSurprise.jsx`, `surprises.js`)**:
   - Cannot reopen/edit existing drafts (`?edit=:id` and owner `GET /api/surprises/:id` missing).
   - Uses a 3-panel block editor rather than a 6-step guided builder (Basic Info → Photos & Memories → Music → Personal Messages → Interactive Elements → Final Preview) with template-dependent fields, autosave, music preview/selection, photo reorder/captions, and coupon validation button.
   - `PATCH /api/surprises/:id` does not update `occasion_id`, `template_id`, `plan_id`, `slug`, or `surprise_sections`.
8. **Dynamic Surprise Rendering Engine & Recipient Experience (`SharedSurprise.jsx`)**:
   - Preview, Demo, and Public Surprise do not share one unified `SurpriseRenderer` component.
   - `SharedSurprise.jsx` does not render `timeline`, `countdown`, `music` player, or template-specific interactive screens.
9. **Razorpay Payment & Success Page (`payments.js`, `CreateSurprise.jsx`)**:
   - `payments.js` line 61 enforces `Math.max(100, grossAmount - discountPaise)`, breaking 100% discount coupons.
   - `verify-payment` & `webhooks/razorpay` swallow DB errors with `.catch(() => {})` and never increment `coupons.used_count`.
   - Missing dedicated Success state/page (`"Your Surprise Is Ready!"`) with Copy Link, WhatsApp share, and Preview Surprise.
10. **Customer Dashboard (`UserDashboard.jsx`)**:
    - Missing Edit Draft, Duplicate, Delete surprise actions, Expired Surprises count/status, WhatsApp share, Favorites template cards, and working Support ticket submission.
11. **Admin Panel (`AdminDashboard.jsx`, `admin.js`)**:
    - Missing UI tabs for Occasion Design Studio (live colors/fonts/hero/layout/animations/featured templates), Users, Payments & Refunds, Support Tickets, and Surprises moderation.
12. **Database (`migrations/`)**:
    - Missing `support_tickets` and `coupon_redemptions` tables, and canonical `mini`/`classic`/`premium`/`luxury` plan rows.

---

## 4. Environment Variables Audit

| File | Keys Present | Missing / Notes |
|---|---|---|
| `backend/.env` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Missing `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_WEBHOOK_SECRET`, `PORT`, `CORS_ORIGINS` |
| `valentine/.env.local` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_RAZORPAY_KEY_ID` | Clean (secret removed in earlier hotfix) |
