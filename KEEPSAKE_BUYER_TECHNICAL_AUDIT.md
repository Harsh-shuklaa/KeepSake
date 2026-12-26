# Keepsake — Independent Buyer Technical & Commercial Audit

**Audit Date:** 2026-12-26  
**Audited Repository:** `d:\projects\Keepsake`  
**Auditor Role:** Independent Senior Software Architect, Full-Stack Auditor, Cybersecurity Reviewer, UI/UX Reviewer, DevOps Engineer & Technical Product Consultant  
**Perspective:** Potential **Buyer** evaluating Keepsake before acquisition  
**Code Modifications:** None (read-only audit; only this report was created)  
**Secrets Policy:** No secret keys, tokens, passwords, or `.env` values are disclosed in this document.

---

## 1. Executive Summary

Keepsake is an ambitious, visually appealing personalized digital gifting platform targeting the Indian market with three low-friction pricing tiers (**Basic ₹49**, **Premium ₹79**, **Ultimate ₹99**). It has a surprisingly broad feature set on paper: occasion-based template browsing, a click-to-edit visual studio with photo cropping and aspect-ratio slot mapping, Razorpay checkout, Supabase Auth (password, email OTP, Google OAuth), passcode-protected gift links, recipient reactions/voice notes, view tracking, an admin dashboard, and dynamic Open Graph previews.

**However, under buyer-grade scrutiny, Keepsake is NOT production-ready as delivered.** It reads like an active, fast-iterating solo-developer project that evolved out of a personal Valentine's Day gift (`"valentine-proposal"` v`0.0.0`) into a SaaS platform—leaving behind critical security gaps, broken payment wiring on the dedicated `/checkout` page, unowned external image URLs, duplicated business logic across frontend and backend, uncommitted work-in-progress files, and zero deployment/CI documentation.

**What IS genuinely good:**
- **Zero-dependency Node.js backend** (`backend/package.json`) with clean route separation and **83/83 passing unit tests** (`npm --prefix backend test`, 3.5s).
- **Strong foundation on Razorpay HMAC verification** (`crypto.timingSafeEqual`), server-side pricing calculation, and scrypt passcode hashing (`backend/src/validators/schemas.js`).
- **Well-designed photo slot aspect-ratio engine** (`frontend/src/lib/templatePhotoSlots.js`) and rich inline editing primitives (`StudioEditContext.jsx`).
- **Thoughtful recipient privacy features** in later migrations (`011_recipient_experience.sql`, `012_post_purchase_tracking.sql`) including private `recipient-voice-notes` bucket and atomic PostgreSQL RPCs for view counting and edit limits.
- **Production Vite build succeeds** cleanly (`npm --prefix frontend run build`, 16.71s).

**What makes buying it risky right now:**
- **Secrets were previously committed to git history** (`git log`: commit `2676e3a Remove env file from tracking` after `3a5190a first commit`).
- **The dedicated `/checkout` page (`CheckoutPublishPage.jsx`) is completely broken**—it calls non-existent API routes (`/api/payments/create-order` and `/api/payments/verify`), renders fake card/CVV inputs that do nothing, shows a fake hardcoded QR code SVG, and hardcodes "1 full year" validity even for 60-day/180-day plans.
- **High-severity security vulnerabilities** including SSRF in the photo download proxy, unsigned guest session ownership checks (`x-guest-session`), public read access to the `surprise-photos` storage bucket, missing webhook validation/idempotency safeguards, and unbounded in-memory rate limiters trusting spoofable `X-Forwarded-For`.
- **Operational fragility:** ~30+ hardcoded `lh3.googleusercontent.com/aida*` Google Stitch image URLs that the buyer does not own and that can break without warning, zero deployment config (`Dockerfile`, `vercel.json`, `.github/workflows`, `README.md`), and a 2.22 MB un-split frontend JS bundle.

**Bottom Line:** The product concept and UI foundation have real commercial promise, but you should **only buy after the seller fixes critical blockers (or deduct the estimated repair cost from the acquisition price)** and rotate every credential immediately.

---

## 2. Overall Project Score

