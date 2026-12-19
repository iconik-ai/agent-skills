#!/usr/bin/env python3
"""Make store screenshots for the App Store and Google Play from your app's raw screenshots.

Each output has a headline (and an optional subline) at the top and the app screenshot below,
on a solid or gradient background, at every size each store asks for. Opaque PNGs, no alpha.

Usage:
  python3 make_screenshots.py shots.json --out store-screenshots/
  python3 make_screenshots.py shots.json --out store-screenshots/ --devices iphone-6.9,android-phone
  python3 make_screenshots.py --list-devices
  python3 make_screenshots.py --plain raw/*.png --out store-screenshots/   # no captions: fit to each size

shots.json:
  {
    "background": ["#0F172A", "#1E3A8A"],      # one colour, or two for a top-to-bottom gradient
    "text_color": "#FFFFFF",
    "accent_color": "#FACC15",                 # optional: colours words wrapped in *stars*
    "font": "/path/to/Bold.ttf",               # optional: otherwise a system bold font
    "devices": ["iphone-6.9", "iphone-6.5", "ipad-13", "android-phone"],
    "shots": [
      {"image": "raw/home.png", "title": "Plan your *whole week* in seconds", "subtitle": "Drag, drop, done"},
      {"image": "raw/stats.png", "title": "See where your time goes"}
    ],
    "feature_graphic": {"title": "Plan less. Do more.", "image": "raw/home.png"}   # optional, Play 1024x500
  }

Play cover (feature graphic, 1024x500, the banner at the top of a Play listing):
  "feature_graphic": {"title": "...", "subtitle": "...", "icon": "icon.png"}   # icon instead of a screenshot
  A config with only "feature_graphic" (no "shots") makes just the cover.
  python3 make_screenshots.py --plain cover-art.png --devices play-feature-graphic   # fit your own artwork

Paths in shots.json are relative to the JSON file. Needs Pillow (pip install pillow).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
except ImportError:
    sys.exit("Pillow is needed: pip install pillow")

# Portrait pixel sizes. Landscape (--landscape) swaps them.
DEVICES: dict[str, tuple[int, int, str]] = {
    "iphone-6.9": (1320, 2868, "App Store iPhone 6.9\" (also covers 6.7\")"),
    "iphone-6.5": (1284, 2778, "App Store iPhone 6.5\" (needed if you skip 6.9\")"),
    "iphone-6.3": (1206, 2622, "App Store iPhone 6.3\" / 6.1\" Dynamic Island"),
    "iphone-5.5": (1242, 2208, "App Store iPhone 5.5\" (home button)"),
    "ipad-13": (2064, 2752, "App Store iPad 13\" (needed if the app runs on iPad)"),
    "ipad-12.9": (2048, 2732, "App Store iPad 12.9\""),
    "android-phone": (1080, 1920, "Google Play phone (9:16, 1080px: eligible for featuring)"),
    "android-tablet-7": (1440, 2560, "Google Play 7\" tablet (9:16)"),
    "android-tablet-10": (2160, 3840, "Google Play 10\" tablet (9:16)"),
    "play-feature-graphic": (1024, 500, "Google Play feature graphic, the listing cover (--plain only)"),
}
DEFAULT_DEVICES = ["iphone-6.9", "iphone-6.5", "ipad-13", "android-phone", "android-tablet-7", "android-tablet-10"]
FONT_CANDIDATES = [
    "/System/Library/Fonts/SFNS.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/Library/Fonts/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
]


def color(value: str) -> tuple[int, int, int]:
    v = value.lstrip("#")
    if len(v) == 3:
        v = "".join(c * 2 for c in v)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", v):
        sys.exit(f"Colours are #RRGGBB, got {value}")
    return int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16)


def font(path: str | None, size: int) -> ImageFont.FreeTypeFont:
    for p in [path] if path else FONT_CANDIDATES:
        if p and Path(p).exists():
            try:
                f = ImageFont.truetype(p, size)
                if p.endswith("SFNS.ttf"):
                    try:
                        f.set_variation_by_name("Bold")
                    except Exception:
                        pass
                return f
            except OSError:
                continue
    if path:
        sys.exit(f"Font not found: {path}")
    return ImageFont.load_default(size=size)


def background(w: int, h: int, bg) -> Image.Image:
    cols = [color(c) for c in (bg if isinstance(bg, list) else [bg])]
    if len(cols) == 1:
        return Image.new("RGB", (w, h), cols[0])
    top, bottom = cols[0], cols[-1]
    grad = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        grad.putpixel((0, y), tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return grad.resize((w, h))


def words_of(text: str) -> list[tuple[str, bool]]:
    """Words with a flag for *accented* phrases (the stars may span several words)."""
    out, on = [], False
    for raw in text.split():
        start, end = raw.startswith("*"), raw.endswith("*") and len(raw) > 1
        word = raw.strip("*")
        styled = on or start
        if start and not end:
            on = True
        elif end:
            on = False
        out.append((word, styled))
    return out


def wrap(draw, text: str, f, max_w: int) -> list[list[tuple[str, bool]]]:
    lines, line = [], []
    for w in words_of(text):
        trial = " ".join(x for x, _ in line + [w])
        if draw.textlength(trial, font=f) <= max_w or not line:
            line.append(w)
        else:
            lines.append(line)
            line = [w]
    if line:
        lines.append(line)
    return lines


def line_width(draw, line, f) -> float:
    return draw.textlength(" ".join(x for x, _ in line), font=f)


def draw_rich(draw, x: float, y: int, line, f, base, accent) -> None:
    """Draw one line word by word; accented words use the accent colour."""
    space = draw.textlength(" ", font=f)
    for word, styled in line:
        draw.text((x, y), word, font=f, fill=accent if styled and accent else base)
        x += draw.textlength(word, font=f) + space


def fit_text(draw, text: str, font_path, max_w: int, max_lines: int, start: int):
    size = start
    while size > 12:
        f = font(font_path, size)
        lines = wrap(draw, text, f, max_w)
        if len(lines) <= max_lines and all(line_width(draw, l, f) <= max_w for l in lines):
            return f, lines
        size = int(size * 0.92)
    f = font(font_path, size)
    return f, wrap(draw, text, f, max_w)


def rounded(img: Image.Image, radius: int) -> Image.Image:
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.size[0] - 1, img.size[1] - 1), radius=radius, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out


def compose(shot: Image.Image, w: int, h: int, cfg: dict, title: str, subtitle: str) -> Image.Image:
    canvas = background(w, h, cfg.get("background", "#111827")).convert("RGBA")
    draw = ImageDraw.Draw(canvas)
    text_col, accent = color(cfg.get("text_color", "#FFFFFF")), cfg.get("accent_color")
    accent = color(accent) if accent else None
    pad = round(w * 0.07)
    y = round(h * 0.055)
    if title:
        f, lines = fit_text(draw, title, cfg.get("font"), w - 2 * pad, 3, round(w * 0.085))
        lh = round(f.size * 1.18)
        for line in lines:
            draw_rich(draw, (w - line_width(draw, line, f)) / 2, y, line, f, text_col, accent)
            y += lh
    if subtitle:
        y += round(h * 0.008)
        f, lines = fit_text(draw, subtitle, cfg.get("font"), w - 2 * pad, 2, round(w * 0.045))
        sub_col = tuple(round(c * 0.8 + b * 0.2) for c, b in zip(text_col, color(_first(cfg.get("background", "#111827")))))
        for line in lines:
            draw_rich(draw, (w - line_width(draw, line, f)) / 2, y, line, f, sub_col, None)
            y += round(f.size * 1.25)
    y += round(h * 0.035)
    # The app screenshot: as large as fits below the text, rounded, with a soft shadow.
    room_w, room_h = w - 2 * pad, h - y - round(h * 0.04)
    scale = min(room_w / shot.width, room_h / shot.height)
    sw, sh = max(1, round(shot.width * scale)), max(1, round(shot.height * scale))
    img = rounded(shot.convert("RGB").resize((sw, sh), Image.LANCZOS), round(sw * 0.06))
    x = (w - sw) // 2
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x, y + round(h * 0.01), x + sw, y + sh + round(h * 0.01)), radius=round(sw * 0.06), fill=(0, 0, 0, 110))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(round(w * 0.025))))
    canvas.alpha_composite(img, (x, y))
    return canvas.convert("RGB")


def _first(bg):
    return bg[0] if isinstance(bg, list) else bg


def fit_plain(shot: Image.Image, w: int, h: int, fill=(0, 0, 0)) -> Image.Image:
    """No captions: scale to cover the size, crop the overflow evenly (no stretching)."""
    scale = max(w / shot.width, h / shot.height)
    img = shot.convert("RGB").resize((round(shot.width * scale), round(shot.height * scale)), Image.LANCZOS)
    left, top = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((left, top, left + w, top + h))


def feature_graphic(cfg: dict, base: Path, out: Path) -> Path:
    fg = cfg["feature_graphic"]
    w, h = 1024, 500
    canvas = background(w, h, cfg.get("background", "#111827")).convert("RGBA")
    draw = ImageDraw.Draw(canvas)
    art = fg.get("image") or fg.get("icon")
    text_w = w * 0.55 if art else w * 0.86
    text_col = color(cfg.get("text_color", "#FFFFFF"))
    f, lines = fit_text(draw, fg.get("title", ""), cfg.get("font"), round(text_w), 3, 64)
    lh = round(f.size * 1.15)
    sub, sf = None, None
    if fg.get("subtitle"):
        sf, sub = fit_text(draw, fg["subtitle"], cfg.get("font"), round(text_w), 2, 30)
    block = lh * len(lines) + (round(sf.size * 1.3) * len(sub) + 14 if sub else 0)
    y = (h - block) // 2
    accent = color(cfg["accent_color"]) if cfg.get("accent_color") else None
    for line in lines:
        draw_rich(draw, 60, y, line, f, text_col, accent)
        y += lh
    if sub:
        y += 14
        sub_col = tuple(round(c * 0.8 + b * 0.2) for c, b in zip(text_col, color(_first(cfg.get("background", "#111827")))))
        for line in sub:
            draw_rich(draw, 60, y, line, sf, sub_col, None)
            y += round(sf.size * 1.3)
    if fg.get("icon") and not fg.get("image"):
        # The app icon as a rounded tile with a soft shadow, on the right.
        icon = Image.open(base / fg["icon"]).convert("RGB")
        s = round(h * 0.56)
        tile = rounded(icon.resize((s, s), Image.LANCZOS), round(s * 0.22))
        x0, y0 = w - s - 90, (h - s) // 2
        shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rounded_rectangle((x0, y0 + 10, x0 + s, y0 + s + 10), radius=round(s * 0.22), fill=(0, 0, 0, 90))
        canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)))
        canvas.alpha_composite(tile, (x0, y0))
    if fg.get("image"):
        shot = Image.open(base / fg["image"]).convert("RGB")
        sh = round(h * 0.86)
        sw = round(shot.width * sh / shot.height)
        canvas.alpha_composite(rounded(shot.resize((sw, sh), Image.LANCZOS), round(sw * 0.06)), (w - sw - 60, (h - sh) // 2))
    path = out / "google-play" / "feature-graphic-1024x500.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(path, optimize=True)
    return path


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("config", nargs="?", help="shots.json (see above)")
    ap.add_argument("--out", default="store-screenshots")
    ap.add_argument("--devices", help="comma list; overrides the config. See --list-devices")
    ap.add_argument("--landscape", action="store_true", help="landscape sizes instead of portrait")
    ap.add_argument("--plain", nargs="+", metavar="IMAGE", help="no captions: fit these screenshots to each size")
    ap.add_argument("--list-devices", action="store_true")
    a = ap.parse_args()

    if a.list_devices:
        for k, (w, h, label) in DEVICES.items():
            print(f"{k:18} {w}x{h}  {label}")
        return
    cfg, base = {}, Path(".")
    if a.config:
        base = Path(a.config).resolve().parent
        cfg = json.loads(Path(a.config).read_text())
    elif not a.plain:
        ap.error("give shots.json or --plain IMAGE ...")
    devices = [d.strip() for d in (a.devices.split(",") if a.devices else cfg.get("devices", DEFAULT_DEVICES))]
    unknown = [d for d in devices if d not in DEVICES]
    if unknown:
        sys.exit(f"Unknown devices: {', '.join(unknown)}. See --list-devices")
    shots = [{"image": p} for p in a.plain] if a.plain else cfg.get("shots", [])
    if not shots and not cfg.get("feature_graphic"):
        sys.exit("No shots given.")
    if len(shots) > 10:
        print("  note: the App Store takes at most 10 per size and Google Play 8 for phones.")
    out = Path(a.out)
    made = []
    for dev in devices:
        w, h, _ = DEVICES[dev]
        if dev == "play-feature-graphic" and not a.plain:
            continue  # with captions, the cover comes from "feature_graphic" in the config
        if a.landscape and w < h:
            w, h = h, w
        for i, s in enumerate(shots, 1):
            src = Path(s["image"]) if a.plain else base / s["image"]
            if not src.exists():
                sys.exit(f"Not found: {src}")
            shot = Image.open(src)
            img = fit_plain(shot, w, h) if a.plain else compose(shot, w, h, cfg, s.get("title", ""), s.get("subtitle", ""))
            path = out / dev / f"{i:02d}.png"
            path.parent.mkdir(parents=True, exist_ok=True)
            img.save(path, optimize=True)
            made.append(f"{path} ({w}x{h})")
    if cfg.get("feature_graphic"):
        made.append(f"{feature_graphic(cfg, base, out)} (1024x500)")
    print(f"Made {len(made)} images in {out}/:")
    for m in made:
        print("  " + m)


if __name__ == "__main__":
    main()
