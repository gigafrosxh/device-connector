// Browser entry: builds the requested video into #stage and registers one paused timeline.
import { gsap, runFrame } from "./kit/core.js";
import v01 from "./videos/01-one-mouse.js";
import v02 from "./videos/02-copy-paste.js";
import v03 from "./videos/03-ultimate-setup.js";
import v04 from "./videos/04-open-source.js";
import v05 from "./videos/05-fix-this-bug.js";

const VIDEOS = { "01-one-mouse": v01, "02-copy-paste": v02, "03-ultimate-setup": v03, "04-open-source": v04, "05-fix-this-bug": v05 };

async function main() {
  const cfg = window.DC, root = document.getElementById("stage");
  await Promise.all(['600 40px "DC Sans"', '400 40px "DC Sans"', '500 40px "DC Mono"'].map((f) => document.fonts.load(f)));
  let draw = null, last = -1;
  const frame = () => { const t = tl.time(); runFrame(t); if (draw) draw(t); last = t; };
  const tl = gsap.timeline({ paused: true, onUpdate: frame });
  draw = VIDEOS[cfg.video]({ root, tl, T: cfg.t, lang: cfg.lang, ratio: cfg.ratio || 2 }) || null;
  // headlines never leave the safe text column: shrink a line that is too wide for this language
  for (const el of root.querySelectorAll(".hl")) {
    const w = Math.max(...[...el.querySelectorAll(".li")].map((l) => l.offsetWidth)), max = el.clientWidth;
    if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max) / w + "px";
  }
  tl.set({}, {}, cfg.duration);
  window.__timelines = window.__timelines || {};
  window.__timelines.main = tl;
  // Canvas and 3D follow the seek protocol too, in case the seek arrives without a timeline update.
  window.addEventListener("hf-seek", (e) => { if (Math.abs(e.detail.time - last) > 1e-5) { tl.time(e.detail.time, true); frame(); } });
  tl.seek(0); frame();
}
main();
