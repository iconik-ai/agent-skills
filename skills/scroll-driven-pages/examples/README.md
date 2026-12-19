# Examples

Three small, finished pages to open, read and adapt. Each imports the modules from `../templates/lib/`, so open them through a server started in the skill folder (`python3 -m http.server`, then `/examples/<name>.html`), or fold one into a single file that opens from disk: `node scripts/inline-page.mjs examples/canvas-film.html`. All art is drawn in code, so there is nothing to download. To check one: `node scripts/scroll-checkpoints.mjs examples/<name>.html --root . --all`.

**canvas-film.html** (scroll film with holds)
A ringed planet flown into in one camera move, with three holds and a card landing on each.
The frames are painted by a short canvas function and handed to `sequencePlayer` as WebP images; swap `fetch` for `url` and real frames from `scripts/frames.mjs`.
Shows: `FILM_MAP` with remap and beats, `holdCurve`, a portrait framing, stills for reduced motion, a CSS poster for no script.

**depth-to-route.html** (depth stack, hand-off, drawn route)
A dawn ridge in four SVG layers that slide apart, the near ridge crossing the headline, then handing off into a trail map.
The route section is pulled up one screen so it pins as the stack lets go; the counter keeps one decimal by writing its own value.
Shows: `depthScene` with travel and hand-off window, `drawRoute` with marker, caption and `onStep`, final states written in the SVG.

**reel-headline.html** (fitted headline, sideways reel)
A pottery studio's six glazes on a shelf that slides sideways while pinned, under a two-line headline measured to the column.
Below 700 px and under reduced motion the shelf is a native swipe scroller; the bowls are pure CSS, three colours per card.
Shows: `spanHeadline`, `sidewaysReel` with drift, one beat per card so the checker shoots every card centred.

Every brand, place, figure and price in these pages is invented and marked as a placeholder.
