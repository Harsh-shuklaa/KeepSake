# Keepsake — Complete Professional Product, UI/UX, QA & Technical Audit Report

**Audit Date:** 2026-12-28  
**Project Path:** `d:\projects\Keepsake`  
**Audit Type:** Read-Only Commercial Launch Readiness Audit (no source code, database, or production records modified)  
**Evaluation Lens:** Senior Frontend Developer, UI/UX Designer, Product Designer & QA Engineer evaluating Keepsake prior to commercial launch or purchase.

---

## Audit Verification Scope & Methodology

| Area | Verification Status | Notes |
|---|---|---|
| Source code inspection (routes, pages, studio, templates, backend API, migrations) | **Verified** | Full scan of 193 frontend `src/` files, 35 backend `src/` files, 25 SQL migrations |
| Production build (`npm --prefix frontend run build`) | **Verified** | Succeeded in 22.11s; exact chunk/asset sizes measured |
| ESLint check (`npm --prefix frontend run lint`) | **Verified** | Failed (exit code 1): 1,405 problems (1,371 errors, 34 warnings) |
| Backend unit tests (`npm --prefix backend test`) | **Verified** | 86/86 passed in 6.87s (ran using `[CATALOG_FALLBACK]` because live DB is unreachable in sandbox) |
| Live browser rendering at 360px–1920px viewports | **Not tested** | No live server/external deployment URL reachable in sandbox environment; responsive issues below are derived from code inspection (`tailwindcss` classes, container widths, overflow rules, fixed elements) |
| Live Supabase Auth / Storage / RLS runtime queries | **Code-inspected, not runtime-tested** | No live DB credentials or network access used |
| Live Razorpay payment capture & webhooks | **Code-inspected, not runtime-tested** | No real payments performed per audit rules |
| Live published gift URLs & OG rendering | **Code-inspected, not runtime-tested** | No test gifts published per audit rules |

---

## A. Executive Summary

### Overall Product Quality
Keepsake has a genuinely attractive editorial brand aesthetic (warm cream `#FAF8F5` canvas, serif headings, blush `#DFAE9F` / gold `#C6A46D` accents) and an ambitious feature footprint for an Indian digital gifting platform (₹49–₹99 core plans + ₹149 signature interactive editions, multi-slot photo cropper, inline text studio, passcode protection, recipient reactions, and dynamic OG cards).

**However, it is NOT ready for commercial launch.** Beneath the strong visual polish on primary landing pages are **multiple critical customer-trust failures**: three conflicting pricing tables across the app, a 100%-inactive built-in music library sold as a paid feature, fake/non-persistent dashboard controls, a ₹99 vs ₹149 checkout price mismatch for signature templates, 41.27 MB of unoptimized images, 31+ render-blocking Google Font families, 69 unowned external Google Stitch image URLs, and 1,405 ESLint problems.

### Current Launch Readiness
**NO-GO for commercial launch** until Critical (P0) blockers are resolved.

### Biggest Strengths
1. **Cohesive Editorial Visual Direction:** Primary marketing pages (`LandingPage`, `HomeHero`, `OccasionsPage`, `AuthPage`, `MyGiftsPage`) share a warm, high-taste palette and typography rather than looking like a generic Tailwind starter.
2. **Real Technical Ambition in Templates & Studio:** Flagship ₹149 templates (`OurLoveStoryExperience.jsx`, `NocturnalBirthdayExperience.jsx` with 3D cake canvas & mic candle blow), aspect-ratio-aware `PhotoCropModal`, and `StudioEditContext` inline editing show real engineering effort.
3. **Improved Backend Foundations:** Zero-dependency Node.js backend, **86/86 passing unit tests**, HMAC timing-safe Razorpay signature checks, atomic coupon usage RPC (`019_security_hardening_phase2.sql`), server-side price calculation, and `scrypt` passcode hashing.
4. **Route-Level Code Splitting:** `App.jsx` lazy-loads all major pages with `React.lazy` and `Suspense`.

### Biggest Weaknesses
1. **Contradictory Pricing & Entitlements Across 3 Pages** (Commercial/Legal/Trust blocker).
2. **Broken Paid Value Proposition:** 100% of the 15 built-in music tracks are inactive placeholders (`isActive: false`, `"Upload required"`), yet Premium/Ultimate plans advertise music.
3. **Checkout Price Mismatch:** `CheckoutPublishPage.jsx` displays plan price (`₹99`) while backend enforces signature template price (`₹149`).
4. **Fake/Non-Functional UI in Dashboard:** Toggles for Midnight Auto-Send, Secret Question Lock, and Live Open Alerts are local React state only (reset on refresh). Group Keepsakes displays hardcoded fake data (`"4 / 8 Joined"`, `"AK"`, `"MR"`, `"SK"`).
5. **Severe Performance Bloat:** 41.27 MB of images in `dist/images/`, 2.75 MB total JS (`SurpriseRenderer` chunk alone is 667.43 kB), 234.3 KB CSS, and 31+ Google Font families loaded on every page load (duplicated across `index.html` and `index.css`).

