// Developer-facing pieces shared by videos 4 and 5: Rust highlighting, editor panel, the two-screen mini demo.
import { h, px, at, esc, cursor, gsap, appear } from "./core.js";
import { winDesktop, macDesktop, wnd, fileRow } from "./os.js";

// Small Rust highlighter (enough for the short excerpts that are shown).
const RE = /(\/\/.*$)|("[^"]*")|\b(pub|enum|impl|fn|match|let|mut|if|else|for|in|return|continue|const|struct)\b|\b(self)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b([a-z_][a-z0-9_]*)(?=\()|\b(\d[\d_.]*)\b/gm;
export const rust = (s) => esc(s).replace(RE, (m, c, st, k, se, ty, f, n) => {
  const cls = c ? "cc" : st ? "cs" : k ? "ck" : se ? "cm" : ty ? "ct" : f ? "cf" : n ? "cm" : "";
  return cls ? `<span class="${cls}">${m}</span>` : m;
});

// Editor panel. `hunks` is a list of [firstLineNumber, sourceText]; a gap row separates hunks.
export function codePanel({ file, hunks, x, y, w, hh }) {
  const code = h("div", { class: "code" });
  const rows = {};
  hunks.forEach(([first, src], i) => {
    if (i) code.append(h("span", { class: "l gap", html: "<em>⋯</em>" }));
    src.split("\n").forEach((line, k) => { const l = h("span", { class: "l", html: `<em>${first + k}</em>${rust(line) || " "}` }); rows[first + k] = l; code.append(l); });
  });
  const el = h("div", { class: "panel", style: at(x, y, w, hh) },
    h("div", { class: "ph" }, h("u"), h("u"), h("u"), h("span", { class: "tab" }, file)), h("div", { class: "cwrap" }, code));
  el.code = code; el.rows = rows; el.all = [...code.children];
  return el;
}

// Two screens that share one cursor: the Windows PC on the left, the Mac on the right.
// Coordinates inside are duo pixels (768 wide).
export function duo(top, T) {
  const el = h("div", { class: "duo", style: px({ top }) });
  const win = winDesktop(), mac = macDesktop();
  for (const d of [win, mac]) { d.cur.style.display = "none"; d.cur.rip.style.display = "none"; }
  win.add(wnd("win", { title: T.files, x: 170, y: 110, w: 820, hh: 560 }, fileRow("device-connector", "", true), fileRow("notes.txt", "12 KB"), fileRow("setup.png", "2.1 MB")));
  const typed = h("div", { class: "bigtx" });
  mac.add(wnd("mac", { title: T.notes, x: 200, y: 150, w: 1040, hh: 500, light: true }, typed));
  win.el.style.transform = "scale(0.25)"; mac.el.style.transform = "scale(0.2347)";
  const edge = h("div", { class: "seam", style: at(409, 30) });
  const cur = cursor("win");
  el.append(h("div", { class: "bz", style: at(0, 0, 400, 225) }, win.el), h("div", { class: "bz", style: at(430, 14, 338, 211) }, mac.el),
    h("div", { class: "oslab sm", style: at(0, 246) }, "Windows"), h("div", { class: "oslab sm", style: at(430, 246) }, "macOS"), edge, cur.rip, cur);
  gsap.set([cur, cur.rip], { scale: 0.62 });
  return { el, cur, edge, typed };
}
// The seam between the screens lights up when the cursor crosses.
export const seam = (tl, d, t) => tl.fromTo(d.edge, { opacity: 0, scaleY: 0.4 }, { opacity: 1, scaleY: 1, duration: 0.14, ease: "power2.out", immediateRender: false }, t).to(d.edge, { opacity: 0, duration: 0.5 }, t + 0.16);

// A section of a 2D film: visible from a to b, with a short in and out move.
export function section(tl, el, a, b = 99) {
  appear(el, a - 0.02, b + 0.02);
  tl.fromTo(el, { opacity: 0, y: 80, scale: 0.955 }, { opacity: 1, y: 0, scale: 1, duration: 0.62, ease: "expo.out" }, a);
  if (b < 90) tl.to(el, { opacity: 0, y: -70, scale: 1.03, filter: "blur(10px)", duration: 0.3, ease: "power2.in" }, b - 0.3);
  return el;
}
// GitHub-style label in the colours the repository really uses.
export const label = (name, bg, dark = false) => h("span", { class: "lbl", style: { background: "#" + bg, color: dark ? "#14151a" : "#fff" } }, name);
// Quiet depth layer for the lower third: real source lines drifting upwards, out of focus.
export function ambient(tl, src, dur) {
  const code = h("div", { class: "code" });
  const lines = src.split("\n");
  for (let i = 0; i < 44; i++) code.append(h("span", { class: "l", html: rust(lines[i % lines.length]) || " " }));
  const el = h("div", { class: "amb" }, code);
  tl.fromTo(code, { y: 0 }, { y: -dur * 26, duration: dur, ease: "none" }, 0);
  return el;
}
