#!/usr/bin/env node
// Frame checks for a canvas film page.
//
//   node check-frames.mjs film.html                 collision check (default)
//   node check-frames.mjs film.html --step 0.1      sample every 0.1 s (default)
//   node check-frames.mjs film.html --determinism   same frame, different order, same pixels
//   node check-frames.mjs film.html --loop          frame after the last equals frame 0
//   node check-frames.mjs film.html --all           all three (seam skipped unless film.loop is true)
//
// Collision rule: the page's film.regions() returns the rectangles registered
// while drawing the current frame: { kind: "text" | "object", name, x, y, w, h }
// in canvas pixels. Text overlapping text fails. Text partly overlapping a key
// object fails. Text fully inside an object (a caption on a screen) is allowed.
// Exit 0 when every requested check passes, 1 on any failure, 2 on setup error.
import { parseArgs, launchBrowser, openFilm } from "./shared.mjs";

const args = parseArgs(process.argv.slice(2));
const html = args._[0];
if (!html) { console.error("usage: node check-frames.mjs film.html [--step S] [--determinism] [--loop] [--all]"); process.exit(2); }
const doAll = !!args.all;
const doCollisions = doAll || (!args.determinism && !args.loop) || !!args.collisions;
const doDeterminism = doAll || !!args.determinism;
const askedLoop = !!args.loop;
const tol = parseFloat(args.tolerance || 1);    // px of overlap ignored

let failed = false;
const browser = await launchBrowser().catch(e => { console.error(e.message); process.exit(2); });
try {
  const { page, meta } = await openFilm(browser, html);

  if (doCollisions) {
    if (!meta.hasRegions) {
      console.log("collisions: NOT RUN (page has no film.regions())");
      failed = true;
    } else {
      const step = parseFloat(args.step || 0.1);
      const problems = await page.evaluate(({ step, tol }) => {
        const f = window.film, out = [];
        const inter = (a, b) => {
          const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          return w > tol && h > tol ? w * h : 0;
        };
        const inside = (a, b) => a.x >= b.x - tol && a.y >= b.y - tol && a.x + a.w <= b.x + b.w + tol && a.y + a.h <= b.y + b.h + tol;
        const offCanvas = r => r.x < -tol || r.y < -tol || r.x + r.w > f.width + tol || r.y + r.h > f.height + tol;
        for (let t = 0; t < f.frameCount / f.fps; t += step) {
          const n = Math.min(f.frameCount - 1, Math.round(t * f.fps));
          f.drawFrame(n);
          const rs = f.regions(), texts = rs.filter(r => r.kind === "text"), objs = rs.filter(r => r.kind !== "text");
          for (let i = 0; i < texts.length; i++) {
            if (offCanvas(texts[i])) out.push({ t: n / f.fps, n, issue: `text "${texts[i].name}" runs off the frame` });
            for (let j = i + 1; j < texts.length; j++) {
              if (inter(texts[i], texts[j])) out.push({ t: n / f.fps, n, issue: `text "${texts[i].name}" overlaps text "${texts[j].name}"` });
            }
            for (const o of objs) {
              if (inter(texts[i], o) && !inside(texts[i], o)) out.push({ t: n / f.fps, n, issue: `text "${texts[i].name}" partly covers "${o.name}"` });
            }
          }
        }
        return out;
      }, { step, tol });
      if (problems.length) {
        failed = true;
        const seen = new Set();
        console.log(`collisions: FAIL (${problems.length} sample(s))`);
        for (const p of problems) {
          const key = p.issue + Math.floor(p.t);
          if (seen.has(key)) continue; seen.add(key);
          console.log(`  ${p.t.toFixed(2)} s (frame ${p.n}): ${p.issue}`);
        }
      } else console.log(`collisions: PASS (sampled every ${step} s)`);
    }
  }

  if (doDeterminism) {
    const res = await page.evaluate(() => {
      const f = window.film, c = document.querySelector("canvas"), g = c.getContext("2d");
      const digest = () => {
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let h = 2166136261 >>> 0;
        for (let i = 0; i < d.length; i += 7) h = Math.imul(h ^ d[i], 16777619) >>> 0;
        return h;
      };
      const n = f.frameCount, picks = [0, 1, Math.floor(n / 3), Math.floor(n / 2), n - 1];
      const out = [];
      for (const k of picks) {
        f.drawFrame(k); const a = digest();
        f.drawFrame(n - 1 - k); f.drawFrame(Math.floor(k / 2));       // disturb any hidden state
        f.drawFrame(k); const b = digest();
        out.push({ k, same: a === b });
      }
      return out;
    });
    const bad = res.filter(r => !r.same);
    if (bad.length) { failed = true; console.log("determinism: FAIL at frames " + bad.map(r => r.k).join(", ")); }
    else console.log("determinism: PASS (frames " + res.map(r => r.k).join(", ") + " redrawn in a different order)");
  }

  const doLoop = askedLoop || (doAll && meta.loop);
  if (doAll && !askedLoop && !meta.loop) console.log("loop seam: skipped (not a loop)");
  if (doLoop) {
    const r = await page.evaluate(() => {
      const f = window.film, c = document.querySelector("canvas"), g = c.getContext("2d");
      const px = n => { f.drawFrame(n); return g.getImageData(0, 0, c.width, c.height).data; };
      const a = px(0), b = px(f.frameCount), last = px(f.frameCount - 1);
      let diff = 0, diffLast = 0;
      for (let i = 0; i < a.length; i += 4) {
        diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        diffLast += Math.abs(a[i] - last[i]) + Math.abs(a[i + 1] - last[i + 1]) + Math.abs(a[i + 2] - last[i + 2]);
      }
      const px3 = a.length / 4 * 3;
      return { seam: diff / px3, lastToFirst: diffLast / px3 };
    });
    // Frame frameCount is the frame that would follow the last one; with motion
    // periodic in the loop length it must equal frame 0 (no repeated frame).
    if (r.seam > 0.5) { failed = true; console.log(`loop seam: FAIL (frame ${meta.frameCount} differs from frame 0 by ${r.seam.toFixed(2)} per channel)`); }
    else console.log(`loop seam: PASS (difference ${r.seam.toFixed(3)}; last frame to first ${r.lastToFirst.toFixed(2)}, should be small but not zero)`);
  }
} catch (e) {
  console.error(e.message || e);
  failed = true;
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
