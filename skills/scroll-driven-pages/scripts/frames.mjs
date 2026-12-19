#!/usr/bin/env node
// Turn one continuous shot into two numbered WebP frame sets (landscape and
// portrait) plus a manifest the page reads. Needs ffmpeg and ffprobe on PATH,
// with libwebp (check: ffmpeg -encoders | grep webp).
//
//   node frames.mjs clip.mp4 --out assets/film [options]   (run it from the page's folder)
//     --base DIR           folder the HTML page sits in; manifest paths are relative to it (default: current folder)
//     --fps N              landscape frames per second of source (default 15)
//     --width N            landscape frame width (default 1536)
//     --portrait-fps N     portrait frames per second (default: two thirds of --fps)
//     --portrait-width N   portrait frame width (default 768)
//     --focus 0.5,0.5      focal point for both crops (0..1 each)
//     --quality N          WebP quality 0..100 (default 68)
//     --portrait-quality N WebP quality for the portrait set only (default: --quality)
// Defaults are rules of thumb: 1536 px fills a 1440 x 900 laptop at device
// pixel ratio 1 with a 4 percent upscale, which scrubbed footage hides; 768 px
// is close to a 390 px phone at ratio 2 (780 device px); quality 68 is a
// starting point, raise it if gradients band; 15 fps gives one new frame
// every few scroll steps on a typical scene (see media-prep.md).
//     --start 0 --end 14   trim the source (seconds)
//     --portrait-src FILE  take the portrait set from its own clip instead of cropping the main one
//                          (for 3D renders: render the portrait camera separately, see media-prep.md)
//     --scrub-video        also write an all-keyframe MP4 for the video-scrub alternative
//     --budget-mb 8        warn when the landscape set is larger (default 8; portrait 3, --portrait-budget-mb)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = { _: [] };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) opt[a.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  else opt._.push(a);
}
const src = opt._[0];
if (!src || !fs.existsSync(src) || (opt['portrait-src'] && !fs.existsSync(opt['portrait-src']))) { console.error('usage: node frames.mjs clip.mp4 --out assets/film [--fps 15 --width 1536 ...]'); process.exit(2); }
const out = path.resolve(opt.out || 'film');
const fps = +(opt.fps || 15), width = +(opt.width || 1536);
const base = path.resolve(opt.base || '.');
const rel = p => path.relative(base, p).split(path.sep).join('/');
const pfps = +(opt['portrait-fps'] || Math.round(fps * 2 / 3)), pwidth = +(opt['portrait-width'] || 768);
const [fx, fy] = String(opt.focus || '0.5,0.5').split(',').map(Number);
const quality = +(opt.quality || 68);
const pquality = +(opt['portrait-quality'] || quality);
const budgets = { landscape: +(opt['budget-mb'] || 8), portrait: +(opt['portrait-budget-mb'] || 3) };
const trim = [...(opt.start ? ['-ss', String(opt.start)] : []), ...(opt.end ? ['-to', String(opt.end)] : [])];

const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
  'stream=width,height:format=duration', '-of', 'json', src]).toString());
const sw = probe.streams[0].width, sh = probe.streams[0].height, dur = +probe.format.duration;
const span = (opt.end ? +opt.end : dur) - (opt.start ? +opt.start : 0);

// Crop to an aspect ratio around the focal point, then scale to width.
const crop = (aw, ah) => `crop=w='min(iw,ih*${aw}/${ah})':h='min(ih,iw*${ah}/${aw})':x='(iw-ow)*${fx}':y='(ih-oh)*${fy}'`;
const sets = {
  landscape: { dir: 'land', src, fps, width, quality, filter: `${crop(16, 9)},scale=${width}:-2` },
  portrait: { dir: 'port', src: opt['portrait-src'] || src, fps: pfps, width: pwidth, quality: pquality, filter: `${crop(9, 16)},scale=${pwidth}:-2` },
};
const manifest = { source: path.basename(src), duration: +span.toFixed(3), sets: {} };
if (opt['portrait-src']) manifest.portraitSource = path.basename(opt['portrait-src']);
for (const [name, s] of Object.entries(sets)) {
  const dir = path.join(out, s.dir);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  console.log(`${name}: about ${Math.round(span * s.fps)} frames at ${s.width}px wide`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...trim, '-i', s.src, '-an', '-vf', `fps=${s.fps},${s.filter}`,
    '-c:v', 'libwebp', '-quality', String(s.quality), '-compression_level', '6', path.join(dir, 'f%04d.webp')], { stdio: 'inherit' });
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.webp')).sort();
  const sizes = files.map(f => fs.statSync(path.join(dir, f)).size);
  const total = sizes.reduce((a, b) => a + b, 0);
  const dims = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', path.join(dir, files[0])]).toString()).streams[0];
  manifest.sets[name] = {
    count: files.length, width: dims.width, height: dims.height,
    pattern: `${rel(dir)}/f{n}.webp`, pad: 4, focus: [fx, fy],
    totalKB: Math.round(total / 1024), avgKB: +(total / files.length / 1024).toFixed(1), maxKB: +(Math.max(...sizes) / 1024).toFixed(1),
    decodedMBPerFrame: +(dims.width * dims.height * 4 / 1048576).toFixed(1),
  };
  const m = manifest.sets[name];
  console.log(`  ${m.count} frames, ${m.width}x${m.height}, total ${m.totalKB} KB, avg ${m.avgKB} KB, max ${m.maxKB} KB, ` +
    `${m.decodedMBPerFrame} MB per decoded frame (${Math.round(m.decodedMBPerFrame * m.count)} MB if all decoded at once)`);
  if (m.totalKB / 1024 > budgets[name]) console.log(`  WARNING: over the ${budgets[name]} MB budget for this set; lower the frame rate, width or --quality`);
}
if (opt['scrub-video']) {
  const file = path.join(out, 'scrub.mp4');
  // -g 1: every frame is a keyframe, so a seek never has to decode from an earlier frame.
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...trim, '-i', src, '-an', '-vf', `fps=${fps},${sets.landscape.filter}`,
    '-c:v', 'libx264', '-g', '1', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file], { stdio: 'inherit' });
  manifest.scrubVideo = { path: rel(file), KB: Math.round(fs.statSync(file).size / 1024) };
  console.log(`scrub video: ${manifest.scrubVideo.KB} KB`);
}
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\nWrote ${path.join(out, 'manifest.json')}. Paste its contents into the page as FILM_MEDIA so it also works opened from a file.`);
