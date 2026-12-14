# CURRENT STATE — VAUREL AURA ("WEAR YOUR AURA")

- **Current Phase:** Auth, Forgot Password, Restricted Admin Lock, Razorpay Test Mode UPI + COD Checkout & Live Order Tracking Complete
- **Brand & Tagline:** `VAUREL AURA` — `WEAR YOUR AURA`
- **Last Completed:**
  - Removed any pre-filled credentials or dummy emails across Customer (`CustomerAuthPage.jsx`), Admin (`AdminLoginPage.jsx`), and Staff (`StaffLoginPage.jsx`) login/register forms (`""` initial state, `autoComplete="off"` / `"new-password"`, `Enter your name`, `Enter your email`, `Enter your password` placeholders).
  - Implemented working **Forgot Password?** -> `/reset-password` flow (`AuthContext.jsx` `sendPasswordResetEmail` + `ResetPasswordPage.jsx` + route `/reset-password` in `App.jsx`) using `supabase.auth.resetPasswordForEmail` & `supabase.auth.updateUser({ password })`.
  - Added restricted **Admin Register** tab on `/admin/login` (`AdminLoginPage.jsx`) strictly locked to `deepthishetty.mca.2025@pim.ac.in`, backed by PostgreSQL enforcement in `supabase/phase5_auth_admin_lock.sql` and synced into `supabase/database_setup.sql` & `database_setup.sql` (`is_authorized_super_admin_user()`, `enforce_super_admin_email_lock()` trigger on `public.user_roles`, auto-onboarding in `handle_new_user()`, and idempotent backfill).
  - Enabled role-based routing immediately upon sign-in (`super_admin`/`store_manager` -> `/admin`, `order_staff`/`support_staff` -> `/staff`) while keeping the Admin Portal link strictly in the Footer (never top navbar).
  - Added **UPI via Razorpay (Test Mode)** (`UPI QR, GPay, PhonePe, Paytm, BHIM`) alongside **Cards / NetBanking** and **Cash on Delivery (COD)** in `CheckoutPage.jsx`, plus an immediate celebratory **Order Confirmed** view with a direct **Track Order** button linking to `/track-order?order=${order_number}`.
  - Upgraded `TrackOrderPage.jsx` to auto-load `?order=...` query params and surface recent customer orders for one-click tracking alongside live timeline, items, courier/AWB details, and GST invoice links, and added direct **Track Order** buttons to `AccountPage.jsx` & `OrderDetailPage.jsx`.
  - Removed the `₹2,499` Cash on Delivery (COD) cap across frontend (`constants.js`, `StoreSettingsContext.jsx`, `CheckoutPage.jsx`, `AdminSettingsPage.jsx`, `HomePage.jsx`, `ProductDetailPage.jsx`, `TaxInvoiceModal.jsx`) and Supabase RPC/schema (`supabase/phase6_cod_unlimited_rules.sql`, `supabase/phase2_storefront.sql`, `database_setup.sql`): COD now works for any order amount, charging `₹59` for orders `≤ ₹1,000` and `₹0` (`FREE`) for orders `> ₹1,000`.
- **Remaining / Manual Steps for User:**
  1. Run `supabase/phase5_auth_admin_lock.sql` and `supabase/phase6_cod_unlimited_rules.sql` in **Supabase Dashboard -> SQL Editor**.
  2. Configure **Supabase Auth -> URL Configuration**: add Site URL (`VITE_APP_URL`) and Redirect URLs (`${VITE_APP_URL}/reset-password`, `http://localhost:5173/reset-password`).
  3. Deploy Razorpay Edge Functions (`create-razorpay-order`, `verify-razorpay-payment`) with `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (Test Mode) and set `VITE_RAZORPAY_KEY_ID`, `VITE_APP_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel + local `.env`.
- **Blockers:** None.
- **Exact Next Action:** Execute `supabase/phase5_auth_admin_lock.sql` in Supabase SQL Editor and deploy/verify on Vercel.
