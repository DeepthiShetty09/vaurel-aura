# VAUREL AURA — *WEAR YOUR AURA*

Luxury Single-Brand D2C Perfume E-Commerce Platform built with **React (Vite)**, **Tailwind CSS**, **Supabase** (PostgreSQL, Auth, Storage, RLS, Edge Functions), and **Razorpay (Test Mode)** + **Unlimited Cash on Delivery (COD)**.

## Features
- **Luxury Editorial Storefront:** Obsidian (`#0B0B0B`), Ivory (`#F8F5F0`), Champagne Gold (`#C9A86A`), Dark/Light Mode toggle, 71-product catalog across Sprays (`10ml`/`50ml`/`100ml`), Solid Perfume Balms (`10g`/`15g`/`20g`), Roll-Ons (`6ml`/`10ml`/`12ml`), and Discovery/Gift Sets.
- **Cart, Checkout & Pan-India Tax Invoicing:** Free shipping above `₹999`, complimentary discovery vial above `₹1,499`, `₹99` gift wrap, `AURA15` coupon, Razorpay Test Mode (UPI, Cards, NetBanking) with `HMAC-SHA256` Edge Function verification, Cash on Delivery for all order amounts (`₹59` up to `₹1,000`, `FREE` above `₹1,000`), and 18% GST-inclusive split (`CGST 9% + SGST 9%` within Karnataka, `IGST 18%` inter-state, HSN `3303`).
- **Customer Account & Live Order Tracking:** Saved addresses, wishlist, **Find Your Aura** scent quiz (`/aura-quiz`), `/track-order` milestone timeline, and printable GST invoices.
- **Role-Based Admin (`/admin`) & Staff (`/staff`) Portals:** Enforced at the PostgreSQL Row Level Security (RLS) and RPC layer with individual permission overrides, staff tasks, inventory logs, and activity auditing.

## Quick Setup
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Environment Variables:** Copy `.env.example` to `.env` and populate `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_RAZORPAY_KEY_ID`, and `VITE_APP_URL`.
3. **Database Setup (Supabase SQL Editor):** Run scripts in `supabase/` in order:
   1. `supabase/database_setup.sql`
   2. `supabase/seed_products.sql`
   3. `supabase/phase2_storefront.sql`
   4. `supabase/phase3_staff_panel.sql`
   5. `supabase/phase4_razorpay_and_audit.sql`
   6. `supabase/phase5_auth_admin_lock.sql`
   7. `supabase/phase6_cod_unlimited_rules.sql`
4. **Run locally:**
   ```bash
   npm run dev
   ```
