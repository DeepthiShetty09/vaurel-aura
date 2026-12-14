# TESTING.md — VAUREL AURA

## Completed Automated & Build Checks (Phases 1–6)
- [x] `npm install` completed cleanly.
- [x] Security grep audit on `src/`: zero occurrences of hardcoded `localhost` or `RAZORPAY_KEY_SECRET`.
- [x] Brand & rating audit on `src/`: zero `AUDORA` brand strings in components/pages, zero pre-filled/fake product ratings (`getApprovedRatingStats` strictly uses real approved reviews).
- [x] Asset integrity check: 59 products, 165 variants, 165 clean `1200x1500px` (`<300KB`) studio `.jpg` files in `public/images/products/`, zero missing files.
- [x] `npm run build` (`vite build`) passed cleanly after final edits (`2102 modules transformed`, zero errors).

## Manual QA Checklist (Post-Deployment / Live Supabase)
1. **Database & RLS Verification:**
   - Run `database_setup.sql` and bootstrap `super_admin`.
   - Confirm public catalog reads work anonymously and customer orders/addresses are isolated to `auth.uid()`.
   - Confirm `order_staff`, `support_staff`, and `store_manager` permissions match RBAC boundaries and record `activity_logs`.
2. **Checkout, Razorpay & GST Verification:**
   - Test Standard shipping (`₹79` < `₹999`, `₹0` ≥ `₹999`) and Karnataka Express (`₹149` enabled only when state is `Karnataka`).
   - Verify COD is enabled `< ₹2,499` (`+₹49` fee) and disabled `≥ ₹2,499`.
   - Complete a Razorpay Test Mode (`rzp_test_*`) payment and verify HMAC confirmation + stock decrement + downloadable 18% GST Tax Invoice (CGST 9% + SGST 9% for Karnataka, IGST 18% outside Karnataka).
3. **Responsive UI Verification:**
   - Inspect `/`, `/shop`, `/product/:slug`, `/aura-quiz`, `/cart`, `/checkout`, `/admin`, and `/staff` at `375px`, `768px`, and `1440px`.
