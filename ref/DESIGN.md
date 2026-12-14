# DESIGN.md — Luxury Fragrance E-Commerce Design System

> **Document Purpose:** Primary visual, UI/UX, and frontend design blueprint for an original luxury perfume & fragrance e-commerce storefront.
> **Source Basis:** Synthesized from four luxury fragrance UI references (*Scenté Dark/Light Hybrid*, *Lumière Editorial Light*, *Scenté Bright Clean*, and *Luxora High-Contrast Editorial*).
> **Confidence Legend:**
> - **[Visible]:** Directly observed in the uploaded reference screenshots.
> - **[Estimated]:** Approximate hex codes, pixel dimensions, spacing, font sizes, and visual effects derived from visual inspection.
> - **[Inferred]:** Interactive states, hover micro-interactions, responsive collapses, and UX behaviors deduced from modern luxury e-commerce standards.

---

## 1. Design Philosophy & Visual Direction

### Core Aesthetic: *Warm Editorial Luxury (Ivory, Obsidian & Champagne Gold)*
The unified design direction merges the dramatic high-contrast elegance of dark luxury fragrance storytelling with the effortless, high-conversion clarity of a bright editorial shopping canvas **[Visible]**.

- **Visual Rhythm:** Alternates between **Deep Obsidian (`#0F0F11`)** storytelling bands (Announcement Bar, Hero, Featured Dark Band, Footer) and **Warm Ivory (`#FAF8F5`)** shopping surfaces (Categories, Best Sellers, Scent Families, Testimonials) to create visual drama without fatiguing the shopper **[Visible]**.
- **Brand Personality:** Refined, sensory, timeless, and trustworthy. Every element—from serif headlines with italic gold accents to generous whitespace and glass-bottle lighting—evokes fine perfumery **[Visible]**.
- **Key Adaptation Improvements:**
  - Unifies the 4 references into **one strict color and typography system** so sections never feel mismatched.
  - Combines **Image 1's** wishlist heart & star ratings with **Image 2's** olfactory scent notes (*e.g., Rose · Peony · Musk*) and quick-add `+` button on product cards for higher conversion.
  - Incorporates **Image 4's** "Shop by Scent Family" lifestyle cards (Floral, Oud, Fresh, Oriental) to help shoppers choose fragrances online without smelling them.
  - Adapts currency and trust badges for the Indian e-commerce context (e.g., INR `₹` formatting, GST-inclusive clarity, Razorpay/UPI/Card payment icons) while preserving the international luxury aesthetic.

---

## 2. Complete Color Palette

All hex values below are **[Estimated]** from the uploaded screenshots and calibrated for WCAG AA contrast compliance.

### Primary Brand & Surface Colors
| Token Name | Hex Value | Usage | Source |
| :--- | :--- | :--- | :--- |
| `--bg-ivory` | `#FAF8F5` | Primary page canvas (light sections) | **[Estimated]** |
| `--bg-surface` | `#FFFFFF` | Product cards, testimonial cards, floating bars | **[Visible]** |
| `--bg-blush-sand` | `#F3ECE4` | Subtle card image backdrops, trust bars, warm promo banners | **[Estimated]** |
| `--bg-obsidian` | `#0F0F11` | Announcement bar, hero canvas, dark showcase band, footer | **[Estimated]** |
| `--bg-obsidian-elevated` | `#1A1A1E` | Dark-mode product cards, newsletter inputs, dark promo cards | **[Estimated]** |

### Accent & Interactive Colors
| Token Name | Hex Value | Usage | Source |
| :--- | :--- | :--- | :--- |
| `--accent-gold` | `#C9A66B` | Primary luxury accent, italic hero emphasis, active nav underline, gold CTA | **[Estimated]** |
| `--accent-gold-hover` | `#B59052` | Hover state for gold CTAs and links | **[Inferred]** |
| `--accent-gold-soft` | `#E6D3B3` | Subtle borders on dark backgrounds, star ratings, ornamental dividers | **[Estimated]** |
| `--cta-dark` | `#141416` | Primary solid button on light backgrounds | **[Visible]** |
| `--cta-dark-hover` | `#2A2A2E` | Hover state for dark solid buttons | **[Inferred]** |

