# PROJECT_OVERVIEW.md — VAUREL AURA

> **Brand Name:** VAUREL AURA  
> **Tagline:** *WEAR YOUR AURA*  
> **Project Directory:** `D:/VAUREL AURA`  
> **Document Purpose:** Master business, product, functional, and technical requirements blueprint for the VAUREL AURA luxury fragrance e-commerce platform (MCA Submission).

---

## 1. Brand Identity & Store Overview

* **Store Name:** VAUREL AURA
* **Tagline:** *WEAR YOUR AURA*
* **Store Type:** Single-Brand D2C (Direct-to-Consumer) Luxury Fragrance Store — exclusively selling the VAUREL AURA signature perfume line (no third-party brands).
* **Base Location:** Udupi, Karnataka, India
* **Operating Region:** Pan-India delivery (with Karnataka express fulfillment; international expansion planned for future phases).
* **Currency:** Indian Rupee (`INR` / `₹`)
* **Target Price Positioning:** Accessible Luxury (`₹499 – ₹2,999+` across miniatures, full bottles, and gift sets).

---

## 2. Target Audience

* **Primary Audience:** Young professionals and college students aged **18–35**, Pan-India, Instagram-first digital shoppers who want long-lasting luxury fragrances at an attainable price.
* **Secondary Audience:** Luxury & occasion gifting buyers (birthdays, anniversaries, weddings, festive gifting) and everyday fragrance enthusiasts.

---

## 3. Product Catalog & Architecture

### Product Types (Core Launch)
* Eau de Parfum (EDP)
* Eau de Toilette (EDT)
* Extrait de Parfum / Parfum
* Attars / Perfume Oils
* Roll-Ons
* Body Mist & Hair Mist
* Body Spray
* Solid Perfume / Balm
* Discovery Sets & Travel Miniatures
* Luxury Gift Boxes & Gift Sets
* *(Future Phase: Scented Candles)*

### Sizing & Format System (*"The Art of Sizing"*)
* **Core Bottle Sizes:** `10ml Mini` | `30ml` | `50ml` | `100ml`
* **Specialty Sizes:** `2ml Sample Vial` | `6ml Roll-On` | `12ml Roll-On` | `200ml Mist`
* **Application Formats:** `Spray` | `Roll-On` | `Mist` | `Solid Balm`

### Main Categories
1. **Women**
2. **Men**
3. **Unisex**
4. **Gift Sets**
5. **Discovery / Miniatures**
6. **Best Sellers**
7. **New Launches**

### Olfactory Collections / Scent Families
* `Aura` · `Noir` · `Gold` · `Bloom` · `Fresh` · `Oud` · `Velvet` · `Musk` · `Luxe`

### Format Filters
* `EDP` · `EDT` · `Parfum` · `Attar` · `Roll-On` · `Body Mist` · `Hair Mist` · `Body Spray` · `Solid` · `Discovery`

---

## 4. Business Model & Selling Strategy

1. **Direct Retail Sales:** Own-inventory D2C sales with multi-size and multi-format product variants.
2. **Bundled Gift Sets & Discovery Kits:** Curated gift boxes, *Aura Duo Bundles*, and sample discovery kits to lower first-time buyer hesitation.
3. **Promotions & First-Order Offers:** Discount coupons including **15% OFF First Order (`AURA15`)**.
4. **Limited-Edition Drops & Pre-Orders:** Scarcity-driven collector releases (e.g., *VAUREL NOIR — Limited 500 Bottles*).

---

## 5. Visual & UI/UX Direction (Locked to `ref/DESIGN.md`)

* **Theme:** Warm Editorial Luxury with alternating **Dark / Light section contrast**.
* **Locked Core Palette:**
  * **Obsidian Black (`#0B0B0B` / `#0F0F11`):** Announcement bar, Header, Hero, Noir/Favorites showcase band, Footer.
  * **Warm Ivory (`#F8F5F0` / `#FAF8F5`):** Primary shopping canvas, Best Sellers, Scent Families, Testimonials.
  * **Champagne Gold (`#C9A86A` / `#C9A66B`):** Primary accents, italic hero highlights, CTAs, active nav underlines, logo accents.
* **Design Priority:** Mobile-first responsiveness, fast load times, smooth micro-interactions, and clean editorial typography.

---

## 6. Customer-Facing Features

### Core E-Commerce Experience
* **Discovery & Navigation:** Global search, category navigation, scent-family cards, format filters, and sorting (*Price Low–High, Price High–Low, Bestseller, Newest, Rating*).
* **Rich Product Detail Page (PDP):**
  * Size selector (`10ml / 30ml / 50ml / 100ml`) and Format selector (`Spray / Roll-On / Mist`) with dynamic pricing & stock status.
  * **Three-Tier Note Architecture:** Visual breakdown of **Top Notes (0–15 mins)**, **Heart Notes (2–4 hrs)**, and **Base Notes (8–12+ hrs)**.
  * **Aura Meter:** Visual fragrance performance bars for *Longevity*, *Sillage*, and *Intensity/Confidence*.
  * Verified customer ratings & reviews.
