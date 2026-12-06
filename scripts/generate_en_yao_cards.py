"""
Generate all 384 English Moving-Line (Yao) Front Cards and 384 Back Cards
into `public/assets/oss_en/{1..64}/{hex}-{yao}a.webp` and `{hex}-{yao}b.webp`.

Front cards cleanly replace the top & bottom Vietnamese plaques on
`public/assets/oss/{hex}/{hex}-{yao}a.webp` (which already has the original
Chinese calligraphy inpainted out) with matching centered Imperial charcoal-and-gold
plaques in Georgia Bold English typography.

Back cards render the complete English Oracle back face (matching the aesthetic
of `public/assets/oss/{hex}/{hex}-{yao}b.webp`): blurred artwork backdrop,
double-line corner-circle frame, English Hexagram & Line header, Line Title,
classical Line Text, concise Oracle Summary, and 6-line Trigram diagram with
the active moving line highlighted in gold.
"""

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OSS_VI_DIR = ROOT / "public" / "assets" / "oss"
YAO_RAW_DIR = ROOT / "public" / "yilore-cards" / "yao_all"
OSS_EN_DIR = ROOT / "public" / "assets" / "oss_en"

# Upper/lower trigram binary lines (bottom to top: index 0 = line 1, index 5 = line 6)
# 1 = Yang (solid), 0 = Yin (broken)
TRIGRAM_BITS = {
    "Heaven": (1, 1, 1),
    "Earth": (0, 0, 0),
    "Thunder": (1, 0, 0),
    "Water": (0, 1, 0),
    "Mountain": (0, 0, 1),
    "Wind": (0, 1, 1),
    "Fire": (1, 0, 1),
    "Lake": (1, 1, 0),
}

TRIGRAM_PINYIN = {
    "Heaven": "Qian",
    "Earth": "Kun",
    "Thunder": "Zhen",
    "Water": "Kan",
    "Mountain": "Gen",
    "Wind": "Xun",
    "Fire": "Li",
    "Lake": "Dui",
}

# (Upper, Lower) trigram for each of the 64 King Wen hexagrams
HEX_TRIGRAMS = {
    1: ("Heaven", "Heaven"), 2: ("Earth", "Earth"), 3: ("Water", "Thunder"), 4: ("Mountain", "Water"),
    5: ("Water", "Heaven"), 6: ("Heaven", "Water"), 7: ("Earth", "Water"), 8: ("Water", "Earth"),
    9: ("Wind", "Heaven"), 10: ("Heaven", "Lake"), 11: ("Earth", "Heaven"), 12: ("Heaven", "Earth"),
    13: ("Heaven", "Fire"), 14: ("Fire", "Heaven"), 15: ("Earth", "Mountain"), 16: ("Thunder", "Earth"),
    17: ("Lake", "Thunder"), 18: ("Mountain", "Wind"), 19: ("Earth", "Lake"), 20: ("Wind", "Earth"),
    21: ("Fire", "Thunder"), 22: ("Mountain", "Fire"), 23: ("Mountain", "Earth"), 24: ("Earth", "Thunder"),
    25: ("Heaven", "Thunder"), 26: ("Mountain", "Heaven"), 27: ("Mountain", "Thunder"), 28: ("Lake", "Wind"),
    29: ("Water", "Water"), 30: ("Fire", "Fire"), 31: ("Lake", "Mountain"), 32: ("Thunder", "Wind"),
    33: ("Heaven", "Mountain"), 34: ("Thunder", "Heaven"), 35: ("Fire", "Earth"), 36: ("Earth", "Fire"),
    37: ("Wind", "Fire"), 38: ("Fire", "Lake"), 39: ("Water", "Mountain"), 40: ("Thunder", "Water"),
    41: ("Mountain", "Lake"), 42: ("Wind", "Thunder"), 43: ("Lake", "Heaven"), 44: ("Heaven", "Wind"),
    45: ("Lake", "Earth"), 46: ("Earth", "Wind"), 47: ("Lake", "Water"), 48: ("Water", "Wind"),
    49: ("Lake", "Fire"), 50: ("Fire", "Wind"), 51: ("Thunder", "Thunder"), 52: ("Mountain", "Mountain"),
    53: ("Wind", "Mountain"), 54: ("Thunder", "Lake"), 55: ("Thunder", "Fire"), 56: ("Fire", "Mountain"),
    57: ("Wind", "Wind"), 58: ("Lake", "Lake"), 59: ("Wind", "Water"), 60: ("Water", "Lake"),
    61: ("Wind", "Lake"), 62: ("Thunder", "Mountain"), 63: ("Water", "Fire"), 64: ("Fire", "Water"),
}

