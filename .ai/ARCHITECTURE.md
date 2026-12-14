# ARCHITECTURE.md — VAUREL AURA

## 1. High-Level System Architecture
VAUREL AURA uses a serverless JAMstack / BaaS architecture with zero custom Node/Express backend servers:

```
[ React (Vite) SPA on Vercel ]
        │
        ├── Supabase JS Client (Anon Key + User JWT)
        │     ├── PostgreSQL + Row Level Security (RBAC enforced in DB)
        │     ├── Supabase Auth (Email/Password, Session persistence)
        │     └── Supabase Storage (Product images, category visuals, banners)
        │
        └── Supabase Edge Functions (Deno)
              ├── create-razorpay-order (uses RAZORPAY_KEY_SECRET)
              └── verify-razorpay-payment (HMAC-SHA256 verification + order update)
```

## 2. Frontend Directory Structure
- `public/`: Static assets (`logo.png`).
- `src/config/`: Static brand constants, commerce thresholds, roles, and scent taxonomy (`constants.js`).
- `src/lib/`: Third-party SDK initialization (`supabase.js`).
- `src/utils/`: Pure helpers (`formatters.js` for INR & 18% GST split).
- `src/context/`: React Context providers (`AuthContext.jsx`, `CartContext.jsx`).
- `src/components/layout/`: Persistent storefront & dashboard layout wrappers (`StoreLayout.jsx`).
- `src/components/common/`: Reusable UI primitives (planned Phase 2–3: ProductCard, Modal, Drawer, StarRating).
- `src/components/storefront/`: Storefront-specific sections (planned Phase 3).
- `src/components/admin/`: Admin Panel modules (planned Phase 2).
- `src/components/staff/`: Role-Based Staff Panel modules (planned Phase 4).
- `src/hooks/`: Custom React hooks (planned Phase 2–3).
- `src/services/`: Supabase query & Edge Function wrappers (planned Phase 2–5).
- `src/pages/`: Route-level page components.
- `supabase/functions/`: Supabase Edge Functions for Razorpay Test Mode (planned Phase 5).

## 3. Routing Map
- `/` — Editorial Homepage
- `/shop` — Filterable Catalog & Search
- `/product/:slug` — Product Detail Page (Variants, Olfactory Pyramid, Aura Meter, Reviews)
- `/aura-quiz` — Interactive 4-Step Scent Discovery Quiz
- `/cart` — Shopping Bag
- `/checkout` — Checkout (Address, Shipping tier, Razorpay / COD)
- `/account` — Customer Profile, Addresses, Wishlist, Orders, PDF Invoices
- `/track-order` — Public/Authenticated Order Status Tracker
- `/admin` — Executive Admin Panel (Phase 2)
- `/staff` — Role-Based Staff Operations Panel (Phase 4)

## 4. Security Architecture
- All authorization (`super_admin`, `store_manager`, `order_staff`, `support_staff`, `customer`) is enforced in PostgreSQL via Row Level Security (RLS) helper functions (`is_staff()`, `has_role()`).
- Frontend route guards serve UX only and never substitute for DB RLS.
- `RAZORPAY_KEY_SECRET` is stored solely in Supabase Edge Function Secrets.
- `import.meta.env.VITE_APP_URL` is used for redirect/callback origins (never hardcoded `localhost`).
