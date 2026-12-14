# PROGRESS — VAUREL AURA ("WEAR YOUR AURA")

- [x] **Phase 1:** Project setup, Obsidian/Ivory/Champagne Gold Tailwind tokens (`ref/DESIGN.md`), Supabase client, `vercel.json`, `public/logo.png`, `.ai/` memory initialization.
- [x] **Phase 2 (Admin Panel & Consolidated Database):** Consolidated `supabase/database_setup.sql` + root `database_setup.sql` + complete Admin Panel (`/admin/*`).
- [x] **Phase 3 (Customer Storefront):** Full Customer Storefront (`/`, `/shop`, `/product/:slug`, `/aura-quiz`, `/cart`, `/checkout`, `/account`, `/track-order`) + `supabase/phase2_storefront.sql`.
- [x] **Phase 4 (Staff Panel & Granular RBAC):** Dedicated Role-Based Staff Portal (`/staff/login`, `/staff`, `/staff/orders`, `/staff/products`, `/staff/inventory`, `/staff/customers`, `/staff/reviews`, `/staff/tasks`, `/staff/notifications`, `/staff/profile`, `/staff/activity`), `StaffGuard` / `StaffPermissionGuard`, `AdminStaffPage` overrides/tasks/performance + `supabase/phase3_staff_panel.sql`.
- [x] **Phase 5 (Razorpay Test Mode, Unlimited COD, 18% GST Invoice & Security Hardening):**
  - [x] Razorpay Test Mode Edge Functions (`create-razorpay-order` & `verify-razorpay-payment`) with dedicated **UPI via Razorpay** + Cards/NetBanking + `supabase/phase4_razorpay_and_audit.sql`.
  - [x] **Unlimited Cash on Delivery (COD):** Removed `₹2,499` cap via `supabase/phase6_cod_unlimited_rules.sql` & updated `place_customer_order` (`₹59` COD fee for orders `≤ ₹1,000`; `FREE / ₹0` for orders `> ₹1,000`).
  - [x] **Auth, Forgot Password & Restricted Admin Lock:** Clean empty inputs with `Enter your ...` placeholders across Customer/Admin/Staff auth screens, redesigned luxury auth layout (`/login`, `/register`, `/reset-password`), real Supabase password recovery, and locked `deepthishetty.mca.2025@pim.ac.in` Admin registration (`supabase/phase5_auth_admin_lock.sql`).
- [x] **Phase 6 (Catalog Expansion, Studio Media & Build Complete):**
  - [x] 71 products (53 Sprays + 6 Discovery/Gift Sets + 6 Solid Balms + 6 Roll-Ons) + 201 variant sizes seeded in `src/data/products.js` and `supabase/seed_products.sql`.
  - [x] 202 local pure-white studio `.jpg` files (`1200x1500`, `4:5`, `<300KB`) generated in `public/images/products/`.
  - [x] Dedicated `/perfume-sprays`, `/perfume-balms`, `/roll-on-perfumes` routes, Dark/Light mode switcher (`ThemeContext`), Footer-only Admin/Staff portal links, and dynamic Shop filter counts.
- [ ] **Deployment Handoff (Manual User Actions):** Execute Supabase SQL scripts (`database_setup.sql`, `seed_products.sql`, `phase2_storefront.sql`, `phase3_staff_panel.sql`, `phase4_razorpay_and_audit.sql`, `phase5_auth_admin_lock.sql`, `phase6_cod_unlimited_rules.sql`), configure Auth Redirect URLs, deploy Razorpay Edge Functions + secrets, and deploy to Vercel with `VITE_APP_URL`.
