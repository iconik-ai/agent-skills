# Preparing media

Every command uses ffmpeg built with libwebp, libx264 and libvpx-vp9 (`ffmpeg -encoders | grep -E "webp|x264|vp9"` shows them). Outputs go inside the project and are referenced by relative path.

## A source shot for a scroll film

- One continuous move. A cut in scrubbed footage looks like a fault, not an edit.
- The subject stays in frame throughout, with space around it for the portrait crop.
- Even speed. Pauses come from the time remap, not from the footage.
- Short: 6 to 15 seconds of source covers most films (rule of thumb); more length only adds weight.
- Generated video works; ask the tool for a single slow move.

## Rendering the film in 3D yourself

With no footage, a scroll film can be rendered from code: Blender in the background (`blender -b -P scene.py -- args`, Cycles or Eevee) or three.js drawn in headless Chrome. The rules above still hold (one continuous move, even speed, subject in frame); a renderer adds a few of its own.

**Camera.** Write the move as a list of stations: film time, camera position, aim point, focal length, f-stop and lens shift. Join them with a smooth curve evaluated once per frame and key every frame, so the timing is exact. Keep the speed even, but shorten the curve's tangents into each close-up station (about a third of normal) so the camera visibly settles there; the page's hold curve then pauses on that frame. Add plain waypoints between stations so the path swings round the subject instead of through it. Put the hold stations at the same film times as the `remap` in the page, and decide those first.

**Space for the card.** Leave room for each hold's card with the camera's horizontal lens shift (about 0.15 of the frame), not by aiming beside the subject: shift keeps the perspective and the focus point on the subject. Pick the side per hold and use the same side in the page.

**Portrait.** Render the portrait set with its own camera pass instead of cropping: a 9:16 crop of a 16:9 frame keeps under a third of its width. Use the same path, a sensor fitted to the height, a lens about 0.75 times as long, and a vertical shift that lifts the subject into the upper half, where the copy panel does not reach. Render it at two thirds of the landscape frame count and pass it with `--portrait-src`.

**Light.** A dark product page wants a dark frame: one large warm key with a narrow spread (about 40 degrees, like a grid on a softbox) so it lights the subject and not the set; two tall strip lights behind left and right that draw rim lines along polished edges; a dim studio environment for reflections only, while camera rays see a near-black gradient that matches the page background. A glossy black plinth gives a reflection for free. Strong light bounced off a large matte surface turns the whole frame grey.

**Depth of field.** Set the scene's unit scale to the object's real size so the blur behaves like a real lens, and point the camera's focus at the aim point. Around f/1.6 to 2.8 on close-ups and f/4 to 5.6 on wide shots reads as macro without hiding the subject.

**Motion inside the frame.** Keep it slow: a turning rotor, a creeping second hand. Anything that oscillates quickly flickers when the visitor scrubs, and hard light changes can break the flashing limit in `mobile-and-access.md`.

**Workflow.** Look before you spend: render only the station frames at half size with few samples, put them on one contact sheet, fix, and repeat. Render the full set only when the stations look right, one heavy render at a time. Then encode the numbered PNGs into a near-lossless clip and run `frames.mjs` as usual:

```
ffmpeg -framerate 25 -i raw/land/f%04d.png -c:v libx264 -crf 10 -pix_fmt yuv420p land.mp4
ffmpeg -framerate 16.75 -i raw/port/f%04d.png -c:v libx264 -crf 10 -pix_fmt yuv420p port.mp4
node scripts/frames.mjs land.mp4 --portrait-src port.mp4 --fps 25 --portrait-fps 16.75 --portrait-width 640 --portrait-quality 40 --out assets/film
```

Matching durations (200 frames at 25 fps, 134 at 16.75 fps, both 8 s) let `frames.mjs` take every rendered frame once. Measured on one build (an invented wristwatch, Cycles on an Apple M4 GPU, 48 samples with denoising): about 6 s per frame for both the 1536 x 864 and the 768 x 1366 sets, so about 35 minutes for 200 plus 134 frames. Dark studio frames compress well; the sizes `frames.mjs` printed for that build are in `budgets.md`.

**three.js instead.** Build the scene in a page with `preserveDrawingBuffer: true`, expose a `renderAt(t)` function, and have a Playwright script call it for each frame and save `canvas.toDataURL('image/png')` as a numbered file; from there the steps are the same. Use the local copy of three.js already in the project; real-time lighting needs more care (an environment map, soft shadows) to look as finished as a path-traced render.

## How many frames

Rule of thumb: motion reads as continuous when a fresh frame comes every 8 to 15 px of scroll. A 420svh scene on a 900 px desktop stays pinned for roughly 2,900 px (its height less one screen), so about 190 to 360 frames is all the eye can use there; weight (see `budgets.md`) usually caps it lower. `frames.mjs` starts at 15 fps of source for landscape. The portrait set defaults to two thirds of that (rule of thumb): a phone scrolls the same scene in fewer pixels, so fewer frames give the same frame-per-pixel rate. Check the result and adjust.

