# Techniques

These are ingredients, not presets. Combine two or three that suit the subject's material. When you report, say how proven each technique you used is: "used in the template and checked", "written fresh for this film and checked on stills", or "untested at this size".

## Drawing techniques

**Ink line.** Stroke a path whose points are pushed by low-frequency noise. For a pen feel, stroke it twice: a full stroke, then a thinner, fainter one with a different noise seed. Add hatching clipped to the shape for shadow, an offset translucent copy as a cast shadow, and a paper texture over everything. Template: `ink`, `hatch`, `paper`.

**Illustrated shapes.** Fill; darken the rim on the side away from the light with a gradient inside a clip; add a few lighter, translucent brush strokes; draw the edge in a deeper shade of the fill, never black. Soft radial gradients for cheeks and glows. Template: `illustrated`.

**Spot-colour print.** Draw each ink on its own offscreen layer, offset by a pixel or two so it is slightly out of register, add grain, and combine with `globalCompositeOperation = "multiply"` so overlaps make new colours. Heavy per frame; fine for rendering, may stutter in live preview.

**Single-line engraving.** One unbroken spiral (or set of parallel lines) whose width grows where the image should be darker. Width must never exceed the spacing between rings, or areas fill in solid.

**Words as shape.** Repeat a phrase to fill a region (clip to the shape, lay text in rows), or set text along a path, so the label and the object are the same thing.

**Marker or gouache fill.** Wide parallel strokes laid over one another, each a slightly different tint, partly transparent, with round caps. Let strokes overrun the shape edge a little, or clip them for a cleaner look.

**Flat cinematic with construction lines.** Flat, unoutlined shapes, darker on one side; dashed guide outlines that fade as the real shape fills in; soft radial light. Template: `constructed`.

**Fake depth.** A horizon line and objects with a depth value z from 0 (horizon) to 1 (camera). Screen row and scale follow z squared: `y = horizon + (ground - horizon) * z * z`, `scale = base * z * z`. Loop z for endless travel. The squared term is what sells perspective.

## Craft rules

- **Wobble changes in steps.** If lines wobble, refresh the wobble pattern every 4 frames at 30 fps (about 7.5 times a second). Refreshing every frame looks like static. Template: `WOBBLE_STEP`.
- **Bodies from rounded forms**: ellipses and rounded rectangles. Shapes with only a few corners read as icons, not bodies.
- **Pick the viewpoint where the pose is obvious.** If a pose reads as something else, change the angle, not the detail.
- **Draw back to front, explicitly.** For a person: hair behind the head, torso, neck, face, fringe, then anything held. A hidden face is almost always a painting-order bug.
- **Nothing hovers by accident.** Heads on necks, feet on floors, objects on surfaces, props in hands, unless floating is the point.
- **Figures differ in value from their ground.** Squint at a still: if the figure disappears, change its value, not its hue.
- **Text never collides.** Register each caption and key object's rectangle every frame; place text at the first free candidate spot. Template: `register`, `placeText`.
- **Typed labels grow with their text.** A label box sized for the final string looks wrong while typing; size it from the visible substring.
- **Subject size by numbers.** Title words: font size ≈ 0.65 x width / (0.55 x letters). Hero: at its biggest, about 65 percent as tall as the frame.

## Canvas pitfalls

- **Gradients and transforms.** A gradient's coordinates are fixed in the coordinate space current when it is created. Create it after the transform it should live under, or it ends up offset and may be invisible.
- **Filters work headless.** Canvas `filter` (blur, saturate, contrast) renders in headless Chromium, so blurred layers survive the MP4 render.
- **Missing glyphs.** Monospace and some system fonts lack symbols such as approximately-equal signs, arrows and CJK characters, and substitute silently or draw boxes. Check stills. For Chinese, Japanese or Korean, use a stack that includes CJK-capable system fonts (for example "PingFang SC", "Hiragino Sans", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif).
- **Unary minus and exponent.** `-x ** 2` is a syntax error in JavaScript. Write `-(x ** 2)` or `(-x) ** 2`.
- **State leaks.** Always reset `globalAlpha`, `filter`, `globalCompositeOperation`, line dash and the transform at the top of `drawFrame`, or wrap every drawing block in `save` and `restore`.
- **Odd sizes.** H.264 with yuv420p needs even width and height; the renderer refuses odd sizes.
- **Heavy per-pixel work.** Build textures once from a fixed seed and reuse them; never rebuild a full-frame texture per frame unless it must animate.