SHORT_PLAQUE_NAMES = {
    1: "THE CREATIVE", 2: "THE RECEPTIVE", 3: "DIFFICULTY AT START", 4: "YOUTHFUL FOLLY",
    5: "WAITING", 6: "CONFLICT", 7: "THE ARMY", 8: "HOLDING TOGETHER",
    9: "SMALL TAMING", 10: "TREADING", 11: "PEACE", 12: "STANDSTILL",
    13: "FELLOWSHIP", 14: "GREAT POSSESSION", 15: "MODESTY", 16: "ENTHUSIASM",
    17: "FOLLOWING", 18: "MENDING THE SPOILED", 19: "APPROACH", 20: "CONTEMPLATION",
    21: "BITING THROUGH", 22: "GRACE", 23: "SPLITTING APART", 24: "RETURN",
    25: "INNOCENCE", 26: "GREAT TAMING", 27: "NOURISHMENT", 28: "GREAT PREPONDERANCE",
    29: "THE ABYSMAL WATER", 30: "THE CLINGING FIRE", 31: "INFLUENCE", 32: "DURATION",
    33: "RETREAT", 34: "GREAT POWER", 35: "PROGRESS", 36: "DARKENING LIGHT",
    37: "THE FAMILY", 38: "OPPOSITION", 39: "OBSTRUCTION", 40: "DELIVERANCE",
    41: "DECREASE", 42: "INCREASE", 43: "BREAKTHROUGH", 44: "COMING TO MEET",
    45: "GATHERING TOGETHER", 46: "PUSHING UPWARD", 47: "OPPRESSION", 48: "THE WELL",
    49: "REVOLUTION", 50: "THE CAULDRON", 51: "THE AROUSING", 52: "KEEPING STILL",
    53: "GRADUAL DEVELOPMENT", 54: "MARRYING MAIDEN", 55: "ABUNDANCE", 56: "THE WANDERER",
    57: "THE GENTLE WIND", 58: "THE JOYOUS LAKE", 59: "DISPERSION", 60: "LIMITATION",
    61: "INNER TRUTH", 62: "SMALL PREPONDERANCE", 63: "AFTER COMPLETION", 64: "BEFORE COMPLETION",
}