---

## B. Page-by-Page Audit

Routes discovered from `frontend/src/App.jsx`:

| Page / Route | Issue | Severity | Evidence | Recommended Fix |
|---|---|---|---|---|
| `/` (`LandingPage.jsx`) | Wasted API call: fetches `/api/templates?limit=60` into `templates` state, which is never used | MEDIUM | `LandingPage.jsx:36,53` | Remove unused fetch and state |
| `/` (`LandingPage.jsx`) | Copy mismatch: says `"Browse all 39 occasions"` while `occasionRegistry.js` contains 40 `slug:` entries | LOW | `LandingPage.jsx:179` | Derive count dynamically from `OCCASIONS_CATALOG.length` |
| `/` (`LandingPage.jsx`) | Pricing card CTAs link to `/explore?tier=basic|premium|ultimate`, which don't match `ExploreTemplates.jsx` tier filter IDs (`mini|classic|premium|luxury`) | **CRITICAL** | `LandingPage.jsx:326` vs `ExploreTemplates.jsx:13-19` | Align all tier IDs and URLs to canonical `basic`, `premium`, `ultimate` |
| `/` (`HomeHero.jsx`) | `role="status"` misused on static eyebrow badge `"MAKE EVERY MOMENT SPECIAL"` (creates unnecessary screen reader announcement) | LOW | `HomeHero.jsx:17` | Remove `role="status"` from static decorative badges across all pages |
| `/occasions` (`OccasionsPage.jsx`) | Wasted API call: fetches `/api/templates?limit=60` into unused `templates` state | MEDIUM | `OccasionsPage.jsx:18,26` | Remove unused fetch and state |
| `/occasions` (`OccasionsPage.jsx`) | Relies on external Google Stitch URLs (`lh3.googleusercontent.com`) for top occasions like Valentine's Day, Anniversary, Wedding Anniversary | **HIGH** | `stitchOccasionImages.js:6-20` | Download, optimize (WebP/AVIF), and self-host all occasion images |
| `/explore` (`ExploreTemplates.jsx`) | **Legacy pricing/tiers hardcoded:** shows `Mini · ₹49`, `Classic · ₹99`, `Premium · ₹199`, `Luxury · ₹399` instead of `Basic ₹49 / Premium ₹79 / Ultimate ₹99` | **CRITICAL** | `ExploreTemplates.jsx:13-19` | Drive filter tabs dynamically from `GLOBAL_PLANS` in `lib/pricing.js` |
| `/explore` (`ExploreTemplates.jsx`) | Copy says `"Browse All 39 Occasions"` (actual count: 40) | LOW | `ExploreTemplates.jsx:154` | Compute dynamically |
| `/templates/:slug` & `/templates/:slug/demo` (`TemplatePreview.jsx`) | Loads `UniversalTemplateRenderer` + `SurpriseRenderer` heavy code; music play button depends on `musicLibrary.js` where all 15 built-in tracks are `isActive: false` | **HIGH** | `TemplatePreview.jsx:154-200`, `musicLibrary.js` | Upload real licensed MP3s or hide/mark built-in music as unavailable until active |
| `/create` (`CreateSurprise.jsx`) | **161.5 KB monolithic file (3,727 lines)** with dead unused code (`ALLOWED_PHOTO_TYPES`, `MAX_RAW_PHOTO_BYTES`, `compressImage`, `draggedPhotoIdx`) and 4 `react-hooks/exhaustive-deps` warnings | **HIGH** | `CreateSurprise.jsx:123-165, 248, 814-1354` | Decompose into modular hooks/steps; remove dead helpers; fix hook deps |
| `/create` (`CreateSurprise.jsx` + `PhotoUploadManager.jsx`) | Upload size label says `"Max 15MB each"` while backend enforces `5MB` (`413 FILE_TOO_LARGE`) | MEDIUM | `PhotoUploadManager.jsx:90` vs `backend/src/routes/storage.js:15` | Clarify UI copy (`"Up to 15MB selected, auto-compressed under 5MB"`) or align limits |
| `/auth` (`AuthPage.jsx`) | Clean visual design, supports Google OAuth + OTP + Password. However, tokens are stored in `localStorage` (XSS exposure) | **HIGH** | `apiClient.js:18-29`, `AuthContext.jsx` | Migrate auth tokens to `HttpOnly; Secure; SameSite=Lax` cookies |
| `/dashboard` (`UserDashboard.jsx`) | **Delivery & Privacy toggles do NOT persist.** Pure local React state (`useState`) that resets on reload | **CRITICAL** | `UserDashboard.jsx:43-47, 560-615` | Persist to `PATCH /api/profile` or remove non-functional toggles |
| `/dashboard` (`UserDashboard.jsx`) | **Fake Group Keepsakes card:** hardcoded `"4 / 8 Joined"`, `"Family Celebration Scrapbook"`, avatars `AK`, `MR`, `SK`, with toast `"Collaborative invites coming soon!"` | **HIGH** | `UserDashboard.jsx:480-525` | Remove mock user data or gate behind clearly labelled waitlist card |
| `/my-gifts` (`MyGiftsPage.jsx`) | Solid functional layout. Missing explicit delete/duplicate actions in card UI even though backend supports `DELETE` and `POST /duplicate` | MEDIUM | `MyGiftsPage.jsx:390-450` | Add overflow menu with Duplicate / Delete Draft (with confirm modal) |
| `/how-it-works` & `/pricing` (`HowItWorksPricingPage.jsx`) | **Conflicting pricing & features vs `pricing.js`:** claims ₹49 = 2 photos/30 days, ₹79 = 4 photos/1 year, ₹99 = **unlimited photos, permanent link, collaborative group gifts, scheduled delivery** | **CRITICAL** | `HowItWorksPricingPage.jsx:43-95` vs `lib/pricing.js:29-115` | Single source of truth: render from `GLOBAL_PLANS` & `PLAN_COMPARISON_ROWS` |
| `/checkout` & `/checkout/:id` (`CheckoutPublishPage.jsx`) | **Price mismatch bug:** shows `plan.price_inr` (`₹99`) even for ₹149 signature templates (`anniversary-our-love-story-149`, `birthday-nocturnal-luxury`), while backend charges `₹149` | **CRITICAL** | `CheckoutPublishPage.jsx:71-76` vs `backend/src/routes/payments.js:185-200` | Compute checkout price using `getTemplatePlanAvailability` / server quote endpoint |
| `/checkout` (`CheckoutPublishPage.jsx`) | Hardcoded birthday fallback title: `` `Twenty-Six Candles for ${receiverName}` `` appears for non-birthday drafts without a title | MEDIUM | `CheckoutPublishPage.jsx:78` | Replace with neutral fallback: `` `Keepsake for ${receiverName}` `` |
| `/checkout` (`CheckoutPublishPage.jsx`) | Missing Razorpay `payment.failed` handler (`rzp.on('payment.failed', ...)`). `modal.ondismiss` fails silently with no user feedback | **HIGH** | `CheckoutPublishPage.jsx:137-176` | Add explicit `payment.failed` listener & clear retry state |
| `/checkout` (`CheckoutPublishPage.jsx`) | Exposes `"Preview Published State"` demo toggle button when `?id=` is absent | MEDIUM | `CheckoutPublishPage.jsx:113-122` | Redirect to `/my-gifts` or show empty-state CTA without dev toggle in prod |
| `/surprise/:slug` & `/s/:id` (`SharedSurprise.jsx`) | Well-structured passcode lockout, hint request, and preview mode guard | **Verified code-level** | `SharedSurprise.jsx:1-286` | Runtime-test with live locked gift & rate-limit countdown |
| `/info/:page` (`InfoPage.jsx`) | **1-sentence placeholder legal pages** (Privacy, Terms, Refund) and plain-text unclickable `support@keepsake.app`. Does not update `document.title` | **HIGH** | `InfoPage.jsx:6-32` | Add Razorpay-compliant legal policies, grievance contact, `mailto:` link, and page titles |
| `/admin` (`AdminDashboard.jsx`) | 83.9 KB monolithic file; ESLint errors/warnings | MEDIUM | `AdminDashboard.jsx` | Split into tab modules (Occasions, Templates, Pricing, Coupons, Orders) |
| `/birthday-luxury` (`NocturnalBirthdayExperience.jsx`) | Exposed standalone route with no navbar, back link, or CTA to customize/purchase | LOW | `App.jsx:95` | Wrap with minimal floating bar ("Customize this Template — ₹149") or route via `/templates/birthday-nocturnal-luxury` |
| **Global Footer** (`Footer.jsx`) | Links to `/#pricing` and `/#how-it-works` instead of `/pricing` and `/how-it-works`; social links point to generic `https://instagram.com` & `https://pinterest.com` | MEDIUM | `Footer.jsx:23-24, 43-65` | Update links to `/pricing` & `/how-it-works`; add real social URLs or remove dead placeholders |
| **Unrouted Dead Pages** | 5 unused page files left in repo (`AnniversaryTemplatesPage.jsx`, `BestFriendTemplatesPage.jsx`, `BirthdayTemplatesPage.jsx`, `ValentineTemplatesPage.jsx`, `PreferencesForm.jsx`) | LOW | `frontend/src/pages/` | Delete or archive to reduce confusion and ESLint noise |

