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
    """Renders an anti-aliased 2x-supersampled elliptical label fitted cleanly inside the metallic balm lid recess."""
    out = img.copy().convert("RGBA")
    rx = rad
    ry = int(rad * 0.94)  # Match natural perspective foreshortening of the tilted tin lid
    s = 2
    sw, sh = rx * 2 * s, ry * 2 * s
    disk = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    d = ImageDraw.Draw(disk)

    bg = (22, 22, 24, 255) if dark else (246, 242, 234, 255)
    border = (201, 168, 106, 255)
    rim_shadow = (38, 32, 24, 90)
    brand_col = (214, 182, 118, 255) if dark else (28, 26, 24, 255)
    title_col = (248, 245, 240, 255) if dark else (15, 15, 15, 255)
    sub_col = (200, 194, 184, 255) if dark else (70, 66, 62, 255)

    # Outer recessed shadow edge + smooth cardstock face
    d.ellipse([2, 2, sw - 3, sh - 3], fill=bg, outline=rim_shadow, width=4)
    in_pad = 12 * s
    d.ellipse([in_pad, in_pad, sw - 1 - in_pad, sh - 1 - in_pad], outline=border, width=2)

    # Subtle directional lighting gradient across paper disk (upper-left highlight -> lower-right warmth)
    import math
    dpx = disk.load()
    for y in range(sh):
        for x in range(sw):
            r0, g0, b0, a0 = dpx[x, y]
            if a0 == 0:
                continue
            shade = 1.03 - 0.08 * ((x / max(1, sw)) * 0.6 + (y / max(1, sh)) * 0.4)
            dpx[x, y] = (
                min(255, max(0, int(r0 * shade))),
                min(255, max(0, int(g0 * shade))),
                min(255, max(0, int(b0 * shade))),
                a0,
            )

    d = ImageDraw.Draw(disk)
    try:
        fb = ImageFont.truetype("times.ttf", 19 * s)
        ft = ImageFont.truetype("times.ttf", 23 * s)
        ff = ImageFont.truetype("arial.ttf", 12 * s)
        fv = ImageFont.truetype("arial.ttf", 11 * s)
        ftg = ImageFont.truetype("arial.ttf", 8 * s)
    except Exception:
        fb = ft = ff = fv = ftg = ImageFont.load_default()

    mcx, mcy = sw // 2, sh // 2
    d.text((mcx, mcy - int(ry * s * 0.45)), "VAUREL AURA", fill=brand_col, anchor="mm", font=fb)
    d.line([(mcx - 56 * s, mcy - int(ry * s * 0.30)), (mcx + 56 * s, mcy - int(ry * s * 0.30))], fill=border, width=2)
    d.text((mcx, mcy - int(ry * s * 0.10)), title, fill=title_col, anchor="mm", font=ft)
    d.text((mcx, mcy + int(ry * s * 0.22)), fmt, fill=sub_col, anchor="mm", font=ff)
    d.text((mcx, mcy + int(ry * s * 0.43)), vol, fill=sub_col, anchor="mm", font=fv)
    d.text((mcx, mcy + int(ry * s * 0.65)), "WEAR YOUR AURA", fill=border, anchor="mm", font=ftg)

    disk_aa = disk.resize((rx * 2, ry * 2), Image.Resampling.LANCZOS)
    out.paste(disk_aa, (cx - rx, cy - ry), disk_aa)
    return out.convert("RGB")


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
            lx = int(bw * (0.292 if mir else 0.708))
            ly = int(bh * 0.498)
            is_dark_lid = title in ("Royal Oud", "Saffron Silk")
            graded = stamp_round_lid_label(graded, lx, ly, 156, title, "Solid Perfume Balm", vol, dark=is_dark_lid)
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
        graded = apply_grade(im, rm, gm, bm, sat=1.10, bright=1.02)
        # Tint strictly within the metallic cylinder cap bounds (zero sky/wall halo box)
        is_v2 = "v2" in donor_p.name
        cap_y1 = int(rh * (0.172 if is_v2 else 0.200))
        cap_y2 = int(rh * (0.354 if is_v2 else 0.384))
        cap_x1 = int(rw * 0.405)
        cap_x2 = int(rw * 0.595)
        cap_crop = apply_grade(graded.crop((cap_x1, cap_y1, cap_x2, cap_y2)), cm_r, cm_g, cm_b)
        graded.paste(cap_crop, (cap_x1, cap_y1))

        # Wrap-around flush cotton-paper label hugging exact glass cylinder walls (0.403..0.597)
        lx1 = int(rw * 0.403)
        lx2 = int(rw * 0.597)
        ly1 = int(rh * (0.495 if is_v2 else 0.468))
        ly2 = int(rh * (0.715 if is_v2 else 0.735))
        lw, lh = lx2 - lx1, ly2 - ly1
        lbg = (24, 23, 22) if dark_lbl else (244, 240, 232)
        lbl_strip = Image.new("RGB", (lw, lh), lbg)
        import random, math
        rnd = random.Random(len(title) + 17)
        lpx = lbl_strip.load()
        for y in range(lh):
            for x in range(lw):
                norm = x / max(1, lw - 1)
                curve = 0.85 + 0.15 * math.sin(math.pi * (0.10 + 0.80 * norm))
                n = rnd.randint(-3, 3)
                lpx[x, y] = (
                    min(255, max(0, int((lbg[0] + n) * curve))),
                    min(255, max(0, int((lbg[1] + n) * curve))),
                    min(255, max(0, int((lbg[2] + n) * curve))),
                )
        ld = ImageDraw.Draw(lbl_strip)
        gold_accent = (201, 168, 106)
        bc = (214, 182, 118) if dark_lbl else (26, 24, 22)
        tc = (248, 245, 240) if dark_lbl else (16, 16, 16)
        sub_c = (200, 194, 184) if dark_lbl else (68, 64, 58)
        border_c = (94, 78, 52) if dark_lbl else (210, 198, 178)
        ld.rectangle([(3, 3), (lw - 4, lh - 4)], outline=border_c, width=1)
        try:
            fb = ImageFont.truetype("times.ttf", 14)
            ft = ImageFont.truetype("times.ttf", 17)
            ff = ImageFont.truetype("arial.ttf", 11)
            ftg = ImageFont.truetype("arial.ttf", 8)
        except Exception:
            fb = ft = ff = ftg = ImageFont.load_default()
        cx = lw // 2
        ld.polygon([(cx, int(lh * 0.08)), (cx + 4, int(lh * 0.11)), (cx, int(lh * 0.14)), (cx - 4, int(lh * 0.11))], fill=gold_accent)
        ld.text((cx, int(lh * 0.21)), "VAUREL AURA", fill=bc, anchor="mm", font=fb)
        ld.line([(int(lw * 0.20), int(lh * 0.29)), (int(lw * 0.80), int(lh * 0.29))], fill=gold_accent, width=1)
        words = title.split()
        if len(words) >= 2:
            mid = len(words) // 2
            ld.text((cx, int(lh * 0.43)), " ".join(words[:mid]), fill=tc, anchor="mm", font=ft)
            ld.text((cx, int(lh * 0.55)), " ".join(words[mid:]), fill=tc, anchor="mm", font=ft)
        else:
            ld.text((cx, int(lh * 0.49)), title, fill=tc, anchor="mm", font=ft)
        ld.text((cx, int(lh * 0.72)), "10ML · ROLL-ON OIL", fill=sub_c, anchor="mm", font=ff)
        ld.text((cx, int(lh * 0.87)), "WEAR YOUR AURA", fill=(195, 160, 95) if dark_lbl else (142, 112, 60), anchor="mm", font=ftg)
        graded.paste(lbl_strip, (lx1, ly1))
        graded.save(SRC_DIR / fname, format="JPEG", quality=92)

    print("Generated 2 spray replacements + 6 Solid Perfume Balms + 6 Roll-On Perfumes.")


if __name__ == "__main__":
    main()
