#!/usr/bin/env node
// Walk a scroll page top to bottom like a visitor, screenshot it at every
// scene beat, and report what is broken. Node 18+ and Playwright.
//   node scroll-checkpoints.mjs <url | page.html | build-folder> [options]
//   --out DIR          output folder (default ./scroll-check)
//   --viewports LIST   any of desktop, phone, narrow, tablet (default desktop,phone)
//   --at 10,35,80      extra checkpoints, percent of the page's scroll range
//   --even N           evenly spaced checkpoints for the rest of the page (default 6)
//   --reduced-motion   extra pass with prefers-reduced-motion: reduce
//   --no-js            extra pass with JavaScript disabled
//   --all              both extra passes
//   --stuck R          changed-pixel share a pair of pinned-box shots must pass to count as moving (default 0.0005)
//   --no-sheet         skip the contact sheet per pass
//   --root DIR         serve DIR instead of the page's own folder (pages that import ../ files)
// Playwright is looked up in this project, then the global npm folder, then
// PLAYWRIGHT_CORE_PATH. Installed Chrome is preferred (or CHROME_PATH).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const VIEWPORTS = {
  desktop: [1440, 900, 1, false], phone: [390, 844, 2, true],
  narrow: [360, 740, 2, true], tablet: [820, 1180, 2, true],
};

const opts = { _: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) { opts._.push(argv[i]); continue; }
  const value = argv[i + 1];
  opts[argv[i].slice(2)] = value !== undefined && !value.startsWith('--') ? argv[++i] : true;
}

function findPlaywright() {
  let globalRoot = '';
  try { globalRoot = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
  const candidates = [
    path.join(process.cwd(), 'node_modules', 'playwright'),
    path.join(process.cwd(), 'node_modules', 'playwright-core'),
    globalRoot && path.join(globalRoot, 'playwright'),
    globalRoot && path.join(globalRoot, 'playwright-core'),
    process.env.PLAYWRIGHT_CORE_PATH,
  ].filter(c => c && fs.existsSync(c));
  const load = createRequire(import.meta.url);
  for (const c of candidates) { try { return load(c); } catch {} }
  return null;
}

const CONTENT_TYPE = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.woff': 'font/woff',
};

// "bytes=a-b" -> { first, last } within size; null when absent; false when unsatisfiable.
function parseRange(header, size) {
  if (!header || !header.startsWith('bytes=')) return null;
  const [a, b] = header.slice(6).split(',')[0].split('-');
  let first, last;
  if (a === '') { first = Math.max(0, size - Number(b)); last = size - 1; }
  else { first = Number(a); last = b === '' ? size - 1 : Math.min(Number(b), size - 1); }
  return first <= last && first < size ? { first, last } : false;
}

// Static files with byte ranges (video seeks need them) and an app-shell
// fallback: a path with no extension that matches no file gets index.html.
function startServer(root) {
  const server = http.createServer((req, res) => {
    const wanted = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    let file = path.resolve(root, '.' + wanted);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) && !path.extname(wanted)) file = path.join(root, 'index.html');
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    const size = fs.statSync(file).size;
    const head = { 'Content-Type': CONTENT_TYPE[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const range = parseRange(req.headers.range, size);
    if (range === false) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    if (!range) { res.writeHead(200, { ...head, 'Content-Length': size }); return fs.createReadStream(file).pipe(res); }
    res.writeHead(206, { ...head, 'Content-Length': range.last - range.first + 1, 'Content-Range': `bytes ${range.first}-${range.last}/${size}` });
    fs.createReadStream(file, { start: range.first, end: range.last }).pipe(res);
  });
  return new Promise(done => server.listen({ port: 0, host: '127.0.0.1' }, () => done(server)));
}