---

## C. Functional Bugs

1. **Broken Tier Filter Links from Homepage → Explore**
   - *Repro:* On `/`, click **Explore Templates** under Basic (`?tier=basic`) or Ultimate (`?tier=ultimate`).
   - *Result:* `ExploreTemplates.jsx` expects `mini | classic | premium | luxury`. Filter does not match the dropdown or tier labels.
   - *File:* `LandingPage.jsx:326`, `ExploreTemplates.jsx:13-19`.

2. **Checkout Price Bait-and-Switch on ₹149 Templates**
   - *Repro:* Create a draft using a ₹149 signature template (e.g., `anniversary-our-love-story-149`), go to `/checkout/:id`.
   - *Result:* UI displays `₹99` ("Pay ₹99 & Publish"), but backend `/api/create-order` upgrades `grossAmount` to `14900` paise (`₹149`).
   - *File:* `CheckoutPublishPage.jsx:71-76`, `backend/src/routes/payments.js:185-200`.

3. **Non-Persistent Dashboard Settings**
   - *Repro:* Sign in → `/dashboard` → toggle **Midnight Auto-Send**, **Secret Question Lock**, or **Live Open Alerts** → refresh page.
   - *Result:* All toggles reset to `true`. No API request is made.
   - *File:* `UserDashboard.jsx:43-47, 560-615`.