### Typography & Border Colors
| Token Name | Hex Value | Usage | Source |
| :--- | :--- | :--- | :--- |
| `--text-primary` | `#18181B` | Primary headings and prices on light surfaces | **[Estimated]** |
| `--text-secondary` | `#5A5753` | Subtitles, scent notes, product concentrations, body copy | **[Estimated]** |
| `--text-muted` | `#8C8780` | Review counts, captions, placeholder text | **[Estimated]** |
| `--text-on-dark` | `#F9F7F4` | Primary headings and labels on obsidian backgrounds | **[Estimated]** |
| `--text-on-dark-muted` | `#B5B0A8` | Secondary descriptions and footer links on dark surfaces | **[Estimated]** |
| `--border-light` | `#E8E2D9` | Card outlines, section dividers, outline buttons on light | **[Estimated]** |
| `--border-dark` | `#2C2A27` | Subtle dividers and outline buttons on dark surfaces | **[Estimated]** |

### Semantic & Status Colors **[Inferred]**
- **Success / In Stock:** `#2E6F40` (soft tint `#EDF7F0`)
- **Warning / Low Stock:** `#B4690E` (soft tint `#FEF6EC`)
- **Error / Out of Stock:** `#B91C1C` (soft tint `#FEF2F2`)
- **Star Rating Gold:** `#D4A853` **[Estimated]**

---

## 3. Typography System

### Font Pairing **[Estimated]**
- **Display & Headings (Serif):** `Cormorant Garamond` or `Playfair Display` (Google Fonts) — captures the high-fashion editorial serif seen across all four references, including italic emphasis (*"That Defines You"*, *"Leave Your Scent"*).
- **UI, Navigation & Body (Sans-Serif):** `Plus Jakarta Sans` or `Inter` (Google Fonts) — clean, geometric, highly legible for uppercase tracking in navbars, scent notes, prices, and buttons.

### Type Scale **[Estimated]**
| Role | Font Family | Desktop Size | Mobile Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | Serif | `56px–64px` | `36px–40px` | 500 / 600 (Italic accent 400) | `1.08` | `-0.01em` |
| **Section H2** | Serif | `34px–40px` | `26px–30px` | 500 | `1.2` | `0em` |
| **Promo / Card H3** | Serif | `24px–28px` | `20px–22px` | 500 | `1.25` | `0em` |
| **Eyebrow / Kicker** | Sans | `11px–12px` | `11px` | 600 (Uppercase) | `1.4` | `0.16em` |
| **Nav Links** | Sans | `12px–13px` | `15px` (Drawer) | 500 (Uppercase) | `1.0` | `0.08em` |
| **Product Title** | Serif / Sans | `15px–16px` | `14px` | 600 | `1.35` | `0.01em` |
| **Body Copy** | Sans | `15px–16px` | `14px` | 400 | `1.6` | `0em` |
| **Scent Notes / Meta** | Sans | `12px–13px` | `12px` | 400 | `1.4` | `0.02em` |
| **Price** | Sans | `15px–16px` | `14px` | 700 | `1.2` | `0em` |
| **Button Label** | Sans | `12px–13px` | `12px` | 600 (Uppercase) | `1.0` | `0.1em` |

---

## 4. Spacing & Layout System

### Grid & Container **[Estimated]**
- **Max Container Width:** `1280px` (with `1440px` full-bleed hero and footer wrappers).
- **Horizontal Page Gutter:** `48px` (Desktop), `24px` (Tablet), `16px` (Mobile).
- **Base Spacing Unit:** `4px` / `8px` scale (`4, 8, 12, 16, 24, 32, 48, 64, 80, 96px`).
- **Section Vertical Padding:** `72px–96px` on Desktop, `48px–56px` on Mobile.
- **Grid Gaps:**
  - Product Grids: `20px–24px` (Desktop), `12px–16px` (Mobile).
  - Promo Banners: `20px–24px`.
  - Trust / Feature Strips: `24px–32px`.

---

## 5. Page Structure & Section Layouts (Homepage Blueprint)

Synthesized from the highest-impact flow across all four references **[Visible]**:

1. **Top Announcement Bar:** Full-width obsidian strip (`36px` height) with subtle gold sparkle icons, free shipping threshold, first-order promo code, and quick links (`Help & Support`, `Track Order`).
2. **Primary Navigation Header:** Sticky bar (`76px` height) with Brand Wordmark/Crest (left), 6–7 uppercase links with dropdown indicators (center), and Search, Account, Wishlist, Cart with item count badge (right).
3. **Cinematic Hero Section:** Full-width dark-to-warm editorial banner (`580px–640px` desktop height). Left-aligned eyebrow, 2-line Serif + Italic Gold H1, 2-line subtitle, dual CTAs (Solid Gold `SHOP NOW` + Outline `EXPLORE COLLECTIONS`), and a dramatic lit perfume bottle on marble right-aligned. Bottom edge features a subtle 4-column USP strip (*Premium Ingredients, Expertly Crafted, Long Lasting, Elegant Packaging*).
4. **Floating Category Quick-Strip:** Elevated white rounded container (`border-radius: 12px`) overlapping the bottom of the hero by `~28px`, displaying 5–6 circular category thumbnails (*Women, Men, Unisex, Gift Sets, Discovery Sets, Miniatures*).
5. **Best Sellers / Most Loved Scents (Light Section):** Centered serif heading with gold eyebrow and ornamental hairline divider + right-aligned `VIEW ALL PRODUCTS →` link. 4-to-5 column product grid on `#FAF8F5`.
6. **Shop by Scent Family (4-Column Editorial Cards):** Inspired by Image 4 — 4 tall lifestyle photography cards (*Floral, Oud, Fresh, Oriental*) with rich atmospheric backgrounds and clean white bottom info blocks (`Title`, 4-word mood line, `SHOP NOW →`).
7. **Promotional Bento Banners (2-Column or 3-Column):** High-contrast split cards combining dark obsidian (*Exclusive 15% Off / Discovery Sets*) and warm blush-sand (*The Art of Gifting / Gift Sets*).
8. **High-Contrast Dark Showcase Band ("Customer Favorites"):** Inspired by Image 4 — Full-width `#0F0F11` band with a left-side intro column (`BEST SELLERS / Customer Favorites` + outline CTA) and a 3-to-4 card moody dark product carousel with circular prev/next arrows.
9. **Trust & Brand Promise Strip:** 4-column horizontal bar with thin line-art icons (*Authentic & Original, Secure Checkout, Fast Delivery, Easy Returns*).
10. **Customer Testimonials Carousel:** 3-column white cards with subtle quote marks, 2-line review text, circular customer avatar, name, and 5-star gold rating, flanked by circular navigation arrows.
11. **Newsletter & Editorial Footer:** Dark atmospheric footer with newsletter signup (`Enter your email` + Gold `SUBSCRIBE` button), 4-column link directory (*Shop, Collections, Customer Care, About*), social icons, copyright, and payment method badges.

---

## 6. Navigation & Header Design

- **Announcement Bar [Visible]:** `#0F0F11` background, `11px` uppercase `#F9F7F4` text, `36px` height. Center promo text with gold highlight (`#C9A66B`). Dismissible `×` optional **[Inferred]**.
- **Main Header [Visible + Inferred]:**
  - Height: `76px` desktop, `64px` mobile **[Estimated]**.
  - Behavior: Sticky on scroll; transitions from transparent-over-hero (or solid `#0F0F11` matching hero) to a crisp frosted backdrop (`backdrop-filter: blur(12px)`, `rgba(15, 15, 17, 0.92)`) on scroll **[Inferred]**.
  - Active State: `2px` bottom gold underline (`#C9A66B`) on active route **[Visible in Image 4]**.
  - Right Utility Icons (`20px`, `1.5px` stroke): Search (opens slide-down search overlay), Account, Wishlist (with subtle count), and Cart Bag (with solid gold/black circular badge showing item count) **[Visible]**.

---

## 7. Product Cards & Product Display System

Combining the best UX patterns from Images 1, 2, and 3:

- **Card Container [Visible]:** `#FFFFFF` background, `1px solid #EFECE6` border, `8px` corner radius **[Estimated]**, soft hover elevation.
- **Image Area:** `4:5` or `1:1` aspect ratio on a warm `#F6F2EC` backdrop **[Estimated]**, centered high-resolution bottle image with subtle drop shadow.
- **Top-Right Action:** Circular or clean-stroke Wishlist Heart icon (`18px`) that fills with `#C9A66B` or `#18181B` when active **[Visible + Inferred]**.
- **Optional Top-Left Badge:** Minimal uppercase pill (`NEW`, `BESTSELLER`, `-15%`) in `#141416` with white text **[Inferred]**.
- **Card Metadata Stack (Padding `14px–16px`):**
  1. **Product Title:** `15px` Semi-bold (`Rose Éternelle`).
  2. **Concentration / Scent Notes:** `12px` muted (`Eau de Parfum · Rose · Peony · Musk`) **[Visible in Images 1 & 2]**.
  3. **Rating Row:** 5 small gold stars (`#D4A853`) + review count `(245)` **[Visible in Images 1 & 3]**.
  4. **Bottom Row:** Bold Price (`₹4,999`) on the left + Circular `32px` `+` Quick-Add button (`#141416` fill, white icon, gold on hover) on the right **[Visible in Image 2]**.

