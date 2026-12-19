#!/usr/bin/env python3
"""Make every app icon size for iOS, macOS, Android, Google Play and the web from one master image.

Usage:
  python3 make_icons.py icon.png --out icons/
  python3 make_icons.py icon.png --out icons/ --bg "#0F172A" --platforms ios,android,web
  python3 make_icons.py icon.png --out icons/ --foreground logo.png --bg "#FFFFFF"   # Android adaptive layers
  python3 make_icons.py icon.png --out icons/ --dark dark.png --tinted tinted.png     # iOS 18+ variants

Input: a square PNG or JPEG, ideally 1024x1024 or larger (SVG works if cairosvg is installed).
Needs Pillow (pip install pillow). Writes only inside --out. Prints a summary of every file.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    sys.exit("Pillow is needed: pip install pillow")

# iOS "All Sizes" list (idiom, size in points, scale). Xcode 14+ also accepts the single 1024.
IOS_ICONS = [
    ("iphone", "20x20", 2), ("iphone", "20x20", 3), ("iphone", "29x29", 2), ("iphone", "29x29", 3),
    ("iphone", "40x40", 2), ("iphone", "40x40", 3), ("iphone", "60x60", 2), ("iphone", "60x60", 3),
    ("ipad", "20x20", 1), ("ipad", "20x20", 2), ("ipad", "29x29", 1), ("ipad", "29x29", 2),
    ("ipad", "40x40", 1), ("ipad", "40x40", 2), ("ipad", "76x76", 1), ("ipad", "76x76", 2),
    ("ipad", "83.5x83.5", 2), ("ios-marketing", "1024x1024", 1),
]
MAC_ICONS = [(s, sc) for s in (16, 32, 128, 256, 512) for sc in (1, 2)]
# Android launcher icon: 48dp. Adaptive layers: 108dp, logo inside the middle 66dp.
DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}


def load(path: str) -> Image.Image:
    p = Path(path)
    if not p.exists():
        sys.exit(f"Not found: {path}")
    if p.suffix.lower() == ".svg":
        try:
            import cairosvg  # optional
        except ImportError:
            sys.exit("To use an SVG, pip install cairosvg, or export it to a 1024x1024 PNG first.")
        import io

        return Image.open(io.BytesIO(cairosvg.svg2png(url=str(p), output_width=2048, output_height=2048))).convert("RGBA")
    return Image.open(p).convert("RGBA")


def square(img: Image.Image) -> Image.Image:
    """Center-crop to a square (warns, since icons should be designed square)."""
    w, h = img.size
    if w == h:
        return img
    print(f"  note: the image is {w}x{h}, not square; cropping the center.")
    s = min(w, h)
    return img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))


def parse_color(value: str | None) -> tuple[int, int, int, int] | None:
    if not value:
        return None
    v = value.lstrip("#")
    if len(v) == 3:
        v = "".join(c * 2 for c in v)
    if len(v) != 6:
        sys.exit(f"Colours are #RRGGBB, got {value}")
    return (int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16), 255)


def corner_color(img: Image.Image) -> tuple[int, int, int, int]:
    """A background for flattening when none is given: the top-left pixel, or white if transparent."""
    px = img.getpixel((0, 0))
    return px if px[3] == 255 else (255, 255, 255, 255)


def flatten(img: Image.Image, bg: tuple[int, int, int, int]) -> Image.Image:
    """Remove transparency (App Store and Play want opaque icons)."""
    base = Image.new("RGBA", img.size, bg)
    base.alpha_composite(img)
    return base.convert("RGB")


def resize(img: Image.Image, px: int) -> Image.Image:
    return img.resize((px, px), Image.LANCZOS)


def on_canvas(logo: Image.Image, px: int, fraction: float, bg=(0, 0, 0, 0)) -> Image.Image:
    """Place the logo centered, scaled to fraction of the canvas (for safe zones)."""
    canvas = Image.new("RGBA", (px, px), bg)
    inner = max(1, round(px * fraction))
    canvas.alpha_composite(resize(logo, inner), ((px - inner) // 2, (px - inner) // 2))
    return canvas


def circle(img: Image.Image) -> Image.Image:
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, img.size[0] - 1, img.size[1] - 1), fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def save(img: Image.Image, path: Path, made: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    made.append(f"{path} ({img.size[0]}x{img.size[1]})")


def make_ios(master, out: Path, bg, dark, tinted, made):
    flat = flatten(master, bg)
    info = {"author": "xcode", "version": 1}
    # Single size (Xcode 14+): one 1024, plus the optional iOS 18 dark and tinted variants.
    d = out / "ios" / "AppIcon.appiconset"
    save(resize(flat, 1024), d / "icon-1024.png", made)
    single = [{"filename": "icon-1024.png", "idiom": "universal", "platform": "ios", "size": "1024x1024"}]
    for variant, img in (("dark", dark), ("tinted", tinted)):
        if img is None:
            continue
        img = resize(square(img), 1024)
        if variant == "tinted":
            img = img.convert("LA").convert("RGBA")  # grayscale; the system applies the tint
        save(img, d / f"icon-1024-{variant}.png", made)  # dark keeps transparency: the system draws the background
        single.append({"appearances": [{"appearance": "luminosity", "value": variant}], "filename": f"icon-1024-{variant}.png",
                       "idiom": "universal", "platform": "ios", "size": "1024x1024"})
    (d / "Contents.json").write_text(json.dumps({"images": single, "info": info}, indent=2))
    made.append(f"{d / 'Contents.json'} (single size, Xcode 14+)")
    # Every size, for older Xcode versions or projects that keep all files.
    legacy = out / "ios" / "AppIcon-all-sizes.appiconset"
    images = []
    for idiom, size, scale in IOS_ICONS:
        pt = size.split("x")[0]
        px = round(float(pt) * scale)
        name = "icon-1024.png" if idiom == "ios-marketing" else f"icon-{pt}@{scale}x.png"
        if not any(e["filename"] == name for e in images):
            save(resize(flat, px), legacy / name, made)
        images.append({"filename": name, "idiom": idiom, "scale": f"{scale}x", "size": size})
    (legacy / "Contents.json").write_text(json.dumps({"images": images, "info": info}, indent=2))
    made.append(f"{legacy / 'Contents.json'} (every size)")


def make_macos(master, out: Path, made):
    d = out / "macos" / "AppIcon.appiconset"
    images = []
    for size, scale in MAC_ICONS:
        name = f"icon_{size}x{size}{'@2x' if scale == 2 else ''}.png"
        save(resize(master, size * scale), d / name, made)  # macOS icons keep their own shape and transparency
        images.append({"filename": name, "idiom": "mac", "scale": f"{scale}x", "size": f"{size}x{size}"})
    (d / "Contents.json").write_text(json.dumps({"images": images, "info": {"author": "xcode", "version": 1}}, indent=2))
    made.append(f"{d / 'Contents.json'}")


def make_android(master, out: Path, bg, foreground, made):
    res = out / "android" / "res"
    flat = flatten(master, bg)
    fg = foreground if foreground is not None else master
    for name, mult in DENSITIES.items():
        px = round(48 * mult)
        save(resize(flat, px), res / f"mipmap-{name}" / "ic_launcher.png", made)
        save(circle(resize(flat, px)), res / f"mipmap-{name}" / "ic_launcher_round.png", made)
        # Adaptive foreground: 108dp canvas, logo in the 66dp safe zone (61%).
        save(on_canvas(fg, round(108 * mult), 66 / 108), res / f"mipmap-{name}" / "ic_launcher_foreground.png", made)
    hexbg = "#{:02X}{:02X}{:02X}".format(*bg[:3])
    (res / "values").mkdir(parents=True, exist_ok=True)
    (res / "values" / "ic_launcher_background.xml").write_text(
        f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{hexbg}</color>\n</resources>\n'
    )
    xml = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background"/>\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
        '    <monochrome android:drawable="@mipmap/ic_launcher_foreground"/>\n'
        "</adaptive-icon>\n"
    )
    (res / "mipmap-anydpi-v26").mkdir(parents=True, exist_ok=True)
    for n in ("ic_launcher.xml", "ic_launcher_round.xml"):
        (res / "mipmap-anydpi-v26" / n).write_text(xml)
    made.append(f"{res / 'mipmap-anydpi-v26'} (adaptive icon XML) and values/ic_launcher_background.xml ({hexbg})")
    save(resize(flat, 512), out / "android" / "play-store-icon-512.png", made)


def make_web(master, out: Path, bg, svg_path, made):
    d = out / "web"
    flat = flatten(master, bg)
    d.mkdir(parents=True, exist_ok=True)
    master.save(d / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    made.append(f"{d / 'favicon.ico'} (16, 32, 48)")
    save(resize(master, 32), d / "favicon-32.png", made)
    save(resize(master, 16), d / "favicon-16.png", made)
    save(resize(flat, 180), d / "apple-touch-icon.png", made)  # iOS adds its own corners: keep it opaque
    save(resize(master, 192), d / "icon-192.png", made)
    save(resize(master, 512), d / "icon-512.png", made)
    # Maskable: everything that matters inside the middle 80% circle.
    save(on_canvas(master, 512, 0.8, bg).convert("RGB"), d / "icon-maskable-512.png", made)
    if svg_path:
        (d / "icon.svg").write_bytes(Path(svg_path).read_bytes())
        made.append(f"{d / 'icon.svg'}")
    manifest = {
        "icons": [
            {"src": "/icon-192.png", "type": "image/png", "sizes": "192x192"},
            {"src": "/icon-512.png", "type": "image/png", "sizes": "512x512"},
            {"src": "/icon-maskable-512.png", "type": "image/png", "sizes": "512x512", "purpose": "maskable"},
        ]
    }
    (d / "manifest-icons.json").write_text(json.dumps(manifest, indent=2))
    head = ['<link rel="icon" href="/favicon.ico" sizes="32x32">']
    if svg_path:
        head.append('<link rel="icon" href="/icon.svg" type="image/svg+xml">')
    head += ['<link rel="apple-touch-icon" href="/apple-touch-icon.png">', '<link rel="manifest" href="/manifest.webmanifest">']
    (d / "head.html").write_text("\n".join(head) + "\n")
    made.append(f"{d / 'manifest-icons.json'} and {d / 'head.html'} (paste into the manifest and <head>)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("image", help="master icon: square PNG/JPEG, 1024x1024 or larger (or SVG with cairosvg)")
    ap.add_argument("--out", default="app-icons", help="output folder (default app-icons)")
    ap.add_argument("--platforms", default="ios,macos,android,web", help="comma list: ios, macos, android, web")
    ap.add_argument("--bg", help="background #RRGGBB used to remove transparency and for Android/maskable")
    ap.add_argument("--foreground", help="Android adaptive foreground (logo on transparent), default: the master")
    ap.add_argument("--dark", help="iOS 18+ dark variant (transparent background)")
    ap.add_argument("--tinted", help="iOS 18+ tinted variant (made grayscale)")
    a = ap.parse_args()

    master = square(load(a.image))
    if master.size[0] < 1024:
        print(f"  warning: the master is {master.size[0]}px; 1024px or larger gives sharp store icons.")
    bg = parse_color(a.bg) or corner_color(master)
    out = Path(a.out)
    platforms = {p.strip() for p in a.platforms.split(",") if p.strip()}
    unknown = platforms - {"ios", "macos", "android", "web"}
    if unknown:
        sys.exit(f"Unknown platforms: {', '.join(sorted(unknown))}")
    made: list[str] = []
    if "ios" in platforms:
        make_ios(master, out, bg, load(a.dark) if a.dark else None, load(a.tinted) if a.tinted else None, made)
    if "macos" in platforms:
        make_macos(master, out, made)
    if "android" in platforms:
        make_android(master, out, bg, square(load(a.foreground)) if a.foreground else None, made)
    if "web" in platforms:
        make_web(master, out, bg, a.image if a.image.lower().endswith(".svg") else None, made)
    print(f"Made {len(made)} files in {out}/:")
    for m in made:
        print("  " + m)


if __name__ == "__main__":
    main()
