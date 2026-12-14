/**
 * VAUREL AURA ("WEAR YOUR AURA") — Consolidated Catalog & Studio Media Enricher
 * Aligned with D:\AUDORA clean single-image-per-size pattern (no cap-on / cap-off multi-shot split).
 *
 * Updates:
 *  - D:\VAUREL AURA\src\data\products.js
 *  - D:\VAUREL AURA\scripts\photo_specs_manifest.json
 *  - D:\VAUREL AURA\supabase\seed_products.sql
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = 'D:/VAUREL AURA';
const PRODUCTS_PATH = path.join(ROOT, 'src/data/products.js');
const SEED_SQL_PATH = path.join(ROOT, 'supabase/seed_products.sql');
const MANIFEST_PATH = path.join(ROOT, 'scripts/photo_specs_manifest.json');
const SOURCE_PHOTOS_DIR = path.join(ROOT, 'scripts/source_photos');
const PUBLIC_PRODUCTS_DIR = path.join(ROOT, 'public/images/products');

const SIZE_META = {
  '2ml': {
    flOz: '0.06 FL.OZ.',
    vesselType: 'Discovery Glass Vial',
    scalePct: 38,
    frameRole: 'Compact glass sample vial standing centered with generous studio margins',
    labelScale: 'Micro sample-scale gold-bordered rectangular serif label',
  },
  '6ml': {
    flOz: '0.20 FL.OZ.',
    vesselType: 'Petite Attar Dropper / Roll-On',
    scalePct: 45,
    frameRole: 'Petite pocket-sized upright bottle at ~45% height of a standard flacon',
    labelScale: 'Compact mini-scale serif label typography',
  },
  '10ml': {
    flOz: '0.33 FL.OZ.',
    vesselType: 'Mini Travel Spray Bottle',
    scalePct: 48,
    frameRole: 'Slim mini glass spray bottle at compact travel proportions with clean studio breathing room',
    labelScale: 'Compact mini label typography with crisp thin gold border',
  },
  '12ml': {
    flOz: '0.40 FL.OZ.',
    vesselType: 'Atelier Roll-On Flacon',
    scalePct: 54,
    frameRole: 'Slim upright glass cylinder slightly taller than the 10ml mini travel spray',
    labelScale: 'Compact vertical serif label typography',
  },
  '10g': {
    flOz: '0.35 OZ.',
    vesselType: 'Pocket Solid Perfume Balm Compact',
    scalePct: 50,
    frameRole: 'Compact travel metal tin/compact with creamy botanical balm',
    labelScale: 'Compact circular embossed VAUREL AURA lid seal',
  },
  '15g': {
    flOz: '0.53 OZ.',
    vesselType: 'Signature Solid Perfume Balm Compact',
    scalePct: 68,
    frameRole: 'Balanced luxury solid balm compact tin standing cleanly on studio stone',
    labelScale: 'Standard circular gold-ringed VAUREL AURA lid seal',
  },
  '20g': {
    flOz: '0.70 OZ.',
    vesselType: 'Grand Atelier Solid Perfume Balm Jar',
    scalePct: 82,
    frameRole: 'Generous collector-edition solid balm tin on sunlit studio stone',
    labelScale: 'Editorial circular gold-ringed VAUREL AURA seal',
  },
  '50ml': {
    flOz: '1.7 FL.OZ.',
    vesselType: 'Standard Signature Glass Flacon',
    scalePct: 72,
    frameRole: 'Standard luxury heavy glass spray bottle centered upright on studio pedestal',
    labelScale: 'Standard editorial rectangular gold-bordered serif label',
  },
  '100ml': {
    flOz: '3.4 FL.OZ.',
    vesselType: 'Large Reserve Glass Flacon',
    scalePct: 82,
    frameRole: 'Tall, commanding thick glass reserve spray bottle on studio pedestal',
    labelScale: 'Bold large-bottle editorial serif label typography',
  },
  '200ml': {
    flOz: '6.7 FL.OZ.',
    vesselType: 'Tall Mist Decanter Spray',
    scalePct: 86,
    frameRole: 'Tall slender decanter spray on studio pedestal',
    labelScale: 'Statement decanter serif label typography',
  },
  '3x10ml': {
    flOz: '3 x 0.33 FL.OZ.',
    vesselType: '3-Piece Discovery Miniature Box & Standing Vials',
    scalePct: 74,
    frameRole: 'Luxury presentation box standing upright with three aligned 10ml glass mini sprays',
    labelScale: 'Matched miniature label typography across all three 10ml bottles',
  },
  '2x50ml': {
    flOz: '2 x 1.7 FL.OZ.',
    vesselType: 'Curated Dual 50ml Flacon Coffret',
    scalePct: 78,
    frameRole: 'Two standing 50ml glass flacons posed upright beside black-and-gold gift coffret',
    labelScale: 'Coordinated twin signature serif labels on both standing flacons',
  },
  '5x10ml': {
    flOz: '5 x 0.33 FL.OZ.',
    vesselType: '5-Piece Royal Reserve Travel Coffret',
    scalePct: 80,
    frameRole: 'Five standing 10ml travel flacons arranged neatly in front of luxury presentation chest',
    labelScale: 'Consistent mini-scale serif labels across all five 10ml flacons',
  },
};

const UNIQUE_BOTTLE_SHAPES = [
  'Round Faceted Crystal Sphere',
  'Square Heavy Apothecary Block',
  'Tall Slim Rectangular Monolith',
  'Curved Coastal Wave Flacon',
  'Soft Oval Frosted Pebble',
  'Hexagonal Smoked Architectural Pillar',
  'Teardrop Sculpted Flacon',
  'Cylindrical Sun-Column Flacon',
  'Three-Piece Trio Discovery Coffret',
  'Octagonal Imperial Crown Decanter',
  'Chamfered Obelisk Square Flacon',
  'Slim Waisted Hourglass Glass',
  'Streamlined Oval Marine Column',
  'Wide Cushioned Cushion-Cut Cube',
  'Beveled Diamond-Shoulder Pillar',
  'Bell-Domed Jardin Flacon',
  'Crisp Geometric Triangle Prism',
  'Fluted Vertical Column Cylinder',
  'Trapezoid Equestrian Flask',
  'Vintage Ribbed Apothecary Carafe',
  'Architectural Stepped Monolith',
  'Crystalline Faceted Octagon',
  'Tall Tapered Cognac Carafe',
  'Minimalist Pure Cube Flacon',
  'Slender Botanical Vial Column',
  'Faceted Spice-Cut Amphora',
  'Heavy Slab Rectangular Brick',
  'Domed Blossom Pavilion Glass',
  'Cylindrical Canopy Forest Bottle',
  'Weighted Pedestal Round Drum',
  'Slanted Couture Knife-Edge Block',
  'Pear-Shaped Gardenia Decanter',
  'Crystal Ice-Block Prism',
  'Warm Honey-Jar Cushion Flacon',
  'Tall Chiseled Ebony Spire',
  'Sakura-Cut Octagonal Rosette',
  'Ultra-Minimal Frosted Cylinder',
  'Mirage-Cut Pyramid Shoulder Bottle',
  'Luxe Curved Amber Flask',
  'Noir Velvet-Cut Oval Medallion',
  'Sunlit Asymmetric Glass Wedge',
  'Imperial Damask Crest Flacon',
  'Faceted Iris-Cut Oval Column',
  'Square Timber-Base Column',
  'Barrel-Curve Spice Decanter',
  'Plum-Tinted Teardrop Pavilion',
  'Mediterranean Ribbed Column',
  'Slender Bamboo-Joint Cylinder',
  'Classic Ivory Musk Cushion Bottle',
  'Thick Smoked Espresso Cube',
  'Soft Petal-Arch Glass Bottle',
  'Faceted Graphite Hex Block',
  'Tapered Zest-Cut Rectangular Bottle',
  'Saffron-Faceted Emerald Arch',
  'Twin Obsidian & Gold Coffret Duo',
  'Blooming Velvet Ribbon Trio Box',
  'Marine Acrylic Explorer Trio Chest',
  'Royal Velvet 5-Flacon Vault Chest',
  'Bridal Ivory-Gold Celebration Coffret',
  // 60-65 Solid Perfume Balms
  'Brushed Champagne Circular Balm Compact',
  'Sculpted Rose-Gold Oval Balm Tin',
  'Matte Obsidian Square Metal Compact',
  'Soft Ivory Porcelain Round Balm Jar',
  'Brushed Silver Coastal Balm Compact',
  'Burnished Copper-Gold Balm Vessel',
  // 66-71 Roll-On Perfumes
  'Frosted Steel Cylinder Roller Bottle',
  'Smoked Amber-Obsidian Roller Flacon',
  'Blush Pastel Cylindrical Roller Glass',
  'Warm Honey-Crystal Tapered Roller',
  'Sea-Glass Frosted Coastal Roller',
  'Sandal-Bronze Tall Glass Roller',
];

const UNIQUE_CAPS = [
  'Brushed Champagne Gold Dome Cap',
  'Matte Obsidian Heavy Square Cap',
  'Thin Brushed Gold Cylinder Cap',
  'Mirror Silver Cylindrical Cap',
  'Warm Cream Ash-Wood Turned Cap',
  'Aged Bronze Hexagonal Weighted Cap',
  'Polished Rose-Gold Sphere Cap',
  'Matte Chalk-White Flat Drum Cap',
  'Gold Clasp Coffret & Polished Gold Caps',
  'Knurled Imperial Gold Crown Cap',
  'Knurled Gunmetal Pillar Cap',
  'Smoked Onyx Oval Cap',
  'Brushed Steel Sleek Cylinder Cap',
  'Ribbed Amber-Gold Square Cap',
  'Hammered Brass Octagonal Cap',
  'Mother-of-Pearl Inlay Gold Cap',
  'Frosted Ice Clear Acrylic Cap',
  'Natural Travertine Stone Cylinder Cap',
  'Stitched Espresso Leather-Wrapped Cap',
  'Antique Champagne Fluted Cap',
  'Satin Brushed Titanium Cap',
  'Mirror Gold Beveled Block Cap',
  'Dark Walnut Wood Turned Cap',
  'Minimalist Frosted White Drum Cap',
  'Sage Anodized Aluminum Cap',
  'Engraved Bronze Coin-Top Cap',
  'Sandblasted Slate Heavy Cap',
  'Blush Gold Lotus-Finial Cap',
  'Deep Moss-Charcoal Matte Cap',
  'Lathe-Turned Warm Brass Cap',
  'Jet-Black Lacquered Mirror Cap',
  'Pearl-Finish Tear Cap',
  'Crystal-Clear Prism Cap',
  'Honeycomb-Textured Gold Cap',
  'Charred Oak Sculpted Cap',
  'Rose-Gold Ribboned Collar Cap',
  'Clear Dewdrop Acrylic Sphere Cap',
  'Burnished Copper Dome Cap',
  'Warm Tortoiseshell Amber Cap',
  'Satin Noir Beveled Oval Cap',
  'Sun-Bleached Ceramic White Cap',
  'Burgundy-Black Lacquer Crest Cap',
  'Plum-Gold Brushed Cylinder Cap',
  'Smoked Cedarwood Flat Cap',
  'Spiced Copper Cylindrical Cap',
  'Deep Garnet Cabochon Gold Cap',
  'Ivory Porcelain Bell Cap',
  'Pale Bamboo Wood Ring Cap',
  'Matte Alabaster White Stone Cap',
  'Roast-Espresso Anodized Metal Cap',
  'Champagne Silk-Brushed Ball Cap',
  'Machined Graphite Steel Cap',
  'Brushed Pewter Crisp Cap',
  'Emerald-Inlaid Gold Finial Cap',
  'Twin Obsidian & Gold Matched Caps',
  'Matching Satin Pink-Gold Mini Caps',
  'Three Brushed Silver Travel Caps',
  'Five Signature Gold Travel Caps',
  'Twin Celebratory Gold Dome Caps',
  // 60-65 Solid Perfume Balms
  'Twist-Lock Brushed Gold Balm Lid',
  'Magnetic Rose-Gold Compact Lid',
  'Snap-Fit Matte Obsidian Metal Lid',
  'Porcelain-Inlaid Ivory Screw Lid',
  'Satin Titanium Screw Balm Lid',
  'Hammered Copper Crest Balm Lid',
  // 66-71 Roll-On Perfumes
  'Brushed Stainless Steel Roller Cap',
  'Weighted Obsidian-Gold Roller Cap',
  'Satin Rose-Gold Cylindrical Cap',
  'Brushed Antique Brass Roller Cap',
  'Polished Titanium Aqua Roller Cap',
  'Burnished Walnut-Bronze Roller Cap',
];

const UNIQUE_LIQUIDS = [
  'Luminous Golden Amber',
  'Deep Smoked Cognac Amber',
  'Soft Blush Peach-Pink',
  'Translucent Coastal Aqua Blue',
  'Warm Cream Vanilla Beige',
  'Dark Resin Espresso Brown',
  'Delicate Pastel Rose-Pink',
  'Sunlit Mandarin Orange-Gold',
  'Assorted Aqua / Citrus / Marine Tints',
  'Deep Royal Saffron Gold',
  'Cool Olive-Amber Vetiver',
  'Pale Moonlight Champagne',
  'Crisp Pale Lemon-Lime',
  'Rich Honey-Cognac Amber',
  'Dark Burnished Mahogany',
  'Soft Petal Magnolia Pink',
  'Crystal Clear Bergamot Tint',
  'Warm Cashmere Pale Straw',
  'Smoked Whiskey Amber',
  'Dewy Rosewater Pink',
  'Mineral Seafoam Pale Blue',
  'Toasted Golden Tonka Amber',
  'Rich Bourbon Mahogany',
  'Translucent Ivory Tea Tint',
  'Fresh Botanical Mint-Green',
  'Spiced Warm Gold',
  'Deep Forest Patchouli Amber',
  'Soft Mauve-Rose Quartz',
  'Lush Rainwater Jade',
  'Creamy Santal Caramel Gold',
  'Smoky Violet-Grey Tint',
  'Creamy Tuberose Champagne',
  'Glacial Pale Ice-Blue',
  'Golden Wildflower Honey',
  'Dark Roasted Timber Amber',
  'Rosy Sakura Blush',
  'Cool Cucumber Pale Green',
  'Smoky Incense Bronze',
  'Salted Caramel Golden Amber',
  'Mystic Deep Plum-Amber',
  'Zesty Mandarin Gold',
  'Imperial Oud-Rose Ruby Amber',
  'Velvet Lavender-Amethyst',
  'Crisp Rainstorm Silver-Blue',
  'Warm Cinnamon-Tea Amber',
  'Rich Spiced Plum Wine',
  'Sun-Warmed Neroli Straw',
  'Translucent Pale Bamboo Green',
  'Pure Milk-Musk Translucent Pearl',
  'Espresso Crema Dark Amber',
  'Morning Dew Rose-Champagne',
  'Smoked Mineral Slate-Gold',
  'Bright Citrus-Vetiver Chartreuse',
  'Warm Silk-Saffron Gold',
  'Obsidian Cognac & Golden Amber Duo',
  'Three Pastel Floral Blossom Shades',
  'Three Coastal Fresh Azure Shades',
  'Five Jewel-Toned Atelier Liquids',
  'Ivory Rose & Golden Amber Duo',
  // 60-65 Solid Perfume Balms
  'Whipped Golden Beeswax & Amber Balm',
  'Silky Blush Rose Shea Perfume Balm',
  'Warm Smoked Oud Resin Solid Balm',
  'Pure Ivory Jojoba White Musk Balm',
  'Translucent Neroli Botanical Balm',
  'Rich Saffron-Spiced Mango Butter Balm',
  // 66-71 Roll-On Perfumes
  'Crystal-Clear Pure Musk Perfume Oil',
  'Aged Dark Assam Oud Attar Oil',
  'Dewy Rose-Blush Botanical Oil',
  'Sunlit Kashmiri Saffron Elixir Oil',
  'Crisp Sea-Mineral Citrus Perfume Oil',
  'Velvety Mysore Sandalwood Oil',
];

const UNIQUE_MATERIALS = [
  'Hand-Cut Optical Crystal Glass',
  'Heavy Smoked Obsidian-Tinted Glass',
  'Ultra-Clear French Flint Glass',
  'Rippled Wave-Molded Aqua Glass',
  'Acid-Etched Frosted Cream Glass',
  'Tinted Espresso-Brown Heavy Glass',
  'Soft Rose-Tinted Blown Glass',
  'Sun-Glazed Warm Amber Glass',
  'Recyclable Travel Glass & Obsidian Coffret',
  'Diamond-Cut Thick Luxury Crystal',
  'Smoked Charcoal Thick-Base Glass',
  'Twilight-Tinted Iridescent Glass',
  'Polished Sea-Glass Cylinder',
  'Double-Walled Thick Amber Glass',
  'Faceted Dark Bronze-Smoked Glass',
  'Blush-Frosted Translucent Glass',
  'High-Clarity Minimalist Studio Glass',
  'Satin-Matte Cashmere Frosted Glass',
  'Steep-Shoulder Noir Charcoal Glass',
  'Heirloom Ribbed Pink-Clear Glass',
  'Coastal Frosted Sea-Spray Glass',
  'Warm Champagne-Tinted Heavy Glass',
  'Heavy Bourbon-Cut Decanter Glass',
  'Porcelain-Misted Translucent Glass',
  'Botanical Pale-Green Optical Glass',
  'Gold-Rim Fluted Crystal Glass',
  'Charred-Tint Heavy Apothecary Glass',
  'Silky Velvet-Touch Coated Glass',
  'Moss-Tinted Thick Base Glass',
  'Rounded Heavy Gold-Base Glass',
  'Architectural Slate-Tinted Glass',
  'Warm Milk-Glass & Clear Base',
  'Glacier-Cut Clear Ice Glass',
  'Faceted Amber-Honey Heavy Glass',
  'Obsidian-Lacquered Timber Glass',
  'Rose-Gold Gradient Glass',
  'Matte Dew-Frosted Clear Glass',
  'Bronze-Veiled Smoked Glass',
  'Caramel-Glazed Thick Glass',
  'Deep Amethyst-Noir Smoked Glass',
  'Sunburst Clear Faceted Glass',
  'Ruby-Amber Heavy Reserve Crystal',
  'Plum-Frosted Luxury Satin Glass',
  'Slate-Clear Weighted Storm Glass',
  'Warm Cinnamon-Tinted Apothecary Glass',
  'Deep Berry-Smoked Optical Glass',
  'Warm Ivory-Tinted Studio Glass',
  'Crisp Green-Base Minimalist Glass',
  'Alabaster Satin-Frosted Glass',
  'Triple-Thick Roast-Smoked Glass',
  'Crystal-Clear Tapered Heavy Glass',
  'Gunmetal-Tint Architectural Glass',
  'Brushed Clear Fluted Glass',
  'Saffron-Rim Emerald-Tint Crystal',
  'Twin Obsidian & Gold Reserve Flacons',
  'Blush Linen Coffret & Clear Mini Glass',
  'Acrylic & Clear Glass Explorer Case',
  'Velvet Vault & 5 Cut-Glass Miniatures',
  'Ivory Silk Coffret & Twin Glass Flacons',
  // 60-65 Solid Perfume Balms
  'Satin Champagne Anodized Tin',
  'Rose-Gold Brushed Enamel Compact',
  'Matte Black Powder-Coated Metal',
  'Glazed Ivory Ceramic & Brass Jar',
  'Brushed Silver Aluminum Compact',
  'Warm Copper-Plated Atelier Jar',
  // 66-71 Roll-On Perfumes
  'Acid-Etched Frosted Optical Glass',
  'Amber-Smoked Heavy Roller Glass',
  'Soft Blush-Tinted Cylindrical Glass',
  'Golden-Glow Crystal Roller Tube',
  'Sea-Frosted Translucent Roller Glass',
  'Warm Bronze-Glazed Tall Glass',
];

function classifyTheme(product) {
  const hay = `${product.name} ${product.top_notes} ${product.heart_notes} ${product.base_notes}`.toLowerCase();
  const fam = (product.scentFamily || '').toLowerCase();

  if (fam === 'oud' || fam === 'noir') {
    return {
      key: 'dark-oud-noir',
      stand: 'Black Stone Slab',
      standCode: 'black_stone',
      background: 'Obsidian Black (#0B0B0B) with deep warm espresso brown studio blur',
      bgHex: '#0B0B0B',
      blurHex: '#2B1D14',
      props: 'Aged Assam oud wood chips and dark saddle leather strip placed neatly beside the bottle',
      labelFinish: 'Matte Obsidian black textured label with thin brushed Champagne Gold (#C9A86A) border and gold serif typography',
      lighting: 'Soft directional golden-hour window light from left creating dramatic amber liquid glow and grounded dark shadow beneath the black stone slab',
    };
  }
  if (fam === 'bloom') {
    return {
      key: 'floral-bloom',
      stand: 'White Marble Pedestal',
      standCode: 'white_marble',
      background: 'Soft Ivory (#F8F5F0) with delicate blush-pink studio depth blur',
      bgHex: '#F8F5F0',
      blurHex: '#F2DCE0',
      props: 'Fresh pink damask roses and loose delicate petals arranged softly beside the bottle',
      labelFinish: 'Ivory cotton-paper label with thin Champagne Gold (#C9A86A) border and crisp Obsidian serif typography',
      lighting: 'Soft morning sunlight from a left studio window with natural glass caustics and soft shadow directly under the pedestal base',
    };
  }
  if (fam === 'gold' || fam === 'velvet') {
    return {
      key: 'gold-velvet-amber',
      stand: 'Champagne Gold Pedestal',
      standCode: 'champagne_gold',
      background: 'Champagne Gold (#C9A86A) muted warmth with soft honey-amber bokeh blur',
      bgHex: '#C9A86A',
      blurHex: '#DFC38F',
      props: 'Draped champagne gold silk fabric and whole Madagascar vanilla pods resting neatly beside the bottle',
      labelFinish: 'Warm ivory-cream archival label framed by a thin Champagne Gold (#C9A86A) border and obsidian/gold serif typography',
      lighting: 'Warm golden-hour side light from left highlighting amber glass refraction and subtle silk sheen',
    };
  }
  if (fam === 'fresh') {
    return {
      key: 'fresh-aqua-citrus',
      stand: 'Clear Acrylic Stand',
      standCode: 'clear_acrylic',
      background: 'Crisp light blue-white (#EEF4F8) with bright airy morning studio blur',
      bgHex: '#EEF4F8',
      blurHex: '#DCEAF4',
      props: 'Clean natural water droplets across the stand with fresh green mint leaves and citrus zest beside the bottle',
      labelFinish: 'Crisp alabaster-white architectural label with thin Champagne Gold (#C9A86A) hairline frame and obsidian serif lettering',
      lighting: 'Fresh diffused morning daylight from left refracting brightly through the clear acrylic stand and liquid',
    };
  }
  if (fam === 'musk') {
    return {
      key: 'musk-clean',
      stand: 'White Marble Pedestal',
      standCode: 'white_marble',
      background: 'Warm cream beige (#F4EFE6) with soft ivory linen studio blur',
      bgHex: '#F4EFE6',
      blurHex: '#EAE1D3',
      props: 'Soft raw cotton bolls and crisp white blossoms positioned calmly beside the bottle',
      labelFinish: 'Warm cream textured label with thin Champagne Gold (#C9A86A) border and dark espresso serif typography',
      lighting: 'Gentle diffused left-side morning light casting a whisper-soft grounded shadow across white Carrara marble',
    };
  }
  if (/oud|leather|smoked|obsidian|tobacco|patchouli|ebony|espresso|incense/.test(hay)) {
    return {
      key: 'dark-oud-noir',
      stand: 'Black Stone Slab',
      standCode: 'black_stone',
      background: 'Obsidian Black (#0B0B0B) with deep warm espresso brown studio blur',
      bgHex: '#0B0B0B',
      blurHex: '#2B1D14',
      props: 'Aged Assam oud wood chips and dark saddle leather strip placed neatly beside the bottle',
      labelFinish: 'Matte Obsidian black textured label with thin brushed Champagne Gold (#C9A86A) border and gold serif typography',
      lighting: 'Soft directional golden-hour window light from left creating dramatic amber liquid glow and grounded dark shadow beneath the black stone slab',
    };
  }
  return {
    key: 'signature-aura-luxe',
    stand: 'Champagne Gold Pedestal',
    standCode: 'champagne_gold',
    background: 'Soft Ivory (#F8F5F0) transitioning into subtle Champagne Gold (#C9A86A) gradient blur',
    bgHex: '#F8F5F0',
    blurHex: '#E5CFA5',
    props: 'Folded champagne gold satin ribbon and one sculptural rose placed gracefully beside the bottle',
    labelFinish: 'Dual-border Ivory & Champagne Gold atelier label bearing VAUREL AURA crest and WEAR YOUR AURA seal',
    lighting: 'Balanced soft left key light, soft bounce fill, crisp 85mm f/2.8 glass refraction and natural pedestal shadow',
  };
}

const EXPANSION_PRODUCTS = [
  {
    name: 'VAUREL AURA Velvet Amber Solid Balm',
    slug: 'vaurel-aura-velvet-amber-solid-balm',
    subtitle: 'Alcohol-free skin-melting saffron, golden amber & Madagascar vanilla balm',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Velvet',
    scent_family_slug: 'velvet',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Kashmiri Saffron · Bergamot',
    heart_notes: 'Golden Amber · Labdanum',
    base_notes: 'Madagascar Vanilla · Sandalwood',
    longevity_rating: 8,
    sillage_rating: 6,
    is_featured: true,
    is_bestseller: true,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-VASB-10G', mrp_inr: 599, selling_price_inr: 499, stock_qty: 28, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-VASB-15G', mrp_inr: 799, selling_price_inr: 699, stock_qty: 24, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-VASB-20G', mrp_inr: 999, selling_price_inr: 899, stock_qty: 16, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Rose Petal Solid Balm',
    slug: 'vaurel-aura-rose-petal-solid-balm',
    subtitle: 'Silky Damask rose, peony silk & creamy white musk pulse-point balm',
    category: 'Women',
    category_slug: 'women',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Bloom',
    scent_family_slug: 'bloom',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Pink Lychee · Bergamot',
    heart_notes: 'Damask Rose · White Peony',
    base_notes: 'Skin Musk · Cashmere Wood',
    longevity_rating: 7,
    sillage_rating: 6,
    is_featured: true,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-RPSB-10G', mrp_inr: 599, selling_price_inr: 499, stock_qty: 26, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-RPSB-15G', mrp_inr: 799, selling_price_inr: 699, stock_qty: 22, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-RPSB-20G', mrp_inr: 999, selling_price_inr: 899, stock_qty: 15, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Royal Oud Solid Balm',
    slug: 'vaurel-aura-royal-oud-solid-balm',
    subtitle: 'Concentrated smoky Assam oud, black cardamom & dark leather balm',
    category: 'Men',
    category_slug: 'men',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Oud',
    scent_family_slug: 'oud',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Black Cardamom · Nutmeg',
    heart_notes: 'Aged Assam Oud · Suede',
    base_notes: 'Guaiac Wood · Black Amber',
    longevity_rating: 9,
    sillage_rating: 7,
    is_featured: true,
    is_bestseller: true,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-ROSB-10G', mrp_inr: 649, selling_price_inr: 549, stock_qty: 24, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-ROSB-15G', mrp_inr: 899, selling_price_inr: 749, stock_qty: 20, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-ROSB-20G', mrp_inr: 1099, selling_price_inr: 949, stock_qty: 14, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA White Musk Solid Balm',
    slug: 'vaurel-aura-white-musk-solid-balm',
    subtitle: 'Pure skin-warming white musk, iris butter & shea botanical balm',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Musk',
    scent_family_slug: 'musk',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Aldehydes · White Pear',
    heart_notes: 'Iris Butter · Cotton Blossom',
    base_notes: 'Pure White Musk · White Cedar',
    longevity_rating: 8,
    sillage_rating: 5,
    is_featured: false,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-WMSB-10G', mrp_inr: 599, selling_price_inr: 499, stock_qty: 30, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-WMSB-15G', mrp_inr: 799, selling_price_inr: 699, stock_qty: 25, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-WMSB-20G', mrp_inr: 999, selling_price_inr: 899, stock_qty: 18, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Coastal Neroli Solid Balm',
    slug: 'vaurel-aura-coastal-neroli-solid-balm',
    subtitle: 'Sunlit Sicilian neroli, sea salt & crisp bergamot travel balm',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Fresh',
    scent_family_slug: 'fresh',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Sicilian Bergamot · Lime Zest',
    heart_notes: 'Neroli Blossom · Sea Spray',
    base_notes: 'Driftwood · Clean Ambergris',
    longevity_rating: 7,
    sillage_rating: 6,
    is_featured: false,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-CNSB-10G', mrp_inr: 599, selling_price_inr: 499, stock_qty: 22, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-CNSB-15G', mrp_inr: 799, selling_price_inr: 699, stock_qty: 20, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-CNSB-20G', mrp_inr: 999, selling_price_inr: 899, stock_qty: 14, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Saffron Silk Solid Balm',
    slug: 'vaurel-aura-saffron-silk-solid-balm',
    subtitle: 'Luminous saffron gold, toasted tonka & cardamom spice compact balm',
    category: 'New Launches',
    category_slug: 'new-launches',
    subcategory: 'Alcohol-Free Solid Balms',
    scentFamily: 'Gold',
    scent_family_slug: 'gold',
    format: 'Solid Perfume Balm',
    fragrance_type: 'Solid',
    top_notes: 'Red Saffron · Green Cardamom',
    heart_notes: 'Cinnamon Bark · Golden Honey',
    base_notes: 'Roasted Tonka · Mysore Sandal',
    longevity_rating: 8,
    sillage_rating: 7,
    is_featured: true,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '15g',
    variants: [
      { size_label: '10g', label: '10 g Pocket Tin', format_type: 'Solid', sku: 'VA-SSSB-10G', mrp_inr: 649, selling_price_inr: 549, stock_qty: 25, is_default: false },
      { size_label: '15g', label: '15 g Signature Compact', format_type: 'Solid', sku: 'VA-SSSB-15G', mrp_inr: 899, selling_price_inr: 749, stock_qty: 22, is_default: true },
      { size_label: '20g', label: '20 g Atelier Reserve', format_type: 'Solid', sku: 'VA-SSSB-20G', mrp_inr: 1099, selling_price_inr: 949, stock_qty: 16, is_default: false },
    ],
  },
  // 6 Roll-On Perfumes
  {
    name: 'VAUREL AURA Pure White Musk Roll-On',
    slug: 'vaurel-aura-pure-white-musk-roll-on',
    subtitle: 'Alcohol-free botanical white musk & sandal oil roller with steel ball',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Musk',
    scent_family_slug: 'musk',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Clean Linen · Bergamot',
    heart_notes: 'White Lotus · Lily',
    base_notes: 'Pure White Musk · Sandalwood',
    longevity_rating: 9,
    sillage_rating: 6,
    is_featured: true,
    is_bestseller: true,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-PWRO-6ML', mrp_inr: 499, selling_price_inr: 399, stock_qty: 34, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-PWRO-10ML', mrp_inr: 599, selling_price_inr: 499, stock_qty: 30, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-PWRO-12ML', mrp_inr: 699, selling_price_inr: 599, stock_qty: 22, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Oud Royal Attar Roll-On',
    slug: 'vaurel-aura-oud-royal-roll-on',
    subtitle: 'Aged Assam agarwood, smoked saffron & velvet amber roller oil',
    category: 'Men',
    category_slug: 'men',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Oud',
    scent_family_slug: 'oud',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Kashmiri Saffron · Clove',
    heart_notes: 'Assam Agarwood · Patchouli',
    base_notes: 'Dark Amber · Smoked Cedar',
    longevity_rating: 10,
    sillage_rating: 8,
    is_featured: true,
    is_bestseller: true,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-ORRO-6ML', mrp_inr: 549, selling_price_inr: 449, stock_qty: 30, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-ORRO-10ML', mrp_inr: 699, selling_price_inr: 549, stock_qty: 26, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-ORRO-12ML', mrp_inr: 799, selling_price_inr: 649, stock_qty: 18, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Blooming Rose Roll-On',
    slug: 'vaurel-aura-blooming-rose-roll-on',
    subtitle: 'Dewy pink Damask rose, mandarin & silky peony pulse-point roller oil',
    category: 'Women',
    category_slug: 'women',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Bloom',
    scent_family_slug: 'bloom',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Mandarin Zest · Pink Berry',
    heart_notes: 'Damask Rose · Silk Peony',
    base_notes: 'Soft Musk · White Amber',
    longevity_rating: 8,
    sillage_rating: 6,
    is_featured: true,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-BRRO-6ML', mrp_inr: 499, selling_price_inr: 399, stock_qty: 30, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-BRRO-10ML', mrp_inr: 599, selling_price_inr: 499, stock_qty: 28, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-BRRO-12ML', mrp_inr: 699, selling_price_inr: 599, stock_qty: 20, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Golden Saffron Roll-On',
    slug: 'vaurel-aura-golden-saffron-roll-on',
    subtitle: 'Radiant saffron gold, honey amber & creamy sandalwood oil roller',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Gold',
    scent_family_slug: 'gold',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Kashmiri Saffron · Pink Pepper',
    heart_notes: 'Wildflower Honey · Jasmine',
    base_notes: 'Vanilla Bean · Golden Amber',
    longevity_rating: 9,
    sillage_rating: 7,
    is_featured: false,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-GSRO-6ML', mrp_inr: 499, selling_price_inr: 399, stock_qty: 28, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-GSRO-10ML', mrp_inr: 599, selling_price_inr: 499, stock_qty: 24, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-GSRO-12ML', mrp_inr: 699, selling_price_inr: 599, stock_qty: 18, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Ocean Breeze Roll-On',
    slug: 'vaurel-aura-ocean-breeze-roll-on',
    subtitle: 'Crisp Malpe coastal sea mist, crushed mint & citrus zest roller oil',
    category: 'Unisex',
    category_slug: 'unisex',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Fresh',
    scent_family_slug: 'fresh',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Calabrian Lemon · Crushed Mint',
    heart_notes: 'Coastal Sea Mist · Sage',
    base_notes: 'White Cedar · Sheer Musk',
    longevity_rating: 8,
    sillage_rating: 6,
    is_featured: false,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-OBRO-6ML', mrp_inr: 499, selling_price_inr: 399, stock_qty: 32, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-OBRO-10ML', mrp_inr: 599, selling_price_inr: 499, stock_qty: 26, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-OBRO-12ML', mrp_inr: 699, selling_price_inr: 599, stock_qty: 18, is_default: false },
    ],
  },
  {
    name: 'VAUREL AURA Spiced Sandal Roll-On',
    slug: 'vaurel-aura-spiced-sandal-roll-on',
    subtitle: 'Creamy Mysore sandalwood, warm cinnamon & toasted tonka bean roller oil',
    category: 'New Launches',
    category_slug: 'new-launches',
    subcategory: 'Concentrated Oil Roll-Ons',
    scentFamily: 'Aura',
    scent_family_slug: 'aura',
    format: 'Roll-On Perfume',
    fragrance_type: 'Roll-On',
    top_notes: 'Ceylon Cinnamon · Bergamot',
    heart_notes: 'Mysore Sandalwood · Heliotrope',
    base_notes: 'Roasted Tonka · Resin Amber',
    longevity_rating: 9,
    sillage_rating: 7,
    is_featured: true,
    is_bestseller: false,
    is_limited_edition: false,
    default_size: '10ml',
    variants: [
      { size_label: '6ml', label: '6 ml Pocket Roller', format_type: 'Roll-On', sku: 'VA-SSRO-6ML', mrp_inr: 549, selling_price_inr: 449, stock_qty: 26, is_default: false },
      { size_label: '10ml', label: '10 ml Classic Roller', format_type: 'Roll-On', sku: 'VA-SSRO-10ML', mrp_inr: 699, selling_price_inr: 549, stock_qty: 22, is_default: true },
      { size_label: '12ml', label: '12 ml Atelier Roller', format_type: 'Roll-On', sku: 'VA-SSRO-12ML', mrp_inr: 799, selling_price_inr: 649, stock_qty: 16, is_default: false },
    ],
  },
];

async function main() {
  const { CATALOG_PRODUCTS: rawCatalog } = await import(pathToFileURL(PRODUCTS_PATH).href);
  const existingSlugs = new Set(rawCatalog.map((p) => p.slug));
  const CATALOG_PRODUCTS = [
    ...rawCatalog,
    ...EXPANSION_PRODUCTS.filter((p) => !existingSlugs.has(p.slug)).map((p, i) => ({
      index: rawCatalog.length + i + 1,
      ...p,
    })),
  ];
  console.log(`Loaded ${CATALOG_PRODUCTS.length} products from src/data/products.js`);

  fs.mkdirSync(SOURCE_PHOTOS_DIR, { recursive: true });
  const comboSet = new Set();

  for (const p of CATALOG_PRODUCTS) {
    const srcTarget = path.join(SOURCE_PHOTOS_DIR, `${p.slug}.jpg`);
    if (!fs.existsSync(srcTarget)) {
      const candidates = [
        p.image ? path.join(ROOT, 'public', p.image.replace(/^\//, '')) : null,
        path.join(PUBLIC_PRODUCTS_DIR, `${p.slug}-${p.default_size}.jpg`),
      ].filter(Boolean);

      const found = candidates.find((c) => fs.existsSync(c));
      if (!found) {
        throw new Error(`Missing source photo for ${p.slug}.`);
      }
      fs.copyFileSync(found, srcTarget);
    }
  }

  const manifestEntries = [];
  const docTableLines = [];

  const updatedProducts = CATALOG_PRODUCTS.map((p, idx) => {
    const shape = UNIQUE_BOTTLE_SHAPES[idx];
    const cap = UNIQUE_CAPS[idx];
    const liquid = UNIQUE_LIQUIDS[idx];
    const material = UNIQUE_MATERIALS[idx];
    const comboKey = `${shape}|${cap}|${liquid}|${material}`;
    if (comboSet.has(comboKey)) {
      throw new Error(`Duplicate bottle combination at index ${idx}: ${comboKey}`);
    }
    comboSet.add(comboKey);

    const theme = classifyTheme(p);
    const shortDisplayName = p.name
      .replace(/^VAUREL AURA\s+/i, '')
      .replace(/\s+Eau de Parfum$/i, '')
      .replace(/\s+Eau de Toilette$/i, '')
      .trim();

    const formatFull =
      p.format === 'EDP'
        ? 'Eau de Parfum'
        : p.format === 'EDT'
          ? 'Eau de Toilette'
          : p.format || p.fragrance_type || 'Eau de Parfum';

    const imagesBySize = {};
    const sizeSpecs = {};
    const variants = p.variants || [];

    for (const v of variants) {
      const sz = v.size_label;
      const meta = SIZE_META[sz] || {
        flOz: sz,
        vesselType: 'Glass Spray Bottle',
        scalePct: 70,
        frameRole: 'Standing upright centered on studio pedestal',
        labelScale: 'Proportional luxury serif label',
      };
      const scaleWord =
        sz === '10ml' || sz === '2ml' || sz === '6ml'
          ? 'mini'
          : sz === '12ml'
            ? 'small'
            : sz === '50ml' || sz === '3x10ml'
              ? 'medium'
              : 'large';

      const imgPath = `/images/products/${p.slug}-${sz}.jpg`;
      imagesBySize[sz] = imgPath;

      const volumeLine = `${sz} e ${meta.flOz}`;
      const prompt = `Commercial luxury perfume product photograph of a standing ${shape} ${material} bottle with ${liquid} fragrance liquid and ${cap} on a realistic ${theme.stand} surface, soft natural window lighting from the side, realistic glass reflections and soft shadow, clean softly blurred studio background (${theme.background}) with subtle ${theme.props} beside the bottle and never covering the label, full bottle visible upright from base to cap with zero cropping, 4:5 vertical framing. Front label (${theme.labelFinish}) clearly reads: VAUREL AURA logo and brand name, "${p.name}", "${formatFull}", "${volumeLine}", and tagline "WEAR YOUR AURA" with font size proportional to a ${scaleWord} bottle (${meta.vesselType}; ${meta.frameRole}). Photorealistic editorial photography, not 2D or 3D CGI.`;

      sizeSpecs[sz] = {
        sizeLabel: sz,
        flOz: meta.flOz,
        vesselType: meta.vesselType,
        scalePct: meta.scalePct,
        labelLines: [
          'VAUREL AURA',
          shortDisplayName,
          formatFull,
          volumeLine,
          'WEAR YOUR AURA',
        ],
        imageFile: imgPath,
        prompt,
      };
    }

    const defaultSz =
      p.default_size ||
      (variants.find((v) => v.is_default) || variants[0])?.size_label ||
      '50ml';
    const primaryImg =
      imagesBySize[defaultSz] || Object.values(imagesBySize)[0];

    const bottleSpec = {
      bottleShape: shape,
      capStyle: cap,
      liquidColor: liquid,
      bottleMaterial: material,
      stand: theme.stand,
      standCode: theme.standCode,
      backgroundTheme: theme.key,
      background: theme.background,
      bgHex: theme.bgHex,
      blurHex: theme.blurHex,
      props: theme.props,
      lighting: theme.lighting,
      labelDetails: {
        brand: 'VAUREL AURA',
        productName: p.name,
        format: formatFull,
        tagline: 'WEAR YOUR AURA',
        sizes: Object.fromEntries(
          Object.entries(sizeSpecs).map(([szKey, szVal]) => [
            szKey,
            {
              volume: `${szKey} e ${szVal.flOz}`,
              vesselType: szVal.vesselType,
              labelScalePct: szVal.scalePct,
              imageFile: szVal.imageFile,
            },
          ])
        ),
      },
    };

    const photoSpecs = {
      presentation: 'Same Studio Stage · Single Clean Upright Photograph per Size',
      bottleShape: shape,
      capStyle: cap,
      liquidColor: liquid,
      bottleMaterial: material,
      stand: theme.stand,
      standCode: theme.standCode,
      backgroundTheme: theme.key,
      background: theme.background,
      bgHex: theme.bgHex,
      blurHex: theme.blurHex,
      props: theme.props,
      lighting: theme.lighting,
      sizes: sizeSpecs,
    };

    manifestEntries.push({
      index: idx + 1,
      slug: p.slug,
      name: p.name,
      category: p.category,
      scentFamily: p.scentFamily,
      format: p.format,
      photoSpecs,
    });

    docTableLines.push(
      ` * ${String(idx + 1).padStart(2, '0')}. ${p.name} [${p.slug}] | Shape: ${shape} | Cap: ${cap} | Liquid: ${liquid} | Material: ${material} | Stand: ${theme.stand}`
    );

    const { rating, reviewCount, ...cleanBase } = p;
    const defaultPrompt =
      (sizeSpecs[defaultSz] && sizeSpecs[defaultSz].prompt) ||
      Object.values(sizeSpecs)[0]?.prompt ||
      p.photoPrompt;
    const shortLine = String(cleanBase.subtitle || cleanBase.description || '').split('.')[0].trim();
    const conciseDesc = shortLine
      ? `${shortLine} · ${formatFull} · HSN ${cleanBase.hsn_code || '3303'}.`
      : `${formatFull} · Crafted in Udupi, Karnataka.`;

    const variantsWithImages = (cleanBase.variants || []).map((v) => ({
      ...v,
      image: imagesBySize[v.size_label] || primaryImg,
    }));

    return {
      ...cleanBase,
      description: conciseDesc,
      variants: variantsWithImages,
      photoPrompt: defaultPrompt,
      image_url: primaryImg,
      image: primaryImg,
      images: imagesBySize,
      imageAlt: `${p.name} (${formatFull}, ${defaultSz}) — WEAR YOUR AURA`,
      bottleSpec,
      photoSpecs,
    };
  });

  const fileHeader = `/**
 * VAUREL AURA ("WEAR YOUR AURA") — Complete ${updatedProducts.length}-Product Consolidated Catalog
 * Migrated from D:\\AUDORA (read-only reference) with aligned single-shot-per-variant framing.
 * Every product has its own unique Bottle Shape + Cap + Liquid + Material + Stand + Size-Mapped Studio Photo.
 *
 * UNIQUE BOTTLE MAPPING (1-${updatedProducts.length}):
${docTableLines.join('\n')}
 */