FONT_BOLD = r"C:\Windows\Fonts\georgiab.ttf"
FONT_REG = r"C:\Windows\Fonts\georgia.ttf"
FONT_ITALIC = r"C:\Windows\Fonts\georgiai.ttf"


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def load_catalog_data() -> dict:
    """Extract the 64 hexagrams' English metadata from src/data/yiloreScrapedCatalog.ts via Node."""
    js = r"""
const fs = require('fs');
const txt = fs.readFileSync('src/data/yiloreScrapedCatalog.ts', 'utf8');
const s = txt.indexOf('export const YILORE_HEXAGRAM_CATALOG_64 = [');
const e = txt.indexOf('\nexport const ', s + 20);
const raw = txt.slice(txt.indexOf('[', s), e).replace(/as const;\s*$/, '').replace(/;\s*$/, '');
const cat = eval(raw);
const out = {};
for (const h of cat) {
  out[h.hexagramNumber] = {
    nameEn: h.nameEn,
    guaCiEn: h.guaCiEn,
    lines: (h.lines || []).map(l => ({
      position: l.position,
      positionLabelEn: l.positionLabelEn,
      titleEn: l.titleEn,
      yaoTextEn: l.yaoTextEn,
      summaryEn: l.summaryEn,
    }))
  };
}
process.stdout.write(JSON.stringify(out));
"""
    res = subprocess.run(
        ["node", "-e", js],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return {int(k): v for k, v in json.loads(res.stdout).items()}


def detect_plaque_box(im_rgb: Image.Image, y_frac: float) -> tuple[int, int, int, int]:
    """
    Detect the exact outer bounding box (x0, y0, x1, y1) of the centered
    charcoal-and-gold plaque on a Vietnamese oss Yao front card.
    """
    w, h = im_rgb.size
    cx = w // 2
    cy = int(round(h * y_frac))

    def is_plaque_interior(r: int, g: int, b: int) -> bool:
        # Either the solid dark plaque charcoal (~30, 24, 18) OR white text pixels inside it
        if r <= 58 and g <= 52 and b <= 46 and abs(r - g) <= 22:
            return True
        if r >= 175 and g >= 165 and b >= 145:
            return True
        return False

    def is_gold_border(r: int, g: int, b: int) -> bool:
        return r >= 140 and g >= 110 and (r - b) >= 35 and (g - b) >= 15

    # Find top & bottom edges along cx (avoiding text by sampling 3 vertical stripes)
    # The solid top & bottom gold borders run continuously across the plaque width.
    search_top = max(8, cy - int(h * 0.065))
    search_bot = min(h - 8, cy + int(h * 0.065))

    y0 = cy - int(h * 0.044)
    for y in range(cy, search_top, -1):
        # Check across 5 columns around center for continuous gold border line
        gold_hits = sum(1 for dx in (-60, -30, 0, 30, 60) if is_gold_border(*im_rgb.getpixel((cx + dx, y))))
        if gold_hits >= 4:
            y0 = y - 2
            break

    y1 = cy + int(h * 0.044)
    for y in range(cy, search_bot):
        gold_hits = sum(1 for dx in (-60, -30, 0, 30, 60) if is_gold_border(*im_rgb.getpixel((cx + dx, y))))
        if gold_hits >= 4:
            y1 = y + 2
            break

    # Find left & right edges by scanning horizontal gold border along y0 + 2 and y1 - 2
    # plus plaque interior at mid-height
    ym = (y0 + y1) // 2
    # Scan left from cx along multiple rows inside the plaque; take the widest extent of uniform dark/border
    lx = cx - int(w * 0.22)
    rx = cx + int(w * 0.22)

    # Specifically trace the top horizontal gold line outward from cx
    top_border_y = y0 + 2
    bot_border_y = y1 - 2
    for x in range(cx, 12, -1):
        p1 = im_rgb.getpixel((x, top_border_y))
        p2 = im_rgb.getpixel((x, bot_border_y))
        p3 = im_rgb.getpixel((x, ym))
        if not (is_gold_border(*p1) or is_gold_border(*p2) or is_plaque_interior(*p3)):
            lx = x
            break
    for x in range(cx, w - 12):
        p1 = im_rgb.getpixel((x, top_border_y))
        p2 = im_rgb.getpixel((x, bot_border_y))
        p3 = im_rgb.getpixel((x, ym))
        if not (is_gold_border(*p1) or is_gold_border(*p2) or is_plaque_interior(*p3)):
            rx = x
            break

    # Expand symmetrically to cover the rounded corners & subtle drop shadow completely
    half_w = max(cx - lx, rx - cx) + 12
    half_w = max(half_w, int(w * 0.24))
    half_w = min(half_w, int(w * 0.44))
    return (cx - half_w, y0 - 2, cx + half_w, y1 + 2)


def draw_imperial_plaque(
    im: Image.Image,
    box: tuple[int, int, int, int],
    text: str,
    max_font_size: int,
    min_font_size: int = 20,
) -> None:
    """Draw a crisp Imperial charcoal-and-double-gold rounded plaque with centered serif text."""
    w, h = im.size
    x0, y0, x1, y1 = box
    cx = w // 2
    plaque_h = y1 - y0
    draw = ImageDraw.Draw(im)

    # Fit font size so text fits comfortably inside max width (up to 86% of card width)
    max_allowed_w = int(w * 0.86)
    pad_x = int(w * 0.055)
    font_size = max_font_size
    font = load_font(FONT_BOLD, font_size)
    while font_size > min_font_size:
        font = load_font(FONT_BOLD, font_size)
        bbox = draw.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
        if tw + pad_x * 2 <= max_allowed_w:
            break
        font_size -= 2

    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]

    # Ensure plaque covers AT LEAST the existing box AND comfortably fits the English text
    needed_w = max(x1 - x0, tw + pad_x * 2)
    needed_w = min(needed_w, max_allowed_w)
    half_w = needed_w // 2
    px0, px1 = cx - half_w, cx + half_w
    radius = max(14, int(plaque_h * 0.22))

    # Subtle outer dark rim + matte charcoal body + crisp gold border
    draw.rounded_rectangle(
        [px0 - 2, y0 - 2, px1 + 2, y1 + 2],
        radius=radius + 2,
        fill=(18, 14, 10, 235),
    )
    draw.rounded_rectangle(
        [px0, y0, px1, y1],
        radius=radius,
        fill=(28, 23, 17, 250),
        outline=(212, 175, 92, 255),
        width=max(2, int(round(w / 320))),
    )
    inset = max(4, int(round(w / 180)))
    draw.rounded_rectangle(
        [px0 + inset, y0 + inset, px1 - inset, y1 - inset],
        radius=max(8, radius - inset),
        outline=(140, 112, 54, 140),
        width=1,
    )

    # Optical vertical centering using bbox offsets
    tx = cx - tw / 2 - bbox[0]
    ty = (y0 + y1) / 2 - th / 2 - bbox[1]
    # Soft drop shadow + crisp warm ivory-white lettering
    draw.text((tx + 1, ty + 2), text, font=font, fill=(0, 0, 0, 170))
    draw.text((tx, ty), text, font=font, fill=(252, 248, 236, 255))


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    if not words:
        return []
    lines = []
    cur = words[0]
    for word in words[1:]:
        cand = cur + " " + word
        bbox = draw.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= max_w:
            cur = cand
        else:
            lines.append(cur)
            cur = word
    lines.append(cur)
    return lines