| Category | Score (/10) | Rationale |
| :--- | :---: | :--- |
| **Code Quality** | **5.0** | Clean modular intent and passing backend unit tests, but massive monolithic files (`CreateSurprise.jsx` 147 KB, `AdminDashboard.jsx` 84 KB), heavy backend/frontend duplication, 1,273 ESLint errors, and leftover personal-gift dead code. |
| **Frontend Quality** | **5.5** | Builds cleanly in Vite, modern React 18 + Tailwind + Framer Motion stack, good slot/crop UX, but zero route-level code splitting (2.22 MB main JS chunk), unused imports/pages, and broken `CheckoutPublishPage.jsx`. |
| **UI/UX Design** | **7.5** | Warm editorial aesthetic (serif typography, cohesive Stitch palette, thoughtful occasion pages, mobile/desktop variants). Loses points for fake checkout UI, hardcoded "1 Year" copy, and unpolished legacy routes. |
| **Backend Architecture** | **6.0** | Zero-dep HTTP server is fast and easy to read, but lacks structured logging, schema validation on `PATCH`, safe request-parsing abstractions, centralized error observability, and Redis/DB-backed rate limiting. |
| **Database** | **6.0** | Solid normalized schema, RLS policies, and atomic RPCs in `011`/`012`. Dragged down by duplicate migration numbers (`004_*`, `007_*`, `008_*`), stale `EXPECTED_SCHEMA_VERSION = '013'` (migrations go to `018`), and missing constraints/atomic coupon updates. |
| **Security** | **3.5** | Critical/High issues: git history env leak, SSRF via `photos/:index/download`, unsigned `x-guest-session` ownership bypass, public `surprise-photos` bucket, spoofable rate limits, weak secret fallbacks, and fake Card/CVV inputs. |
| **Payment Integration** | **4.5** | HMAC signature checks are solid in `backend/src/routes/payments.js`, and `CreateSurprise.jsx` hits real endpoints. Severely undermined by broken `/checkout` page routes, silent `.catch(() => {})` on order/payment persistence, coupon race/unlimited 100%-off bug, and incomplete webhook handling. |
| **Third-Party Integrations** | **5.0** | Supabase & Razorpay wired via raw `fetch`, no SDK lock-in. However, `RAZORPAY_WEBHOOK_SECRET` is missing, root `.env` and `backend/.env` Supabase URLs have mismatched lengths, and ephemeral Google Stitch image URLs create vendor/link-rot risk. |
| **Performance** | **5.0** | Fast backend startup and zero bloat, but 2.22 MB un-split frontend JS bundle, 222 KB CSS, unoptimized third-party images, and no caching layer or CDN asset ownership. |
| **Scalability** | **4.5** | Single-process in-memory `Map()` rate limiters and passcode lockouts leak memory and fail horizontally. Direct Supabase REST calls per request without connection pooling strategy or caching will bottleneck first. |
| **Production Readiness** | **3.0** | No `README.md`, no `Dockerfile`, no CI/CD, no error monitoring (Sentry), no backup/DR docs, `.gitignore` omits `node_modules/` and `dist/`, and large uncommitted working-tree changes. |
| **Business Potential** | **7.0** | Strong impulse-buy fit for India (₹49–₹99 UPI pricing, WhatsApp sharing, occasions coverage). Commercial viability is high *if* reliability, checkout trust, and CAC/distribution are solved. |

**Unweighted Average:** **5.2 / 10**

---

## 3. Critical Problems (Deal-Breakers / Acquisition Risks)

1. **Secrets Previously Committed to Git History (`CRITICAL`)**
   - Evidence: `git log` shows `3a5190a first commit` followed by `2676e3a Remove env file from tracking`. Removing `.env` in a later commit does **not** purge it from git history.
   - Impact: Anyone with repo access can recover historical Supabase/Razorpay keys.
   - Action: Seller/buyer **must rotate all Supabase keys, service_role key, and Razorpay secrets** and purge git history before transfer.

2. **Dedicated `/checkout` Page Is Completely Broken (`CRITICAL`)**
   - File: `frontend/src/pages/CheckoutPublishPage.jsx` lines `168`, `200`, `422-451`, `38-67`, `157-160`, `513`.
   - Calls `POST /api/payments/create-order` and `POST /api/payments/verify`, which **do not exist** on the backend (`backend/src/routes/payments.js` serves `/api/create-order` and `/api/verify-payment`).
   - Also renders **uncontrolled fake Card Number / Expiry / CVV inputs** (major PCI/trust red flag), a **hardcoded decorative QR code SVG** instead of a real QR generator, bypasses payment completely when `!surpriseId`, and hardcodes `"1 full year"` validity regardless of plan (Basic is 60 days, Premium is 180 days).

3. **SSRF Vulnerability in Photo Download Endpoint (`CRITICAL`)**
   - File: `backend/src/routes/surprises.js` lines `760-780` + lines `313-314`.
   - `GET /api/public/surprises/:slug/photos/:index/download` fetches any `http://` or `https://` URL stored in `photos[i].url` server-side with **zero domain allowlist or private-IP blocking**.
   - Combined with `PATCH /api/surprises/:id` assigning `updates.photos = body.photos` without URL validation, an attacker can save an internal/metadata URL (e.g., `http://169.254.169.254/...`) and make the server fetch it.

