#!/usr/bin/env node
// Render a canvas film page: stills, a contact sheet, or a full H.264 MP4.
//
//   node render.mjs film.html --stills 0,2.5s,75 [--out out]
//   node render.mjs film.html --sheet [--every 1] [--cols 6] [--tile 320] [--out out]
//   node render.mjs film.html --mp4 [--out out] [--name film] [--quality 0.92]
//   node render.mjs film.html --mp4 --frames 120-180      (re-draw only these frames,
//                                                          reuse the cached rest, re-encode)
//   add --fresh to discard the frame cache first (after any change to timing,
//   size or shared drawing code), --clean to delete it after a successful MP4
//
// The page must expose window.film = { drawFrame(n), frameCount, fps, ... }
// and must skip its preview loop when the URL has ?render=1.
// Needs Node 18+, playwright-core in the current project, a Chromium, and
// ffmpeg on PATH for --mp4.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { parseArgs, launchBrowser, openFilm, toFrame } from "./shared.mjs";

const args = parseArgs(process.argv.slice(2));
const html = args._[0];
if (!html || !(args.stills || args.sheet || args.mp4)) {
  console.error("usage: node render.mjs film.html (--stills LIST | --sheet | --mp4) [--out DIR]");
  process.exit(2);
}
const outDir = path.resolve(args.out || "out");
fs.mkdirSync(outDir, { recursive: true });
const name = args.name || path.basename(html, path.extname(html));

const b64 = dataUrl => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");