---

## 8. Buttons, Badges, Icons & UI Components

### Buttons **[Visible + Estimated]**
- **Primary Gold CTA (Dark Backgrounds):** Background `#C9A66B`, Text `#0F0F11`, Height `44px–48px`, Padding `0 28px`, Radius `4px`, Uppercase `12px` Semi-bold.
- **Primary Dark CTA (Light Backgrounds):** Background `#141416`, Text `#FFFFFF`, Height `44px–48px`, Padding `0 28px`, Radius `4px`, Uppercase `12px` Semi-bold.
- **Secondary Outline CTA:** Transparent background, `1px solid` (`#E6D3B3` on dark / `#18181B` on light), same height and radius; fills subtly on hover.
- **Text Link CTA:** Uppercase `12px` with right arrow (`VIEW ALL PRODUCTS →`), underline reveal on hover.

### Icons & Badges **[Visible]**
- **Iconography:** Thin, minimalist `1.5px` stroke icons (`Lucide React` recommended) in `#18181B` (light) or `#C9A66B` / `#F9F7F4` (dark).
- **Circular Hero/Feature Badge:** Optional `72px` circular dark or frosted glass seal (*"NEW ARRIVAL"* / *"PREMIUM INGREDIENTS"*) positioned near the hero bottle **[Visible in Images 3 & 4]**.

---

## 9. Backgrounds, Gradients, Shadows, Glass Effects & Depth

- **Hero Lighting & Vignette [Visible]:** Subtle radial dark gradient (`linear-gradient(90deg, #0F0F11 0%, rgba(15,15,17,0.82) 45%, rgba(15,15,17,0.15) 100%)`) ensuring razor-sharp text legibility over rich bottle photography **[Estimated]**.
- **Elevation & Shadows [Estimated]:**
  - Floating Category Bar: `0 12px 32px rgba(15, 15, 17, 0.08)`
  - Product Card (Default): `0 2px 8px rgba(15, 15, 17, 0.03)`
  - Product Card (Hover): `0 12px 28px rgba(15, 15, 17, 0.09)`
- **Glassmorphism [Inferred]:** Subtle `backdrop-filter: blur(10px)` on the sticky scrolled header, slide-out cart backdrop, and hero USP overlay strip.

---

## 10. Animation & Interaction Specifications **[Inferred]**

Motion must feel *silky, unhurried, and expensive*—never bouncy or jarring.
- **Timing Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` (smooth ease-out).
- **Durations:** Micro-interactions `180ms–220ms`; card hovers & drawers `300ms`; scroll reveals `500ms`.
- **Signature Interactions:**
  - **Product Card Hover:** Bottle image scales smoothly (`scale(1.04)`), card lifts `-4px`, quick-add `+` button transitions to `#C9A66B`.
  - **Scent Family Cards:** Background image zooms gently (`scale(1.05)`) while the `SHOP NOW →` arrow shifts `4px` right.
  - **Scroll Reveal:** Sections fade in and translate up `16px` once on viewport entry.
  - **Slide-Out Cart Drawer:** Smooth right-to-left drawer (`420px` max width) with backdrop blur so users can adjust quantities without leaving the page.

---

## 11. Responsive Design Rules & Breakpoints **[Inferred]**

| Breakpoint | Width | Product Grid | Category Strip | Promo Banners | Trust Strip |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop XL** | `≥ 1280px` | 5 columns (or 4) | 5–6 columns | 3 columns / 2 split | 4 columns |
| **Laptop / Tablet L** | `1024px–1279px` | 4 columns | 5 columns | 2–3 columns | 4 columns |
| **Tablet** | `768px–1023px` | 3 columns | 3x2 grid | 2 columns | 2x2 grid |
| **Mobile** | `< 768px` | 2 columns | Horizontal scroll | 1 column stacked | 2x2 grid |

---

## 12. Mobile-Specific UI/UX Behavior **[Inferred]**

- **Header:** Collapses nav links into a left hamburger menu opening a full-height obsidian/ivory slide-over drawer; logo centered; Search and Cart on the right.
- **Hero:** Stacks vertically—bottle visual at top or softly darkened background behind centered/left-aligned typography; dual CTAs stack full-width or side-by-side cleanly.
- **Category Strip:** Converts into a smooth horizontal swipeable pill/circle rail with momentum scrolling.
- **Product Cards:** Strict 2-column grid with compact padding (`10px`), 1-line truncated scent notes, and thumb-friendly `36px` quick-add touch targets.
- **Product Detail Page (PDP):** Sticky bottom mobile bar displaying Price + `ADD TO BAG` button.