export const CATALOG_PRODUCTS = ${JSON.stringify(updatedProducts, null, 2)};\n`;

  fs.writeFileSync(PRODUCTS_PATH, fileHeader, 'utf8');
  console.log(`Updated ${PRODUCTS_PATH} (${updatedProducts.length} products, clean single image per size).`);

  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify(
      {
        brand: 'VAUREL AURA',
        tagline: 'WEAR YOUR AURA',
        totalProducts: manifestEntries.length,
        totalVariants: manifestEntries.reduce((s, e) => s + Object.keys(e.photoSpecs.sizes).length, 0),
        totalImages: manifestEntries.reduce((s, e) => s + Object.keys(e.photoSpecs.sizes).length, 0),
        products: manifestEntries,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(`Wrote ${MANIFEST_PATH}`);

  // Update supabase/seed_products.sql (1 clean image row per variant size)
  const sqlEsc = (val) => `'${String(val ?? '').replace(/'/g, "''")}'`;
  const sqlBlocks = updatedProducts.map((p, idx) => {
    const catSlug = p.category_slug || 'unisex';
    const sfSlug = p.scent_family_slug || 'aura';
    const defSize = p.default_size || '50ml';

    const imgRows = p.variants.map((v, vIdx) => {
      const url = p.images[v.size_label];
      const isDefVar = v.size_label === defSize || Boolean(v.is_default);
      return `    (v_prod_id, ${sqlEsc(url)}, ${sqlEsc(`${p.name} ${v.size_label}`)}, ${isDefVar ? 'TRUE' : 'FALSE'}, ${vIdx})`;
    });

    const varBlocks = p.variants.map((v) => `  INSERT INTO public.product_variants (
    product_id, size_label, format_type, sku, mrp_inr, selling_price_inr, stock_qty, low_stock_threshold, is_default, is_active
  ) VALUES (
    v_prod_id, ${sqlEsc(v.size_label)}, ${sqlEsc(v.format_type || 'Spray')}, ${sqlEsc(v.sku)}, ${Number(v.mrp_inr)}, ${Number(v.selling_price_inr)}, ${Number(v.stock_qty || 20)}, 10, ${v.is_default ? 'TRUE' : 'FALSE'}, TRUE
  )
  ON CONFLICT (sku) DO UPDATE SET
    mrp_inr = EXCLUDED.mrp_inr, selling_price_inr = EXCLUDED.selling_price_inr,
    stock_qty = EXCLUDED.stock_qty, is_default = EXCLUDED.is_default, is_active = TRUE;`);

    return `  -- ${idx + 1}. ${p.name}
  SELECT id INTO v_cat_id FROM public.categories WHERE slug = ${sqlEsc(catSlug)} LIMIT 1;
  SELECT id INTO v_sf_id FROM public.scent_families WHERE slug = ${sqlEsc(sfSlug)} LIMIT 1;

  INSERT INTO public.products (
    name, slug, subtitle, description, category_id, scent_family_id,
    fragrance_type, top_notes, heart_notes, base_notes,
    longevity_rating, sillage_rating, hsn_code,
    is_featured, is_bestseller, is_limited_edition, limited_stock_cap, status
  ) VALUES (
    ${sqlEsc(p.name)}, ${sqlEsc(p.slug)}, ${sqlEsc(p.subtitle)}, ${sqlEsc(p.description)}, v_cat_id, v_sf_id,
    ${sqlEsc(p.fragrance_type || 'EDP')}, ${sqlEsc(p.top_notes)}, ${sqlEsc(p.heart_notes)}, ${sqlEsc(p.base_notes)},
    ${Number(p.longevity_rating || 9)}, ${Number(p.sillage_rating || 7)}, '3303',
    ${p.is_featured ? 'TRUE' : 'FALSE'}, ${p.is_bestseller ? 'TRUE' : 'FALSE'}, ${p.is_limited_edition ? 'TRUE' : 'FALSE'}, ${p.limited_stock_cap ? Number(p.limited_stock_cap) : 'NULL'}, 'active'
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name, subtitle = EXCLUDED.subtitle, description = EXCLUDED.description,
    category_id = EXCLUDED.category_id, scent_family_id = EXCLUDED.scent_family_id,
    fragrance_type = EXCLUDED.fragrance_type, top_notes = EXCLUDED.top_notes,
    heart_notes = EXCLUDED.heart_notes, base_notes = EXCLUDED.base_notes,
    longevity_rating = EXCLUDED.longevity_rating, sillage_rating = EXCLUDED.sillage_rating,
    is_featured = EXCLUDED.is_featured, is_bestseller = EXCLUDED.is_bestseller,
    is_limited_edition = EXCLUDED.is_limited_edition, limited_stock_cap = EXCLUDED.limited_stock_cap,
    status = 'active'
  RETURNING id INTO v_prod_id;

  DELETE FROM public.product_images WHERE product_id = v_prod_id;
  INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
${imgRows.join(',\n')};
${varBlocks.join('\n')}`;
  });

  const activeSlugsSql = updatedProducts.map((p) => sqlEsc(p.slug)).join(', ');
  const seedSql = `-- ============================================================================
-- VAUREL AURA ("WEAR YOUR AURA") — ${updatedProducts.length}-PRODUCT CONSOLIDATED CATALOG SEED
-- Migrated from D:\\AUDORA with full VAUREL AURA branding & 1 clean image per variant size.
-- Idempotent: safe to re-run in Supabase SQL Editor after database_setup.sql.
-- ============================================================================

ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS product_variants_size_label_check;
ALTER TABLE public.product_variants ADD CONSTRAINT product_variants_size_label_check
  CHECK (size_label IN ('2ml', '5x2ml', '6x2ml', '6ml', '10ml', '12ml', '10g', '15g', '20g', '30ml', '50ml', '100ml', '200ml', '3x10ml', '2x50ml', '5x10ml'));

DO $$
DECLARE
  v_prod_id UUID;
  v_cat_id UUID;
  v_sf_id UUID;
BEGIN
${sqlBlocks.join('\n\n')}

  -- Archive legacy broken/un-imaged duplicate seed rows without custom uploaded Storage photos
  UPDATE public.products p
  SET status = 'archived'
  WHERE p.slug NOT IN (${activeSlugsSql})
    AND NOT EXISTS (
      SELECT 1 FROM public.product_images pi
      WHERE pi.product_id = p.id AND pi.image_url LIKE 'https://%'
    );

  -- Deactivate any legacy 30ml variants
  UPDATE public.product_variants
  SET is_active = FALSE
  WHERE lower(size_label) = '30ml';
END $$;
`;

  fs.writeFileSync(SEED_SQL_PATH, seedSql, 'utf8');
  console.log(`Updated ${SEED_SQL_PATH} with 1 clean studio image per variant.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