4. **All 15 Built-In Music Tracks Are Unplayable Placeholders**
   - *Repro:* Open Customization Editor → Music tab → click Play on any built-in track.
   - *Result:* Every track in `MUSIC_TRACKS` has `isActive: false`, `durationSec: 0`, and `durationLabel: 'Upload required'`.
   - *File:* `frontend/src/lib/musicLibrary.js:29-227`.

5. **Non-Birthday Drafts Show "Twenty-Six Candles" at Checkout**
   - *Repro:* Open `/checkout/:id` for a draft whose `title` is empty (e.g., Anniversary or Thank You).
   - *Result:* Displays `Twenty-Six Candles for <name>`.
   - *File:* `CheckoutPublishPage.jsx:78`.

6. **Razorpay Checkout Silently Swallows Failure/Cancel Events**
   - *Repro:* Trigger payment failure or close Razorpay modal.
   - *Result:* No `payment.failed` listener registered; `ondismiss` resolves silently with no feedback or retry guidance.
   - *File:* `CheckoutPublishPage.jsx:137-176`.

7. **Unused API Fetches on Marketing Pages**
   - *Repro:* Visit `/` or `/occasions`.
   - *Result:* Both pages fetch `/api/templates?limit=60` and discard the response.
   - *File:* `LandingPage.jsx:53`, `OccasionsPage.jsx:26`.

---

## D. UI/UX Improvements

1. **Unify Pricing Language & Mental Model:** Use the exact same tier names (`Basic ₹49`, `Premium ₹79`, `Ultimate ₹99`), photo limits (`6 / 18 / 40`), and validity (`60 / 180 / 365 days`) everywhere—Homepage, `/pricing`, `/explore`, Studio, and Checkout.
2. **Stop Selling Unbuilt Features:** Remove or clearly badge `"Coming Soon"` features (`Group Keepsakes`, `Midnight Auto-Send`, built-in music tracks) instead of presenting them as live capabilities.
3. **Upgrade Legal & Support Trust Signals:** Customers paying online via Razorpay expect real Privacy/Terms/Refund policies, clickable `mailto:` support, expected response SLA, and transparent GST/tax wording.
4. **Fix Checkout Trust Experience:** Display a server-authoritative order breakdown (template base price vs plan price vs coupon discount) and clear payment-failed / cancelled recovery UI.
5. **Remove Dev/Demo Artifacts from Production UI:** Remove the `"Preview Published State"` toggle from `CheckoutPublishPage.jsx` and wrap `/birthday-luxury` inside the normal preview shell with a clear "Customize" CTA.
6. **Add Draft Management Controls in `/my-gifts`:** Let users duplicate or delete drafts directly from `MyGiftsPage.jsx` with a confirmation dialog.