def clean_chinese_stroke_remnants(im_rgba: Image.Image, hex_num: int, yao_num: int, top_box: tuple, bot_box: tuple) -> Image.Image:
    """
    Detect and cleanly inpaint any leftover white Chinese calligraphy stroke fragments
    that extended outside the original Vietnamese plaque erase box (e.g. on #57, #61, #64).
    """
    raw_path = YAO_RAW_DIR / f"{hex_num}-{yao_num}a.webp"
    if not raw_path.exists():
        return im_rgba

    rgb = np.array(im_rgba.convert("RGB"))
    H, W = rgb.shape[:2]
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

    raw_bgr = cv2.imread(str(raw_path))
    if raw_bgr is None:
        return im_rgba
    if raw_bgr.shape[:2] != (H, W):
        raw_bgr = cv2.resize(raw_bgr, (W, H), interpolation=cv2.INTER_LINEAR)

    hsv_oss = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    hsv_raw = cv2.cvtColor(raw_bgr, cv2.COLOR_BGR2HSV)

    # White calligraphy strokes have high brightness and low saturation in BOTH oss and raw yao_all
    white_oss = (hsv_oss[:, :, 2] > 180) & (hsv_oss[:, :, 1] < 65)
    white_raw = (hsv_raw[:, :, 2] > 180) & (hsv_raw[:, :, 1] < 65)

    # Local contrast against a median blur isolates crisp text strokes from bright sky/clouds
    k_blur = 35 if W < 1000 else 45
    blur_raw = cv2.medianBlur(raw_bgr, k_blur)
    contrast_raw = cv2.cvtColor(cv2.absdiff(raw_bgr, blur_raw), cv2.COLOR_BGR2GRAY) > 40

    blur_oss = cv2.medianBlur(bgr, k_blur)
    contrast_oss = cv2.cvtColor(cv2.absdiff(bgr, blur_oss), cv2.COLOR_BGR2GRAY) > 55
    pure_white_oss = (hsv_oss[:, :, 2] > 232) & (hsv_oss[:, :, 1] < 24) & contrast_oss

    # Restrict strictly to the two known calligraphy regions:
    # Top-left hexagram name (y: 3%..19% H, x: 3%..46% W)
    # Bottom-right line name (y: 83%..97% H, x: 66%..96% W) — avoids pond/center artwork!
    zone_top = np.zeros((H, W), dtype=bool)
    zone_top[int(H * 0.03):int(H * 0.19), int(W * 0.03):int(W * 0.46)] = True
    zone_bot = np.zeros((H, W), dtype=bool)
    zone_bot[int(H * 0.83):int(H * 0.97), int(W * 0.66):int(W * 0.96)] = True
    zone = zone_top | zone_bot

    # Exclude the interior of the existing plaques so we never disturb plaque border detection
    plaque = np.zeros((H, W), dtype=bool)
    for (x0, y0, x1, y1) in (top_box, bot_box):
        plaque[max(0, y0):min(H, y1), max(0, x0):min(W, x1)] = True

    remnant = ((white_oss & white_raw & contrast_raw) | pure_white_oss) & zone & (~plaque)
    if int(remnant.sum()) < 8:
        return im_rgba

    # Dilate mask slightly to cover anti-aliased white fringes around strokes
    mask = (remnant.astype(np.uint8)) * 255
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
    mask = cv2.dilate(mask, kernel, iterations=1)
    # Keep mask out of plaque interior
    mask[plaque] = 0

    cleaned_bgr = cv2.inpaint(bgr, mask, inpaintRadius=7, flags=cv2.INPAINT_TELEA)
    cleaned_rgb = cv2.cvtColor(cleaned_bgr, cv2.COLOR_BGR2RGB)
    alpha = im_rgba.split()[3]
    out = Image.fromarray(cleaned_rgb, mode="RGB").convert("RGBA")
    out.putalpha(alpha)
    return out


