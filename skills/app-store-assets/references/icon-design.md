# Designing the app icon

## Rules (Apple HIG and Material, in short)
- **One idea.** A single symbol, few shapes, a plain background (solid or a soft gradient).
- **No words.** One letter at most, and never words like "New" or "Free".
  No screenshots, photos or copied UI.
- **Readable small.** Test at 32px. Thin lines and fine detail vanish; use bold shapes.
- **Centered.** Keep the symbol in the middle 66% so Android and web masks never cut it.
- **No baked effects.** No rounded corners, outer shadows, glare or borders; the system adds them.
  Effects inside the symbol (glass, glow, 3D shading) are fine when the style calls for them.
- **Square and opaque.** Full-bleed 1024x1024 with no transparent areas, except the iOS dark variant.
- **Same everywhere.** One design for iOS, Android and web; it should still work in dark mode,
  tinted (grayscale) and Android themed (monochrome).
- **Stand out.** Look at the category's top apps and avoid their colours and symbols.
- **No badges.** No ranking, deal or store badges (Play rejects them).

## Three concepts
Give the user three lines before generating anything:

```
A) Symbol: <what>, style: <from styles.md>, background: <colour/gradient>, why: <what it says about the app>
B) ...
C) ...
```

Vary the idea, not just the colour: a literal object, an abstract mark, a letterform.

## Image model prompt template
```
App icon for <app name>, <one line: what the app does>.
Subject: <one simple symbol>, centered, filling about 60% of the canvas.
Style: <the prompt fragment for the chosen style in styles.md>, bold simple shapes, clean edges.
Colours: <background colour or gradient>, <symbol colours>; high contrast.
Square 1024x1024, full-bleed background, no rounded corners, no border, no text, no letters,
no device mockup, no drop shadow, no transparent background.
```

- Generate 2 to 4 per concept.
- If the model adds text or a frame, say so again in the prompt ("no text anywhere").
- For an Android adaptive foreground, ask for the symbol alone on a transparent or plain
  background, then remove the background before export.

## SVG path (no image model)
- `viewBox="0 0 1024 1024"` and a background `<rect>` filling the square.
- Two to five shapes, no strokes under 24 units wide, and no text elements (draw a letter as a path).
- Keep the symbol inside x and y 174 to 850 (the 66% safe zone).
- Export to PNG with `cairosvg` (the script does this when cairosvg is installed), or give the
  SVG to the web as `icon.svg`.
