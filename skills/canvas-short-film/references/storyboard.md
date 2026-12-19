# Storyboard

The storyboard is data in the page, written before any drawing code. Picture, camera and sound read the same object, so they cannot drift apart. Deliver a readable copy as `storyboard.md`.

## Beat grid

1. Let the mood set the tempo. Rough guide: 60 to 75 beats per minute for calm, tender or ambient pieces; 85 to 110 for stories and explainers; 120 to 140 for comedy and hype.
2. One beat lasts 60 / tempo seconds. Keep times in beats in the shot list and convert with one helper (`sec(beats)`).
3. Pick a section shape:

| Shape | Sections | Suits |
|---|---|---|
| Rising | set-up, climb, peak, drop, payoff | comedy, reveals, product moments |
| Even | one texture evolving slowly | ambient pieces, lullabies, loops |
| Stepwise | a motif per step, with pauses between | explainers, how-it-works |
| Theme and return | theme, contrast, theme again changed | stories, keepsakes |

4. Cuts and visible actions land on beats or half beats.
5. Before a payoff, leave half a beat to one beat of quiet so it lands harder.

## Shot list columns

| Column | Content |
|---|---|
| id | S1, S2, ... |
| from, to | start and end in beats |
| framing | wide, medium, close, detail |
| move | static drift, push in, pull out, pan, tilt, track |
| action | what happens, as a verb on the subject |
| positions | where the main things are in the frame (left third, centre, low) |
| lands | the beat(s) the action lands on |
| sound | the sound for the action |
| out | transition to the next shot: hard cut, match cut, push through an object, dissolve |

Rules:
- Mix wide, medium and close. Include at least one move toward or away from the subject.
- Mix hard cuts, match cuts and pushes through an object. Keep slow dissolves for chapter breaks.
- Every shot stays alive: a camera drift, breathing, or changing light, even when slow.
- Endings hold: motion settles before the final line appears, and the last image stays still for at least a second.

## One continuous world

For stories and explainers:
- Write a `world(t)` function that returns every character and prop with position, pose and state at global time `t` in seconds.
- Each shot has a `camera(shot, t)` that returns a centre and zoom (and optional rotation). Drawing is: set the camera, draw the world.
- Because the world does not know about shots, a cut can never teleport a prop, change what a hand holds, or flip the time of day.

Title pieces and showreels may cut between separate worlds. Link them with a shared rhythm and one recurring motif (a shape, a colour, a motion).

## Sound cue list

```
SFX_CUES = [
  { t: <seconds>, sound: "<name>" },
  ...
]
```

- Every visible action that needs a sound gets one entry: impacts, switches, pours, pops, reveals.
- The picture uses the same times to trigger actions; the soundtrack loops over the list to schedule sounds.
- If a cut lands on a sound, use the same time value for both.

## Storyboard.md layout for delivery

```
# <film title or one-line idea>
Form / length / size / fps:
Look: <one or two sentences>
Sound: <one sentence>
Tempo: <bpm>, shape: <shape>

| Shot | Beats | Seconds | Framing | Move | Action | Lands | Sound | Out |
|---|---|---|---|---|---|---|---|---|

Sound cues: <time: sound>, ...
```
