# Characters

## Recurring characters

Draw each recurring character with a single parameterised function:

```
drawCharacter(ctx, { x, y, size, rotation, expression, pose, gaze, holding })
```

- One function guarantees the same proportions, colours and line weight in every scene.
- Return or expose attachment points as functions of position, size and rotation: `hand(opts, "left")`, `mouth(opts)`, `eye(opts, "right")`. Place props from these points, never from guessed coordinates, so a held cup stays in the hand when the character turns or scales.
- Pose and expression are named states blended by time (`lerp` between named poses), not free-form numbers scattered through scenes.

## Character sheet first

Before any scene, draw a sheet: every expression and pose the film needs, side by side on one frame, plus the character next to the main props at the right scale. Render it as a still and check it alone:
- Proportions consistent between poses.
- Each expression readable at thumbnail size.
- Draw order right (hair, head, face, fringe, held objects).
- Attachment points land where they should.
- The character separates from the planned ground colour.

A fix on the sheet costs one still. The same fix after the scenes exist costs a full render.

## Characters from personal photos

Photos are reference only. They never leave the user's machine: never upload, embed, base64-inline or publish them, and do not describe identifying details beyond what the film needs.

1. Pick the three to five features that make the person recognisable: hair shape and colour, glasses, a beard, a habitual garment, posture, a characteristic smile.
2. Push those traits; reduce the rest.
3. Borrow true colours and belongings from the photos: a favourite chair, the wallpaper pattern, a cardigan, the garden's plants. These personalise more than facial accuracy does.
4. Stay clearly stylised. Near-realism of someone the viewer knows looks uncanny.
5. Tell adults apart by hair, glasses, clothing colour and what they hold.
6. For babies and cute characters: a large head, eyes and mouth placed in the lower half of the head, small eyes set far apart with a highlight, soft round cheeks.

Show the character sheet to the user if they are present; a familiar face is the one place a quick confirmation is worth it. If they are away, proceed and offer adjustments at delivery.

## Common character faults

| Fault | Usual cause | Fix |
|---|---|---|
| Face hidden behind hair | hair drawn after the face | draw back hair first, fringe after the face |
| Prop floats near the hand | prop placed by coordinates | place from the hand attachment point |
| Character slides on the floor | feet not tied to ground contact | compute body position from planted foot |
| Body reads as an icon | angular shapes with few corners | rebuild from ellipses and rounded rectangles |
| Character vanishes into background | same value as ground | change value, add rim or shadow |
| Looks different in scene 3 | scene-local tweaks | move every look option into the character function |