4. **Unsigned Guest Session Ownership Bypass (`HIGH`)**
   - File: `backend/src/lib/surpriseAccess.js` lines `3-40`.
   - `extractGuestSessionId()` trusts raw unsigned `x-guest-session` header or `body.guestSessionId`. Any guest draft where `config.guestSessionId` is unset (or guessed/overwritten via `PATCH`) can be read, modified, paid, or published by another caller.

5. **Publicly Accessible User Photos, Audio & Videos (`HIGH`)**
   - Files: `backend/supabase/migrations/001_production_schema.sql` lines `375-380`, `004_security_and_fixes.sql` lines `70-74`, `backend/src/routes/storage.js` lines `155-156`, `226-227`.
   - `surprise-photos` bucket is configured `public = true` with a public `SELECT` RLS policy, and stores **photos, voice notes, AND videos** under public URLs—even for **unpublished drafts or passcode-protected gifts**.

6. **Payment Persistence & Coupon Integrity Bugs (`HIGH`)**
   - File: `backend/src/routes/payments.js`:
     - Silent `.catch(() => {})` on `orders` insert (line `204`) and `payments` insert (line `321`). If `orders` insert fails, `/api/verify-payment` line `257` falls back to **client-supplied `planId`**.
     - 100%-discount coupons (`finalAmount === 0`, lines `130-171`) **never increment `used_count`**, enabling unlimited free checkouts on a single-use coupon.
     - Coupon `used_count` increment (lines `296-302`) is a non-atomic read-modify-write race condition.
     - Webhook `payment.captured` (lines `442-468`) does **not** verify captured `amount` against `order.final_amount_paise`, does **not** write to `payments`, and does **not** set `expires_at` or `plan_id`. `refund.processed` does **not** revoke `is_paid` on `surprises`.

7. **Ephemeral Third-Party Image URLs & Personal Developer Assets (`HIGH` Commercial Risk)**
   - Files: Multiple frontend files contain ~30+ hardcoded `lh3.googleusercontent.com/aida*` Google Stitch URLs, plus `i.pinimg.com` and `images.unsplash.com`. No SLA or ownership.
   - Developer's personal Valentine gift (`/mtto`, `/secret-moon`, `AboutHarsh.jsx`, `harshnew.jpeg` bundled at **98.47 kB** in `dist/assets/`, `voicenote.ogg`, and `https://instagram.com/harsh_id`) ships inside the commercial SaaS app.

8. **Broken OG Route Path & Environment Drift (`HIGH`)**
   - File: `backend/src/routes/og.js` line `17` points to `../../../valentine/dist/index.html` (stale folder name; actual folder is `frontend`).
   - Root `.env` contains `RAZORPAY_KEY_SECRET` and a `VITE_SUPABASE_URL` of length `49`, whereas `backend/.env` has `VITE_SUPABASE_URL` of length `40` (**different URLs/formats**). `backend/.env` is missing `RAZORPAY_WEBHOOK_SECRET`, `PUBLIC_SITE_URL`, `CORS_ORIGINS`, and `UNLOCK_TOKEN_SECRET`. There is no `frontend/.env`.

---

## 4. Functional vs Non-Functional Features

*Status Legend: **PASS** (verified by code + execution), **PARTIAL** (works with caveats/gaps), **FAIL** (verified broken in code/execution), **BLOCKED** (requires live Supabase/Razorpay credentials or network, unavailable in sandbox), **DEAD CODE** (present in repo, unused).*