def save_webp_safe(im: Image.Image, dst: Path, quality: int = 82) -> None:
    import io, time
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=4)
    data = buf.getvalue()
    tmp = dst.with_suffix(".tmp.webp")
    for attempt in range(4):
        try:
            tmp.write_bytes(data)
            os.replace(tmp, dst)
            return
        except OSError:
            if attempt == 3:
                raise
            time.sleep(0.15)


def generate_front_card(hex_num: int, yao_num: int, line_label_en: str) -> Path:
    src = OSS_VI_DIR / str(hex_num) / f"{hex_num}-{yao_num}a.webp"
    dst = OSS_EN_DIR / str(hex_num) / f"{hex_num}-{yao_num}a.webp"
    dst.parent.mkdir(parents=True, exist_ok=True)

    im = Image.open(src).convert("RGBA")
    im_rgb = im.convert("RGB")
    w, h = im.size
    scale = w / 853.0

    top_box = detect_plaque_box(im_rgb, 0.091)
    bot_box = detect_plaque_box(im_rgb, 0.912)

    # Clean any stray white Chinese calligraphy remnants outside the plaques before stamping English plaques
    im = clean_chinese_stroke_remnants(im, hex_num, yao_num, top_box, bot_box)

    top_title = SHORT_PLAQUE_NAMES.get(hex_num, f"HEXAGRAM {hex_num}")
    clean_line = (line_label_en or f"Line {yao_num}").upper().strip()
    bot_title = f"LINE {yao_num} · {clean_line}"

    draw_imperial_plaque(im, top_box, top_title, int(round(38 * scale)), int(round(22 * scale)))
    draw_imperial_plaque(im, bot_box, bot_title, int(round(32 * scale)), int(round(20 * scale)))

    save_webp_safe(im, dst)
    return dst


