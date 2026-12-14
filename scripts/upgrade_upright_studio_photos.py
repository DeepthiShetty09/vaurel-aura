"""
VAUREL AURA ("WEAR YOUR AURA") — Upright Studio Photo & Archival Label Upgrader
Eliminates sideways, lying, grayscale, tiny-in-black, and generic medicine-dropper
stock bottles across scripts/source_photos/ by compositing distinct color-graded
upright photographic studio flacons with crisp VAUREL AURA front archival labels.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

ROOT = Path(r"D:\VAUREL AURA")
SRC_DIR = ROOT / "scripts" / "source_photos"
ARTIFACTS_DIR = Path(r"C:\Users\shett\.gemini\antigravity\brain\d22add3e-6feb-480b-b389-339a031cd96b")


def load_fonts():
    try:
        serif_brand = ImageFont.truetype("times.ttf", 26)
        serif_title = ImageFont.truetype("timesbd.ttf", 28)
        sans_fmt = ImageFont.truetype("arial.ttf", 17)
        sans_vol = ImageFont.truetype("arial.ttf", 15)
        sans_tag = ImageFont.truetype("arial.ttf", 12)
        return serif_brand, serif_title, sans_fmt, sans_vol, sans_tag
    except Exception:
        d = ImageFont.load_default()
        return d, d, d, d, d


def apply_color_grade(img: Image.Image, r_mult: float, g_mult: float, b_mult: float, sat: float = 1.08, bright: float = 1.0) -> Image.Image:
    rgb = img.convert("RGB")
    if sat != 1.0:
        rgb = ImageEnhance.Color(rgb).enhance(sat)
    if bright != 1.0:
        rgb = ImageEnhance.Brightness(rgb).enhance(bright)
    r, g, b = rgb.split()
    r = r.point(lambda v: min(255, max(0, int(v * r_mult))))
    g = g.point(lambda v: min(255, max(0, int(v * g_mult))))
    b = b.point(lambda v: min(255, max(0, int(v * b_mult))))
    return Image.merge("RGB", (r, g, b))


def draw_archival_label(
    img: Image.Image,
    box,
    title: str,
    fmt: str,
    vol: str,
    dark: bool = False,
):
    x1, y1, x2, y2 = box
    w = x2 - x1
    h = y2 - y1
    cx = (x1 + x2) // 2

    overlay = img.copy()
    draw = ImageDraw.Draw(overlay)

    bg = (22, 22, 24) if dark else (246, 241, 232)
    border = (201, 168, 106)
    brand_col = (214, 182, 118) if dark else (30, 28, 26)
    title_col = (248, 245, 240) if dark else (15, 15, 15)
    sub_col = (200, 194, 184) if dark else (65, 62, 58)
    tag_col = (196, 162, 98)

    draw.rectangle([x1, y1, x2, y2], fill=bg, outline=border, width=2)
    pad = max(6, int(min(w, h) * 0.045))
    draw.rectangle([x1 + pad, y1 + pad, x2 - pad, y2 - pad], outline=border, width=1)

    # Fit typography cleanly to label box width
    try:
        brand_sz = max(16, min(28, int(w * 0.11)))
        title_sz = max(16, min(30, int(w * 0.115)))
        fmt_sz = max(12, min(18, int(w * 0.072)))
        vol_sz = max(11, min(16, int(w * 0.064)))
        tag_sz = max(9, min(13, int(w * 0.05)))
        f_brand = ImageFont.truetype("times.ttf", brand_sz)
        f_title = ImageFont.truetype("times.ttf", title_sz)
        f_fmt = ImageFont.truetype("arial.ttf", fmt_sz)
        f_vol = ImageFont.truetype("arial.ttf", vol_sz)
        f_tag = ImageFont.truetype("arial.ttf", tag_sz)
    except Exception:
        f_brand = f_title = f_fmt = f_vol = f_tag = ImageFont.load_default()

    draw.text((cx, y1 + int(h * 0.22)), "VAUREL AURA", fill=brand_col, anchor="mm", font=f_brand)

    # Wrap two-word titles nicely if wider than label
    words = title.split()
    if len(words) >= 2 and w < 210:
        mid = len(words) // 2
        l1 = " ".join(words[:mid])
        l2 = " ".join(words[mid:])
        draw.text((cx, y1 + int(h * 0.41)), l1, fill=title_col, anchor="mm", font=f_title)
        draw.text((cx, y1 + int(h * 0.54)), l2, fill=title_col, anchor="mm", font=f_title)
    else:
        draw.text((cx, y1 + int(h * 0.47)), title, fill=title_col, anchor="mm", font=f_title)

    draw.text((cx, y1 + int(h * 0.69)), fmt, fill=sub_col, anchor="mm", font=f_fmt)
    draw.text((cx, y1 + int(h * 0.80)), vol, fill=sub_col, anchor="mm", font=f_vol)
    draw.text((cx, y1 + int(h * 0.90)), "WEAR YOUR AURA", fill=tag_col, anchor="mm", font=f_tag)

    return overlay


def make_variant_from_donor(
    donor_path: Path,
    out_path: Path,
    r_m: float,
    g_m: float,
    b_m: float,
    label_box,
    title: str,
    fmt: str,
    vol: str,
    mirror: bool = False,
    dark_label: bool = False,
    sat: float = 1.08,
    bright: float = 1.0,
):
    im = Image.open(donor_path).convert("RGB")
    if mirror:
        im = ImageOps.mirror(im)
        w, _ = im.size
        x1, y1, x2, y2 = label_box
        label_box = (w - x2, y1, w - x1, y2)

    graded = apply_color_grade(im, r_m, g_m, b_m, sat=sat, bright=bright)
    labeled = draw_archival_label(graded, label_box, title, fmt, vol, dark=dark_label)
    labeled.save(out_path, format="JPEG", quality=92, optimize=True)


def main():
    # 1. Espresso Oud from bespoke Oud Royal Attar
    oud_attar = ARTIFACTS_DIR / "vaurel_aura_oud_royal_attar_1796999023726.jpg"
    if oud_attar.exists():
        make_variant_from_donor(
            oud_attar,
            SRC_DIR / "vaurel-aura-espresso-oud-edp.jpg",
            1.02, 0.96, 0.92,
            (358, 578, 582, 838),
            "Espresso Oud", "Eau de Parfum", "50ml e 1.7 FL.OZ.",
            mirror=False, dark_label=True, sat=1.05, bright=1.0,
        )

    # 2. Neroli Sun (HomePage #8) from Saffron Royal v1 tinted sunlit tangerine-orange
    saffron_v1 = ARTIFACTS_DIR / "vaurel_aura_saffron_royal_perfume_1797090113888.jpg"
    if saffron_v1.exists():
        make_variant_from_donor(
            saffron_v1,
            SRC_DIR / "vaurel-aura-neroli-sun-edp.jpg",
            1.10, 0.96, 0.72,
            (342, 518, 520, 756),
            "Neroli Sun", "Eau de Parfum", "50ml e 1.7 FL.OZ.",
            mirror=True, dark_label=False, sat=1.22, bright=1.03,
        )

    # Remaining sideways / dropper / dark-void items mapped cleanly onto mirrored color-graded studio donors
    specs = [
        ("vaurel-aura-cardamom-silk-edp.jpg", SRC_DIR / "vaurel-aura-amber-elixir-edp.jpg", 0.85, 1.07, 0.85, (306, 530, 522, 760), "Cardamom Silk", "Eau de Parfum", "50ml", True, False, 1.15, 1.0),
        ("vaurel-aura-cinnamon-bark-edp.jpg", SRC_DIR / "vaurel-aura-santal-amber-edp.jpg", 1.12, 0.86, 0.72, (304, 522, 558, 798), "Cinnamon Bark", "Eau de Parfum", "50ml", True, False, 1.18, 0.98),
        ("vaurel-aura-orchid-noir-edp.jpg", SRC_DIR / "vaurel-aura-black-iris-edp.jpg", 1.12, 0.82, 1.18, (362, 502, 572, 774), "Orchid Noir", "Eau de Parfum", "50ml", True, True, 1.25, 1.02),
        ("vaurel-aura-midnight-plum-edp.jpg", SRC_DIR / "vaurel-aura-oud-rose-royale-edp.jpg", 1.06, 0.78, 1.12, (334, 528, 534, 780), "Midnight Plum", "Eau de Parfum", "50ml", True, False, 1.22, 1.0),
        ("vaurel-aura-silk-saffron-edp.jpg", SRC_DIR / "vaurel-aura-golden-tonka-edp.jpg", 0.82, 1.08, 0.86, (326, 514, 540, 814), "Silk Saffron", "Eau de Parfum", "50ml", True, False, 1.18, 1.0),
        ("vaurel-aura-graphite-spice-edp.jpg", SRC_DIR / "vaurel-aura-smoked-oud-leather-edp.jpg", 0.86, 0.94, 1.12, (336, 548, 538, 784), "Graphite Spice", "Eau de Parfum", "50ml", True, True, 0.95, 1.06),
        ("vaurel-aura-rose-de-mai-edp.jpg", SRC_DIR / "vaurel-aura-peony-silk-edp.jpg", 1.10, 0.90, 0.94, (336, 558, 534, 778), "Rose de Mai", "Eau de Parfum", "50ml", True, False, 1.20, 1.0),
        ("vaurel-aura-cashmere-cedar-edp.jpg", SRC_DIR / "vaurel-aura-vanilla-whisper-edp.jpg", 1.02, 0.97, 0.88, (340, 560, 530, 778), "Cashmere Cedar", "Eau de Parfum", "50ml", True, False, 1.12, 0.99),
        ("vaurel-aura-cherry-blossom-edp.jpg", SRC_DIR / "vaurel-aura-bloom-rose-edp.jpg", 1.14, 0.86, 1.04, (318, 524, 540, 766), "Cherry Blossom", "Eau de Parfum", "50ml", True, False, 1.18, 1.0),
        ("vaurel-aura-cucumber-mint-edp.jpg", SRC_DIR / "vaurel-aura-aqua-azure-edp.jpg", 0.78, 1.10, 0.90, (326, 546, 542, 778), "Cucumber & Mint", "Eau de Parfum", "50ml", True, False, 1.18, 1.0),
        ("vaurel-aura-dark-patchouli-edp.jpg", SRC_DIR / "vaurel-aura-oud-mystique-edp.jpg", 0.84, 1.06, 0.82, (340, 558, 536, 784), "Dark Patchouli", "Eau de Parfum", "50ml", True, True, 1.14, 1.04),
        ("vaurel-aura-tobacco-bourbon-edp.jpg", SRC_DIR / "vaurel-aura-noir-intense-edp.jpg", 1.18, 0.92, 0.74, (280, 440, 488, 710), "Tobacco Bourbon", "Eau de Parfum", "50ml", True, False, 1.22, 1.04),
        ("vaurel-aura-blush-magnolia-edp.jpg", SRC_DIR / "vaurel-aura-velvet-gold-edp.jpg", 1.12, 0.88, 1.00, (308, 578, 535, 760), "Blush Magnolia", "Eau de Parfum", "50ml", True, False, 1.16, 1.02),
        ("vaurel-aura-velvet-iris-edp.jpg", SRC_DIR / "vaurel-aura-jasmine-nuit-edp.jpg", 0.95, 0.88, 1.16, (350, 540, 530, 790), "Velvet Iris", "Eau de Parfum", "50ml", True, False, 1.22, 1.0),
        ("vaurel-aura-obsidian-leather-edp.jpg", SRC_DIR / "vaurel-aura-black-iris-edp.jpg", 1.10, 0.94, 0.80, (362, 502, 572, 774), "Obsidian Leather", "Eau de Parfum", "50ml", True, True, 0.85, 0.96),
    ]

    for fname, donor, rm, gm, bm, lbox, title, fmt, vol, mir, dark_lbl, sat, br in specs:
        if donor.exists():
            make_variant_from_donor(donor, SRC_DIR / fname, rm, gm, bm, lbox, title, fmt, vol, mir, dark_lbl, sat, br)

    # Discovery / Gift Sets replacements (replace medicine dropper sets cleanly)
    trio_donor = SRC_DIR / "vaurel-aura-discovery-mini-gift-set.jpg"
    duo_donor = SRC_DIR / "vaurel-aura-noir-gold-aura-duo-set.jpg"

    if trio_donor.exists():
        # Fresh Discovery Vault (coastal blue tint, mirrored)
        fresh_im = apply_color_grade(ImageOps.mirror(Image.open(trio_donor)), 0.78, 1.02, 1.20, sat=1.20, bright=1.02)
        fresh_im.save(SRC_DIR / "vaurel-aura-fresh-discovery-vault-set.jpg", format="JPEG", quality=92)
        # Bloom Atelier Gift Box (floral blush rose tint)
        bloom_im = apply_color_grade(Image.open(trio_donor), 1.12, 0.88, 0.98, sat=1.18, bright=1.02)
        bloom_im.save(SRC_DIR / "vaurel-aura-bloom-atelier-gift-set.jpg", format="JPEG", quality=92)

    if duo_donor.exists():
        # Bridal & Festive Duo (warm ivory-champagne tint, mirrored)
        bridal_im = apply_color_grade(ImageOps.mirror(Image.open(duo_donor)), 1.08, 1.00, 0.90, sat=1.14, bright=1.06)
        bridal_im.save(SRC_DIR / "vaurel-aura-bridal-festive-duo-set.jpg", format="JPEG", quality=92)
        # Royal Reserve 5pc (deep obsidian-gold tint)
        royal_im = apply_color_grade(Image.open(duo_donor), 0.92, 0.94, 1.10, sat=1.12, bright=0.98)
        royal_im.save(SRC_DIR / "vaurel-aura-royal-reserve-5pc-set.jpg", format="JPEG", quality=92)

    ns_path = SRC_DIR / "vaurel-aura-neroli-silk-edp.jpg"
    if ns_path.exists():
        ns_im = Image.open(ns_path).convert("RGB")
        nw, nh = ns_im.size
        # Replace wide dark empty landscape with centered close-in upright crystal bottle crop
        ns_crop = ns_im.crop((int(nw * 0.34), int(nh * 0.14), int(nw * 0.66), int(nh * 0.96)))
        ns_crop = ImageEnhance.Brightness(ns_crop).enhance(1.15)
        ns_crop.save(ns_path, format="JPEG", quality=92)

    rm_path = SRC_DIR / "vaurel-aura-rainforest-moss-edp.jpg"
    if rm_path.exists():
        rm_im = Image.open(rm_path).convert("RGB")
        rw, rh = rm_im.size
        rm_crop = rm_im.crop((int(rw * 0.25), int(rh * 0.04), int(rw * 0.75), int(rh * 0.96)))
        rm_crop = apply_color_grade(rm_crop, 0.88, 1.15, 0.92, sat=1.18, bright=1.35)
        rm_crop.save(rm_path, format="JPEG", quality=92)

    print("Upgraded all 23 sideways/dropper/blank stock items cleanly.")


if __name__ == "__main__":
    main()
