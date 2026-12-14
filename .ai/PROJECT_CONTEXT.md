# PROJECT_CONTEXT.md — VAUREL AURA

> **Brand Name:** VAUREL AURA
> **Tagline:** *WEAR YOUR AURA*
> **Project Root:** `D:\VAUREL AURA`
> **Purpose:** Single-Brand D2C Luxury Fragrance E-Commerce Platform (MCA Submission)

---

## 1. Brand & Business Summary
- **Store Type:** Single-brand Direct-to-Consumer (D2C) luxury perfume house — exclusively selling the VAUREL AURA signature line (no third-party brands).
- **Base Location:** Udupi, Karnataka, India.
- **Operating Region:** Pan-India delivery (with Karnataka Express 1–2 day fulfillment).
- **Currency:** INR (`₹`).
- **Price Positioning:** Accessible Luxury (`₹499 – ₹2,999+` across miniatures, full bottles, and gift sets).
- **Target Audience:**
  - Primary: Young professionals & college students aged 18–35, Pan-India, mobile/Instagram-first shoppers.
  - Secondary: Occasion/festive gifting buyers and fragrance collectors.

## 2. Product Catalog & Taxonomy
- **Product Types:** EDP, EDT, Extrait de Parfum / Parfum, Attars / Perfume Oils, Roll-Ons, Body Mist & Hair Mist, Body Spray, Solid Perfume / Balm, Discovery Sets & Travel Miniatures, Luxury Gift Boxes & Gift Sets.
- **Sizing System:** Core (`10ml Mini`, `30ml`, `50ml`, `100ml`), Specialty (`2ml Sample Vial`, `6ml Roll-On`, `12ml Roll-On`, `200ml Mist`).
- **Application Formats:** `Spray`, `Roll-On`, `Mist`, `Solid Balm`.
- **Main Categories:** `Women`, `Men`, `Unisex`, `Gift Sets`, `Discovery / Miniatures`, `Best Sellers`, `New Launches`.
- **Olfactory Collections / Scent Families:** `Aura`, `Noir`, `Gold`, `Bloom`, `Fresh`, `Oud`, `Velvet`, `Musk`, `Luxe`.
- **Format Filters:** `EDP`, `EDT`, `Parfum`, `Attar`, `Roll-On`, `Body Mist`, `Hair Mist`, `Body Spray`, `Solid`, `Discovery`.

## 3. Core Rules & Commercial Logic
- **Payments:**
  - Online: Razorpay (**Test Mode** `rzp_test_*`) supporting UPI, Cards, NetBanking, Wallets via Supabase Edge Functions with server-side HMAC signature verification. `RAZORPAY_KEY_SECRET` lives exclusively in Supabase Edge Function Secrets.
  - Cash on Delivery (COD): Enabled strictly for orders **below `₹2,499`** with a flat **`₹49` COD handling fee**.
- **Shipping:**
  - Pan-India Standard: **Free above `₹999`**, flat **`₹79`** below `₹999` (3–5 business days).
  - Karnataka Express: **`₹149`** (1–2 business days).
- **Returns:** 7-day return window on unopened, sealed bottles.
- **GST & Tax Invoice:**
  - All product prices are **18% GST-inclusive** (HSN Code: `3303`, Demo GSTIN: `29ABCVA1234F1Z5`, Home State: Karnataka).
  - Intra-State (Karnataka): `9% CGST` + `9% SGST`.
  - Inter-State (Rest of India): `18% IGST`.
- **Promotions & Standout Features:**
  - First-order coupon: `AURA15` (15% OFF).
  - Interactive 4-step "Find Your Scent" Quiz (`/aura-quiz`).
  - Complimentary Sample Selector (1 Free 2ml sample per order + bonus 2ml vial above `₹1,499`).
  - Optional `₹99` luxury gold gift-wrapping + custom gift message.
  - Name-on-Bottle live preview & shareable Aura Result Card.

## 4. Visual Identity (`ref/DESIGN.md`)
- **Theme:** Warm Editorial Luxury alternating Deep Obsidian (`#0F0F11` / `#0B0B0B`) storytelling bands and Warm Ivory (`#FAF8F5` / `#F8F5F0`) shopping surfaces with Champagne Gold (`#C9A66B` / `#C9A86A`) accents.
- **Typography:** `Cormorant Garamond` (Display/Serif headings + italic gold emphasis) & `Plus Jakarta Sans` (UI, uppercase tracking, body, prices).
- **Logo Asset:** `public/logo.png` (copied from `ref/logo.png`).