---

## E. Responsive Issues (Code-Inspected)

*Note: Viewports 360px, 390px, 430px, 768px, 1366px, 1440px, and 1920px were NOT runtime-rendered in a headless browser due to sandbox network isolation. Findings below are based on static Tailwind/CSS inspection:*

1. **360px–390px Mobile (`LandingPage.jsx:115`, `OccasionsPage.jsx:233`):** 2-column occasion grid (`grid-cols-2 gap-3.5`) leaves ~155px card width at 360px; long titles (`"Parents' Anniversary"`, `"Valentine's Day"`) + pill badges (`"3 templates • From ₹49"`) risk tight wrapping or overflow.
2. **360px–430px Mobile (`AuthPage.jsx:398`):** OTP input uses `text-[20px] tracking-[0.35em]` with `maxLength={8}`, which can feel cramped on 360px screens if a user enters 8 digits.
3. **360px–430px Mobile (`TemplatePreview.jsx:480-505`):** Fixed bottom sticky Customize bar (`fixed bottom-0`) requires `pb-28` on `<main>`, which can still clip footer/content slightly if safe-area insets (`env(safe-area-inset-bottom)`) aren't added for notched iPhones.
4. **360px–768px (`StudioEditContext.jsx:197-205`):** Inline floating formatting toolbar (`absolute -top-11 left-0 whitespace-nowrap`) is not viewport-clamped and can clip off the right edge of narrow mobile frames or top of scroll containers.
5. **360px–1920px (`index.css:10`):** `overflow-x-hidden` on `body` masks horizontal overflow bugs rather than fixing root causes.

---

## F. Technical Issues

1. **Monolithic Components Harming Maintainability:**
   - `frontend/src/pages/CreateSurprise.jsx`: **161.5 KB (3,727 lines)**
   - `frontend/src/pages/AdminDashboard.jsx`: **83.9 KB**
   - `frontend/src/components/templates/anniversary/ourlovestory/OurLoveStoryExperience.jsx`: **64.9 KB (1,383 lines)**
   - `frontend/src/components/studio/ContextualEditPanel.jsx`: **61.7 KB (1,480 lines)**
   - `frontend/src/components/templates/birthday/nocturnal/NocturnalBirthdayExperience.jsx`: **52.0 KB (1,229 lines)**
   - `frontend/src/components/templates/valentine/ValentineTemplateRenderer.jsx`: **51.9 KB**
2. **ESLint Completely Red (1,405 Problems):**
   - `1,371 errors`, `34 warnings` (exit code 1).
   - `frontend/api/*.js` lacks Node env config (`process`, `Buffer` flagged as `no-undef`).
   - Widespread missing `react/prop-types`, unused `React` imports, dead variables (`compressImage`, `draggedPhotoIdx`, `ALLOWED_PHOTO_TYPES`), and 34 `react-hooks/exhaustive-deps` warnings.
3. **Duplicate Numeric SQL Migration Prefixes:**
   - `004_occasion_design_system.sql` & `004_security_and_fixes.sql`
   - `007_anniversary_templates.sql` & `007_birthday_module.sql`
   - `008_best_friend_module.sql` & `008_valentines_day_templates.sql`
   Makes automated deterministic migration ordering fragile.
4. **Hardcoded Founder Coupon & Personal Email in Source Code:**
   - `backend/src/routes/payments.js:37-38` hardcodes a founder bypass coupon code and personal email address directly in source control (values intentionally omitted from this report). Move to DB coupon table or environment config.
5. **Auth Tokens Stored in `localStorage`:**
   - `frontend/src/lib/apiClient.js:18-29` stores `access_token` and `refresh_token` in `localStorage`, exposing them to any XSS vector.
6. **Three Separate Icon Systems Bundled:**
   - `lucide-react`, `@heroicons/react`, AND Google `Material Symbols Outlined` variable font are all included.
7. **Dead/Unrouted Pages (5 files):**
   - `AnniversaryTemplatesPage.jsx`, `BestFriendTemplatesPage.jsx`, `BirthdayTemplatesPage.jsx`, `ValentineTemplatesPage.jsx`, `PreferencesForm.jsx`.
8. **Missing Global Error Boundary:**
   - `App.jsx` has no React `ErrorBoundary` wrapping lazy routes/template renderers; a single runtime error in a custom template crashes the whole app to a white screen.

---

## G. Performance Findings (Measured)

