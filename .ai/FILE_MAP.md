# FILE_MAP.md — VAUREL AURA

## Root & Reference Files
- `database_setup.sql` & `supabase/database_setup.sql` — Consolidated 13-section PostgreSQL schema, enums, triggers, RLS, Storage buckets, seeds, verification queries, and commented Super Admin bootstrap.
- `supabase/seed_products.sql` — Idempotent 71-product luxury catalog seed (`53` Sprays, `6` Discovery/Gift Sets, `6` Solid Balms, `6` Roll-Ons) with 201 variants & 201 single-shot `product_images` rows (`{slug}-{size}.jpg`).
- `supabase/phase2_storefront.sql` — Additive Phase 2 storefront SQL (`order_status_history`, public/customer RLS, `validate_coupon_code`, `place_customer_order` RPCs).
- `supabase/phase3_staff_panel.sql` — Additive Phase 3 Staff RBAC & tasks SQL (`staff_profiles`, `permissions`, `role_permissions`, `user_permission_overrides`, `staff_tasks`, `has_permission()`, `get_my_access_context()`, operational & performance RPCs).
- `supabase/phase4_razorpay_and_audit.sql` — Additive Phase 4 Razorpay verification & cancellation rollback SQL (`orders.razorpay_signature`, `cancel_pending_razorpay_order`).
- `supabase/phase5_auth_admin_lock.sql` — Additive Phase 5 restricted super-admin onboarding & trigger enforcement locked to `deepthishetty.mca.2025@pim.ac.in`.
- `supabase/phase6_cod_unlimited_rules.sql` — Additive Phase 6 unlimited COD enablement (`cod_free_threshold = 1000`, `cod_fee = 59` `<= ₹1,000`, `₹0` `> ₹1,000`, cap removed from `place_customer_order`).
- `supabase/phase7_upi_confirm_rpc.sql` — Additive Phase 7 `confirm_upi_qr_order()` RPC cleanly confirming authenticated UPI/QR orders with server-side validation.
- `supabase/functions/create-razorpay-order/index.ts` — Supabase Edge Function authenticating JWT and creating server-priced Razorpay orders.
- `supabase/functions/verify-razorpay-payment/index.ts` — Supabase Edge Function verifying `HMAC-SHA256` payment signature and confirming orders.
- `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `vercel.json`, `.env`, `.env.example`, `.gitignore`.
- `public/logo.png` — Brand crest copied from `ref/logo.png`.
- `public/images/products/` — 202 clean `1200x1500px` (`4:5`, `<300KB`) studio `.jpg` assets (`{slug}-{size}.jpg` across all 201 variants plus `vaurel-aura-fallback.jpg`) backed by real commercial perfume, balm, and roll-on studio photography.
- `scripts/` — `enrich_catalog_specs.mjs`, `generate_balms_and_rollons.py`, `build_studio_photos.py`, `generate_product_photos.mjs`, `photo_specs_manifest.json`, and `source_photos/`.
- `ref/` — `DESIGN.md`, `PROJECT_OVERVIEW.md`, `logo.png`, 4 UI reference images.

## Source Code (`src/`)
- `src/main.jsx`, `src/index.css`, `src/App.jsx`
- `src/data/products.js` — Master 71-product (201 variants) catalog across Sprays, Balms, Roll-Ons, and Sets with `bottleSpec`, `photoSpecs`, 71 unique vessel/cap/liquid/material combinations, and clean per-size `images` map.
- `src/components/common/ProductImage.jsx` — Reusable `object-fit: contain` `4:5` image component with dynamic size-scaling classes and fallback.
- `src/lib/supabase.js` — Supabase client supporting `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_ANON_KEY`.
- `src/config/constants.js` — Brand defaults, enums, roles, Indian states, fragrance types, sizes.
- `src/utils/formatters.js` — `formatINR()` and `calculateGstBreakdown()`.
- `src/utils/indiaShipping.js` — Pan-India 6-digit PIN code delivery estimator (`validateIndianPincode()`) and phone validation.
- `src/context/ThemeContext.jsx` — Persisted Light/Dark Mode toggle (`vaurel_aura_theme` + `html.dark` root class).
- `src/context/AuthContext.jsx` — Auth session, `profiles` (with `is_active`), `user_roles` role loader.
- `src/services/adminService.js` — `slugify()`, `uploadToBucket()`, `logActivity()`, `createAdminNotification()`.
- `src/pages/PlaceholderPage.jsx` — Phase 1 root landing linking to `/admin/login`.

### Storefront (`src/components/layout/`, `src/components/storefront/`, `src/pages/storefront/`)
- `src/services/storefrontService.js`, `src/context/StoreSettingsContext.jsx`, `src/context/CartContext.jsx`, `src/context/WishlistContext.jsx`
- `src/components/layout/StoreLayout.jsx`, `src/components/common/ProductCard.jsx`, `src/components/common/TaxInvoiceModal.jsx`, `src/components/storefront/CartDrawer.jsx`
- `src/pages/storefront/HomePage.jsx`, `ShopPage.jsx`, `ProductDetailPage.jsx`, `AuraQuizPage.jsx`, `CartPage.jsx`, `WishlistPage.jsx`, `CustomerAuthPage.jsx`, `ResetPasswordPage.jsx`, `AccountPage.jsx`, `OrderDetailPage.jsx`, `CheckoutPage.jsx`, `TrackOrderPage.jsx`

### Admin Panel (`src/components/admin/` & `src/pages/admin/`)
- `src/components/admin/AdminUI.jsx` — `StatusBadge`, `AdminPageHeader`, `AdminModal`, `AdminAlert`.
- `src/components/admin/AdminGuard.jsx` — Route guard enforcing staff/admin role + `is_active`.
- `src/components/admin/AdminLayout.jsx` — Obsidian sidebar, notification bell (`admin_notifications`), Ivory workspace.
- `src/pages/admin/AdminLoginPage.jsx` (`/admin/login`)
- `src/pages/admin/AdminDashboardPage.jsx` (`/admin`)
- `src/pages/admin/AdminProductsPage.jsx` (`/admin/products`)
- `src/pages/admin/AdminCategoriesPage.jsx` (`/admin/categories`)
- `src/pages/admin/AdminSuppliersPage.jsx` (`/admin/suppliers`)
- `src/pages/admin/AdminInventoryPage.jsx` (`/admin/inventory`)
- `src/pages/admin/AdminCouponsPage.jsx` (`/admin/coupons`)
- `src/pages/admin/AdminOrdersPage.jsx` (`/admin/orders`)
- `src/pages/admin/AdminCustomersPage.jsx` (`/admin/customers`)
- `src/pages/admin/AdminStaffPage.jsx` (`/admin/staff`)
- `src/pages/admin/AdminBannersPage.jsx` (`/admin/banners`)
- `src/pages/admin/AdminReviewsPage.jsx` (`/admin/reviews`)
- `src/pages/admin/AdminSettingsPage.jsx` (`/admin/settings`)
- `src/pages/admin/AdminLogsPage.jsx` (`/admin/logs`)

### Staff Panel (`src/components/staff/` & `src/pages/staff/`)
- `src/components/staff/StaffGuard.jsx` — Auth, active staff status, and `StaffPermissionGuard` route protection.
- `src/components/staff/StaffLayout.jsx` — Obsidian sidebar filtered dynamically by `hasPermission()`, unread alerts bell (`mark_notification_read`).
- `src/pages/staff/StaffLoginPage.jsx` (`/staff/login`)
- `src/pages/staff/StaffDashboardPage.jsx` (`/staff`)
- `src/pages/staff/StaffOrdersPage.jsx` (`/staff/orders`)
- `src/pages/staff/StaffProductsPage.jsx` (`/staff/products`)
- `src/pages/staff/StaffInventoryPage.jsx` (`/staff/inventory`)
- `src/pages/staff/StaffCustomersPage.jsx` (`/staff/customers`)
- `src/pages/staff/StaffReviewsPage.jsx` (`/staff/reviews`)
- `src/pages/staff/StaffTasksPage.jsx` (`/staff/tasks`)
- `src/pages/staff/StaffNotificationsPage.jsx` (`/staff/notifications`)
- `src/pages/staff/StaffProfilePage.jsx` (`/staff/profile`)
- `src/pages/staff/StaffActivityPage.jsx` (`/staff/activity`)

## AI Memory (`.ai/`)
- All 13 living markdown documentation files.

## Catalog Media Pipeline (`scripts/` & `public/images/products/`)
- `scripts/enrich_catalog_specs.mjs` — Enriches all 71 catalog products, 201 variants (`v.image` + `images[size]`), concise specs, and regenerates `src/data/products.js`, `scripts/photo_specs_manifest.json`, and `supabase/seed_products.sql`.
- `scripts/generate_balms_and_rollons.py` — Generates source studio shots for Solid Perfume Balms, Roll-On Perfumes, and EDP flacons (`Caramel Ambergris EDP`, `Royal Musk EDP`).
- `scripts/repair_bad_sources.py` — Replaces mirrored, corrupted/glitched, neon/teal, crowded, and duplicate bottle/balm/set photos with pure-white (`#FFFFFF`) DSLR studio assets.
- `scripts/build_studio_photos.py` — Builds 201 `1200x1500` (`4:5`) studio `.jpg` files + `vaurel-aura-fallback.jpg` onto pure-white seamless backdrops (<300KB).
- `public/images/products/` — 202 local `.jpg` product & fallback photographs served across storefront, cart, wishlist, checkout, admin, and staff views.