async function main() {
  const browser = await launchBrowser();
  try {
    const { page, meta } = await openFilm(browser, html);
    console.log(`film: ${meta.width}x${meta.height} @ ${meta.fps} fps, ${meta.frameCount} frames (${(meta.frameCount / meta.fps).toFixed(2)} s)`);

    if (meta.cuts.length) {
      fs.writeFileSync(path.join(outDir, `${name}.cuts.json`), JSON.stringify({ fps: meta.fps, cuts: meta.cuts }, null, 2));
    }

    if (args.stills) {
      const frames = String(args.stills).split(",").filter(Boolean).map(t => toFrame(t, meta.fps));
      for (const n of frames) {
        if (n < 0 || n >= meta.frameCount) { console.error(`skip frame ${n}: out of range`); continue; }
        const url = await page.evaluate(n => { window.film.drawFrame(n); return document.querySelector("canvas").toDataURL("image/png"); }, n);
        const file = path.join(outDir, `${name}.f${String(n).padStart(5, "0")}.png`);
        fs.writeFileSync(file, b64(url));
        console.log("still", file);
      }
    }

    if (args.sheet) {
      const every = parseFloat(args.every === true || args.every === undefined ? 1 : args.every);
      const cols = parseInt(args.cols || 6, 10), tile = parseInt(args.tile || 320, 10);
      const url = await page.evaluate(({ every, cols, tile }) => {
        const f = window.film, src = document.querySelector("canvas");
        const cutFrames = (f.cuts || []).map(c => Math.round(c * f.fps));
        const samples = [];
        for (let t = 0; t < f.frameCount / f.fps; t += every) {
          let n = Math.min(f.frameCount - 1, Math.round(t * f.fps));
          // Nudge away from cuts so transition frames are not read as blank.
          for (const c of cutFrames) if (Math.abs(n - c) <= 2) n = Math.min(f.frameCount - 1, c + 3);
          samples.push(n);
        }
        const th = Math.round(tile * src.height / src.width), rows = Math.ceil(samples.length / cols);
        const sheet = document.createElement("canvas");
        sheet.width = cols * tile; sheet.height = rows * (th + 22);
        const s = sheet.getContext("2d");
        s.fillStyle = "#111"; s.fillRect(0, 0, sheet.width, sheet.height);
        s.font = "13px monospace"; s.fillStyle = "#eee";
        samples.forEach((n, i) => {
          f.drawFrame(n);
          const x = (i % cols) * tile, y = Math.floor(i / cols) * (th + 22);
          s.drawImage(src, x, y, tile, th);
          s.fillText(`${(n / f.fps).toFixed(2)}s  f${n}`, x + 4, y + th + 15);
        });
        return sheet.toDataURL("image/png");
      }, { every, cols, tile });
      const file = path.join(outDir, `${name}.sheet.png`);
      fs.writeFileSync(file, b64(url));
      console.log("contact sheet", file);
    }

    if (args.mp4) {
      if (meta.width % 2 || meta.height % 2) {
        throw new Error(`canvas ${meta.width}x${meta.height} has an odd side; H.264 needs even width and height`);
      }
      // Frames are cached as JPEG files, so a fix only re-draws the frames
      // that changed (--frames A-B) and then re-encodes from the cache.
      const cache = path.join(outDir, `${name}.frames`);
      if (args.fresh) fs.rmSync(cache, { recursive: true, force: true });
      fs.mkdirSync(cache, { recursive: true });
      const framePath = n => path.join(cache, `f${String(n).padStart(6, "0")}.jpg`);
      let from = 0, to = meta.frameCount - 1;
      if (typeof args.frames === "string") {
        const [a, b] = args.frames.split("-").map(Number);
        from = Math.max(0, a); to = Math.min(meta.frameCount - 1, Number.isFinite(b) ? b : a);
      }
      const quality = parseFloat(args.quality || 0.92);
      const t0 = Date.now();
      let drawn = 0;
      for (let n = 0; n < meta.frameCount; n++) {
        const inRange = n >= from && n <= to;
        if (!inRange && fs.existsSync(framePath(n))) continue;
        const url = await page.evaluate(({ n, q }) => { window.film.drawFrame(n); return document.querySelector("canvas").toDataURL("image/jpeg", q); }, { n, q: quality });
        fs.writeFileSync(framePath(n), b64(url));
        drawn++;
        if (drawn % (meta.fps * 2) === 0) process.stdout.write(`\rdrew ${drawn} frames (at ${n})`);
      }
      console.log(`\ndrew ${drawn} frame(s) in ${((Date.now() - t0) / 1000).toFixed(1)} s; cache ${cache}`);
      const video = path.join(outDir, `${name}.video.mp4`);
      await new Promise((res, rej) => spawn("ffmpeg", ["-y", "-v", "error", "-framerate", String(meta.fps),
        "-i", path.join(cache, "f%06d.jpg"), "-frames:v", String(meta.frameCount),
        // JPEG frames are full range; convert to standard limited-range yuv420p.
        "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p", "-color_range", "tv", "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-crf", "18", "-preset", "medium", "-movflags", "+faststart", video], { stdio: "inherit" })
        .on("close", c => c === 0 ? res() : rej(new Error("ffmpeg exited " + c))));

      if (meta.hasSoundtrack) {
        const wavB64 = await page.evaluate(async () => {
          const f = window.film, rate = 48000, len = Math.ceil(f.frameCount / f.fps * rate);
          const ac = new OfflineAudioContext(2, len, rate);
          await f.soundtrack(ac, 0);
          const buf = await ac.startRendering();
          const chs = [buf.getChannelData(0), buf.numberOfChannels > 1 ? buf.getChannelData(1) : buf.getChannelData(0)];
          const out = new DataView(new ArrayBuffer(44 + len * 4));
          const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
          str(0, "RIFF"); out.setUint32(4, 36 + len * 4, true); str(8, "WAVE"); str(12, "fmt ");
          out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
          out.setUint32(24, rate, true); out.setUint32(28, rate * 4, true); out.setUint16(32, 4, true);
          out.setUint16(34, 16, true); str(36, "data"); out.setUint32(40, len * 4, true);
          for (let i = 0, o = 44; i < len; i++) for (const ch of chs) {
            out.setInt16(o, Math.max(-1, Math.min(1, ch[i])) * 32767, true); o += 2;
          }
          const bytes = new Uint8Array(out.buffer); let bin = "";
          for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
          return btoa(bin);
        });
        const wav = path.join(outDir, `${name}.wav`);
        fs.writeFileSync(wav, Buffer.from(wavB64, "base64"));
        const final = path.join(outDir, `${name}.mp4`);
        await new Promise((res, rej) => spawn("ffmpeg", ["-y", "-v", "error", "-i", video, "-i", wav, "-c:v", "copy",
          "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], { stdio: "inherit" })
          .on("close", c => c === 0 ? res() : rej(new Error("ffmpeg mux exited " + c))));
        fs.unlinkSync(video);
        console.log("muxed with sound:", final);
      } else {
        fs.renameSync(video, path.join(outDir, `${name}.mp4`));
        console.log("no soundtrack function: MP4 is silent:", path.join(outDir, `${name}.mp4`));
      }
      if (args.clean) fs.rmSync(cache, { recursive: true, force: true });
    }
  } finally {
    await browser.close();
  }
}

main().catch(e => { console.error(e.message || e); process.exit(1); });
