# PROJECT ROADMAP — Keepsake Digital Gifting Platform

**Status Legend:** `NOT STARTED` | `IN PROGRESS` | `BLOCKED` | `TESTING` | `COMPLETE`

---

## MODULE 1: Project Architecture & Foundation — `COMPLETE`
- Mounted `handleTemplateRoutes` in `backend/server.js`, exported `server` for tests, added `004_security_and_fixes.sql`, cleaned `valentine/.env.local` & temp logs, added `npm test` (`tests/foundation.test.js`).

## MODULE 2: Authentication & User Management — `COMPLETE`
- Added `/api/auth/refresh`, `/api/auth/forgot-password`, `/api/auth/resend-verification`; refresh-token retry in `AuthContext.jsx`; Forgot Password & `?redirect=` in `AuthPage.jsx`; `tests/auth.test.js`.

## MODULE 3: Occasion Management — `COMPLETE`
- Filtered linked templates by `is_active=eq.true` in `occasions.js`, linked by `tpl.slug` in `OccasionDetailPage.jsx`, added `tests/occasions.test.js`.

## MODULE 4: Template Management System — `COMPLETE`
- Added `is_active=eq.true` check & `occasion_templates` sync on update in `templates.js`; added theme/layout selectors in `AdminDashboard.jsx`; added `tests/templates.test.js`.

## MODULE 5: Template Marketplace — `COMPLETE`
- Enabled wishlist sign-in redirect in `ExploreTemplates.jsx`, added preview cards for all layouts & occasion handoff in `TemplatePreview.jsx`.

## MODULE 6: Surprise Creation Engine — `COMPLETE`
- Added `GET /api/surprises/:id`, full `PATCH` persistence + `surprise_sections` sync, `status === 'published' && is_paid` guard on public route, `?edit=` hydration & `max_photos` check in `CreateSurprise.jsx`, `tests/surprises.test.js`.

## MODULE 7: Customization Studio — `COMPLETE`
- Added full Element Inspector editors (`question`, `countdown`, `music`, `reasons`, `timeline`), Coupon Apply/Validate UI, and WhatsApp share in `CreateSurprise.jsx`.

## MODULE 8: Image, Music & Asset Management — `COMPLETE`
- Added `uploadMusicAsset` in `supabaseClient.js`, audio upload UI, photo captions, asset delete (`DELETE /api/storage/assets/:id`), `tests/storage.test.js`.

## MODULE 9: Live Preview System — `COMPLETE`
- Created unified `SurpriseRenderer.jsx` for all 11 section types, 6 themes, countdown, music player, confetti, and lightbox; integrated into `CreateSurprise.jsx`.

---

## MODULE 10: Pricing & Subscription Management — `COMPLETE`
- **Files:** `backend/src/routes/catalog.js`, `backend/src/routes/admin.js`, `valentine/src/pages/LandingPage.jsx`, `valentine/src/pages/AdminDashboard.jsx`.
- **Steps:** Standardize canonical 4 tiers (`mini`, `classic`, `premium`, `luxury`) in UI & admin plan editor; allow editing plan price/limits in AdminDashboard.

## MODULE 11: Razorpay Payment Integration — `COMPLETE`
- **Files:** `backend/src/routes/payments.js`, `backend/src/routes/admin.js`, `valentine/src/pages/CreateSurprise.jsx`.
- **Steps:** Validate surprise ownership, increment coupon `used_count`, handle 0-amount/100% coupon, propagate DB errors, add admin refund endpoint & unit tests for HMAC signature/webhook verification. *(Note: live webhook testing requires `RAZORPAY_WEBHOOK_SECRET` & `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`.)*

## MODULE 12: Surprise Publishing & Unique URLs — `IN PROGRESS`
- **Files:** `backend/src/routes/surprises.js`, `valentine/src/pages/CreateSurprise.jsx`, `valentine/src/pages/UserDashboard.jsx`.
- **Steps:** Enforce `allow_custom_slug` & duplicate slug check, add WhatsApp share & copy link in Dashboard & post-payment Studio.

## MODULE 13: Public Surprise Experience — `IN PROGRESS`
- **Files:** `valentine/src/pages/SharedSurprise.jsx`, `valentine/src/components/SurpriseRenderer.jsx`.
- **Steps:** Replace inline rendering in `SharedSurprise.jsx` with `SurpriseRenderer`, add template-specific interactive widgets (`interactive-cake`, `virtual-hug`, `flip-cards`), remove insecure anon fallback for unpublished surprises.

## MODULE 14: User Dashboard — `NOT STARTED`
- **Files:** `valentine/src/pages/UserDashboard.jsx`, `backend/src/routes/auth.js`.
- **Steps:** Add Edit Draft link (`/create?edit=:id`), full Favorites cards with remove/use actions, WhatsApp share, delete draft, and error/loading states.

## MODULE 15: Order & Payment History — `NOT STARTED`
- **Files:** `backend/src/routes/auth.js`, `valentine/src/pages/UserDashboard.jsx`, `valentine/src/pages/AdminDashboard.jsx`.
- **Steps:** Return `payments` in `/api/dashboard`, show order + payment details in User & Admin dashboards.

## MODULE 16: Admin Dashboard — `NOT STARTED`
- **Files:** `valentine/src/pages/AdminDashboard.jsx`, `backend/src/routes/admin.js`.
- **Steps:** Add Users, Payments, Surprises, Reviews moderation, and Storage Cleanup tabs; add coupon toggle/delete & plan editing.

## MODULE 17: Analytics & Reporting — `NOT STARTED`
- **Files:** `backend/src/routes/admin.js`, `valentine/src/pages/AdminDashboard.jsx`.
- **Steps:** Enrich `/api/admin/analytics` with order status breakdown and visual charts/tables in AdminDashboard.

## MODULE 18: Notifications & Email — `NOT STARTED`
- **Files:** `backend/src/routes/auth.js`, `valentine/src/pages/UserDashboard.jsx`.
- **Steps:** In-app notifications/confirmations; mark external transactional email as `BLOCKED` if no SMTP/Resend key is configured.

## MODULE 19: SEO & Social Sharing — `NOT STARTED`
- **Files:** `valentine/index.html`, `valentine/src/pages/SharedSurprise.jsx`, `valentine/src/pages/OccasionDetailPage.jsx`, `valentine/src/pages/TemplatePreview.jsx`.
- **Steps:** Add OG/Twitter meta tags in `index.html`, dynamic `document.title` per route, WhatsApp share helpers.

## MODULE 20: Security & Performance — `NOT STARTED`
- **Files:** `backend/server.js`, `valentine/vite.config.js`.
- **Steps:** Security headers on API responses, Vite `manualChunks` code splitting, ESLint & production build check.

## MODULE 21: Complete Testing & Deployment — `NOT STARTED`
- **Files:** `backend/tests/*.test.js`, `TESTING_REPORT.md`, `IMPLEMENTATION_LOG.md`.
- **Steps:** Run full `backend` `npm test`, `valentine` `npm run lint` and `npm run build`, update all tracking docs.
