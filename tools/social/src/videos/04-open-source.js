// 04 · Open source. Developer film: the product in one glance, then real code, the real layout, the real repo.
import { h, px, at, headline, linesIn, linesOut, wordsIn, fadeIn, fadeOut, pop, curTo, curSet, typeText, during, endCard } from "../kit/core.js";
import { icon } from "../kit/os.js";
import { duo, seam, codePanel, section, label, ambient } from "../kit/dev.js";

// Excerpts from crates/dc-core/src/layout.rs, unchanged apart from the removed indentation of the second one.
const SIDE = `pub enum Side {
    Left,
    Right,
}

impl Side {
    pub fn opposite(self) -> Side {
        match self {
            Side::Left => Side::Right,
            Side::Right => Side::Left,
        }
    }
}`;
const STEP = `if overshoot > 0.0 {
    self.push += overshoot;
    if self.armed || self.push >= EXIT_ARM_PX {
        return CursorStep::Exited {
            y_ratio: screen.y_ratio(ny),
        };
    }`;

export default function build({ root, tl, T }) {
  const cam = h("div", { class: "layer" }), ov = h("div", { class: "ov" });
  root.append(h("div", { class: "grid" }), h("div", { class: "glow", style: px({ left: -260, top: 1180, width: 760, height: 760, background: "#ff6a2b", opacity: 0.16 }) }),
    h("div", { class: "glow", style: px({ left: 620, top: 120, width: 620, height: 620, background: "#3f6bff", opacity: 0.16 }) }), ambient(tl, SIDE + "\n\n" + STEP + "\n}", 20), h("div", { class: "vig" }), cam, ov);
  const head = (txt, a, b, cls = "md", top = 296) => { const e = headline(txt, cls, { top }); ov.append(e); linesIn(tl, e, a, { d: 0.6 }); linesOut(tl, e, b, { d: 0.3 }); return e; };
  const chip = (txt, a, b, top) => { const c = h("div", { class: "chip", style: px({ left: 120, top }) }, h("i"), txt); ov.append(c); pop(tl, c, a, 0.4); fadeOut(tl, c, b, 0.22, { y: -14 }); };

  // --- hook: what it is, in one picture ----------------------------------------
  const hook = headline(T.hook, "", { top: 296 }); ov.append(hook);
  wordsIn(tl, hook, 0.08, { stagger: 0.06, d: 0.36 });
  linesOut(tl, hook, 1.5, { d: 0.28 });
  const D = duo(760, T), demo = h("div", { class: "demo", style: px({ top: 1062 }) }, T.demo);
  const dg = h("div", { class: "fill" }, D.el, demo); cam.append(dg);
  section(tl, dg, 0.25, 4.6);
  curSet(tl, D.cur, 215, 128); curTo(tl, D.cur, 610, 104, 0.8, 0.7, "power2.inOut"); seam(tl, D, 1.08);
  // three beats: mouse, keyboard, clipboard
  [T.b1, T.b2, T.b3].forEach((b, i) => head(b, 1.78 + i * 0.92, 2.52 + i * 0.92, "", 330));
  curTo(tl, D.cur, 180, 150, 1.95, 0.6, "power2.inOut"); seam(tl, D, 2.24);
  typeText(D.typed, T.typed, 2.85, 14);
  const pill = h("div", { class: "cpill", style: at(0, 0) }); D.el.append(pill);
  tl.fromTo(pill, { opacity: 0, x: 150, y: 96, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.16, immediateRender: false }, 3.72)
    .to(pill, { x: 560, duration: 0.55, ease: "power2.inOut" }, 3.82).to(pill, { y: 60, duration: 0.275, ease: "power2.out" }, 3.82).to(pill, { y: 108, duration: 0.275, ease: "power2.in" }, 4.095)
    .to(pill, { opacity: 0, scale: 0.7, duration: 0.14 }, 4.38);
  tl.set(pill, { opacity: 0 }, 0); seam(tl, D, 4.06);

  // --- real code ---------------------------------------------------------------
  head(T.code, 4.7, 9.15);
  const ed = codePanel({ file: "crates/dc-core/src/layout.rs", hunks: [[7, SIDE], [187, STEP]], x: 90, y: 440, w: 900, hh: 700 });
  cam.append(ed); section(tl, ed, 4.62, 9.42);
  tl.fromTo(ed.all, { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.24, ease: "power2.out", stagger: 0.03 }, 4.85);
  during(ed.rows[8], "mark", 5.55, 7.0); during(ed.rows[9], "mark", 5.55, 7.0);
  chip(T.c1, 5.5, 6.95, 1166);
  tl.to(ed.code, { y: -8 * 43.74, duration: 0.85, ease: "expo.inOut" }, 6.95);
  [190, 191, 192].forEach((n) => during(ed.rows[n], "mark", 7.75, 99));
  chip(T.c2, 7.8, 9.1, 1166);
  tl.to(ed.code, { scale: 1.04, transformOrigin: "0% 60%", duration: 1.5, ease: "sine.inOut" }, 7.85);

  // --- real layout -------------------------------------------------------------
  head(T.struct, 9.5, 12.05);
  const rows = [["crates/dc-core", T.s1], ["crates/device-connector", T.s2], ["fuzz", T.s3], ["packaging", T.s4]].map(([p, d]) => h("div", { class: "srow" }, h("b", { class: "mono" }, p + "/"), h("span", {}, d)));
  const st = h("div", { class: "fill" }, h("div", { class: "scol", style: at(120, 496, 768) }, ...rows)); cam.append(st);
  section(tl, st, 9.42, 12.32);
  tl.fromTo(rows, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out", stagger: 0.09 }, 9.55);
  rows.forEach((r, i) => during(r, "on", 10.0 + i * 0.5, 10.5 + i * 0.5 + (i === 3 ? 9 : 0)));

  // --- real repository ---------------------------------------------------------
  head(T.gh, 12.4, 15.55);
  const mit = h("span", { class: "pill" }, "MIT License");
  const labs = [label("good first issue", "7057ff"), label("help wanted", "008672")];
  const ways = [T.w1, T.w2, T.w3].map((w) => h("div", { class: "way" }, h("i"), w));
  const card = h("div", { class: "panel gh card", style: at(120, 506, 768) },
    h("div", { class: "repo" }, icon("dc"), h("div", { html: "<span>gigafrosxh /</span><br>device-connector" })),
    h("div", { class: "badges" }, h("span", { class: "pill" }, "Public"), h("span", { class: "pill" }, h("i", { class: "dot", style: { background: "#dea584" } }), "Rust"), mit),
    h("div", { class: "hr" }), h("div", { class: "cap" }, T.ways), h("div", { class: "badges" }, ...labs), ...ways);
  cam.append(card); section(tl, card, 12.32, 15.82);
  tl.fromTo(mit, { boxShadow: "0 0 0 0px rgba(255,106,43,0)" }, { boxShadow: "0 0 0 5px rgba(255,106,43,.9)", color: "#fff", duration: 0.25, ease: "back.out(3)", immediateRender: false }, 13.3);
  tl.fromTo(labs, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", stagger: 0.12 }, 13.85);
  tl.fromTo(ways, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.45, ease: "expo.out", stagger: 0.16 }, 14.25);

  // --- close and end card ------------------------------------------------------
  const close = headline(T.close, "", { top: 430 }); ov.append(close);
  linesIn(tl, close, 15.85, { stagger: 0.14 }); linesOut(tl, close, 17.15, { d: 0.3 });
  endCard(ov, tl, 17.4, { claim: T.claim });
}