def generate_back_card(
    hex_num: int,
    yao_num: int,
    hex_name_en: str,
    line_info: dict,
) -> Path:
    src_front = OSS_VI_DIR / str(hex_num) / f"{hex_num}-{yao_num}a.webp"
    dst = OSS_EN_DIR / str(hex_num) / f"{hex_num}-{yao_num}b.webp"
    dst.parent.mkdir(parents=True, exist_ok=True)

    W, H = 846, 1005
    base = Image.open(src_front).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    # Crop out the top & bottom plaques from backdrop blur by slightly zooming center artwork
    crop_pad_y = int(H * 0.14)
    crop_pad_x = int(W * 0.06)
    bg = base.crop((crop_pad_x, crop_pad_y, W - crop_pad_x, H - crop_pad_y)).resize((W, H), Image.Resampling.LANCZOS)
    bg = bg.filter(ImageFilter.GaussianBlur(radius=9)).convert("RGBA")

    # Warm Imperial sage-slate charcoal overlay matching oss/1/1-1b.webp aesthetic
    overlay = Image.new("RGBA", (W, H), (56, 58, 50, 205))
    im = Image.alpha_composite(bg, overlay)
    draw = ImageDraw.Draw(im)

    # Outer & inner thin classical frame with corner circles
    m1, m2 = 20, 29
    frame_col = (224, 219, 204, 190)
    draw.rectangle([m1, m1, W - m1, H - m1], outline=frame_col, width=2)
    draw.rectangle([m2, m2, W - m2, H - m2], outline=(224, 219, 204, 125), width=1)
    r_c = 15
    for cx, cy in [(m1 + r_c, m1 + r_c), (W - m1 - r_c, m1 + r_c), (m1 + r_c, H - m1 - r_c), (W - m1 - r_c, H - m1 - r_c)]:
        draw.ellipse([cx - r_c, cy - r_c, cx + r_c, cy + r_c], outline=frame_col, width=2)

    # Header bar: Left = Hexagram Name (uppercase), Right = Line Label
    f_hdr_l = load_font(FONT_BOLD, 31)
    f_hdr_r = load_font(FONT_REG, 24)
    upper_name, lower_name = HEX_TRIGRAMS[hex_num]
    hdr_left = f"#{hex_num} · {SHORT_PLAQUE_NAMES.get(hex_num, hex_name_en.upper())}"
    if draw.textbbox((0, 0), hdr_left, font=f_hdr_l)[2] > 420:
        f_hdr_l = load_font(FONT_BOLD, 25)
    pos_label = (line_info.get("positionLabelEn") or f"Line {yao_num}").strip()
    upper_bits = TRIGRAM_BITS[upper_name]
    lower_bits = TRIGRAM_BITS[lower_name]
    all_bits = list(lower_bits) + list(upper_bits)  # index 0 = Line 1 .. index 5 = Line 6
    polarity = "Yang" if all_bits[yao_num - 1] == 1 else "Yin"
    hdr_right = f"Line {yao_num} · {pos_label} ({polarity})"

    draw.text((64, 72), hdr_left, font=f_hdr_l, fill=(252, 248, 236, 255))
    rb = draw.textbbox((0, 0), hdr_right, font=f_hdr_r)
    draw.text((W - 64 - (rb[2] - rb[0]), 78), hdr_right, font=f_hdr_r, fill=(238, 224, 186, 240))

    # Subtle gold hairline under header
    draw.line([(64, 128), (W - 64, 128)], fill=(212, 175, 92, 115), width=1)

    # Center Line Title
    title_raw = (line_info.get("titleEn") or f"Hexagram {hex_num}, Line {yao_num}").strip()
    f_title = load_font(FONT_BOLD, 42)
    title_lines = wrap_text(draw, title_raw, f_title, W - 130)
    if len(title_lines) > 2:
        f_title = load_font(FONT_BOLD, 34)
        title_lines = wrap_text(draw, title_raw, f_title, W - 130)[:3]

    y_cur = 165
    for tl in title_lines:
        tb = draw.textbbox((0, 0), tl, font=f_title)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]
        draw.text(((W - tw) / 2, y_cur), tl, font=f_title, fill=(255, 252, 242, 255))
        y_cur += th + 14

    y_cur += 16

    # Classical Line Text (italic warm gold)
    yao_text = (line_info.get("yaoTextEn") or "").strip()
    if yao_text and yao_text.lower() != title_raw.lower():
        f_quote = load_font(FONT_ITALIC, 25)
        q_lines = wrap_text(draw, f'"{yao_text}"', f_quote, W - 140)[:4]
        for ql in q_lines:
            qb = draw.textbbox((0, 0), ql, font=f_quote)
            qw, qh = qb[2] - qb[0], qb[3] - qb[1]
            draw.text(((W - qw) / 2, y_cur), ql, font=f_quote, fill=(246, 222, 154, 245))
            y_cur += qh + 10
        y_cur += 18

    # Concise English Summary
    summary = (line_info.get("summaryEn") or "").strip()
    if summary:
        f_body = load_font(FONT_REG, 27)
        max_body_bottom = 775
        body_lines = wrap_text(draw, summary, f_body, W - 136)
        if y_cur + len(body_lines) * 38 > max_body_bottom:
            f_body = load_font(FONT_REG, 23)
            body_lines = wrap_text(draw, summary, f_body, W - 136)
        # Truncate gracefully only if extraordinarily long
        max_lines = max(3, (max_body_bottom - y_cur) // 34)
        if len(body_lines) > max_lines:
            body_lines = body_lines[:max_lines]
            last = body_lines[-1].rstrip(".,;: ")
            if len(last) > 3:
                body_lines[-1] = last + "..."
        for bl in body_lines:
            bb = draw.textbbox((0, 0), bl, font=f_body)
            bw, bh = bb[2] - bb[0], bb[3] - bb[1]
            draw.text(((W - bw) / 2, y_cur), bl, font=f_body, fill=(245, 242, 234, 240))
            y_cur += bh + 12

    # Bottom 6-line Trigram Diagram (Upper on left L6/L5/L4, Lower on right L3/L2/L1)
    y_diag = 824
    bar_h = 15
    row_gap = 32
    bar_w = 148
    gap_broken = 22
    f_tri_name = load_font(FONT_BOLD, 21)
    f_tri_sub = load_font(FONT_REG, 18)
    f_ln = load_font(FONT_BOLD, 20)

    def draw_bar(x_start: int, y_top: int, bit: int, active: bool):
        col = (245, 196, 74, 255) if active else (196, 192, 180, 210)
        if bit == 1:
            draw.rounded_rectangle([x_start, y_top, x_start + bar_w, y_top + bar_h], radius=4, fill=col)
        else:
            half = (bar_w - gap_broken) // 2
            draw.rounded_rectangle([x_start, y_top, x_start + half, y_top + bar_h], radius=4, fill=col)
            draw.rounded_rectangle([x_start + half + gap_broken, y_top, x_start + bar_w, y_top + bar_h], radius=4, fill=col)

    # Left label: Upper Trigram (safe margin from x=212 bar start)
    u_pin = TRIGRAM_PINYIN[upper_name]
    draw.text((54, y_diag + 10), upper_name, font=f_tri_name, fill=(250, 246, 235, 245))
    draw.text((54, y_diag + 40), f"({u_pin})", font=f_tri_sub, fill=(215, 208, 192, 220))

    # Right label: Lower Trigram (safe margin from x=634 bar end)
    l_pin = TRIGRAM_PINYIN[lower_name]
    lb1 = draw.textbbox((0, 0), lower_name, font=f_tri_name)
    lb2 = draw.textbbox((0, 0), f"({l_pin})", font=f_tri_sub)
    draw.text((W - 54 - (lb1[2] - lb1[0]), y_diag + 10), lower_name, font=f_tri_name, fill=(250, 246, 235, 245))
    draw.text((W - 54 - (lb2[2] - lb2[0]), y_diag + 40), f"({l_pin})", font=f_tri_sub, fill=(215, 208, 192, 220))

    # Draw Upper trigram bars (L6, L5, L4 from top to bottom)
    for idx_row, line_idx in enumerate([6, 5, 4]):
        yt = y_diag + idx_row * row_gap
        is_act = (line_idx == yao_num)
        draw_bar(212, yt, all_bits[line_idx - 1], is_act)
        lcol = (245, 196, 74, 255) if is_act else (210, 206, 194, 210)
        draw.text((374, yt - 4), f"L{line_idx}", font=f_ln, fill=lcol)

    # Draw Lower trigram bars (L3, L2, L1 from top to bottom)
    for idx_row, line_idx in enumerate([3, 2, 1]):
        yt = y_diag + idx_row * row_gap
        is_act = (line_idx == yao_num)
        lcol = (245, 196, 74, 255) if is_act else (210, 206, 194, 210)
        draw.text((444, yt - 4), f"L{line_idx}", font=f_ln, fill=lcol)
        draw_bar(486, yt, all_bits[line_idx - 1], is_act)

    im.convert("RGB").save(dst, "WEBP", quality=82, method=4)
    return dst


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", type=str, default="", help="Comma-separated hexagram numbers to generate (e.g. 1,26,60)")
    parser.add_argument("--fronts-only", action="store_true", help="Only regenerate front cards (a.webp)")
    args = parser.parse_args()

    catalog = load_catalog_data()
    if args.only:
        hex_nums = [int(x.strip()) for x in args.only.split(",") if x.strip()]
    else:
        hex_nums = list(range(1, 65))

    front_count = 0
    back_count = 0
    for hnum in hex_nums:
        hinfo = catalog[hnum]
        lines = {l["position"]: l for l in hinfo["lines"]}
        for ynum in range(1, 7):
            linfo = lines.get(ynum, {"position": ynum, "positionLabelEn": f"Line {ynum}", "titleEn": "", "yaoTextEn": "", "summaryEn": ""})
            generate_front_card(hnum, ynum, linfo.get("positionLabelEn", f"Line {ynum}"))
            front_count += 1
            if not args.fronts_only:
                generate_back_card(hnum, ynum, hinfo["nameEn"], linfo)
                back_count += 1
        if hnum % 16 == 0 or args.only:
            print(f"  Generated hexagram #{hnum:02d} ({hinfo['nameEn']}): 6 fronts" + ("" if args.fronts_only else " + 6 backs"))

    print(f"DONE: Generated {front_count} front + {back_count} back English Yao cards in {OSS_EN_DIR}")


if __name__ == "__main__":
    main()