| Feature | Expected Behaviour | Actual Behaviour | Status | Evidence |
| :--- | :--- | :--- | :---: | :--- |
| Backend unit test suite | All automated tests pass | 83/83 passed in 3.5s (uses static catalog fallbacks; DB unreachable in sandbox) | **PASS** | `npm --prefix backend test` |
| Frontend production build | Builds cleanly for prod | Built in 16.71s (2,689 modules); 2.22 MB main JS chunk warning | **PARTIAL** | `npm --prefix frontend run build` |
| Frontend ESLint quality gate | 0 errors / 0 warnings | Fails with **1,306 problems (1,273 errors, 33 warnings)** | **FAIL** | `npm --prefix frontend run lint` |
| Dedicated `/checkout` payment | Calls backend order/verify & opens Razorpay | Calls non-existent `/api/payments/create-order` & `/api/payments/verify`; fake card inputs & fake QR SVG | **FAIL** | `frontend/src/pages/CheckoutPublishPage.jsx:38-67,168,200,422-451` |
| Studio inline checkout (`CreateSurprise.jsx`) | Creates order, verifies signature server-side | Calls real `/api/create-order` and `/api/verify-payment` | **BLOCKED** (live RZP test needed) | `frontend/src/pages/CreateSurprise.jsx:1640,1698` |
| Razorpay webhook handler | Idempotent, verifies sig, updates orders/payments/refunds | Missing `RAZORPAY_WEBHOOK_SECRET` in `backend/.env` (returns `500`); ignores amount check; doesn't revoke `is_paid` on refund | **PARTIAL / BLOCKED** | `backend/src/routes/payments.js:409-488` |
| Coupon redemption | Atomic single/limited use enforcement | Race condition on `used_count`; 100%-off coupon never increments `used_count` | **FAIL** | `backend/src/routes/payments.js:130-171,296-302` |
| Photo upload (backend path) | Validates session, MIME, magic bytes, 5 MB cap | Properly checks magic bytes (`FF D8 FF`, PNG, GIF, WebP) and size | **PASS** (unit tests) | `backend/src/routes/storage.js:56-160` |
| Audio/Video upload (backend path) | Validates magic bytes & size | Checks `Content-Type` header **only**—no magic-byte verification for `/upload-media` | **PARTIAL** | `backend/src/routes/storage.js:186-230` |
| Direct Supabase Storage fallback | Owner-scoped safe upload | `anon` policy in `014` allows direct upload bypassing backend magic-byte checks | **PARTIAL** | `frontend/src/lib/supabaseClient.js:295-330`, `014_photo_upload_security.sql:33-38` |
| Passcode-protected gifts | Rate-limited scrypt unlock + hint | Scrypt + `timingSafeEqual` works, **but** limiter is in-memory & trusts spoofable `X-Forwarded-For` | **PARTIAL** | `backend/src/lib/passcodeLimiter.js:13-70` |
| OG HTML metadata (backend) | Injects dynamic OG tags into SPA `index.html` | Hardcoded stale path `../../../valentine/dist/index.html` instead of `frontend/dist/index.html` | **FAIL** | `backend/src/routes/og.js:17` |
| Multi-slot photo editor & cropper | Independent photo placeholders with aspect ratios | Well-structured slot map per template & inline `StudioEditContext` styling | **PARTIAL** (unverified in live browser) | `frontend/src/lib/templatePhotoSlots.js`, `StudioEditContext.jsx` |
| DB health diagnostics | Accurately reports current schema version | Hardcodes `EXPECTED_SCHEMA_VERSION = '013'` while migrations go up to `018` | **PARTIAL** | `backend/src/lib/dbHealth.js:4` |
| Legacy occasion template pages | Route to dedicated occasion template grids | Imported in `App.jsx` (`BirthdayTemplatesPage`, etc.) but never rendered; replaced by redirect | **DEAD CODE** | `frontend/src/App.jsx:11-18,50-80` |
| Legacy `/mtto` personal gift routes | Not present in commercial SaaS | Active routes (`/mtto`, `/secret-moon`, `AboutHarsh.jsx`, `harshnew.jpeg`) bundled in prod | **PARTIAL** (cleanup needed) | `frontend/src/App.jsx:98-106`, `dist/assets/harshnew-B0Nkaqs9.jpeg` |
| End-to-end live user flows (register, pay, publish, share, dashboard, edit) | Complete live journey | Cannot execute live due to no network/Supabase/Razorpay test credentials in sandbox | **BLOCKED** | Sandbox network isolated |

---

## 5. Security Report

