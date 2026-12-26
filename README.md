# Keepsake — Personalized Digital Surprise & Gift Platform

Full-stack digital gifting platform with customizable templates, multi-slot photo editing, Razorpay checkout (₹49 / ₹79 / ₹99), Supabase Auth & Storage, passcode-protected share links, and recipient reactions.

## Structure

- `frontend/` — React 18 + Vite + Tailwind CSS + Framer Motion
- `backend/` — Zero-dependency Node.js HTTP API + Supabase PostgreSQL migrations (`backend/supabase/migrations/`)

## Quick Start

### 1. Environment Setup

Copy the example env files and fill in your credentials (never commit real `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Database Migrations

Apply SQL migrations in `backend/supabase/migrations/` in numeric order (`001` through `019`) via Supabase SQL Editor or CLI.

### 3. Run Locally

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 — Frontend (http://localhost:5173)
npm --prefix frontend install
npm --prefix frontend run dev
```

### 4. Tests & Build

```bash
# Backend unit tests
npm --prefix backend test

# Frontend production build
npm --prefix frontend run build
```

## Production Checklist

- Rotate all Supabase and Razorpay keys before launch.
- Set `NODE_ENV=production`, explicit `CORS_ORIGINS`, `PUBLIC_SITE_URL`, `RAZORPAY_WEBHOOK_SECRET`, and a strong random `UNLOCK_TOKEN_SECRET`.
- Configure Razorpay webhooks pointing to `POST /api/webhooks/razorpay` for `payment.captured`, `payment.failed`, and `refund.processed`.
- Replace any external Stitch preview URLs with owned CDN/Supabase Storage assets.
- Test the full flow in Razorpay Test Mode before switching to Live keys.
