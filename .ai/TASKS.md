# TASKS — VAUREL AURA ("WEAR YOUR AURA")

- [x] Consolidate 13-section PostgreSQL schema (`supabase/database_setup.sql` & `database_setup.sql`) and build complete Admin Panel (`/admin/*`).
- [x] Build Customer Storefront (`/`, `/shop`, `/product/:slug`, `/aura-quiz`, `/cart`, `/wishlist`, `/checkout`, `/account`, `/track-order`) with `supabase/phase2_storefront.sql`.
- [x] Build dedicated Staff Panel (`/staff/*`), `StaffGuard` / `StaffPermissionGuard`, granular permission overrides (`user_permission_overrides`), `staff_tasks`, and `AdminStaffPage` controls with `supabase/phase3_staff_panel.sql`.
- [x] Populate 71 unique **VAUREL AURA** fragrances (`201` variants) and generate `202` pure-white `1200x1500` (`4:5`) studio `.jpg` images in `public/images/products/`.
- [x] Redesign `/login`, `/register`, and `/reset-password` with clean empty inputs, real Supabase Forgot Password flow, and restricted Admin registration (`deepthishetty.mca.2025@pim.ac.in` + `supabase/phase5_auth_admin_lock.sql`).
- [x] Enable unlimited Cash on Delivery (`₹59` up to `₹1,000`, `FREE` above `₹1,000`) alongside Razorpay Test Mode UPI (`supabase/phase6_cod_unlimited_rules.sql`) and one-click post-checkout Order Tracking.
- [x] Keep Admin & Staff links exclusively in the Footer, maintain zero old brand references (`AUDORA`), and verify `npm run build`.
- [ ] Run additive SQL migrations in Supabase SQL Editor, configure Auth URLs/Edge Function secrets, and deploy to Vercel.
