# DEPLOYMENT.md — VAUREL AURA

## 1. GitHub Push
> Note: `git` CLI is not currently in `PATH` on this Windows machine. Install Git for Windows (or use GitHub Desktop) and push `D:\VAUREL AURA` to a new GitHub repository:
```powershell
git init
git add .
git commit -m "VAUREL AURA: Complete full-stack e-commerce platform (Phases 1-6)"
git branch -M main
git remote add origin https://github.com/<your-username>/vaurel-aura.git
git push -u origin main
```

## 2. Vercel Deployment
1. Import the `vaurel-aura` GitHub repository in **Vercel** (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Add these exact **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`) = your Supabase Publishable/Anon Key
   - `VITE_APP_URL` = your live Vercel URL (e.g. `https://vaurel-aura.vercel.app`)
   - `VITE_RAZORPAY_KEY_ID` = your Razorpay Test Mode Key ID (`rzp_test_...`)
3. `vercel.json` is already configured with `/(.*) -> /index.html` for SPA routing.

## 3. Supabase Database & Edge Functions
1. Run these SQL scripts sequentially in **Supabase Dashboard → SQL Editor**:
   1. `supabase/database_setup.sql` (also synced at root `database_setup.sql`: schema, RBAC helpers, RLS, Storage buckets, seeds)
   2. Create your Super Admin user in **Authentication → Users**, then run the `-- SUPER ADMIN BOOTSTRAP` SQL block at the bottom of `supabase/database_setup.sql` with their UUID.
   3. `supabase/seed_products.sql` (59-product catalog, 165 variants & 165 per-size studio images)
   4. `supabase/phase2_storefront.sql` (public/customer RLS, `validate_coupon_code`, `place_customer_order`)
   5. `supabase/phase3_staff_panel.sql` (granular permissions, overrides, `staff_tasks`, staff performance & fulfillment RPCs)
   6. `supabase/phase4_razorpay_and_audit.sql` (`razorpay_signature`, `cancel_pending_razorpay_order` rollback RPC)
2. Set Edge Function Secrets via Supabase CLI (or Dashboard → Edge Functions → Secrets):
   ```bash
   supabase secrets set RAZORPAY_KEY_ID=rzp_test_your_key_id RAZORPAY_KEY_SECRET=your_razorpay_test_secret
   ```
3. Deploy both Razorpay Edge Functions:
   ```bash
   supabase functions deploy create-razorpay-order
   supabase functions deploy verify-razorpay-payment
   ```

## 4. Supabase Auth URL Configuration
1. Go to **Supabase Dashboard → Authentication → URL Configuration**.
2. Set **Site URL** to your live Vercel URL (`https://vaurel-aura.vercel.app`).
3. Add **Redirect URLs**:
   - `https://vaurel-aura.vercel.app/**`
   - `http://localhost:5173/**` (for local development only)