## Both crops and the manifest

Run from the folder that holds the HTML page:

```
node scripts/frames.mjs clip.mp4 --out assets/film --focus 0.5,0.45
```

Defaults and why (all rules of thumb; the reasons are in the script header): landscape 1536 px wide at 15 fps, portrait 768 px wide at two thirds of that, WebP quality 68. `--start`/`--end` trim; `--fps`, `--width`, `--portrait-fps`, `--portrait-width`, `--quality` tune; `--base DIR` names the page folder when you run it from elsewhere. It prints count, total, average and largest frame, and decoded memory for each set, warns above 8 MB landscape or 3 MB portrait (`--budget-mb`, `--portrait-budget-mb`), and writes `manifest.json` with paths relative to the page:

```json
{ "sets": { "landscape": { "count": 210, "width": 1536, "height": 864,
  "pattern": "assets/film/land/f{n}.webp", "pad": 4, "focus": [0.5, 0.45], "totalKB": 5928 } } }
```

`{n}` counts from 1, zero-padded. Paste the manifest into the page as `FILM_MEDIA`; a page opened from disk cannot `fetch` a JSON file.

One crop by hand:

```
ffmpeg -i clip.mp4 -an -vf "fps=15,crop=w='min(iw,ih*16/9)':h='min(ih,iw*9/16)':x='(iw-ow)*0.5':y='(ih-oh)*0.45',scale=1536:-2" \
  -c:v libwebp -quality 68 -compression_level 6 assets/film/land/f%04d.webp
```

## A crop that follows the subject

When the subject crosses the frame, put time into the crop's x (here a pan from 30 to 70 percent over 14 seconds):

```
ffmpeg -i clip.mp4 -an -vf "fps=10,crop=w='ih*9/16':h=ih:x='(iw-ow)*(0.3+0.4*t/14)':y=0,scale=768:-2" \
  -c:v libwebp -quality 68 assets/film/port/f%04d.webp
```

Look at the first, middle and last portrait frames before wiring them in.

## Frame sizes

`frames.mjs` prints them; by hand, `du -sh assets/film/*` and `ls -lS assets/film/land | head`. A largest frame far above the average means busy footage (grain, leaves, water): lower that set's quality, or denoise first with `-vf hqdn3d`.

## Ambient loop and poster

```
ffmpeg -i source.mov -t 8 -an -vf "fps=25,scale=1280:-2" -c:v libx264 -crf 26 -preset slow \
  -pix_fmt yuv420p -movflags +faststart assets/hero/loop.mp4
ffmpeg -i assets/hero/loop.mp4 -an -c:v libvpx-vp9 -crf 38 -b:v 0 assets/hero/loop.webm
ffmpeg -i assets/hero/loop.mp4 -frames:v 1 -c:v libwebp -quality 75 assets/hero/poster.webp
```

`-an` drops audio; `+faststart` moves the index to the front so playback starts before the file finishes; `yuv420p` is what phones decode. Hide the loop seam by picking a stretch whose last frame resembles its first, or blend end into start with `xfade`. The poster is frame one, so the swap to video is invisible.

## The all-keyframe video

```
ffmpeg -i clip.mp4 -an -vf "fps=15,scale=1536:-2" -c:v libx264 -g 1 -crf 23 -preset slow \
  -pix_fmt yuv420p -movflags +faststart assets/film/scrub.mp4
```

`-g 1` makes each frame a keyframe, so a seek decodes a single frame. CRF 23 (rule of thumb) keeps all-intra frames clean; raise it to shrink the file. `frames.mjs --scrub-video` writes the same file beside the frames.

## Layers for a depth scene

- All layers share **one canvas size** (say 2400 x 1500 landscape, 1200 x 2133 portrait), ordered far to near; alignment depends on it.
- Cut them from one picture with an editor or a segmentation tool, or generate each plane with identical framing.
- Paint or generate in whatever each cut-out hid on the layers behind; as near layers move, those areas show.
- Leave spare picture below each subject at least as tall as its travel.
- The nearest layer is solid across its full width along its bottom edge; the hand-off block attaches there.
- Compress with alpha: `cwebp -q 80 -alpha_q 90 layer.png -o layer.webp`, or `ffmpeg -i layer.png -c:v libwebp -quality 80 -pix_fmt yuva420p layer.webp`. AVIF also keeps alpha and is often smaller but needs an encoder such as `avifenc`; WebP is the safe default.

## Stills for reduced motion and no scripts

One still per hold, from the frame set at the hold's film time: frame `round(time x (count - 1)) + 1`. Put their paths in the HTML so they show with scripts off.