| ID | Severity | Vulnerability | Affected File / Endpoint | Evidence | Impact | Recommended Fix |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| SEC-01 | **CRITICAL** | Env file committed in git history | Git commit `3a5190a` / `2676e3a` | `git log`: `Remove env file from tracking` | Historical Supabase/Razorpay secrets may remain recoverable | Rotate all credentials immediately; rewrite history (`git filter-repo`) before transfer |
| SEC-02 | **CRITICAL** | Server-Side Request Forgery (SSRF) | `backend/src/routes/surprises.js:760-780` | `fetch(rawUrl)` checks only `/^https?:\/\//i`; `PATCH` accepts arbitrary `body.photos` | Attacker can probe internal services / cloud metadata endpoints | Restrict `rawUrl` strictly to buyer's Supabase Storage host & validate URLs in `PATCH` |
| SEC-03 | **HIGH** | Unsigned guest session ID (Broken Access Control / IDOR) | `backend/src/lib/surpriseAccess.js:3-40` | Trusts raw `x-guest-session` / `body.guestSessionId` without HMAC verification | Unauthorized read/modify/publish of guest drafts | Require server-issued HMAC-signed guest tokens for all guest draft operations |
| SEC-04 | **HIGH** | Public storage bucket for private user media | `001_production_schema.sql:375-380`, `004_security_and_fixes.sql:70-74` | `surprise-photos` has `public = true` and public `SELECT` RLS policy | Photos/videos/voice notes accessible via URL even for drafts/locked gifts | Make bucket private; serve via short-lived signed URLs after auth/unlock check |
| SEC-05 | **HIGH** | Fake Card/CVV inputs on checkout page | `frontend/src/pages/CheckoutPublishPage.jsx:422-451` | Plain `<input>` fields for Card Number, Expiry, CVV that aren't wired | Severe user trust & PCI-DSS perception risk; users type real cards into dead inputs | Remove custom card inputs; delegate entirely to Razorpay Checkout modal |
| SEC-06 | **HIGH** | Coupon double-spend / unlimited free unlock | `backend/src/routes/payments.js:130-171,296-302` | 100%-off path skips `used_count` increment; non-atomic PATCH otherwise | Direct revenue loss from unlimited free paid gifts | Atomic PostgreSQL RPC to validate & increment `used_count` inside a transaction |
| SEC-07 | **HIGH** | Silent DB failure fallback allows client `planId` override | `backend/src/routes/payments.js:204,257,321` | `.catch(() => {})` on `orders`/`payments` insert; falls back to `body.planId` | Users could upgrade plan tier if order record write fails | Fail fast (`502`) when `orders`/`payments` writes fail; never trust client `planId` |
| SEC-08 | **MEDIUM** | RLS allows response INSERT on locked surprises | `011_recipient_experience.sql:55-68` | Policy omits `password_hash is null` check | Direct anon REST API calls bypass backend unlock token check | Enforce `password_hash is null` in RLS or disable direct anon INSERT |
| SEC-09 | **MEDIUM** | In-memory unbounded rate limiter & spoofable IP | `backend/src/middleware/rateLimit.js`, `passcodeLimiter.js` | `Map()` never evicts expired entries; blindly trusts `X-Forwarded-For` | Memory exhaustion DoS; trivial rate-limit & passcode brute-force bypass | Back with Redis or PostgreSQL (`passcode_attempts` table already exists); configure trusted proxy count |
| SEC-10 | **MEDIUM** | Weak hardcoded secret fallbacks & key reuse | `backend/src/config/env.js:47`, `storage.js:28-29` | Falls back to `'dev-unlock-token-secret'`, `'keepsake-guest-upload-secret'`, or `supabaseAnonKey` | Forged unlock/guest tokens if env vars are missing | Require dedicated strong secrets at boot in `production`; crash on missing env |
| SEC-11 | **MEDIUM** | Admin role check bug in `storage.js` | `backend/src/routes/storage.js:244,248` | Checks `user.role !== 'admin'` (Supabase Auth sets `'authenticated'`, not `'admin'`) | Legitimate admins from `admin_users` table are treated as non-admins on `/register-asset` | Reuse `requireAdmin` / `admin_users` table check consistently |
| SEC-12 | **MEDIUM** | Missing magic-byte validation on `/upload-media` | `backend/src/routes/storage.js:186-230` | Validates `declaredMime` from `Content-Type` only for audio/video | Arbitrary files spoofed with `audio/mpeg` or `video/mp4` header can be stored | Extend magic-byte sniffing to audio & video (reuse `detectAudioFormatFromBytes`) |
| SEC-13 | **MEDIUM** | JWT tokens stored in `localStorage` | `frontend/src/lib/apiClient.js:3-4,20-30` | `keepsake_access_token` and `keepsake_refresh_token` in `localStorage` | Any future XSS vulnerability steals long-lived user sessions | Consider HttpOnly, Secure, SameSite cookies via backend proxy |
| SEC-14 | **LOW** | CORS fallback & default wildcard | `backend/server.js:24-28`, `env.js:33` | Defaults to `'*'`; unknown origins fall back to `corsOrigins[0]` | Overly permissive cross-origin policy | Require explicit `CORS_ORIGINS` in prod; omit ACAO header for unmatched origins |
| SEC-15 | **LOW** | `.gitignore` omits `node_modules/` and `dist/` | `.gitignore:1-3` | Only ignores `.env`, `.env.*`, `!.env.example` | Risk of accidentally committing build artifacts or dependencies | Add standard Node/Vite `.gitignore` entries |
| SEC-16 | **LOW** | `PATCH /api/surprises/:id` lacks full payload validation | `backend/src/routes/surprises.js:295-360` | Directly accepts `body.photos`, `body.letter`, `body.config` | Arbitrary oversized JSON blobs, unvalidated URLs, `guestSessionId` overwrite | Run unified Zod/custom validator on both `POST` and `PATCH` |
| SEC-17 | **INFO** | `supabaseClient.js` retains direct REST write helpers | `frontend/src/lib/supabaseClient.js:416-459` | Legacy `createSurpriseRecord`, `getSurpriseById` bypass backend | Dead/confusing code that risks future misuse | Remove unused direct REST helpers |
| SEC-18 | **INFO** | No `dangerouslySetInnerHTML` / `innerHTML` / `eval` found | `frontend/src/**/*.jsx` | Verified via static search (0 matches) | Positive XSS hygiene signal | Keep enforcing via ESLint |

