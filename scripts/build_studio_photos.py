r"""
VAUREL AURA ("WEAR YOUR AURA") — Clean Borderless Studio Photo Builder
Generates 165 crisp 1200x1500 (4:5) studio JPGs ({slug}-{size}.jpg) in public/images/products/
with zero inner poster frames or text plaques so bottles sit cleanly in square/4:5 storefront cards
with proportional scale (10ml travel scale vs 50ml everyday vs 100ml reserve).
"""

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(r"D:\VAUREL AURA")
MANIFEST_PATH = ROOT / "scripts" / "photo_specs_manifest.json"
SOURCE_DIR = ROOT / "scripts" / "source_photos"
ARTIFACTS_DIR = Path(r"C:\Users\shett\.gemini\antigravity\brain\d22add3e-6feb-480b-b389-339a031cd96b")
OUT_DIR = ROOT / "public" / "images" / "products"

W, H = 1200, 1500

SIZE_SCALE_MAP = {
    "2ml": 0.48,
    "6ml": 0.62,
    "10ml": 0.78,
    "12ml": 0.96,
    "10g": 0.68,
    "15g": 0.82,
    "20g": 0.96,
    "50ml": 0.82,
    "3x10ml": 0.86,
    "100ml": 1.00,
    "200ml": 1.00,
    "2x50ml": 1.00,
    "5x2ml": 0.94,
    "6x2ml": 0.94,
    "5x10ml": 1.00,
}

THEME_TINTS = {
    "gold-velvet-amber": ((1.06, 0.96, 0.80), False),
    "floral-rose-bloom": ((1.12, 0.90, 0.96), False),
    "dark-oud-noir": ((0.76, 0.72, 0.68), True),
    "fresh-aqua-citrus": ((0.76, 1.04, 1.16), False),
    "musk-clean-soft": ((1.00, 0.99, 0.96), False),
    "signature-aura-luxe": ((1.04, 0.96, 0.88), False),
}

DONOR_GOLD_VIAL = None
DONOR_STEEL_VIAL = None
STAGE_10ML_BASE = None


