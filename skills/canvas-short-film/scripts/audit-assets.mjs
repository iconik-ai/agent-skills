#!/usr/bin/env node
// Asset audit: the film file must load and embed nothing.
//
//   node audit-assets.mjs film.html            static scan + headless network check
//   node audit-assets.mjs film.html --static-only
//
// 1. Static scan of the HTML text for anything that loads or embeds a file.
// 2. Loads the page headless (render mode), draws first, middle and last
//    frames, and records every network request other than the page itself.
// Passes only when both lists are empty. Exit 0 pass, 1 fail, 2 usage or
// setup error. The static scan needs only Node; the network check needs
// playwright-core in the current project and a Chromium.
import fs from "node:fs";
import path from "node:path";
import { parseArgs, launchBrowser, openFilm, filmUrl } from "./shared.mjs";

const args = parseArgs(process.argv.slice(2));
const html = args._[0];
if (!html) { console.error("usage: node audit-assets.mjs film.html [--static-only]"); process.exit(2); }
if (!fs.existsSync(html)) { console.error("no such file: " + html); process.exit(2); }

const RULES = [
  ["img tag", /<img\b/i],
  ["video or audio tag", /<(video|audio|source|track)\b/i],
  ["iframe, object or embed", /<(iframe|object|embed|frame)\b/i],
  ["external script", /<script\b[^>]*\bsrc\s*=/i],
  ["link tag (stylesheet, icon, preload, font)", /<link\b/i],
  ["CSS @import", /@import\b/i],
  ["@font-face rule", /@font-face\b/i],
  ["CSS url()", /\burl\s*\(/i],
  ["data URI", /\bdata:[a-z]+\/[a-z0-9.+-]+[;,]/i],
  ["fetch call", /\bfetch\s*\(/],
  ["XMLHttpRequest", /\bXMLHttpRequest\b/],
  ["WebSocket or EventSource", /\b(WebSocket|EventSource)\b/],
  ["dynamic import", /\bimport\s*\(/],
  ["Image or Audio object", /\bnew\s+(Image|Audio)\s*\(/],
  ["FontFace object", /\bnew\s+FontFace\b/],
  ["Worker script", /\bnew\s+(Shared)?Worker\s*\(/],
  ["src or href attribute", /\b(src|href|srcset|poster)\s*=\s*["'][^"'#]/i],
  ["http(s) URL", /\bhttps?:\/\//i],
  ["media or font file name", /["'`][^"'`\s]*\.(png|jpe?g|gif|webp|avif|bmp|svg|ico|mp4|webm|mov|m4v|mp3|wav|ogg|oga|m4a|aac|flac|woff2?|ttf|otf|eot|glb|gltf|json)["'`?]/i],
  ["long base64 blob", /[A-Za-z0-9+/]{200,}={0,2}/],
];

function staticScan(text) {
  const lines = text.split(/\r?\n/), hits = [];
  lines.forEach((line, i) => {
    for (const [label, re] of RULES) {
      if (re.test(line)) hits.push({ line: i + 1, label, text: line.trim().slice(0, 120) });
    }
  });
  return hits;
}

async function networkCheck(file) {
  const browser = await launchBrowser();
  const requests = [];
  try {
    const page = await browser.newPage();
    const self = filmUrl(file).split("?")[0];
    page.on("request", r => { if (r.url().split("?")[0] !== self) requests.push(r.url()); });
    await page.goto(filmUrl(file), { waitUntil: "load" });
    await page.waitForFunction(() => window.film && typeof window.film.drawFrame === "function", null, { timeout: 15000 });
    await page.evaluate(() => {
      const f = window.film, n = f.frameCount;
      for (const k of [0, Math.floor(n / 2), n - 1]) f.drawFrame(k);
    });
    await page.waitForTimeout(500);
  } finally {
    await browser.close();
  }
  return requests;
}

const text = fs.readFileSync(html, "utf8");
const hits = staticScan(text);
console.log(`static scan of ${path.basename(html)}: ${hits.length ? hits.length + " finding(s)" : "clean"}`);
for (const h of hits) console.log(`  line ${h.line}: ${h.label}: ${h.text}`);

let requests = null;
if (!args["static-only"]) {
  try {
    requests = await networkCheck(html);
    console.log(`network check: ${requests.length ? requests.length + " request(s)" : "no requests"}`);
    for (const r of requests) console.log("  " + r.slice(0, 160));
  } catch (e) {
    console.error("network check could not run: " + (e.message || e));
    console.error("re-run with --static-only to accept the static scan alone, and report that the network check was not done");
    process.exit(2);
  }
} else {
  console.log("network check: NOT RUN (--static-only)");
}

const pass = hits.length === 0 && (requests === null || requests.length === 0);
console.log(pass ? "PASS" : "FAIL");
process.exit(pass ? 0 : 1);