// Everything measured inside the page goes through this one function.
// task: 'scenes' | 'state' | 'final' | 'pinbox' | 'unfix' | 'refix'
const PROBE = ([task, arg]) => {
  const css = el => getComputedStyle(el);
  const label = el => el.localName + (el.id ? '#' + el.id : '') + (el.getAttribute('class') ? `[class="${el.getAttribute('class')}"]` : '');
  const ancestors = el => { const out = []; for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) out.push(a); return out; };
  const stickyChild = el => [...el.children].find(k => css(k).position === 'sticky');
  const vh = innerHeight;

  if (task === 'scenes') {
    const found = new Set(document.querySelectorAll('[data-scene]'));
    for (const el of document.querySelectorAll('body *')) if (el.offsetHeight >= 1.5 * vh && stickyChild(el)) found.add(el);
    const scenes = [];
    for (const el of found) {
      const pin = stickyChild(el);
      const len = el.offsetHeight - (pin ? pin.offsetHeight : vh);
      if (!pin || len < vh / 4) continue;                 // not pinned in this mode
      const beats = (el.dataset.beats || '').split(',').filter(Boolean).map(Number);
      el.querySelectorAll('[data-beat]').forEach(b => beats.push(Number(b.dataset.beat)));
      el.dataset.sdpScene = scenes.length;
      scenes.push({ name: label(el), top: el.getBoundingClientRect().top + scrollY, len,
        beats: beats.filter(b => b >= 0 && b <= 1).sort((p, q) => p - q) });
    }
    return { scenes, max: document.documentElement.scrollHeight - vh, vh };
  }
  if (task === 'pinbox') {                                // visible box of the pinned child of scene number arg
    const el = document.querySelector(`[data-sdp-scene="${arg}"]`);
    const pin = el && stickyChild(el);
    if (!pin) return null;
    const r = pin.getBoundingClientRect(), top = Math.max(0, r.top), bottom = Math.min(vh, r.bottom);
    return bottom - top < 20 ? null : { x: 0, y: top, width: document.documentElement.clientWidth, height: bottom - top };
  }
  if (task === 'unfix' || task === 'refix') {             // hide fixed overlays while measuring change
    for (const el of document.querySelectorAll('body *')) {
      if (task === 'unfix' && css(el).position === 'fixed') { el.dataset.sdpFixed = el.style.visibility; el.style.visibility = 'hidden'; }
      if (task === 'refix' && 'sdpFixed' in el.dataset) { el.style.visibility = el.dataset.sdpFixed; delete el.dataset.sdpFixed; }
    }
    return true;
  }
  if (task === 'state') {
    const de = document.documentElement, width = de.clientWidth;
    const out = { spill: de.scrollWidth - width, widest: [], pins: [] };
    if (out.spill > 1) {
      const clipsX = a => ['hidden', 'clip', 'auto', 'scroll'].includes(css(a).overflowX);
      out.widest = [...document.querySelectorAll('body *')]
        .map(el => [el.getBoundingClientRect().right, el])
        .filter(([right, el]) => right > width + 1 && !ancestors(el).some(clipsX))
        .sort((p, q) => q[0] - p[0]).slice(0, 5).map(([right, el]) => `${label(el)} reaches ${Math.round(right)}px`);
    }
    for (const pin of document.querySelectorAll('body *')) {
      if (css(pin).position !== 'sticky') continue;
      const box = pin.parentElement.getBoundingClientRect(), own = pin.getBoundingClientRect(), stickTop = parseFloat(css(pin).top) || 0;
      if (!(box.top < -2 && box.bottom > own.height + stickTop + 2)) continue;   // scroll not inside this scene
      const makesScroller = a => [css(a).overflowX, css(a).overflowY].some(v => v === 'hidden' || v === 'auto' || v === 'scroll');
      out.pins.push({ el: label(pin), offBy: Math.round(own.top - stickTop), culprits: ancestors(pin).filter(makesScroller).map(label) });
    }
    return out;
  }
  // task === 'final'; arg = also look for text left invisible
  const res = { broken: [], videos: [], font: null, rootBg: true, reducedRule: false, invisible: [] };
  for (const img of document.images) if (img.currentSrc && img.complete && !img.naturalWidth) res.broken.push(img.currentSrc);
  for (const v of document.querySelectorAll('video')) res.videos.push({ src: v.currentSrc || v.querySelector('source')?.src || '', state: v.readyState, err: v.error?.code || 0 });
  const clear = el => /^(transparent|rgba\(0, 0, 0, 0\))$/.test(css(el).backgroundColor);
  res.rootBg = !(clear(document.documentElement) && clear(document.body));
  const h1 = document.querySelector('h1');
  if (h1 && document.fonts) {
    const family = css(h1).fontFamily.split(',')[0].trim().replace(/["']/g, '');
    const faces = [...document.fonts].filter(f => f.family.replace(/["']/g, '') === family);
    res.font = { family, declared: faces.length > 0, loaded: faces.some(f => f.status === 'loaded') };
  }
  const conditions = [];
  const collect = list => { for (const rule of list) { if (rule.conditionText) conditions.push(rule.conditionText); if (rule.cssRules) collect(rule.cssRules); } };
  for (const sheet of document.styleSheets) { try { collect(sheet.cssRules); } catch {} }
  res.reducedRule = conditions.some(c => c.includes('prefers-reduced-motion')) ||
    [...document.scripts].some(s => s.textContent.includes('prefers-reduced-motion'));
  if (arg) {
    const seen = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const host = walk.currentNode.parentElement, text = walk.currentNode.textContent.trim();
      if (!host || !text || seen.has(host)) continue;
      seen.add(host);
      if (host.closest('[aria-hidden="true"], script, style, noscript, template')) continue;
      const chain = [host, ...ancestors(host)];
      if (chain.some(a => css(a).display === 'none')) continue;
      if (chain.some(a => css(a).position === 'sticky')) continue;     // pinned scenes drive their own text
      const r = host.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;                       // visually-hidden helpers
      const opacity = chain.reduce((o, a) => o * parseFloat(css(a).opacity), 1);
      if (opacity < 0.1 || chain.some(a => css(a).visibility === 'hidden')) res.invisible.push(text.slice(0, 50));
    }
  }
  return res;
};

// ---- setup ----
const target = opts._[0];
if (!target) { console.error('usage: node scroll-checkpoints.mjs <url | page.html | folder> [--all] [--out DIR]'); process.exit(2); }
const pw = findPlaywright();
if (!pw) {
  console.error('Playwright not found. In your project run: npm install -D playwright-core\n' +
    'and use an installed Chrome (or run: npx playwright-core install chromium).\n' +
    'Or set PLAYWRIGHT_CORE_PATH to an existing playwright-core folder.');
  process.exit(3);
}
const outDir = path.resolve(opts.out || 'scroll-check');
fs.mkdirSync(outDir, { recursive: true });
const stuckLimit = opts.stuck ? Number(opts.stuck) : 0.0005;
const evenCount = opts.even ? Number(opts.even) : 6;
const extraPct = opts.at ? String(opts.at).split(',').map(Number) : [];

let server = null, url = target;
if (!/^https?:\/\//.test(target)) {
  const abs = path.resolve(target);
  if (!fs.existsSync(abs)) { console.error('not found: ' + abs); process.exit(2); }
  const isDir = fs.statSync(abs).isDirectory();
  // --root serves a parent folder, for pages that import files above their own folder.
  const root = opts.root ? path.resolve(String(opts.root)) : isDir ? abs : path.dirname(abs);
  if (!(abs + path.sep).startsWith(root + path.sep) && abs !== root) { console.error('--root must contain the page'); process.exit(2); }
  server = await startServer(root);
  const rel = path.relative(root, abs).split(path.sep).filter(Boolean).map(encodeURIComponent).join('/');
  url = `http://127.0.0.1:${server.address().port}/` + (isDir ? (rel ? rel + '/' : '') : rel);
}
const origin = new URL(url).origin;
const browser = process.env.CHROME_PATH ? await pw.chromium.launch({ executablePath: process.env.CHROME_PATH })
  : await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
const report = { url, passes: [], blocking: [], notes: [] };
const tell = (list, pass) => msg => report[list].push(`[${pass}] ${msg}`);

// A spare page for pixel comparison and contact sheets.
const spare = await (await browser.newContext()).newPage();
const changedShare = (a, b) => spare.evaluate(async ([a, b]) => {
  const open = async s => createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob());
  const [ia, ib] = await Promise.all([open(a), open(b)]);
  const w = Math.min(960, ia.width), h = Math.max(1, Math.round(w * ia.height / ia.width));
  const pixels = img => { const c = new OffscreenCanvas(w, h).getContext('2d'); c.drawImage(img, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
  const pa = pixels(ia), pb = pixels(ib);
  let changed = 0;
  for (let i = 0; i < pa.length; i += 4) if (Math.abs(pa[i] - pb[i]) + Math.abs(pa[i + 1] - pb[i + 1]) + Math.abs(pa[i + 2] - pb[i + 2]) > 40) changed++;
  return changed / (w * h);
}, [a.toString('base64'), b.toString('base64')]);

async function contactSheet(pass, shots) {
  const cols = pass.startsWith('desktop') || pass.startsWith('tablet') ? 4 : 6;
  const tiles = shots.map(s => `<figure><img src="data:image/png;base64,${s.png.toString('base64')}"><figcaption>${s.file}</figcaption></figure>`).join('');
  await spare.setViewportSize({ width: 1600, height: 800 });
  await spare.setContent(`<style>body{margin:0;padding:6px;background:#888;font:13px sans-serif;display:grid;gap:6px;grid-template-columns:repeat(${cols},1fr)}figure{margin:0}img{width:100%;display:block}</style>${tiles}`);
  await spare.waitForFunction(() => [...document.images].every(i => i.complete));
  await spare.screenshot({ path: path.join(outDir, `${pass}-sheet.png`), fullPage: true });
}

async function runPass(vpName, mode) {
  const pass = vpName + (mode === 'main' ? '' : '-' + mode);
  const block = tell('blocking', pass), note = tell('notes', pass);
  const [width, height, deviceScaleFactor, touch] = VIEWPORTS[vpName] || [];
  if (!width) { console.error('unknown viewport ' + vpName); return; }
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, isMobile: touch, hasTouch: touch,
    javaScriptEnabled: mode !== 'nojs', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => {
    window.__perf = { long: [], slowSteps: 0, exposed: true };
    try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__perf.long.push(Math.round(e.duration))))
      .observe({ type: 'long-animation-frame', buffered: true }); } catch { window.__perf.exposed = false; }
  });
  const page = await ctx.newPage();
  const bytes = {}, hosts = new Set();
  let frameRequests = 0;
  page.on('pageerror', e => block('uncaught exception: ' + String(e.message || e).split('\n')[0]));
  page.on('console', m => { if (m.type() === 'error' && !/favicon\.ico/.test(m.location()?.url || '')) block('console error: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) block(`${r.status()} response: ${r.url()}`); });
  page.on('requestfailed', r => { const why = r.failure()?.errorText || ''; if (!why.includes('ERR_ABORTED')) block(`load failed: ${r.url()} (${why})`); });
  page.on('requestfinished', r => {
    const u = r.url();
    if (!u.startsWith('http')) return;
    if (new URL(u).origin !== origin) hosts.add(new URL(u).host);
    if (/\d{3,}\.(webp|avif|jpe?g|png)(\?|$)/i.test(u)) frameRequests++;
  });
  // Bytes on the wire, from Chrome's own network events: every request counts,
  // including video range requests the page cancels part way.
  const cdp = await ctx.newCDPSession(page), kinds = new Map(), partial = new Map();
  await cdp.send('Network.enable');
  cdp.on('Network.responseReceived', e => kinds.set(e.requestId, e.type));
  cdp.on('Network.dataReceived', e => partial.set(e.requestId, (partial.get(e.requestId) || 0) + e.dataLength));
  const add = (id, n) => { const k = kinds.get(id) || 'Other'; bytes[k] = (bytes[k] || 0) + n; partial.delete(id); };
  cdp.on('Network.loadingFinished', e => add(e.requestId, e.encodedDataLength));
  cdp.on('Network.loadingFailed', e => add(e.requestId, partial.get(e.requestId) || 0));
  const shots = [];
  const shoot = async (name, extra = {}) => {
    const file = `${pass}-${String(shots.length).padStart(2, '0')}-${name}.png`;
    shots.push({ file, name, ...extra, png: await page.screenshot({ path: path.join(outDir, file) }) });
  };

  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await shoot('first-paint');
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForTimeout(400);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const layout = await page.evaluate(PROBE, ['scenes']);

  // Checkpoints: each scene's start, beat middles and end, then even points elsewhere.
  const stops = [];
  layout.scenes.forEach((s, n) => {
    stops.push({ y: s.top, name: `scene${n + 1}-start`, scene: n });
    s.beats.forEach((b, k) => stops.push({ y: s.top + b * s.len, name: `scene${n + 1}-beat${k + 1}`, scene: n }));
    stops.push({ y: s.top + s.len, name: `scene${n + 1}-end`, scene: n });
  });
  for (let k = 0; k <= evenCount; k++) {
    const y = Math.round(layout.max * k / Math.max(1, evenCount));
    if (!stops.some(p => Math.abs(p.y - y) < layout.vh / 4)) stops.push({ y, name: `page-${Math.round(100 * k / Math.max(1, evenCount))}pct` });
  }
  extraPct.forEach(pc => stops.push({ y: Math.round(layout.max * pc / 100), name: `at-${pc}pct` }));
  stops.sort((p, q) => p.y - q.y);

  let at = 0;
  const states = [], sceneCaptures = layout.scenes.map(() => []);
  for (const stop of stops) {
    const goal = Math.round(Math.min(stop.y, layout.max));
    let reached;
    if (mode === 'nojs') {        // animation frames never fire with scripts off, so step from Node
      for (let y = at; y < goal; y += layout.vh / 4) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(30); }
      reached = await page.evaluate(v => { scrollTo(0, v); return scrollY; }, goal);
    } else {                      // an eighth of a screen per frame, so scroll-driven code sees the journey
      reached = await page.evaluate(async ([from, to]) => {
        const frame = () => new Promise(r => requestAnimationFrame(r));
        let before = performance.now();
        for (let y = from; y < to; y += Math.max(40, innerHeight / 8)) {
          scrollTo(0, y); await frame();
          const now = performance.now(); if (now - before > 34) window.__perf.slowSteps++; before = now;
        }
        scrollTo(0, to); await frame(); await frame();
        return scrollY;
      }, [at, goal]);
    }
    at = goal;
    await page.waitForTimeout(250);
    if (Math.abs(reached - goal) > 4) note(`checkpoint ${stop.name} wanted y=${goal}, page stopped at ${Math.round(reached)}`);
    await shoot(stop.name, { scene: stop.scene, y: goal });
    if (mode === 'main' && stop.scene !== undefined) {
      // Change is measured on the pinned box only, with fixed overlays hidden,
      // so a stuck scene measures close to zero whatever else is on the page.
      const box = await page.evaluate(PROBE, ['pinbox', stop.scene]);
      if (box) {
        await page.evaluate(PROBE, ['unfix']);
        sceneCaptures[stop.scene].push(await page.screenshot({ clip: box }));
        await page.evaluate(PROBE, ['refix']);
      }
    }
    states.push(await page.evaluate(PROBE, ['state']));
  }

  if (mode === 'main') {
    for (const [n, s] of layout.scenes.entries()) {
      const caps = sceneCaptures[n], changes = [];
      for (let k = 1; k < caps.length; k++) changes.push(+(await changedShare(caps[k - 1], caps[k])).toFixed(5));
      report.passes.push({ pass, scene: s.name, changes });
      console.log(`  ${pass} ${s.name}: changed share between shots ${changes.join(', ')}`);
      // Stuck when most neighbouring shots match. One changed pair is not enough:
      // the previous section can still overlap the box at the scene's start.
      const moving = changes.filter(c => c >= stuckLimit).length;
      if (changes.length && moving * 2 < changes.length) block(`scene ${s.name} looks stuck: only ${moving} of ${changes.length} shot pairs inside its pinned box change`);
      if (!s.beats.length) note(`scene ${s.name} has no data-beats; only its start and end were shot`);
    }
    const pinTrouble = new Map();
    states.forEach(st => st.pins.filter(p => Math.abs(p.offBy) > 2).forEach(p => pinTrouble.set(p.el, p)));
    for (const p of pinTrouble.values()) block(`sticky ${p.el} is not holding (off by ${p.offBy}px)${p.culprits.length ? '; overflow on ' + p.culprits.join(', ') : ''}`);
  }
  if (!opts['no-sheet']) await contactSheet(pass, shots);
  const spill = states.filter(s => s.spill > 1);
  if (spill.length) block(`sideways scroll of ${Math.max(...spill.map(s => s.spill))}px; widest: ${spill[0].widest.join('; ')}`);

  if (mode === 'main') await page.waitForFunction(() => [...document.querySelectorAll('video')].every(v => v.readyState >= 2 || v.error), null, { timeout: 4000 }).catch(() => {});
  const fin = await page.evaluate(PROBE, ['final', mode !== 'main']);
  fin.broken.forEach(s => block('image with no pixels: ' + s));
  if (mode === 'main') fin.videos.filter(v => v.state < 2).forEach(v => block(`video never became playable: ${v.src || '(no source)'} readyState=${v.state}${v.err ? ' error=' + v.err : ''}`));
  if (fin.font?.declared && !fin.font.loaded) block(`h1 is not in its web font "${fin.font.family}" (declared, never loaded)`);
  if (!fin.rootBg) note('no background colour on html or body (white flash before paint)');
  if (!fin.reducedRule && mode === 'main') note('no prefers-reduced-motion condition found in CSS or inline scripts');
  if (fin.invisible.length) block(`text left invisible: ${fin.invisible.slice(0, 5).map(t => JSON.stringify(t)).join(', ')}${fin.invisible.length > 5 ? ` (+${fin.invisible.length - 5})` : ''}`);
  if (hosts.size) note('files from other hosts: ' + [...hosts].join(', '));

  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  const perf = mode === 'nojs' ? null : await page.evaluate(() => window.__perf);
  const kb = n => Math.round((n || 0) / 1024);
  const budget = { totalKB: kb(Object.values(bytes).reduce((a, b) => a + b, 0)), imageKB: kb(bytes.Image), videoKB: kb(bytes.Media), frameRequests,
    longFrames: !perf ? 'n/a' : perf.exposed ? perf.long.length : 'not exposed', longestMs: perf?.long.length ? Math.max(...perf.long) : null, slowSteps: perf?.slowSteps ?? null };
  note(`budgets: total ${budget.totalKB} KB, images ${budget.imageKB} KB, video ${budget.videoKB} KB, frame requests ${frameRequests}, long frames ${budget.longFrames}`);
  report.passes.push({ pass, scenes: layout.scenes, shots: shots.map(({ png, ...s }) => s), budget });
  await ctx.close();
}

try {
  const modes = ['main', ...(opts['reduced-motion'] || opts.all ? ['reduced'] : []), ...(opts['no-js'] || opts.all ? ['nojs'] : [])];
  for (const mode of modes) for (const vp of String(opts.viewports || 'desktop,phone').split(',')) await runPass(vp, mode);
} finally {
  await browser.close();
  server?.close();
}
for (const k of ['blocking', 'notes']) report[k] = [...new Set(report[k])];
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.passes.filter(p => p.shots).map(p => `${p.pass}: ${p.shots.length} shots`).join(', ')}. Output: ${outDir}`);
for (const k of ['blocking', 'notes']) { console.log(`${k} (${report[k].length}):`); report[k].forEach(m => console.log('  - ' + m)); }
process.exit(report.blocking.length ? 1 : 0);