---

## 13. Image & Asset Guidelines

- **Product Photography [Visible]:** High-resolution vertical or square studio shots of glass perfume bottles on warm neutral `#F6F2EC` backgrounds (for light grids) and moody dark/amber-lit backgrounds (for dark showcase bands).
- **Lighting Consistency:** Warm golden rim-lighting, soft marble/stone plinths, and subtle botanical props (petals, vanilla pods, citrus, wood) to communicate scent notes visually **[Visible]**.
- **Format & Performance [Inferred]:** Serve `WebP` / `AVIF` with lazy loading below the fold; reserve aspect-ratio boxes (`aspect-[4/5]`) to prevent layout shift (CLS = 0).

---

## 14. Component Design Specifications

- **Slide-Out Cart Drawer:** Header with item count, free-shipping progress bar (`₹X away from Free Shipping`), item list with thumbnail/volume/quantity stepper, subtotal, and full-width gold/obsidian `PROCEED TO CHECKOUT` button **[Inferred]**.
- **Product Detail Page (PDP):** 2-column layout—left gallery with thumbnails; right sticky info panel with Brand Eyebrow, Serif Title, Star Rating, Price (incl. taxes), Volume Selector pills (`30ml`, `50ml`, `100ml`), **Olfactory Pyramid** (*Top, Heart, Base Notes*), Add to Bag + Wishlist buttons, and collapsible accordions (*Ingredients, Shipping, Returns*) **[Inferred]**.
- **Filter & Collection Page:** Top sort dropdown + collapsible left sidebar (desktop) or slide-up filter sheet (mobile) for *Gender, Scent Family, Concentration, Price Range*.

---

## 15. Accessibility & Usability Guidelines **[Inferred]**

- **Contrast:** Maintain minimum `4.5:1` contrast for all body text (`#18181B` on `#FAF8F5`, `#F9F7F4` on `#0F0F11`); avoid placing thin gold text on light backgrounds for small body copy.
- **Keyboard & Focus:** Visible `2px solid #C9A66B` focus rings (`focus-visible`) on all buttons, links, inputs, and modal close icons.
- **Semantics:** Proper `<h1>`–`<h3>` hierarchy, `aria-label` on icon-only buttons (Search, Wishlist, Cart, Carousel arrows), and descriptive `alt` text for all fragrance images.
- **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` by disabling scroll translates and hover zooms.

---

## 16. Frontend Implementation Recommendations

- **Stack Alignment:** React (Vite) + Tailwind CSS + Lucide React icons + Framer Motion (lightweight scroll/drawer transitions).
- **Tailwind Setup:** Define all color tokens (`ivory`, `obsidian`, `gold`, `sand`) and font families (`font-serif`, `font-sans`) directly in `tailwind.config.js` / CSS variables so components never use arbitrary hardcoded hex values.
- **Reusable Primitives:** Build a single configurable `<ProductCard variant="light" | "dark" />` component to power both the light Best Sellers grid and the dark Customer Favorites band seamlessly.

---

## 17. Design Quality Checklist

- [ ] Strict adherence to the Ivory (`#FAF8F5`), Obsidian (`#0F0F11`), and Champagne Gold (`#C9A66B`) palette.
- [ ] Serif display headings paired with clean uppercase sans-serif eyebrows and buttons.
- [ ] Consistent `4:5` or `1:1` bottle aspect ratios with zero stretched or mismatched backgrounds.
- [ ] Product cards include Title, Scent Notes, Star Rating, Price, Wishlist Heart, and Quick-Add `+`.
- [ ] Smooth, subtle transitions (`200ms–300ms`) with zero layout shift on load.
- [ ] Fully tested at `375px` (mobile), `768px` (tablet), and `1440px` (desktop).

---

## 18. Implementation Priorities

1. **P0 (Foundation):** Global theme tokens (colors, fonts, spacing), Sticky Header + Announcement Bar, Footer, and Responsive Grid system.
2. **P1 (Core Shopping Experience):** Hero Section, Floating Category Strip, `<ProductCard />` (light & dark variants), Collection/Filter Page, Product Detail Page (with Scent Pyramid & Volume selector), and Slide-Out Cart Drawer.
3. **P2 (Storytelling & Conversion):** Shop by Scent Family lifestyle cards, High-Contrast Dark "Customer Favorites" band, Promotional Bento Banners, Trust Strip, and Testimonials Carousel.
4. **P3 (Polish):** Scroll-reveal animations, image hover micro-interactions, skeleton loaders, and accessibility audit.