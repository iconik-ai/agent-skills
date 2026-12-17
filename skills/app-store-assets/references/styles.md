# Icon styles

Pick one style per concept. Each entry: the look, the prompt fragment for the template's
`Style:` line, and what to watch. Every style still follows the rules in `icon-design.md`:
one symbol, no text, full-bleed square, readable at 32px, no baked rounded corners or frame.

| Style | Best for |
|---|---|
| Glassmorphism | modern utilities, AI, finance, weather |
| Liquid glass | apps that should feel native on iOS 26 |
| Flat | tools, productivity, anything that must read tiny |
| Vibrant gradient | social, creative, consumer apps |
| Mesh / aurora gradient | AI, wellness, music, brand-led apps |
| Soft 3D / clay | games, kids, friendly consumer apps |
| Realistic 3D | premium, hardware, camera, pro tools |
| Neumorphism | calm utilities, smart home, settings-like apps |
| Line / outline | minimal, developer and note apps |
| Duotone | strong brands with two colours |
| Monogram | brands known by one letter |
| Isometric | building, maps, data, games |
| Pixel / retro | games, nostalgic or playful apps |
| Neon glow | night, music, gaming, VPN |
| Mascot | games, kids, communities |
| Paper cut | education, journaling, crafts |

## Glassmorphism
- **Look:** a frosted, translucent symbol over a soft colourful background; light blur, a thin
  bright edge, depth from layering.
- **Prompt:** `frosted glass symbol, translucent with soft background blur showing through,
  thin light edge highlight, layered depth, soft colourful gradient background`
- **Watch:** keep contrast between glass and background or it vanishes at 32px. Glow inside the
  symbol only; no outer drop shadow, no glare across the whole square.

## Liquid glass (iOS 26 look)
- **Look:** clean, bold shapes the system renders as glass: simple foreground layers on a solid
  or gradient background.
- **Prompt:** `clean bold foreground shape with subtle specular light, smooth rounded geometry,
  simple layered composition, solid or soft gradient background`
- **Watch:** for iOS 26, build layers in Icon Composer (see `specs.md`) and let the system add
  the glass. Do not bake glass, shine or shadow into a flat PNG meant for Icon Composer.

## Flat
- **Look:** solid colours, simple geometry, no gradients or shadows.
- **Prompt:** `flat vector, solid colours, simple geometric shapes, no gradients, no shadows`
- **Watch:** the safest at small sizes. Use two or three colours with strong contrast.

## Vibrant gradient
- **Look:** a bold symbol (often white) on a saturated two- or three-colour gradient.
- **Prompt:** `bold white symbol on a vibrant diagonal gradient from <colour> to <colour>,
  smooth, high saturation`
- **Watch:** check the gradient's darkest and lightest ends both contrast with the symbol.

## Mesh / aurora gradient
- **Look:** soft, blended colour clouds behind a simple symbol, or the gradient as the mark.
- **Prompt:** `soft mesh gradient background with blended aurora colours, smooth and grainless,
  simple centered symbol`
- **Watch:** at 32px the mesh reads as one colour; the symbol must carry the icon alone.

## Soft 3D / clay
- **Look:** rounded, puffy, matte 3D object with soft studio light.
- **Prompt:** `soft 3D clay render, rounded puffy shapes, matte material, soft studio lighting,
  gentle self-shadow on the object only, pastel background`
- **Watch:** one object, front-facing. Shadows stay on the object; no cast shadow off it.

## Realistic 3D
- **Look:** a physical object with real materials (metal, glass, leather), detailed lighting.
- **Prompt:** `photorealistic 3D render of <object>, premium materials, studio lighting,
  centered, clean background`
- **Watch:** detail disappears small; simplify the object until it reads at 64px.

## Neumorphism
- **Look:** a symbol pressed into or raised from a same-colour background with soft light and
  dark edges.
- **Prompt:** `neumorphic soft UI style, symbol embossed from a light <colour> background, soft
  highlight top-left and soft shade bottom-right, monochrome palette`
- **Watch:** low contrast by nature. Raise it (darker symbol, accent colour) or it fails at 32px
  and in accessibility checks.

## Line / outline
- **Look:** a single-weight outline symbol on a solid background.
- **Prompt:** `minimal line icon, thick even stroke, rounded line caps, single colour on solid
  background`
- **Watch:** strokes at least 24 units in a 1024 canvas (about 6% of the width); thin lines vanish.

## Duotone
- **Look:** the whole icon in two brand colours, shapes split between them.
- **Prompt:** `duotone, only <colour A> and <colour B>, bold simple shapes, flat`
- **Watch:** works well for themed and tinted icons; check the grayscale version.

## Monogram
- **Look:** one letter as the mark, custom-drawn, on a plain or gradient background.
- **Prompt:** `single bold letter "<X>" as a custom geometric logo mark, centered, no other text`
- **Watch:** one letter only (store rules). Image models often add text: repeat "no other text".

## Isometric
- **Look:** a small object or scene drawn at a 30-degree isometric angle.
- **Prompt:** `isometric 3D illustration of <object>, clean flat shading, 30 degree angle,
  centered on a solid background`
- **Watch:** keep it to one object; scenes turn to noise small.

## Pixel / retro
- **Look:** a pixel-art symbol with a limited palette.
- **Prompt:** `pixel art icon of <object>, 32x32 pixel grid upscaled, crisp hard edges, limited
  palette, solid background`
- **Watch:** export with nearest-neighbour scaling if you redraw it; blur ruins pixel art.

## Neon glow
- **Look:** glowing tube-light lines on a dark background.
- **Prompt:** `neon glow symbol, bright <colour> light tubes, inner glow, deep dark background`
- **Watch:** keep the glow inside the canvas and the core line thick. Test on a light home screen.

## Mascot
- **Look:** a friendly character face or figure as the mark.
- **Prompt:** `cute mascot character face of a <animal/object>, big simple features, friendly,
  centered, solid background`
- **Watch:** the face only, large; full bodies are too small at icon size.

## Paper cut
- **Look:** layered paper shapes with soft depth between layers.
- **Prompt:** `paper cut art, layered paper shapes with soft depth between layers, matte paper
  texture, <colours>`
- **Watch:** three or four layers at most; texture should stay subtle.

## Picking a style
- Match the category, then avoid what its top apps already use (`icon-design.md`).
- Flat, duotone, line and monogram survive every size and system tint best.
- Glass, 3D, neon and mesh need the most testing at 32px and in iOS dark and tinted modes.
