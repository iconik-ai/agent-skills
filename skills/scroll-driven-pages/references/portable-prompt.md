# Portable prompt mode

Use this when the user wants a prompt for another AI site builder or a fresh coding session instead of the code itself.

## Build first, then write from the files

Build and check the page here as in normal mode. The prompt is then assembled from the checked files themselves. A prose description leaves the other tool room to invent; full files leave it nothing to guess.

Keep the build lean for this mode: one `index.html` with inline CSS and the lib modules it imports (or one file made with `scripts/inline-page.mjs`), and the assets listed by path.

## Gather the files

```
node scripts/pack-files.mjs path/to/page --out files.md --skip scroll-check
```

It prints every text file as its own fenced block under a `### File: path` heading (the fence is longer than any backtick run inside the file), a table of binary assets with counts and sizes (numbered frames grouped as `f{n}`), the font families named across files, and warnings for unclosed fences, leftover stand-in words, and remote URLs.

## Prompt contents, in this order

1. **What the page is:** a short concrete paragraph covering the audience, the scroll idea sentence, and what a visitor meets from the top of the page to the bottom.
2. **What must not change:** the few ideas that make it work, for example: native scrolling only, no scroll library; one frame loop; scenes pinned with `position: sticky` inside tall sections with `svh` heights; `overflow-x: clip` on `html` and no overflow on any scene ancestor; text in the DOM; the scroll map as data; reduced-motion and no-JS versions.
3. **Instruction:** reproduce the files below exactly, add no packages, do not restyle, do not convert to another framework unless the stack line says so.
4. **Stack:** plain HTML, CSS and ES modules (or the user's framework, with the engine-in-mount-hook notes from `engine.md`).
5. **Assets:** every path, pixel size, format, frame count and size budget the user must supply, from the asset table; or the steps to make them (the `frames.mjs` and ffmpeg commands from `media-prep.md`). Never a hotlink.
6. **Build steps:** where each file goes, how to serve it, how to check it.
7. **Every file in full,** from `files.md`.
8. **Design notes:** tokens, type, accent use, the beat lengths and why.

## Before handing over

- Every fence is closed (pack-files warns otherwise).
- No stand-in names remain unless the user is told to replace them; placeholders stay clearly marked.
- The fonts named in the CSS, the token block and the design notes agree.
- No remote URLs.

Advise the user to attach the prompt as a file if the builder truncates long input. Do not shorten it to fit; a shortened prompt brings back the guessing.