---

## 6. Technical Debt

- **Heavy code duplication (High Maintenance Risk):**
  - All 10+ template catalog files (`valentineTemplates.js`, `birthdayTemplates.js`, `anniversaryTemplates.js`, etc.) and `musicLibrary.js` + `pricing.js` are duplicated between `backend/src/data/` and `frontend/src/lib/`.
  - OG metadata logic is duplicated between `backend/src/routes/og.js` and Vercel serverless functions in `frontend/api/og.js` & `frontend/api/_ogHelpers.js`.
- **Monolithic UI files:** `CreateSurprise.jsx` (147 KB), `AdminDashboard.jsx` (84 KB), `UserDashboard.jsx` (33 KB), `CheckoutPublishPage.jsx` (30 KB) need decomposition into focused modules/hooks.
- **Uncommitted working-tree sprawl:** `git status` shows 28 modified files and 18+ untracked files/directories including migrations `016`–`018` and 9 new Valentine/Birthday template components.
- **Duplicate migration numbers:** `004_occasion_design_system.sql` vs `004_security_and_fixes.sql`; `007_anniversary_templates.sql` vs `007_birthday_module.sql`; `008_best_friend_module.sql` vs `008_valentines_day_templates.sql`.
- **Legacy personal-gift residue:** Rename `frontend/package.json` (`"valentine-proposal"` → `"keepsake-frontend"`), remove `/mtto` routes, `AboutHarsh.jsx`, `harshnew.jpeg`, `voicenote.ogg`, and `instagram.com/harsh_id`.
- **Dead code:** Unused imports in `App.jsx` (`BirthdayTemplatesPage`, `BestFriendTemplatesPage`, `AnniversaryTemplatesPage`, `ValentineTemplatesPage`).
- **Stale lint baseline:** 1,306 ESLint problems need cleanup & CI enforcement.

---

## 7. Estimated Repair Cost

*Assumed engineering rates for reference (explicit assumption — adjust to your local hiring market):*
- **India mid-senior full-stack engineer:** ₹1,200 – ₹2,000 / hour (~$15 – $25 / hr)
- **International senior full-stack / security engineer:** $60 – $100 / hour

| Issue / Work Item | Priority | Est. Hours | Required Expertise | Complexity |
| :--- | :---: | :---: | :--- | :---: |
| Rotate secrets, clean git history, standardize `.env` & `.gitignore` | **P0** | 3–5 hrs | DevOps / Security | Low |
| Fix `/checkout` (`CheckoutPublishPage.jsx`) or unify with `CreateSurprise.jsx`, real QR code, remove fake card inputs, fix plan validity copy | **P0** | 12–18 hrs | Frontend (React) + Payments | Medium |
| Patch SSRF in `/photos/:index/download` + full `PATCH` payload validation | **P0** | 6–8 hrs | Backend / Security | Low–Med |
| Replace unsigned `x-guest-session` with signed guest tokens | **P0** | 8–12 hrs | Backend / Security | Medium |
| Fix payment persistence (remove silent `.catch`), atomic coupon RPC, webhook amount validation & refund revocation | **P0** | 12–16 hrs | Backend / PostgreSQL | Medium |
| Make `surprise-photos` bucket private + signed URLs + tighten `anon` upload & `recipient_responses` RLS | **P1** | 10–16 hrs | Supabase / Security | Medium |
| Replace ephemeral `lh3.googleusercontent.com` Stitch URLs with owned Supabase/CDN assets | **P1** | 6–10 hrs | Frontend / DevOps | Low–Med |
| Remove personal legacy routes (`/mtto`, `harshnew.jpeg`, `instagram.com/harsh_id`) & rename package | **P1** | 3–5 hrs | Frontend | Low |
| Fix `og.js` path bug & unify OG implementation | **P1** | 4–6 hrs | Full-Stack | Low |
| Replace in-memory rate/passcode limiters with DB/Redis-backed solution & fix proxy IP handling | **P1** | 8–12 hrs | Backend / DevOps | Medium |
| Route-level code splitting (`React.lazy`) to cut 2.22 MB bundle | **P2** | 8–12 hrs | Frontend Performance | Medium |
| Deployment setup (Dockerfile/Vercel/Render, CI/CD, Sentry, backups, `README.md`) | **P1** | 10–16 hrs | DevOps | Medium |
| Renumber duplicate migrations & update `dbHealth.js` to `018` | **P2** | 4–6 hrs | Database | Low |
| Split `CreateSurprise.jsx` & `AdminDashboard.jsx`, deduplicate template catalogs, fix 1,273 ESLint errors | **P2–P3** | 40–65 hrs | Senior Full-Stack | High |
| **Total P0–P1 (Launch-Safe Minimum)** | — | **82–126 hrs** | — | — |
| **Total Including P2–P3 (Clean Maintainable Codebase)** | — | **134–209 hrs** | — | — |

