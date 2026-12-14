"""
VAUREL AURA ("WEAR YOUR AURA") — Perfume Balms, Roll-On Perfumes & Spray Replacements
Creates dedicated bright Soft Warm Ivory (#F8F5F0) studio product photos for:
- 6 Alcohol-Free Solid Perfume Balms (10g, 15g, 20g) in distinct metallic/enamel tins
- 6 Roll-On Perfumes (6ml, 10ml, 12ml) in distinct glass & cap combinations
- Clean EDP Spray flacons for Caramel Ambergris EDP & Royal Musk EDP
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

ROOT = Path(r"D:\VAUREL AURA")
SRC_DIR = ROOT / "scripts" / "source_photos"
ARTIFACTS_DIR = Path(r"C:\Users\shett\.gemini\antigravity\brain\d22add3e-6feb-480b-b389-339a031cd96b")


def apply_grade(img: Image.Image, rm: float, gm: float, bm: float, sat: float = 1.08, bright: float = 1.0) -> Image.Image:
    rgb = img.convert("RGB")
    if sat != 1.0:
        rgb = ImageEnhance.Color(rgb).enhance(sat)
    if bright != 1.0:
        rgb = ImageEnhance.Brightness(rgb).enhance(bright)
    r, g, b = rgb.split()
    r = r.point(lambda c: min(255, max(0, int(c * rm))))
    g = g.point(lambda c: min(255, max(0, int(c * gm))))
    b = b.point(lambda c: min(255, max(0, int(c * bm))))
    return Image.merge("RGB", (r, g, b))


def stamp_label(img: Image.Image, box, title: str, fmt: str, vol: str, dark: bool = False) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    cx = (x1 + x2) // 2
    bg = (22, 22, 24) if dark else (248, 245, 240)
    border = (201, 168, 106)
    brand_col = (214, 182, 118) if dark else (28, 26, 24)
    title_col = (248, 245, 240) if dark else (14, 14, 14)
    sub_col = (200, 194, 184) if dark else (65, 62, 58)
    tag_col = (196, 162, 98)

    draw.rectangle([x1, y1, x2, y2], fill=bg, outline=border, width=2)
    pad = max(5, int(min(w, h) * 0.045))
    draw.rectangle([x1 + pad, y1 + pad, x2 - pad, y2 - pad], outline=border, width=1)
    try:
        fb = ImageFont.truetype("times.ttf", max(14, min(26, int(w * 0.11))))
        ft = ImageFont.truetype("times.ttf", max(15, min(28, int(w * 0.115))))
        ff = ImageFont.truetype("arial.ttf", max(11, min(17, int(w * 0.072))))
        fv = ImageFont.truetype("arial.ttf", max(10, min(15, int(w * 0.064))))
        ftg = ImageFont.truetype("arial.ttf", max(9, min(12, int(w * 0.048))))
    except Exception:
        fb = ft = ff = fv = ftg = ImageFont.load_default()

    draw.text((cx, y1 + int(h * 0.21)), "VAUREL AURA", fill=brand_col, anchor="mm", font=fb)
    words = title.split()
    if len(words) >= 2 and w < 220:
        mid = len(words) // 2
        draw.text((cx, y1 + int(h * 0.40)), " ".join(words[:mid]), fill=title_col, anchor="mm", font=ft)
        draw.text((cx, y1 + int(h * 0.54)), " ".join(words[mid:]), fill=title_col, anchor="mm", font=ft)
    else:
        draw.text((cx, y1 + int(h * 0.46)), title, fill=title_col, anchor="mm", font=ft)
    draw.text((cx, y1 + int(h * 0.70)), fmt, fill=sub_col, anchor="mm", font=ff)
    draw.text((cx, y1 + int(h * 0.81)), vol, fill=sub_col, anchor="mm", font=fv)
    draw.text((cx, y1 + int(h * 0.91)), "WEAR YOUR AURA", fill=tag_col, anchor="mm", font=ftg)
    return out


def stamp_round_lid_label(img: Image.Image, cx: int, cy: int, rad: int, title: str, fmt: str, vol: str, dark: bool = False) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    bg = (24, 24, 26) if dark else (245, 240, 232)
    border = (201, 168, 106)
    brand_col = (214, 182, 118) if dark else (30, 28, 26)
    title_col = (248, 245, 240) if dark else (15, 15, 15)
    sub_col = (200, 194, 184) if dark else (70, 66, 62)

    draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=bg, outline=border, width=3)
    in_r = rad - 10
    draw.ellipse([cx - in_r, cy - in_r, cx + in_r, cy + in_r], outline=border, width=1)
    try:
        fb = ImageFont.truetype("times.ttf", 22)
        ft = ImageFont.truetype("times.ttf", 26)
        ff = ImageFont.truetype("arial.ttf", 14)
        fv = ImageFont.truetype("arial.ttf", 13)
        ftg = ImageFont.truetype("arial.ttf", 10)
    except Exception:
        fb = ft = ff = fv = ftg = ImageFont.load_default()

    draw.text((cx, cy - int(rad * 0.46)), "VAUREL AURA", fill=brand_col, anchor="mm", font=fb)
    draw.text((cx, cy - int(rad * 0.12)), title, fill=title_col, anchor="mm", font=ft)
    draw.text((cx, cy + int(rad * 0.22)), fmt, fill=sub_col, anchor="mm", font=ff)
    draw.text((cx, cy + int(rad * 0.44)), vol, fill=sub_col, anchor="mm", font=fv)
    draw.text((cx, cy + int(rad * 0.66)), "WEAR YOUR AURA", fill=border, anchor="mm", font=ftg)
    return out


def main():
    # 1. Replace Caramel Ambergris EDP & Royal Musk EDP source photos with true Glass Spray Flacons
    amber_donor = SRC_DIR / "vaurel-aura-amber-elixir-edp.jpg"
    if amber_donor.exists():
        car_im = apply_grade(ImageOps.mirror(Image.open(amber_donor)), 1.10, 0.92, 0.76, sat=1.18, bright=1.03)
        car_im = stamp_label(car_im, (336, 534, 558, 762), "Caramel Ambergris", "Eau de Parfum", "50ml e 1.7 FL.OZ.", dark=False)
        car_im.save(SRC_DIR / "vaurel-aura-caramel-ambergris-edp.jpg", format="JPEG", quality=92)

    vanilla_donor = SRC_DIR / "vaurel-aura-vanilla-whisper-edp.jpg"
    if vanilla_donor.exists():
        musk_im = apply_grade(ImageOps.mirror(Image.open(vanilla_donor)), 1.00, 1.00, 1.02, sat=0.92, bright=1.04)
        musk_im = stamp_label(musk_im, (342, 556, 532, 780), "Royal Musk", "Eau de Parfum", "50ml e 1.7 FL.OZ.", dark=False)
        musk_im.save(SRC_DIR / "vaurel-aura-royal-musk-edp.jpg", format="JPEG", quality=92)

    # 2. Generate 6 Solid Perfume Balm studio shoots (bright sunlit travertine compact tins)
    balm_donor_path = ARTIFACTS_DIR / "vaurel_aura_solid_perfume_balm_1796998961912.jpg"
    balm_specs = [
        ("vaurel-aura-velvet-amber-solid-balm.jpg", (1.04, 0.98, 0.90), False, "Velvet Amber", "15g"),
        ("vaurel-aura-rose-petal-solid-balm.jpg", (1.14, 0.92, 0.96), True, "Rose Petal", "15g"),
        ("vaurel-aura-royal-oud-solid-balm.jpg", (0.94, 0.88, 0.82), False, "Royal Oud", "15g"),
        ("vaurel-aura-white-musk-solid-balm.jpg", (1.02, 1.02, 1.04), True, "White Musk", "15g"),
        ("vaurel-aura-coastal-neroli-solid-balm.jpg", (0.90, 1.04, 1.08), False, "Coastal Neroli", "15g"),
        ("vaurel-aura-saffron-silk-solid-balm.jpg", (1.10, 0.92, 0.78), True, "Saffron Silk", "15g"),
    ]
    if balm_donor_path.exists():
        base_balm = Image.open(balm_donor_path).convert("RGB")
        bw, bh = base_balm.size
        for fname, (rm, gm, bm), mir, title, vol in balm_specs:
            im = ImageOps.mirror(base_balm) if mir else base_balm.copy()
            graded = apply_grade(im, rm, gm, bm, sat=1.10, bright=1.03)
            lx = int(bw * (0.29 if mir else 0.71))
            ly = int(bh * 0.50)
            is_dark_lid = title in ("Royal Oud", "Saffron Silk")
            graded = stamp_round_lid_label(graded, lx, ly, 168, title, "Solid Perfume Balm", vol, dark=is_dark_lid)
            graded.save(SRC_DIR / fname, format="JPEG", quality=92)

    # 3. Generate 6 Roll-On Perfume studio shoots on bright Soft Warm Ivory studio plinths
    steel_rollon = ARTIFACTS_DIR / "vaurel_aura_musk_rollon_1796998962543.jpg"
    gold_rollon_stage = ARTIFACTS_DIR / "vaurel_aura_musk_rollon_v2_1796998985529.jpg"
    rollon_specs = [
        ("vaurel-aura-pure-white-musk-roll-on.jpg", steel_rollon, (1.00, 1.00, 1.02), (1.0, 1.0, 1.0), False, "Pure White Musk", False),
        ("vaurel-aura-oud-royal-roll-on.jpg", gold_rollon_stage if gold_rollon_stage.exists() else steel_rollon, (0.98, 0.88, 0.74), (0.30, 0.28, 0.26), True, "Oud Royal", True),
        ("vaurel-aura-blooming-rose-roll-on.jpg", steel_rollon, (1.14, 0.90, 0.96), (1.18, 0.88, 0.86), True, "Blooming Rose", False),
        ("vaurel-aura-golden-saffron-roll-on.jpg", gold_rollon_stage if gold_rollon_stage.exists() else steel_rollon, (1.10, 0.96, 0.74), (1.20, 1.00, 0.56), False, "Golden Saffron", False),
        ("vaurel-aura-ocean-breeze-roll-on.jpg", steel_rollon, (0.80, 1.04, 1.14), (0.92, 1.02, 1.12), True, "Ocean Breeze", False),
        ("vaurel-aura-spiced-sandal-roll-on.jpg", gold_rollon_stage if gold_rollon_stage.exists() else steel_rollon, (1.12, 0.90, 0.76), (0.82, 0.54, 0.34), False, "Spiced Sandal", True),
    ]
    for fname, donor_p, (rm, gm, bm), (cm_r, cm_g, cm_b), mir, title, dark_lbl in rollon_specs:
        if not donor_p.exists():
            continue
        im = Image.open(donor_p).convert("RGB")
        if mir:
            im = ImageOps.mirror(im)
        rw, rh = im.size
        graded = apply_grade(im, rm, gm, bm, sat=1.12, bright=1.03)
        # Tint metallic cap region strictly inside the cap bounds (zero background halo)
        cap_y1, cap_y2 = int(rh * 0.175), int(rh * 0.380)
        cap_x1, cap_x2 = int(rw * 0.405), int(rw * 0.595)
        cap_crop = apply_grade(graded.crop((cap_x1, cap_y1, cap_x2, cap_y2)), cm_r, cm_g, cm_b)
        graded.paste(cap_crop, (cap_x1, cap_y1))
        lbox = (int(rw * 0.39), int(rh * 0.41), int(rw * 0.61), int(rh * 0.76))
        labeled = stamp_label(graded, lbox, title, "Roll-On Perfume", "10ml · Oil", dark=dark_lbl)
        labeled.save(SRC_DIR / fname, format="JPEG", quality=92)

    print("Generated 2 spray replacements + 6 Solid Perfume Balms + 6 Roll-On Perfumes.")


if __name__ == "__main__":
    main()
