---
name: app-store-assets
description: Design an app icon and store screenshots, then export every size the Apple App Store, Google Play and the web need, with bundled Python scripts. Covers icon concepts in popular styles (glassmorphism, liquid glass, flat, gradient, clay 3D, neumorphism, neon, pixel and more) and image-generation prompts (or a hand-written SVG), iOS/macOS asset catalogs, Android adaptive and legacy icons, Play Store icon and feature graphic (the Play cover), favicons and PWA icons, and captioned App Store and Play screenshots at every required size. Use when asked to "make an app icon", "generate icon sizes", "create a favicon", "app store screenshots", "Play Store screenshots", "Play Store cover", "feature graphic", "store listing images", "glassmorphism icon", "icon in a style", or "resize my icon for iOS and Android".
---

> Published on [Iconik](https://www.iconikai.com/skills/app-store-assets) (iconikai.com), version `1.0.2`. This folder is a mirror; for updates, version pinning and the scanned release, install from https://www.iconikai.com/skills/app-store-assets.

# App Store Assets

One master icon and a few raw screenshots in, every file the stores and the web need out.
Two scripts do the exporting; your job is the design and the words.

Needs Python 3 with Pillow (`pip install pillow`). SVG masters also need `cairosvg`.
Both scripts write only inside the `--out` folder you give them.

## 1. Ask first (one message)

- **What do you need?** Icon, screenshots, Play cover, or all of them.
- **Platforms:** iOS, iPadOS, macOS, Android, web (favicon and PWA). Default: iOS, Android, web.
- **Icon source:** do they already have a master image? If not, how to make one:
  - **Image model** (ChatGPT/gpt-image, Gemini, Midjourney, Firefly; Codex can generate images
    itself): you write the prompts in step 2.
  - **SVG only:** you draw a simple vector icon by hand. Best for flat, geometric marks.
- **Screenshots:** ask for raw screenshots of the app (simulator or device, portrait, the
  real UI) and what the app does best. Which stores, and does it run on iPad?
- Brand colours and any logo or font they must use.

## 2. Design the icon

Read `references/icon-design.md` and `references/styles.md` first. Then propose three short
concepts (one line each: the symbol, the style, the background, why it fits) and let the user
pick. Offer the styles that suit the app's category, or the one the user names (glassmorphism,
liquid glass, flat, gradient, clay 3D, neon and others are in `styles.md`).

- **With an image model:** write one prompt per concept using the template in
  `references/icon-design.md`. Ask for a 1024x1024 square, full-bleed, no rounded corners, no
  text, no mockup. If you can generate images yourself (Codex, or an image tool you have), make
  them; otherwise give the user the prompts to paste. Generate 2 to 4 per concept and compare.
- **SVG:** write a 1024x1024 `viewBox` SVG with a few simple shapes, a solid or gradient
  background filling the square, and the symbol inside the middle 66% (Android and maskable
  safe zones). No text unless it is one letter. Check it at 32px before going on.
- Test the pick small: view it at 32px and 64px. If the symbol blurs, simplify it.

## 3. Export every icon size

```bash
python3 scripts/make_icons.py icon.png --out app-icons --bg "#RRGGBB"
```

- `--platforms ios,macos,android,web` picks platforms (default all four).
- `--bg` is the background colour for removing transparency (App Store and Play want opaque
  icons), for the Android adaptive background and for the maskable web icon.
- `--foreground logo.png` gives Android a separate adaptive foreground (logo on transparent).
- `--dark dark.png` and `--tinted tinted.png` add the iOS 18+ variants.

It writes:

- iOS: an `AppIcon.appiconset` with the single 1024 size (Xcode 14+), plus every size and its
  `Contents.json` for older projects.
- macOS: an `AppIcon.appiconset` from 16 to 1024.
- Android:
  - `res/mipmap-*` with the legacy, round and adaptive foreground icons;
  - `mipmap-anydpi-v26` XML and the background colour;
  - the 512px Play Store icon.
- Web:
  - `favicon.ico` (16, 32 and 48);
  - `apple-touch-icon` 180, icons at 192 and 512, a maskable 512;
  - `head.html` and `manifest-icons.json` snippets to paste.

Tell the user where each folder goes. Full sizes and rules: `references/specs.md`.

## 4. Write the screenshot captions

Read `references/screenshots.md` first. Then draft one caption per screenshot, in the order
they will appear:

- 3 to 7 words, a benefit, not a feature list. Optional short subline.
- The first three carry the listing: lead with the main value.
- Mark one or two key words with `*stars*` to colour them with the accent.

Confirm the captions and order with the user.

## 5. Make the screenshots

Write `shots.json` next to the raw screenshots (format in the script's header, or
`python3 scripts/make_screenshots.py --help`), with the brand colours, then:

```bash
python3 scripts/make_screenshots.py shots.json --out store-screenshots
```

- Default sizes:
  - App Store: iPhone 6.9" and 6.5", iPad 13".
  - Google Play: phone 1080x1920, 7" and 10" tablets.
  - Change them with `--devices` (`--list-devices` shows all) and `--landscape`.
- **Play cover (feature graphic, 1024x500):** the banner at the top of the Play listing. Add
  `"feature_graphic"` to the JSON with a short title (accent words in `*stars*`), an optional
  `subtitle`, and either `"icon": "icon.png"` (the icon as a tile on the right) or
  `"image": "raw/home.png"` (a screenshot). A JSON with only `feature_graphic` makes just the
  cover. To use your own artwork (for example from an image model, 1024x500, no text near the
  edges), run `--plain cover.png --devices play-feature-graphic`.
- `--plain raw/*.png` skips captions and fits each screenshot to every size.
- Output is opaque PNG, which both stores accept.
- Use a background that contrasts with the icon, so the icon tile stands out on the cover.

Open a few results and check: text readable at thumbnail size, nothing important cut off,
captions match the screen below them. Fix and re-run.

## 6. Hand over

List what was made, where each folder goes (Xcode asset catalog, Android `res/`, the website
root, App Store Connect, Play Console), and anything still missing: an iPad set when the app
supports iPad, or localised captions.

## Credits

Sizes and rules come from Apple's Human Interface Guidelines and App Store Connect help, Android
developer docs and Play Console help, and web.dev and Evil Martians' favicon guide. See
`references/specs.md` for links.