All measurements from actual `npm --prefix frontend run build` (`vite v5.4.21`, `22.11s`):

| Metric | Measured Value | Severity | Assessment |
|---|---|---|---|
| **Total `dist/images/` size** | **41.27 MB** (72 files, avg ~587 KB/img) | **CRITICAL** | Massive unoptimized image payload; convert to WebP/AVIF & compress |
| **Total `dist/` JS size** | **2.75 MB** (52 files) | **HIGH** | Large overall footprint |
| **Largest JS chunk (`SurpriseRenderer`)** | **667.43 kB** (198.71 kB gzip) | **HIGH** | Exceeds Vite 500 kB warning; statically pulls `UniversalTemplateRenderer` + `KeepsakeDownloadBar` (`jspdf`/`html2canvas`) |
| **Second largest chunks** | `CreateSurprise` 238.95 kB, `ValentineTemplateRenderer` 187.17 kB, `AnniversaryTemplateRenderer` 185.14 kB, `UniversalTemplateRenderer` 162.74 kB | MEDIUM | Consider lazy-loading individual template renderers |
| **CSS bundle (`index.css`)** | **239.78 kB** (34.91 kB gzip) | MEDIUM | Large stylesheet |
| **Google Fonts** | **31+ font families** (24 in `index.html` + 13 in `index.css` `@import`, duplicated!) + `Material Symbols Outlined` with `display=block` | **CRITICAL** | Render-blocking `@import` + massive font download + FOIT on every single page load |
| **External Stitch images** | **69** hardcoded `lh3.googleusercontent.com` URLs across `frontend/src/lib/*.js` & `backend/src/data/*.js` | **HIGH** | Unowned CDN risk, poor cache control, potential 403/404 link rot |

---

## H. Accessibility Findings (WCAG 2.2 AA)

1. **WCAG 4.1.3 (Status Messages):** Static eyebrow labels in `HomeHero.jsx`, `OccasionsPage.jsx`, `HowItWorksPricingPage.jsx`, `MyGiftsPage.jsx`, `UserDashboard.jsx`, and `CheckoutPublishPage.jsx` misuse `role="status"` on non-live text.
2. **WCAG 2.4.7 (Focus Visible):** Several interactive buttons/cards and inputs use `focus:outline-none` without a visible replacement focus ring (`focus-visible:ring-2`).
3. **WCAG 2.5.8 (Target Size):** Photo reorder arrows in `PhotoUploadManager.jsx` (`p-0.5` with `11px` icons) and tiny close buttons are below recommended mobile touch targets (minimum 24×24px AA, 44×44px best practice).
4. **WCAG 1.4.3 (Contrast):** Decorative uppercase labels in muted inks (`text-white/60` in Footer on `#25221F`, `text-mutedInk/60` placeholders) need contrast verification against AA 4.5:1 ratio.
5. **WCAG 2.3.3 (Reduced Motion):** Good baseline! Global `@media (prefers-reduced-motion: reduce)` exists in `index.css` and `OurLoveStoryExperience.jsx`. Note that `canvas-confetti` and JS-driven canvas loops (`ThreeDTierCakeCanvas`, `AtmosphericCanvases`) should also respect `prefers-reduced-motion`.
6. **WCAG 1.1.1 / 4.1.2 (Labels & Semantics):** Inline editing `EditableText` spans use `contentEditable` with `role="textbox"`, which works well, but the floating toolbar buttons lack explicit `aria-pressed` states for bold/italic/underline toggles.

---

## I. Priority-Based Action Plan

### CRITICAL (Must Fix Before Launch)
1. **Unify Pricing & Entitlements Across All Pages**
   - *What's wrong:* 3 conflicting tables (`pricing.js`, `HowItWorksPricingPage.jsx`, `ExploreTemplates.jsx`).
   - *Why it matters:* Breaks tier filtering, confuses buyers, creates refund/legal risk.
   - *How to fix:* Refactor `HowItWorksPricingPage.jsx` and `ExploreTemplates.jsx` to consume `GLOBAL_PLANS` & `PLAN_COMPARISON_ROWS` from `lib/pricing.js`.
   - *Files:* `frontend/src/pages/ExploreTemplates.jsx`, `frontend/src/pages/HowItWorksPricingPage.jsx`, `frontend/src/pages/LandingPage.jsx`.
   - *Expected result:* Identical tier IDs (`basic`/`premium`/`ultimate`), prices, photo limits, and validity across every page.