* **Shopping & Checkout:** Wishlist, Slide-out Cart Drawer with free-shipping progress bar, coupon code input (`AURA15`), and seamless checkout.
* **Customer Account:** Email/password signup & login, saved shipping addresses, order history, live order status tracking, downloadable GST PDF invoices, and newsletter signup.

### Signature Standout Features (MCA Showcase)
* **Interactive "Find Your Scent" Quiz (`/aura-quiz`):** 4-step guided sensory quiz recommending personalized VAUREL AURA collections (*Aura / Noir / Oud / Bloom / Fresh*) with direct "Add to Bag" CTAs.
* **Complimentary Sample Selector in Cart:** Every shopper selects **1 Free 2ml Sample** in the cart drawer, plus an automatic **Bonus 2ml Vial** unlocked on orders above `₹1,499`.
* **Luxury Gift-Wrapping & Custom Note:** Optional `₹99` gold gift-box wrapping with a personalized gift message at cart/checkout.
* **Name-on-Bottle Live Preview & Shareable Aura Card:** Optional bottle engraving preview and Instagram-ready Aura Result Card *(implemented cleanly as lightweight frontend enhancements)*.

---

## 7. Admin Panel Features

* **Analytics Dashboard:** Total revenue, total orders, low-stock inventory alerts, top-selling fragrances, and recent order feed.
* **Catalog & Inventory Management:** Full CRUD for products, size/format variants, pricing, SKU/stock counts, categories, scent families, and image uploads via Supabase Storage.
* **Order Management:** End-to-end order lifecycle updates (`Pending → Confirmed → Packed → Shipped → Delivered / Cancelled`), tracking ID entry, and invoice generation.
* **Customer & Marketing Management:** Customer directory, coupon/promo code manager, homepage banner/announcement manager, review moderation (approve/reject), and store/GST settings.

---

## 8. Role-Based Staff Management

Database-enforced Role-Based Access Control (RBAC) with **Activity Logs** tracking staff actions:
* **Super Admin:** Full unrestricted access to all modules, settings, and staff role assignments.
* **Store Manager:** Manage products, variants, categories, coupons, and homepage banners.
* **Order / Fulfillment Staff:** View orders, update packing/shipping statuses, and manage stock levels.
* **Support Staff:** Handle customer queries and moderate product reviews.

---

## 9. Payments, Shipping & Returns

### Payment Gateway
* **Online Payments:** **Razorpay (Test Mode)** supporting UPI, Credit/Debit Cards, NetBanking, and Wallets — processed via secure Supabase Edge Functions with server-side signature verification.
* **Cash on Delivery (COD):** Enabled for orders **below `₹2,499`** with a flat **`₹49` COD handling fee**.

### Shipping & Delivery
* **Pan-India Standard Shipping:** **Free above `₹999`**; flat **`₹79`** for orders below `₹999` (3–5 business days).
* **Karnataka Express Delivery:** 1–2 business days for **`₹149`**.
* **Returns Policy:** Easy 7-day return window on unopened, sealed bottles.

---

## 10. GST & Tax Invoice Specifications

* **Pricing Model:** All displayed product prices are **GST-Inclusive**.
* **GST Rate:** **18%** (HSN Code: `3303`).
* **Tax Split Logic:**
  * **Intra-State (Karnataka):** `9% CGST` + `9% SGST`
  * **Inter-State (Rest of India):** `18% IGST`
* **Invoice Details:** Printable & downloadable PDF Tax Invoice containing:
  * Store Name: **VAUREL AURA** (Udupi, Karnataka)
  * Demo GSTIN: `29ABCVA1234F1Z5` *(for MCA project demonstration)*
  * HSN Code: `3303`, itemized taxable value, CGST/SGST or IGST breakdown, shipping/gift/COD charges, and grand total.

---

## 11. Technical Stack & Deployment Architecture

* **Frontend:** React (Vite) + Tailwind CSS + Lucide React Icons + Framer Motion
* **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Auth, Storage, Edge Functions)
* **Payments:** Razorpay Test Mode (`rzp_test_*`) via Supabase Edge Functions
* **Hosting & CI/CD:** GitHub + Vercel (with `VITE_APP_URL` production configuration)
* **Future Phase Enhancements (Post-Submission):** Shiprocket live courier API integration, Aura Club loyalty/referral points, birthday offers, scented candles line, and PWA/mobile app packaging.