#!/usr/bin/env node
// Device Connector promo videos: one command builds, renders, checks and packs everything.
//   node scripts/run.mjs all                  all videos, both languages, final quality
//   node scripts/run.mjs preview --only 01    quick 30 fps draft of one video
//   node scripts/run.mjs snap --only 01 --lang en --at 0,2,5
// Options: --only 01,03  --lang de,en  --fps 60  --quality delivery  --ratio 2  --workers auto  --force
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { VIDEOS } from "../src/videos/meta.js";
import { mixTrack } from "./audio.mjs";

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = join(ROOT, "build"), DIST = resolve(ROOT, "../../dist/social");
const FFMPEG = process.env.DC_FFMPEG || require("ffmpeg-static");
const FFPROBE = process.env.DC_FFPROBE || require("ffprobe-static").path;
const HF = join(ROOT, "node_modules/hyperframes/bin/hyperframes.mjs");
const ENV = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_FFMPEG_PATH: FFMPEG, HYPERFRAMES_FFPROBE_PATH: FFPROBE };
const LANGS = { de: JSON.parse(readFileSync(join(ROOT, "src/lang/de.json"), "utf8")), en: JSON.parse(readFileSync(join(ROOT, "src/lang/en.json"), "utf8")) };

const [cmd = "all", ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) opt[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
const only = opt.only ? String(opt.only).split(",") : null;
const langs = opt.lang ? String(opt.lang).split(",") : ["de", "en"];
const jobs = Object.keys(VIDEOS).filter((id) => !only || only.some((o) => id.startsWith(o)))
  .flatMap((id) => langs.filter((l) => LANGS[l][id]).map((lang) => ({ id, lang, L: lang.toUpperCase(), dir: join(BUILD, `${id}-${lang.toUpperCase()}`), meta: VIDEOS[id], text: LANGS[lang][id] })));

const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);
const hf = (args, o = {}) => spawnSync(process.execPath, [HF, ...args], { env: ENV, stdio: "inherit", ...o });
const ff = (args) => execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "pipe", "pipe"] });
const ffOut = (args) => { const r = spawnSync(FFMPEG, ["-hide_banner", ...args], { encoding: "utf8" }); return r.stderr + r.stdout; };
const probe = (f) => JSON.parse(execFileSync(FFPROBE, ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", f], { encoding: "utf8" }));

async function generate({ ratio = 2 } = {}) {
  mkdirSync(join(BUILD, "_kit"), { recursive: true });
  await build({ entryPoints: [join(ROOT, "src/entry.js")], bundle: true, format: "iife", minify: true, target: "chrome120", outfile: join(BUILD, "_kit/kit.js"), logLevel: "warning" });
  const kit = readFileSync(join(BUILD, "_kit/kit.js")), css = readFileSync(join(ROOT, "src/kit/kit.css"), "utf8"), tpl = readFileSync(join(ROOT, "src/template.html"), "utf8");
  const nm = join(ROOT, "node_modules");
  for (const j of jobs) {
    const a = join(j.dir, "assets");
    mkdirSync(join(a, "fonts"), { recursive: true });
    writeFileSync(join(a, "kit.js"), kit);
    cpSync(join(nm, "gsap/dist/gsap.min.js"), join(a, "gsap.min.js"));
    cpSync(join(nm, "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"), join(a, "fonts/inter.woff2"));
    cpSync(join(nm, "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"), join(a, "fonts/jbmono.woff2"));
    // audio is cached: only re-synthesised when the cues or the synth change
    const ah = sha(JSON.stringify(j.meta) + readFileSync(join(ROOT, "scripts/audio.mjs"), "utf8")), cache = join(BUILD, "_kit", `${j.id}-${ah}.wav`);
    if (!existsSync(cache)) mixTrack(j.meta, cache);
    cpSync(cache, join(a, "track.wav"));
    const cfg = { video: j.id, lang: j.lang, duration: j.meta.duration, ratio: Number(ratio), t: j.text.t };
    const html = tpl.replaceAll("{{lang}}", j.lang).replaceAll("{{title}}", `Device Connector – ${j.text.title}`).replaceAll("{{duration}}", String(j.meta.duration))
      .replace("{{stageClass}}", j.meta.theme === "light" ? ' class="light"' : "").replace("{{css}}", css).replace("{{cfg}}", JSON.stringify(cfg));
    writeFileSync(join(j.dir, "index.html"), html);
    writeFileSync(join(j.dir, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
    writeFileSync(join(j.dir, "meta.json"), JSON.stringify({ id: `${j.id}-${j.L}`, name: `${j.id}-${j.L}` }));
    j.hash = sha(html + sha(kit) + ah);
  }
  console.log(`generated ${jobs.length} project(s) in build/`);
}

function render(j, { fps, quality, out }) {
  mkdirSync(dirname(out), { recursive: true });
  const raw = join(j.dir, "raw.mp4"), stamp = join(j.dir, `.rendered-${fps}-${quality}`);
  if (opt.force || !existsSync(raw) || !existsSync(stamp) || readFileSync(stamp, "utf8") !== j.hash) {
    const t0 = Date.now();
    const r = hf(["render", j.dir, "-o", raw, "--fps", String(fps), "--quality", quality, "--workers", String(opt.workers || "auto"), "--quiet"]);
    if (r.status !== 0 || !existsSync(raw)) throw new Error(`render failed: ${j.id} ${j.L}`);
    writeFileSync(stamp, j.hash);
    console.log(`rendered ${j.id} ${j.L} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  } else console.log(`cached   ${j.id} ${j.L}`);
  // loudness to -14 LUFS, AAC, moov atom first (streaming friendly); video stream is copied untouched
  ff(["-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]);
}

function deliver(j) {
  const d = join(DIST, j.id), mp4 = join(d, `${j.L}.mp4`);
  render(j, { fps: opt.fps || 60, quality: opt.quality || "delivery", out: mp4 });
  ff(["-ss", String(j.meta.cover), "-i", mp4, "-frames:v", "1", join(d, `cover-${j.L}.png`)]);
  const c = j.text.captions;
  if (c) writeFileSync(join(d, `captions-${j.L}.txt`), [`# TikTok`, c.tiktok, "", `# Instagram`, c.instagram, "", `# Hashtags`, c.hashtags, "", `# Call to action`, c.cta, ""].join("\n"));
}

// Checks every finished file and writes contact sheets for the visual review.
function qc() {
  const rows = [], sheets = join(BUILD, "qc");
  mkdirSync(sheets, { recursive: true });
  for (const j of jobs) {
    const f = join(DIST, j.id, `${j.L}.mp4`);
    if (!existsSync(f)) { rows.push({ video: `${j.id} ${j.L}`, ok: false, note: "missing" }); continue; }
    const p = probe(f), v = p.streams.find((s) => s.codec_type === "video"), a = p.streams.find((s) => s.codec_type === "audio");
    const [n, dn] = v.avg_frame_rate.split("/").map(Number), fps = n / dn, dur = Number(p.format.duration);
    const black = (ffOut(["-i", f, "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"]).match(/black_start/g) || []).length;
    const lufs = Number((ffOut(["-i", f, "-af", "ebur128", "-vn", "-f", "null", "-"]).match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/) || [])[1]);
    const issues = [];
    if (v.width !== 1080 || v.height !== 1920) issues.push(`size ${v.width}x${v.height}`);
    if (v.codec_name !== "h264") issues.push(`codec ${v.codec_name}`);
    if (!a || a.codec_name !== "aac") issues.push("audio not AAC");
    if (Math.abs(dur - j.meta.duration) > 0.15) issues.push(`duration ${dur.toFixed(2)} s`);
    if (fps < 29.9) issues.push(`fps ${fps}`);
    if (black) issues.push(`${black} black section(s)`);
    if (!(lufs > -17 && lufs < -12)) issues.push(`loudness ${lufs} LUFS`);
    const cols = 6, count = 12, step = dur / count;
    ff(["-i", f, "-vf", `fps=1/${step.toFixed(4)},scale=270:-1,tile=${cols}x${Math.ceil(count / cols)}`, "-frames:v", "1", join(sheets, `${j.id}-${j.L}.png`)]);
    rows.push({ video: `${j.id} ${j.L}`, size: `${v.width}x${v.height}`, fps: +fps.toFixed(2), video_codec: v.codec_name, pix: v.pix_fmt, audio: a?.codec_name, seconds: +dur.toFixed(2), LUFS: lufs, MB: +(statSync(f).size / 1e6).toFixed(1), ok: !issues.length, note: issues.join("; ") });
  }
  console.table(rows);
  writeFileSync(join(sheets, "report.json"), JSON.stringify(rows, null, 2));
  return rows.every((r) => r.ok);
}

function zip() {
  const name = "device-connector-social.zip";
  rmSync(join(DIST, name), { force: true });
  const dirs = readdirSync(DIST).filter((d) => statSync(join(DIST, d)).isDirectory());
  const r = process.platform === "win32" ? spawnSync("tar", ["-a", "-c", "-f", name, ...dirs], { cwd: DIST, stdio: "inherit" }) : spawnSync("zip", ["-r", "-q", "-X", name, ...dirs], { cwd: DIST, stdio: "inherit" });
  if (r.status !== 0) throw new Error("zip failed");
  console.log(`packed ${join(DIST, name)} (${(statSync(join(DIST, name)).size / 1e6).toFixed(1)} MB)`);
}

const run = {
  doctor: () => hf(["doctor"]),
  generate: () => generate({ ratio: opt.ratio }),
  preview: async () => { await generate({ ratio: opt.ratio || 1 }); for (const j of jobs) render(j, { fps: opt.fps || 30, quality: opt.quality || "draft", out: join(BUILD, "preview", `${j.id}-${j.L}.mp4`) }); },
  snap: async () => { await generate({ ratio: opt.ratio || 1 }); for (const j of jobs) hf(["snapshot", j.dir, "--at", String(opt.at || [0, 0.25, 0.5, 0.75].map((u) => (u * j.meta.duration).toFixed(2)).join(","))]); },
  check: async () => { await generate({ ratio: 1 }); for (const j of jobs) hf(["check", j.dir]); },
  render: async () => { await generate({ ratio: opt.ratio }); for (const j of jobs) deliver(j); },
  qc: () => { if (!qc()) process.exitCode = 1; },
  zip,
  all: async () => { await generate({ ratio: opt.ratio }); for (const j of jobs) deliver(j); const ok = qc(); zip(); if (!ok) process.exitCode = 1; },
};
if (!run[cmd]) { console.error(`unknown command "${cmd}". Use: ${Object.keys(run).join(", ")}`); process.exit(2); }
await run[cmd]();
