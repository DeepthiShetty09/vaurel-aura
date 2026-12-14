# DEVELOPMENT_RULES.md — VAUREL AURA

1. **Strict Phased Execution:** Follow Phases 1–6 in exact order. Do not build future-phase features ahead of instruction.
2. **Design System Lock (`ref/DESIGN.md`):**
   - Never use arbitrary hardcoded hex values in components when Tailwind theme tokens (`bg-ivory`, `bg-obsidian`, `text-gold`, `bg-ivory-sand`, etc.) exist.
   - Maintain `Cormorant Garamond` for display headings (`h1`, `h2`, `h3`, `.font-serif`) and `Plus Jakarta Sans` for UI/body/prices.
   - Maintain `4:5` or `1:1` product image aspect ratios and WCAG AA contrast.
3. **Security & RLS First:**
   - Enforce all Admin/Staff/Customer permissions in PostgreSQL RLS policies.
   - Never expose `RAZORPAY_KEY_SECRET` or `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `.env`.
   - Never hardcode `localhost` URLs; always use `import.meta.env.VITE_APP_URL` (or `window.location.origin` fallback).
4. **No Separate Backend Server:** All server logic must reside in Supabase PostgreSQL (RLS/RPC/Triggers) or Supabase Edge Functions.
5. **Single-Brand Purity:** Only VAUREL AURA products—no third-party perfume brands.
6. **Commerce Integrity:**
   - Currency is INR (`₹`) only.
   - Product prices are 18% GST-inclusive (HSN `3303`, CGST 9% + SGST 9% for Karnataka, IGST 18% outside Karnataka).
   - COD is strictly blocked for orders `≥ ₹2,499` and carries a `₹49` fee below `₹2,499`.
7. **AI Memory Maintenance (Non-Negotiable):**
   - After every completed task, schema update, file change, bug fix, or architectural decision, update `.ai/CURRENT_STATE.md`, `.ai/PROGRESS.md`, `.ai/TASKS.md`, `.ai/FILE_MAP.md`, and `.ai/DEVELOPMENT_LOG.md`.
