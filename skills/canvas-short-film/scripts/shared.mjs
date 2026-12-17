// Shared helpers for render.mjs, audit-assets.mjs and check-frames.mjs.
// Needs Node 18+. The browser library (playwright-core) is loaded from the
// user's project folder (the current working directory), not bundled here.
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=", 2);
      if (v !== undefined) args[k] = v;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) args[k] = argv[++i];
      else args[k] = true;
    } else args._.push(a);
  }
  return args;
}

export function loadPlaywright() {
  const req = createRequire(path.join(process.cwd(), "noop.js"));
  for (const name of ["playwright-core", "playwright"]) {
    try { return req(name); } catch { /* try next */ }
  }
  if (process.env.PLAYWRIGHT_CORE_PATH) {
    return createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH);
  }
  return null;
}

export async function launchBrowser() {
  const pw = loadPlaywright();
  if (!pw) {
    throw new Error(
      "playwright-core not found. In your project folder run: npm install playwright-core\n" +
      "then either: npx playwright-core install chromium   or set CHROME_PATH to a Chrome binary.");
  }
  const opts = { headless: true };
  if (process.env.CHROME_PATH) return pw.chromium.launch({ ...opts, executablePath: process.env.CHROME_PATH });
  try { return await pw.chromium.launch(opts); }
  catch (first) {
    try { return await pw.chromium.launch({ ...opts, channel: "chrome" }); }
    catch { throw first; }
  }
}

export function filmUrl(htmlPath, query = "render=1") {
  const abs = path.resolve(htmlPath);
  if (!fs.existsSync(abs)) throw new Error("no such file: " + abs);
  return pathToFileURL(abs).href + (query ? "?" + query : "");
}

// Open the film page in render mode and return its metadata.
export async function openFilm(browser, htmlPath, { viewport } = {}) {
  const page = await browser.newPage({ viewport: viewport || { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  await page.goto(filmUrl(htmlPath), { waitUntil: "load" });
  await page.waitForFunction(() => window.film && typeof window.film.drawFrame === "function", null, { timeout: 15000 });
  if (errors.length) throw new Error("page error: " + errors.join("\n"));
  const meta = await page.evaluate(() => {
    const f = window.film, c = document.querySelector("canvas");
    return {
      width: c.width, height: c.height, fps: f.fps, frameCount: f.frameCount,
      loop: !!f.loop, cuts: Array.isArray(f.cuts) ? f.cuts : [],
      hasSoundtrack: typeof f.soundtrack === "function",
      hasRegions: typeof f.regions === "function",
    };
  });
  return { page, meta, errors };
}

// "2.5s" -> seconds, "75" -> frame number.
export function toFrame(token, fps) {
  const s = String(token).trim();
  if (s.endsWith("s")) return Math.round(parseFloat(s) * fps);
  return parseInt(s, 10);
}