2. **Fix ₹99 vs ₹149 Checkout Price Mismatch**
   - *What's wrong:* `CheckoutPublishPage.jsx` ignores template-specific `price_paise` overrides (₹149), while backend charges ₹149.
   - *Why it matters:* Bait-and-switch payment amount destroys customer trust immediately.
   - *How to fix:* Pass template metadata / fetch a server quote (`POST /api/quote` or include `price_paise` in surprise response) and render exact authoritative amount.
   - *Files:* `frontend/src/pages/CheckoutPublishPage.jsx`, `backend/src/routes/payments.js`.
   - *Expected result:* UI total always equals Razorpay modal amount.

3. **Resolve Built-In Music Library Placeholders**
   - *What's wrong:* All 15 tracks in `musicLibrary.js` are `isActive: false` (`"Upload required"`).
   - *Why it matters:* Selling music in ₹79/₹99 plans while zero built-in tracks play is a broken paid feature.
   - *How to fix:* Upload licensed royalty-free MP3s to Supabase `music-assets` bucket and mark active, OR temporarily hide built-in library and offer Custom MP3 Upload only with honest labeling.
   - *Files:* `frontend/src/lib/musicLibrary.js`, `backend/src/data/musicLibrary.js`.
   - *Expected result:* Every visible playable track actually plays on preview and published gift.

4. **Fix or Remove Non-Persistent Dashboard Toggles**
   - *What's wrong:* `UserDashboard.jsx` privacy/delivery checkboxes only update local React state.
   - *Why it matters:* Customers assume Midnight Auto-Send / Live Open Alerts are enabled when nothing is saved.
   - *How to fix:* Persist via `PATCH /api/profile` (or per-gift settings) and implement backend support, OR remove/mark as "Coming Soon".
   - *Files:* `frontend/src/pages/UserDashboard.jsx`.
   - *Expected result:* Settings persist across reloads and match real backend behavior.

5. **Eliminate 31+ Render-Blocking Google Fonts & Compress 41.27 MB Images**
   - *What's wrong:* Duplicated font loading in `index.html` + `index.css` `@import`, `display=block` on Material Symbols, and 41.27 MB of unoptimized static images.
   - *Why it matters:* Severe LCP/FCP slowdown on Indian mobile networks (4G).
   - *How to fix:* Remove `@import` from `index.css`, load only core UI fonts globally (`DM Sans`, `Playfair Display`), lazy-load template-specific fonts only when rendering that template, replace `Material Symbols` with `lucide-react`, and batch-convert `public/images/` to compressed WebP (<150 KB each).
   - *Files:* `frontend/index.html`, `frontend/src/index.css`, `frontend/public/images/**`.
   - *Expected result:* Core font payload drops >80%; image payload drops from 41.27 MB to <5 MB.

### HIGH (Major Impact on Customer Experience & Security)
6. **Add Global React ErrorBoundary** (`App.jsx`).
7. **Self-Host the 69 External Google Stitch URLs** (`stitchOccasionImages.js`, `stitchBirthdayPhotos.js`, etc.) to prevent sudden 403/404 broken template photos.
8. **Add Razorpay `payment.failed` Handler & Retry UX** in `CheckoutPublishPage.jsx`.
9. **Remove Fake Group Keepsakes Data** (`"4 / 8 Joined"`) from `UserDashboard.jsx`.
10. **Replace 1-Sentence Legal Stubs** in `InfoPage.jsx` with compliant Privacy, Terms, Refund, and Grievance pages.
11. **Move Founder Bypass Coupon & Personal Email** out of `backend/src/routes/payments.js` into DB/env.
12. **Split `SurpriseRenderer` (667 kB) & `CreateSurprise.jsx` (161.5 kB):** Dynamically import `jspdf`/`html2canvas` inside `KeepsakeDownloadBar` only on click, and lazy-load template renderers.
13. **Migrate Auth Tokens from `localStorage` to `HttpOnly` Cookies** (`AuthContext.jsx`, `apiClient.js`).

### MEDIUM (Important Product Quality)
14. Fix ESLint errors (start with Node env for `frontend/api/*.js`, dead vars, and `exhaustive-deps` warnings).
15. Remove unused `/api/templates?limit=60` fetches on `LandingPage.jsx` and `OccasionsPage.jsx`.
16. Fix `Footer.jsx` links (`/pricing`, `/how-it-works`) and placeholder social URLs.
17. Fix hardcoded `"Twenty-Six Candles"` fallback title and remove dev toggle on `CheckoutPublishPage.jsx`.
18. Add Duplicate/Delete Draft controls to `MyGiftsPage.jsx`.
19. Renumber/document duplicate SQL migration prefixes (`004`, `007`, `008`) for safe CI/CD execution.
20. Clamp floating inline formatting toolbar inside viewport bounds (`StudioEditContext.jsx`).