def get_10ml_stone_stage():
    """Builds a real photographed travertine ledge & sunlit architectural wall stage for 10ml cylinders."""
    global STAGE_10ML_BASE
    if STAGE_10ML_BASE is not None:
        return STAGE_10ML_BASE
    stage_src = ARTIFACTS_DIR / "vaurel_aura_musk_rollon_1796998962543.jpg"
    if not stage_src.exists():
        return None
    raw = ImageOps.fit(Image.open(stage_src).convert("RGB"), (W, H), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    # Clear the middle cylinder & right flower zone (x: 400..1200) cleanly with seamless travertine texture
    left_band = raw.crop((140, 0, 420, H))
    patch_w = W - 400
    patch = left_band.resize((patch_w, H), Image.Resampling.BICUBIC)
    patch = patch.filter(ImageFilter.GaussianBlur(radius=3.0))
    # Keep soft upper right sunlit diagonal brightness subtly above the horizon
    right_top = raw.crop((W - 220, 0, W, 960)).resize((patch_w, 960), Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(radius=45))
    top_blend = patch.crop((0, 0, patch_w, 960))
    patch.paste(Image.blend(top_blend, right_top, 0.40), (0, 0))

    mask = Image.new("L", (patch_w, H), 255)
    md = ImageDraw.Draw(mask)
    for x in range(75):
        a = int(255 * (x / 75))
        md.line([(x, 0), (x, H - 1)], fill=a)
    room = raw.copy()
    room.paste(patch, (400, 0), mask)
    STAGE_10ML_BASE = room
    return STAGE_10ML_BASE


def get_travel_donors():
    global DONOR_GOLD_VIAL, DONOR_STEEL_VIAL
    if DONOR_GOLD_VIAL is None:
        g_path = SOURCE_DIR / "vaurel-aura-discovery-mini-gift-set.jpg"
        if g_path.exists():
            DONOR_GOLD_VIAL = Image.open(g_path).convert("RGB").crop((303, 405, 402, 954))
    if DONOR_STEEL_VIAL is None:
        s_path = ARTIFACTS_DIR / "vaurel_aura_musk_rollon_1796998962543.jpg"
        if not s_path.exists():
            s_path = SOURCE_DIR / "vaurel-aura-royal-musk-edp.jpg"
        if s_path.exists():
            DONOR_STEEL_VIAL = Image.open(s_path).convert("RGB").crop((348, 228, 516, 972))
    return DONOR_GOLD_VIAL, DONOR_STEEL_VIAL


def get_product_10ml_tone(entry: dict):
    slug = str(entry.get("slug", "")).lower()
    theme_key = entry.get("photoSpecs", {}).get("backgroundTheme", "signature-aura-luxe")
    idx = int(entry.get("index", 1))

    # Rich per-fragrance liquid & glass chromatic palette derived from notes/slug/theme
    slug_tints = [
        (("rose", "peony", "blush", "cherry", "magnolia"), ((1.14, 0.88, 0.96), False)),
        (("mint", "cucumber", "bamboo", "moss", "eucalyptus", "rain"), ((0.76, 1.12, 0.90), False)),
        (("aqua", "marine", "coastal", "air", "breeze"), ((0.74, 1.02, 1.18), False)),
        (("plum", "iris", "orchid", "violet"), ((1.02, 0.80, 1.18), True)),
        (("neroli", "mandarin", "citrus", "bergamot", "sun"), ((1.14, 0.96, 0.72), False)),
        (("oud", "espresso", "noir", "obsidian", "leather", "patchouli", "graphite", "mirage", "ebony"), ((0.78, 0.70, 0.64), True)),
        (("cinnamon", "tobacco", "bourbon", "cardamom", "spiced", "caramel"), ((1.16, 0.88, 0.70), False)),
        (("saffron", "amber", "gold", "tonka", "honey", "santal"), ((1.08, 0.94, 0.74), False)),
        (("vanilla", "musk", "cashmere", "white-tea", "tuberose", "jasmine", "silk", "cedar", "lotus"), ((1.02, 0.98, 0.92), False)),
    ]
    base_tone, dark_lbl = THEME_TINTS.get(theme_key, ((1.04, 0.96, 0.88), False))
    for kws, pair in slug_tints:
        if any(k in slug for k in kws):
            base_tone, dark_lbl = pair
            break

    # Subtle unique chromatic offset per product index so no two 10ml images ever match
    delta_r = ((idx * 7) % 11 - 5) * 0.012
    delta_g = ((idx * 5) % 11 - 5) * 0.012
    delta_b = ((idx * 3) % 11 - 5) * 0.012
    rm, gm, bm = base_tone
    return (round(rm + delta_r, 3), round(gm + delta_g, 3), round(bm + delta_b, 3)), dark_lbl


def apply_cylindrical_shading(strip: Image.Image) -> Image.Image:
    """Applies subtle curved 3D paper-label cylinder shading across horizontal axis."""
    sw, sh = strip.size
    shaded = strip.copy()
    px = shaded.load()
    import math
    for x in range(sw):
        # Smooth daylight from left-center (0.35) tapering subtly at curved left/right glass edges
        norm = x / max(1, sw - 1)
        curve = 0.86 + 0.14 * math.sin(math.pi * (0.12 + 0.76 * norm))
        if norm < 0.22:
            curve += 0.03 * (1 - norm / 0.22)
        for y in range(sh):
            r, g, b = px[x, y]
            px[x, y] = (
                min(255, int(r * curve)),
                min(255, int(g * curve)),
                min(255, int(b * curve)),
            )
    return shaded


def compose_10ml_travel_atomizer(
    base_rgb: Image.Image,
    entry: dict,
    size_label: str,
    size_spec: dict,
) -> Image.Image:
    gold_vial, steel_vial = get_travel_donors()
    tone, dark_lbl = get_product_10ml_tone(entry)
    idx = int(entry.get("index", 1))
    cap_mode = idx % 3  # 0: brushed gold, 1: brushed steel frosted, 2: matte obsidian cap
    use_steel = (cap_mode == 1)
    v_src = steel_vial if (use_steel and steel_vial is not None) else gold_vial
    if v_src is None:
        return base_rgb

    # Ground bottle on real photographed sunlit travertine stone stage matched softly to collection theme
    stone_stage = get_10ml_stone_stage()
    theme_key = str(entry.get("photoSpecs", {}).get("backgroundTheme", "signature-aura-luxe"))
    stage_tints = {
        "gold-velvet-amber": (1.05, 0.99, 0.90),
        "floral-rose-bloom": (1.06, 0.96, 0.98),
        "dark-oud-noir": (0.76, 0.74, 0.72),
        "fresh-aqua-citrus": (0.94, 1.00, 1.05),
        "musk-clean-soft": (1.01, 1.00, 0.98),
        "signature-aura-luxe": (1.03, 0.99, 0.93),
    }
    if stone_stage is not None:
        sr, sg, sb = stage_tints.get(theme_key, (1.02, 0.99, 0.94))
        s_r, s_g, s_b = stone_stage.split()
        bg = Image.merge(
            "RGB",
            (
                s_r.point(lambda c: min(255, int(c * sr))),
                s_g.point(lambda c: min(255, int(c * sg))),
                s_b.point(lambda c: min(255, int(c * sb))),
            ),
        )
    else:
        bg = Image.new("RGB", (W, H), (246, 241, 232))

    vw, vh = (176, 792) if use_steel else (150, 796)
    v = v_src.resize((vw, vh), Image.Resampling.LANCZOS)
    if idx % 2 == 1:
        v = ImageOps.mirror(v)

    rm, gm, bm = tone
    r, g, b = v.split()
    r = r.point(lambda c: min(255, max(0, int(c * rm))))
    g = g.point(lambda c: min(255, max(0, int(c * gm))))
    b = b.point(lambda c: min(255, max(0, int(c * bm))))
    v = Image.merge("RGB", (r, g, b))

    # Matte obsidian dark cap finish for cap_mode == 2
    if cap_mode == 2:
        cap_h = int(vh * 0.31)
        cap_crop = v.crop((0, 0, vw, cap_h))
        cr, cg, cb = cap_crop.split()
        cr = cr.point(lambda c: int(c * 0.22))
        cg = cg.point(lambda c: int(c * 0.22))
        cb = cb.point(lambda c: int(c * 0.25))
        v.paste(Image.merge("RGB", (cr, cg, cb)), (0, 0))

    # Wrap-around inset curved cotton-paper label preserving visible left & right glass walls
    lx1, ly1, lx2, ly2 = (12, int(vh * 0.42), vw - 12, int(vh * 0.83)) if use_steel else (10, int(vh * 0.43), vw - 10, int(vh * 0.77))
    lw, lh = lx2 - lx1, ly2 - ly1
    lbg = (24, 23, 22) if dark_lbl else (248, 245, 239)
    lbl_strip = Image.new("RGB", (lw, lh), lbg)
    # Subtle matte cotton paper texture across label so it reads like textured cardstock
    import random
    rnd = random.Random(idx + 42)
    lpx = lbl_strip.load()
    for y in range(lh):
        for x in range(lw):
            n = rnd.randint(-3, 3)
            r0, g0, b0 = lpx[x, y]
            lpx[x, y] = (
                min(255, max(0, r0 + n)),
                min(255, max(0, g0 + n)),
                min(255, max(0, b0 + n)),
            )
    ld = ImageDraw.Draw(lbl_strip)
    # Subtle hairline inset cardstock frame + top/bottom recessed glass seam
    border_clr = (98, 82, 54) if dark_lbl else (208, 194, 170)
    ld.rectangle([(3, 3), (lw - 4, lh - 4)], outline=border_clr, width=1)
    ld.line([(0, 0), (lw - 1, 0)], fill=(215, 205, 190) if not dark_lbl else (90, 78, 56))
    ld.line([(0, lh - 1), (lw - 1, lh - 1)], fill=(180, 170, 156) if not dark_lbl else (10, 10, 12))
    try:
        fb = ImageFont.truetype("times.ttf", 13 if not use_steel else 14)
        ft = ImageFont.truetype("times.ttf", 16 if not use_steel else 17)
        fs = ImageFont.truetype("arial.ttf", 10 if not use_steel else 11)
        ftag = ImageFont.truetype("arial.ttf", 7 if not use_steel else 8)
    except Exception:
        fb = ft = fs = ftag = ImageFont.load_default()

    tc = (248, 245, 240) if dark_lbl else (20, 18, 16)
    bc = (212, 180, 118) if dark_lbl else (28, 26, 24)
    gold_accent = (201, 168, 106)
    short_title = (
        str(entry.get("name", "Signature"))
        .replace("VAUREL AURA ", "")
        .replace(" Eau de Parfum", "")
        .replace(" Eau de Toilette", "")
        .replace(" Parfum", "")
        .strip()
    )
    fmt_short = str(entry.get("format", "EDP") or "EDP").upper()
    vol_txt = f"{str(size_label).upper()} · {fmt_short}"

    # Minimal geometric brand crest diamond + single-line VAUREL AURA wordmark + hairline rule
    cx = lw // 2
    ld.polygon([(cx, int(lh * 0.08)), (cx + 4, int(lh * 0.11)), (cx, int(lh * 0.14)), (cx - 4, int(lh * 0.11))], fill=gold_accent)
    ld.text((cx, int(lh * 0.21)), "VAUREL AURA", fill=bc, anchor="mm", font=fb)
    ld.line([(int(lw * 0.22), int(lh * 0.29)), (int(lw * 0.78), int(lh * 0.29))], fill=gold_accent, width=1)

    words = short_title.split()
    if len(words) >= 2:
        mid_w = len(words) // 2
        ld.text((cx, int(lh * 0.44)), " ".join(words[:mid_w]), fill=tc, anchor="mm", font=ft)
        ld.text((cx, int(lh * 0.56)), " ".join(words[mid_w:]), fill=tc, anchor="mm", font=ft)
    else:
        ld.text((cx, int(lh * 0.50)), short_title, fill=tc, anchor="mm", font=ft)
    ld.text((cx, int(lh * 0.74)), vol_txt, fill=(195, 160, 95) if dark_lbl else (72, 68, 62), anchor="mm", font=fs)
    ld.text((cx, int(lh * 0.88)), "WEAR YOUR AURA", fill=(195, 160, 95) if dark_lbl else (142, 112, 60), anchor="mm", font=ftag)

    lbl_strip = apply_cylindrical_shading(lbl_strip)
    # Softly blend left/right 2px label seam into curved glass bottle surface
    lmask = Image.new("L", (lw, lh), 255)
    lmd = ImageDraw.Draw(lmask)
    for px_edge in range(2):
        alpha_e = 155 + px_edge * 50
        lmd.line([(px_edge, 0), (px_edge, lh - 1)], fill=alpha_e)
        lmd.line([(lw - 1 - px_edge, 0), (lw - 1 - px_edge, lh - 1)], fill=alpha_e)
    v.paste(lbl_strip, (lx1, ly1), lmask)

    vmask = Image.new("L", (vw, vh), 0)
    vmd = ImageDraw.Draw(vmask)
    vmd.rounded_rectangle([2, 2, vw - 3, vh - 3], radius=16, fill=255)
    vmask = vmask.filter(ImageFilter.GaussianBlur(radius=1.2))

    vx = (W - vw) // 2
    vy = 1220 - vh

    # Clean studio side shadow & soft contact occlusion directly onto sunlit travertine ledge
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shd = ImageDraw.Draw(sh)
    shd.polygon(
        [
            (vx + 10, vy + vh - 5),
            (vx + vw - 6, vy + vh - 6),
            (vx + vw + 190, vy + vh + 26),
            (vx + 72, vy + vh + 30),
        ],
        fill=(32, 26, 20, 62),
    )
    shd.ellipse([vx - 14, vy + vh - 10, vx + vw + 18, vy + vh + 10], fill=(22, 18, 14, 125))
    sh = sh.filter(ImageFilter.GaussianBlur(radius=11))
    bg = Image.alpha_composite(bg.convert("RGBA"), sh).convert("RGB")
    bg.paste(v, (vx, vy), vmask)
    return bg


def hex_to_rgb(hx: str):
    hx = hx.lstrip("#")
    return tuple(int(hx[i : i + 2], 16) for i in (0, 2, 4))


def sample_edge_color(img: Image.Image):
    rgb = img.convert("RGB")
    w, h = rgb.size
    samples = [
        rgb.getpixel((4, 4)),
        rgb.getpixel((w - 5, 4)),
        rgb.getpixel((w // 2, 4)),
        rgb.getpixel((4, h // 2)),
        rgb.getpixel((w - 5, h // 2)),
    ]
    return tuple(sum(c[i] for c in samples) // len(samples) for i in range(3))


def make_feathered_mask(w: int, h: int) -> Image.Image:
    mask = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(mask)
    fade_x = max(28, int(w * 0.22))
    fade_top = max(28, int(h * 0.22))
    fade_bot = max(20, int(h * 0.14))

    for x in range(fade_x):
        a = int(255 * (x / fade_x))
        draw.line([(x, 0), (x, h - 1)], fill=a)
        draw.line([(w - 1 - x, 0), (w - 1 - x, h - 1)], fill=a)

    # Apply top and bottom vertical feathering using ImageChops-free row multiply
    px = mask.load()
    for y in range(fade_top):
        factor = y / fade_top
        for x in range(w):
            px[x, y] = int(px[x, y] * factor)
    for y in range(fade_bot):
        ry = h - 1 - y
        factor = y / fade_bot
        for x in range(w):
            px[x, ry] = int(px[x, ry] * factor)
    return mask


def crop_zoom_sharp(rgb: Image.Image, zoom_factor: float) -> Image.Image:
    """Crisp optical framing zoom without any blurry fade masks or washed-out edges."""
    if abs(zoom_factor - 1.0) < 0.01:
        return rgb
    if zoom_factor > 1.0:
        cw = int(W / zoom_factor)
        ch = int(H / zoom_factor)
        left = (W - cw) // 2
        top = int((H - ch) * 0.60)
        return rgb.crop((left, top, left + cw, top + ch)).resize((W, H), Image.Resampling.LANCZOS)
    corners = [rgb.getpixel((6, 6)), rgb.getpixel((W - 7, 6)), rgb.getpixel((6, H - 7)), rgb.getpixel((W - 7, H - 7))]
    is_pure_white = all((c[0] + c[1] + c[2]) / 3 >= 242 for c in corners)
    sw, sh = int(W * zoom_factor), int(H * zoom_factor)
    scaled = rgb.resize((sw, sh), Image.Resampling.LANCZOS)
    if is_pure_white:
        canvas = Image.new("RGB", (W, H), (255, 255, 255))
        canvas.paste(scaled, ((W - sw) // 2, int((H - sh) * 0.62)))
        return canvas
    # Crisp architectural stone/wall studio zoom-out (zero fade halo: extends clean wall & stone strips seamlessly)
    canvas = rgb.resize((W, H), Image.Resampling.BICUBIC)
    x_pos = (W - sw) // 2
    y_pos = int((H - sh) * 0.62)
    # Fill outer top wall & bottom stone ledge from scaled perimeter without blurred box edges
    top_strip = scaled.crop((0, 0, sw, 6)).resize((W, max(1, y_pos + 2)), Image.Resampling.BICUBIC)
    bot_strip = scaled.crop((0, sh - 6, sw, sh)).resize((W, max(1, H - (y_pos + sh) + 2)), Image.Resampling.BICUBIC)
    left_strip = scaled.crop((0, 0, 6, sh)).resize((max(1, x_pos + 2), sh), Image.Resampling.BICUBIC)
    right_strip = scaled.crop((sw - 6, 0, sw, sh)).resize((max(1, W - (x_pos + sw) + 2), sh), Image.Resampling.BICUBIC)
    canvas.paste(top_strip, (0, 0))
    canvas.paste(bot_strip, (0, y_pos + sh - 1))
    canvas.paste(left_strip, (0, y_pos))
    canvas.paste(right_strip, (x_pos + sw - 1, y_pos))
    canvas.paste(scaled, (x_pos, y_pos))
    return canvas


def compose_clean_studio(
    src_img: Image.Image,
    size_label: str,
    size_spec: dict,
    out_path: Path,
    entry: dict = None,
):
    rgb = src_img.convert("RGB")

    # Crisp edge-to-edge full-bleed framing (zero feathered/faded perimeter clouds)
    if rgb.height >= rgb.width:
        base_rgb = ImageOps.fit(rgb, (W, H), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    else:
        fitted = ImageOps.contain(rgb, (W, H), Image.Resampling.LANCZOS)
        fw, fh = fitted.size
        base_rgb = Image.new("RGB", (W, H), sample_edge_color(rgb))
        base_rgb.paste(fitted, ((W - fw) // 2, (H - fh) // 2))

    sz_norm = str(size_label or "").strip().lower()
    fmt_norm = str((entry or {}).get("format", "") or "").lower()
    is_spray_mini = sz_norm in ("10ml", "2ml") and "roll-on" not in fmt_norm and "balm" not in fmt_norm
    if is_spray_mini and entry is not None:
        final_rgb = compose_10ml_travel_atomizer(base_rgb, entry, size_label, size_spec)
    else:
        if sz_norm in ("100ml", "200ml", "12ml", "20g"):
            final_rgb = crop_zoom_sharp(base_rgb, 1.07)
        elif sz_norm in ("6ml", "10g"):
            final_rgb = crop_zoom_sharp(base_rgb, 0.86)
        else:
            final_rgb = base_rgb

    quality = 88
    out_path.parent.mkdir(parents=True, exist_ok=True)
    while quality >= 48:
        final_rgb.save(out_path, format="JPEG", quality=quality, optimize=True, progressive=True)
        if out_path.stat().st_size <= 295 * 1024:
            break
        quality -= 4


def main():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    products = manifest["products"]
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    generated = 0
    for entry in products:
        slug = entry["slug"]
        src_path = SOURCE_DIR / f"{slug}.jpg"
        if not src_path.exists():
            raise FileNotFoundError(f"Missing source photo: {src_path}")

        with Image.open(src_path) as src_img:
            for sz, sz_spec in entry["photoSpecs"]["sizes"].items():
                out_path = OUT_DIR / Path(sz_spec["imageFile"]).name
                compose_clean_studio(src_img, sz, sz_spec, out_path, entry=entry)
                generated += 1

    # Neutral luxury VAUREL AURA monogram fallback (never clones any specific perfume bottle)
    fallback_out = OUT_DIR / "vaurel-aura-fallback.jpg"
    fb = Image.new("RGB", (W, H), (248, 245, 240))
    fb_draw = ImageDraw.Draw(fb)
    fb_draw.rectangle([(48, 48), (W - 48, H - 48)], outline=(201, 168, 106), width=3)
    fb_draw.rectangle([(70, 70), (W - 70, H - 70)], outline=(228, 217, 198), width=1)
    # Minimal geometric apothecary crest silhouette
    fb_draw.rounded_rectangle([(W // 2 - 190, H // 2 - 125), (W // 2 + 190, H // 2 + 175)], radius=24, outline=(201, 168, 106), width=3, fill=(242, 236, 226))
    fb_draw.rectangle([(W // 2 - 65, H // 2 - 205), (W // 2 + 65, H // 2 - 125)], outline=(201, 168, 106), width=3, fill=(20, 20, 20))
    try:
        font_lg = ImageFont.truetype("times.ttf", 38)
        font_sm = ImageFont.truetype("arial.ttf", 22)
    except Exception:
        font_lg = ImageFont.load_default()
        font_sm = ImageFont.load_default()
    fb_draw.text((W // 2, H // 2 + 10), "VAUREL AURA", fill=(11, 11, 11), anchor="mm", font=font_lg)
    fb_draw.text((W // 2, H // 2 + 62), "WEAR YOUR AURA", fill=(166, 131, 69), anchor="mm", font=font_sm)
    fb.save(fallback_out, format="JPEG", quality=88, optimize=True, progressive=True)
    generated += 1

    print(f"Done. Generated {generated} clean borderless studio JPGs in {OUT_DIR}.")


if __name__ == "__main__":
    main()