**Indicative Budget:**
- **Launch-safe minimum (82–126 hrs):** ~₹1.0L–₹2.5L (India) or ~$5,000–$12,600 (international).
- **Full cleanup (134–209 hrs):** ~₹1.6L–₹4.2L (India) or ~$8,000–$20,900 (international).

---

## 8. Scalability Assessment

*Note: No load tests were executed (sandbox has no live DB/network). The below are architectural estimates based on code inspection.*

| Scale Scenario | Expected Behaviour | What Breaks First | Required Infrastructure Changes |
| :--- | :--- | :--- | :--- |
| **100 users** | Works comfortably on single free/low-tier Node instance + Supabase | Broken `/checkout` & missing webhook secret block conversions | Fix P0 bugs; enable basic uptime monitoring |
| **1,000 users** | Generally fine, though mobile load times suffer | 2.22 MB un-split JS bundle hurts Indian 4G conversion; unbounded in-memory rate-limit `Map` grows slowly | Code splitting; move static images off Stitch to CDN; add HTTP caching |
| **10,000 users** | Noticeable latency & reliability issues | Single-process Node + direct PostgREST REST calls without caching; Supabase Free tier storage/bandwidth caps; in-memory `passcodeLimiter` resets on deploys | Supabase Pro; Redis for rate limiting/passcode lockout; CDN-backed image optimization; structured logging + APM |
| **50,000 users** | Architectural rework required | Horizontal scaling breaks in-memory state; unindexed/unbounded admin queries (`select=id` full-table scans in `admin.js:22-29`!); payment webhook concurrency under spikes | Multi-instance stateless backend + Redis; paginated/aggregated SQL views for admin analytics; background job queue for cleanup & media processing; automated image compression pipeline (WebP/AVIF) |

---

## 9. Recurring Operational Costs (Estimated Monthly)

*Confirmed vs Assumed clearly labeled:*

| Service | Tier / Basis | Est. Monthly Cost | Status |
| :--- | :--- | :--- | :--- |
| **Supabase (DB, Auth, Storage)** | Free tier (500 MB DB, 1 GB storage, 5 GB egress) → **Pro ($25/mo)** for production backups & limits | $0 – $25 / mo (₹0 – ₹2,100+) | **Public pricing (verify current)** |
| **Razorpay Payment Gateway** | Standard Indian domestic TDR: ~2% + 18% GST per transaction (₹1.16–₹2.34 on ₹49–₹99 orders) | Variable per transaction | **Standard assumption (verify account terms)** |
| **Frontend Hosting (Vercel / Netlify / Cloudflare)** | Hobby ($0) → Pro ($20/mo for commercial SaaS) | $0 – $20 / mo | **Public pricing (verify current)** |
| **Backend Hosting (Render / Railway / Fly / VPS)** | Free/sleepy unsuitable for webhooks → Always-on starter instance | $5 – $25 / mo (₹420 – ₹2,100) | **Estimate** |
| **Domain & DNS** | Annual `.in`/`.com` amortized monthly | ~$1 – $2 / mo (₹80 – ₹170) | **Estimate** |
| **Error Monitoring (Sentry) & Redis (Upstash)** | Free tiers initially; paid at scale | $0 – $15 / mo | **Estimate** |
| **Email (SMTP / Resend for Auth OTP)** | Supabase built-in rate limits are tiny; custom SMTP recommended for prod | $0 – $20 / mo | **Estimate** |
| **Total Fixed Baseline (Production Launch)** | Excluding Razorpay % fees & heavy storage overages | **~$31 – $107 / mo (~₹2,600 – ₹9,000 / mo)** | **Estimate** |

**Unit Economics Note:** At ₹49 ticket price, Razorpay fee (~₹1.16) + storage/egress per multi-photo/video gift is very thin. At 500–1,000 paid orders/month, gross revenue is ₹24,500–₹99,000 before marketing (Meta/Instagram ads/influencer CAC), which is the biggest commercial variable.

---

## 10. Purchase Recommendation

# Decision: **BUY AFTER FIXES**

**Rationale:**
Keepsake is **not** a scam or vaporware—it has real backend logic, 83 passing unit tests, a working Vite production build, thoughtful recipient UX, and genuinely attractive occasion templates well-suited to India's ₹49–₹99 gifting impulse market.

