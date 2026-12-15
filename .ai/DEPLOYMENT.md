# DEPLOYMENT.md — VAUREL AURA ("WEAR YOUR AURA")

## 1. GitHub Repository
- **Remote:** `https://github.com/DeepthiShetty09/vaurel-aura.git` (Branch: `main`)
- Push incremental updates cleanly from `D:\VAUREL AURA`:
  ```powershell
  git add .
  git commit -m "chore: update VAUREL AURA deployment"
  git push -u origin main
  ```
- Verify `.env` is ignored via `.gitignore` (never commit secrets).

## 2. Vercel Deployment
- **Live Production URL:** `https://vaurel-aura.vercel.app`
- **Root Directory (Vercel Project Settings -> General):** Leave empty / `.` (never point to a subfolder).
- **Framework & Build (`vercel.json`):** Explicitly sets `"framework": "vite"`, `"buildCommand": "npm run build"`, `"outputDirectory": "dist"`, and `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` so Vercel cannot treat the repo as a static-only fast build returning `404: NOT_FOUND`.
- **Environment Variables in Vercel Project Settings** (no trailing slashes, no quotes):
  - `VITE_SUPABASE_URL` = your Supabase Project URL
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`) = your Supabase Publishable/Anon Key
  - `VITE_APP_URL` = `https://vaurel-aura.vercel.app`
  - `VITE_RAZORPAY_KEY_ID` = your Razorpay Test Mode Key ID (`rzp_test_...`)
- **App Usage (`getAppOrigin()` in `src/config/constants.js`):**
  - Strips accidental trailing slashes/quotes from `import.meta.env.VITE_APP_URL` and falls back to `window.location.origin`.
  - Used by Supabase password resets (`/reset-password`), email confirmations (`/account`, `/admin/login`), Razorpay modal brand icon (`/logo.png`), shareable quiz/product links, and the copyable **Live App Origin** reference inside **Admin Settings -> Brand**.

## 3. Supabase Database & Edge Functions
1. Run these idempotent SQL scripts in order inside **Supabase Dashboard -> SQL Editor**:
   1. `supabase/database_setup.sql` (synced with root `database_setup.sql`: schema, RBAC helpers, RLS, Storage buckets, seeds)
   2. `supabase/seed_products.sql` (71 products, 201 variants & 201 pure-white studio images)
   3. `supabase/phase2_storefront.sql` (public/customer RLS, `validate_coupon_code`, `place_customer_order`)
   4. `supabase/phase3_staff_panel.sql` (granular permissions, `user_permission_overrides`, `staff_tasks`, staff performance & fulfillment RPCs)
   5. `supabase/phase4_razorpay_and_audit.sql` (`orders.razorpay_signature`, `cancel_pending_razorpay_order`)
   6. `supabase/phase5_auth_admin_lock.sql` (locks `super_admin` onboarding strictly to `deepthishetty.mca.2025@pim.ac.in`)
   7. `supabase/phase6_cod_unlimited_rules.sql` (enables unlimited COD: `₹59` ≤ `₹1,000`, `FREE` > `₹1,000`)
2. Set Edge Function Secrets:
   ```bash
   supabase secrets set RAZORPAY_KEY_ID=rzp_test_your_key_id RAZORPAY_KEY_SECRET=your_razorpay_test_secret
   ```
3. Deploy Edge Functions:
   ```bash
   supabase functions deploy create-razorpay-order
   supabase functions deploy verify-razorpay-payment
   ```

## 4. Supabase Auth URL Configuration
1. Open **Supabase Dashboard -> Authentication -> URL Configuration**.
2. Set **Site URL** to:
   - `https://vaurel-aura.vercel.app`
3. Add **Redirect URLs**:
   - `https://vaurel-aura.vercel.app/**`
   - `https://vaurel-aura.vercel.app/reset-password`
   - `http://localhost:5173/**` (local development only)