### LOW (Polish & Cleanup)
21. Delete 5 unrouted dead page files (`AnniversaryTemplatesPage.jsx`, `BestFriendTemplatesPage.jsx`, `BirthdayTemplatesPage.jsx`, `ValentineTemplatesPage.jsx`, `PreferencesForm.jsx`).
22. Remove `@heroicons/react` (consolidate on `lucide-react`).
23. Remove misuse of `role="status"` on static decorative badges.
24. Wrap `/birthday-luxury` route with preview navigation & "Customize" CTA.
25. Replace hardcoded `"39 occasions"` copy with dynamic `OCCASIONS_CATALOG.length` (40).
26. Add `env(safe-area-inset-bottom)` padding to mobile sticky bars (`TemplatePreview.jsx`).

---

## J. Final Verdict

| Category | Score (/10) | Rationale |
|---|---|---|
| **UI Design** | **7.5 / 10** | Cohesive, warm editorial aesthetic on primary pages; looks significantly better than a student project |
| **UX** | **5.0 / 10** | Undermined by conflicting pricing, fake dashboard toggles, mock Group Keepsakes, and checkout price mismatch |
| **Responsive Design** | **6.5 / 10** | Solid mobile-first Tailwind structure, but unverified in live browser and has known 360px/toolbar clamping risks |
| **Customization Experience** | **6.5 / 10** | Impressive inline editing & aspect-ratio cropper, hurt by 100%-inactive built-in music library and 161 KB monolith |
| **Template Quality** | **8.0 / 10** | Strong visual variety and genuinely compelling ₹149 interactive experiences (3D cake, love story film, vault) |
| **Performance** | **3.5 / 10** | 41.27 MB static images, 31+ duplicated Google Fonts, 667 kB `SurpriseRenderer` chunk, 2.75 MB total JS |
| **Accessibility** | **6.0 / 10** | Includes `prefers-reduced-motion` support, but needs focus rings, touch-target fixes, `role="status"` cleanup, and contrast checks |
| **Frontend Code Quality** | **4.5 / 10** | 1,405 ESLint problems, 161 KB `CreateSurprise.jsx`, 5 dead pages, 3 icon libraries, no ErrorBoundary |
| **Overall Product Readiness** | **5.0 / 10** | Strong concept & templates, **not launch-ready** due to trust/pricing/performance blockers |

### Key Questions Answered

1. **Would you personally approve this product for launch?**  
   **No.** Not until pricing consistency, the ₹99→₹149 checkout mismatch, inactive built-in music, fake dashboard toggles, legal pages, and image/font performance are fixed.

2. **What are the five biggest issues?**  
   1) Three contradictory pricing tables across `/`, `/pricing`, and `/explore`.  
   2) ₹99 displayed vs ₹149 charged on signature templates at `/checkout`.  
   3) 100% of built-in music tracks are inactive placeholders (`isActive: false`) despite being sold in paid plans.  
   4) Non-persistent fake toggles & mock `"4 / 8 Joined"` Group Keepsakes on `/dashboard`.  
   5) Severe performance bloat (41.27 MB images + 31+ duplicated Google Fonts + 667 kB chunk).

3. **What should be fixed first?**  
   Pricing single-source-of-truth → checkout price accuracy → music library honesty/activation → remove fake dashboard state → image & font optimization.

4. **What makes this product look less premium?**  
   Broken/placeholder states leaking into customer-facing screens (`"Upload required"` music, `"Coming soon"` toast on fake group data, `"Twenty-Six Candles"` fallback on non-birthday checkout, 1-sentence legal pages, generic `instagram.com` footer links).

5. **What could cause customers to abandon the purchase?**  
   Seeing different prices between Explore (`₹199`/`₹399`), Pricing (`₹79`/`₹99`), and Checkout (`₹149`); silent Razorpay dismiss/failure handling; slow mobile page loads from 41.27 MB images & 31+ fonts; thin legal/refund pages reducing payment confidence.

6. **What improvements would make Keepsake competitive with premium digital gift platforms?**  
   1) Fully licensed, working background music library.  
   2) Fast mobile-first load times (LCP <2.5s on 4G) via WebP assets and trimmed fonts.  
   3) 100% self-hosted reliable imagery (zero ephemeral Google Stitch URLs).  
   4) Honest, transparent one-price-everywhere checkout with clear refund/support terms.  
   5) Clean error boundaries, working notification/scheduling backend, and live browser QA across all 7 viewports.