**However, buying it "as-is" without fixes or a steep discount exposes you to immediate financial, security, and reputational damage:** a broken `/checkout` page with fake card inputs, SSRF, unsigned guest draft ownership, public user media storage, coupon/payment integrity bugs, exposed git history secrets, and ephemeral Google Stitch image links.

**Recommended Buyer Path:**
1. Require the seller to complete all **P0 fixes** (or discount the purchase price by at least **₹1.0L–₹2.5L / $5k–$12.6k** to cover your own team fixing them).
2. Make payment conditional on a **live staged end-to-end verification** (real test-mode Razorpay checkout → webhook → publish → share → passcode unlock → recipient reaction → refund).
3. Rotate every single credential and confirm ownership of all code, assets, and templates.

---

## 11. Questions to Ask the Seller

1. **Source Code & IP Ownership:** Was all code written exclusively by you? Are there any freelancers, contributors, or open-source templates with restrictive licenses?
2. **Uncommitted Changes:** Why are 28+ files modified and migrations `016`–`018` untracked? Which version is actually running in production?
3. **Third-Party Image/Audio Rights:** Where did all `lh3.googleusercontent.com/aida*`, `pinimg.com`, and `unsplash.com` images and `musicLibrary.js` tracks come from? Do you have commercial licenses for every asset?
4. **Git History Secrets:** Have all Supabase and Razorpay keys committed in `3a5190a` been rotated?
5. **Live Production Metrics:** How many real paying customers, published gifts, failed payments, and refunds exist to date?
6. **Domain & Hosting Ownership:** Are the domain, Vercel/hosting account, Supabase project, and Razorpay account transferable in full?
7. **Database State:** Which migrations (`001`–`018`) are actually applied in the live Supabase instance? Are there manual hotfixes in SQL Editor not reflected in migrations?
8. **Razorpay Account:** Is `RAZORPAY_WEBHOOK_SECRET` configured live? Will I be creating a fresh Razorpay merchant account (KYC required)?
9. **Customer Data & Privacy:** Is there existing user PII/media in Supabase? How will data ownership, consent, and privacy compliance (India DPDP Act) be handled?
10. **Documentation & Handover:** Will you provide deployment runbooks, `.env.example` for both frontend & backend, and post-sale handover support (e.g., 30 days)?
11. **Existing Liabilities:** Any pending refunds, chargebacks, support tickets, or recurring vendor bills?

---

## 12. Final Verdict

1. **Would you personally recommend purchasing this project?**  
   Only **after P0 fixes** (or at a heavily negotiated discount reflecting 82–126 hours of remediation). Not at full "turnkey SaaS" pricing.
2. **Is the codebase maintainable?**  
   **Partially.** The backend is clean and testable, but `CreateSurprise.jsx` (147 KB), `AdminDashboard.jsx` (84 KB), duplicated frontend/backend catalogs, duplicate migration numbers, and 1,273 ESLint errors slow down future development.
3. **Is it secure enough for real customers?**  
   **No.** Git-history secrets, SSRF, unsigned guest session checks, public `surprise-photos` storage, and spoofable in-memory rate limits must be fixed before accepting real user data.
4. **Is the payment system trustworthy?**  
   **Not yet.** Signature verification is good, but `/checkout` is broken (404 endpoints + fake card inputs), silent DB `.catch()` calls risk inconsistent state, 100%-off coupons aren't incremented, and webhooks don't validate amounts or handle refunds completely.
5. **Can it handle business growth?**  
   Up to ~1,000 users with minor fixes; beyond **10,000 users**, it needs Redis-backed rate limiting, route-level code splitting, asset CDN migration, query pagination, and Supabase Pro.
6. **How much work is required before production launch?**  
   **~82–126 engineering hours** for a launch-safe P0/P1 release; **~134–209 hours** for a clean, maintainable codebase.
7. **What are the five biggest risks?**  
   1. Broken `/checkout` page & fake Card/CVV inputs damaging trust/conversions.  
   2. Security exposures (git-history secrets, SSRF, unsigned guest IDs, public media bucket).  
   3. Revenue leakage via coupon bugs and incomplete webhook/refund syncing.  
   4. Ephemeral third-party Stitch image URLs breaking live templates without warning.  
   5. Thin unit margins at ₹49–₹99 against Razorpay fees, hosting/storage egress, and marketing CAC.
8. **Under what conditions should the buyer purchase it?**  
   Purchase **only** if: (a) price reflects repair effort, (b) all historical secrets are rotated & ownership of code/assets/domain is contractually assigned, (c) P0 checkout/security/payment fixes are verified live in Razorpay test mode, and (d) the seller delivers a clean committed branch with all migrations applied and reproducible deployment instructions.
