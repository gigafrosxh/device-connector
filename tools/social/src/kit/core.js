// Shared helpers: DOM builder, kinetic type, cursor, keycaps, logo, end card.
// Everything is driven by one paused GSAP timeline, so frames are a pure function of time.
export const gsap = window.gsap;
export const W = 1080, H = 1920;
export const ACC = "#ff6a2b";
export const REPO = "github.com/gigafrosxh/device-connector";

export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "style" && typeof v === "object") Object.assign(e.style, v);
    else if (k === "html") e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null) e.append(c);
  return e;
}
export const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? v + "px" : v]));
export const at = (x, y, w, hh) => px({ left: x, top: y, ...(w != null ? { width: w } : {}), ...(hh != null ? { height: hh } : {}) });

// Seeded PRNG (mulberry32): no Math.random anywhere.
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---- type -------------------------------------------------------------
// Headline with masked lines. Text uses "\n" for line breaks, *word* for accent.
export function headline(text, cls = "", style = {}) {
  const el = h("div", { class: "hl " + cls, style: px(style) });
  for (const line of String(text).split("\n")) {
    const li = h("span", { class: "li" });
    line.split(/(\*[^*]+\*)/).forEach((part) => {
      if (!part) return;
      const acc = part.startsWith("*");
      const txt = acc ? part.slice(1, -1) : part;
      txt.split(/(\s+)/).forEach((wd) => wd && li.append(h("span", { class: "w" + (acc ? " acc" : "") }, wd)));
    });
    el.append(h("span", { class: "ln" }, li));
  }
  el.lines = [...el.querySelectorAll(".li")];
  el.words = [...el.querySelectorAll(".w")].filter((w) => w.textContent.trim());
  return el;
}
// Lines slide up out of their masks.
export function linesIn(tl, el, t, { d = 0.75, stagger = 0.09 } = {}) {
  tl.fromTo(el.lines, { yPercent: 135, rotate: 2.5, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: d, ease: "expo.out", stagger }, t);
}
export function linesOut(tl, el, t, { d = 0.4, stagger = 0.04 } = {}) {
  tl.to(el.lines, { yPercent: -135, opacity: 0, duration: d, ease: "power3.in", stagger }, t);
}
// Word-by-word pop (kinetic type).
export function wordsIn(tl, el, t, { d = 0.42, stagger = 0.075, y = 46 } = {}) {
  tl.fromTo(el.words, { opacity: 0, y, scale: 0.86, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: d, ease: "back.out(1.6)", stagger }, t);
}
export function fadeIn(tl, el, t, d = 0.5, from = {}) {
  tl.fromTo(el, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: d, ease: "expo.out" }, t);
}
export function fadeOut(tl, el, t, d = 0.32, to = {}) {
  tl.to(el, { opacity: 0, ...to, duration: d, ease: "power2.in" }, t);
}
export function pop(tl, el, t, d = 0.5) {
  tl.fromTo(el, { opacity: 0, scale: 0.72, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: d, ease: "back.out(1.9)" }, t);
}

// ---- cursor -----------------------------------------------------------
const ARROW = "M3 2 L3 50 L15 39 L24 60 L32 56 L23 36 L40 36 Z";
export function cursor(kind = "mac") {
  const fill = kind === "win" ? "#fff" : "#0b0b0c", stroke = kind === "win" ? "#0b0b0c" : "#fff";
  const el = h("div", { class: "cur", html: `<svg viewBox="0 0 44 66"><path d="${ARROW}" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/></svg>` });
  const rip = h("div", { class: "rip" });
  el.rip = rip;
  return el;
}
export function curTo(tl, cur, x, y, t, d = 0.6, ease = "power2.inOut") {
  tl.to([cur, cur.rip], { x, y, duration: d, ease }, t);
}
export function curSet(tl, cur, x, y, t = 0) { tl.set([cur, cur.rip], { x, y }, t); }
export function click(tl, cur, t) {
  tl.to(cur, { scale: 0.82, duration: 0.08, ease: "power2.out" }, t).to(cur, { scale: 1, duration: 0.24, ease: "back.out(2.4)" }, t + 0.08);
  tl.fromTo(cur.rip, { opacity: 0.95, scale: 0.15 }, { opacity: 0, scale: 1.25, duration: 0.55, ease: "power2.out", immediateRender: false }, t);
}

// ---- keycaps ----------------------------------------------------------
export function keys(labels, style = {}) {
  const el = h("div", { class: "keys", style: px(style) });
  el.caps = [];
  labels.forEach((l, i) => {
    if (i) el.append(h("span", { class: "plus" }, "+"));
    const k = h("div", { class: "key" + (l.length > 1 && l !== "cmd" ? " wide" : "") }, h("span", { class: "kon" }), h("b", { html: l === "cmd" ? CMD : esc(l) }));
    k.on = k.firstChild; el.caps.push(k); el.append(k);
  });
  return el;
}
export function keysIn(tl, el, t) {
  tl.fromTo([...el.children], { opacity: 0, scale: 0.6, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(2.2)", stagger: 0.07 }, t);
}
export function keyPress(tl, cap, t) {
  tl.to(cap, { y: 9, scale: 0.96, duration: 0.07, ease: "power2.out" }, t).to(cap, { y: 0, scale: 1, duration: 0.22, ease: "back.out(2)" }, t + 0.16);
  tl.fromTo(cap.on, { opacity: 0 }, { opacity: 1, duration: 0.05, immediateRender: false }, t).to(cap.on, { opacity: 0, duration: 0.3 }, t + 0.2);
}
export function keysOut(tl, el, t) { tl.to([...el.children], { opacity: 0, y: -24, scale: 0.9, duration: 0.24, ease: "power2.in", stagger: 0.03 }, t); }

// Per-frame state functions: anything that is not a tween (class toggles, typed text)
// is derived from the timeline time, so seeking in any order gives the same frame.
const frameFns = [];
export const onFrame = (f) => frameFns.push(f);
export const runFrame = (t) => { for (const f of frameFns) f(t); };
export const during = (el, cls, a, b = 1e9) => onFrame((t) => el.classList.toggle(cls, t >= a && t < b));

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function typeText(el, text, t0, cps = 22, { caret = true, pre = "" } = {}) {
  onFrame((t) => {
    const n = Math.max(0, Math.min(text.length, Math.floor((t - t0) * cps + 1e-6)));
    el.innerHTML = pre + esc(text.slice(0, n)) + (caret && t >= t0 - 0.4 ? '<span class="caret"></span>' : "");
  });
  return t0 + text.length / cps;
}

// ---- logo -------------------------------------------------------------
// Mark: a monitor and a laptop screen that share one cursor.
export function logo(style = {}) {
  const el = h("div", { class: "logo", style: px(style), html: `
<svg viewBox="0 0 260 190" fill="none">
  <rect class="lg-a" x="10" y="14" width="150" height="100" rx="16" stroke="currentColor" stroke-width="11" pathLength="100"/>
  <path class="lg-s" d="M62 146 H108 M85 116 V146" stroke="currentColor" stroke-width="11" stroke-linecap="round" pathLength="100"/>
  <rect class="lg-b" x="138" y="82" width="112" height="78" rx="14" fill="var(--bg)" stroke="currentColor" stroke-width="11" pathLength="100"/>
  <g transform="translate(120 52) scale(1.12)"><path class="lg-c" d="${ARROW}" fill="${ACC}" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round"/></g>
</svg>
<div class="wm"><span class="ln"><span class="li">Device Connector</span></span></div>` });
  el.q = (s) => el.querySelector(s);
  return el;
}
export function logoIn(tl, el, t) {
  const draw = (s, tt, d) => tl.fromTo(el.q(s), { strokeDasharray: "100 120", strokeDashoffset: 110 }, { strokeDashoffset: 0, duration: d, ease: "power3.inOut", autoRound: false }, tt);
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t);
  draw(".lg-a", t, 0.8); draw(".lg-s", t + 0.35, 0.45); draw(".lg-b", t + 0.2, 0.8);
  tl.fromTo(el.q(".lg-c"), { opacity: 0, x: -80, y: -26, scale: 0.6, transformOrigin: "20% 10%" }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.7)" }, t + 0.5);
  tl.fromTo(el.q(".wm .li"), { yPercent: 115 }, { yPercent: 0, duration: 0.8, ease: "expo.out" }, t + 0.55);
}
// Shared closing: logo, claim, repo address.
export function endCard(ov, tl, t, { claim, top = 520, bigUrl = false } = {}) {
  if (bigUrl) top -= 110;
  const lg = logo({ top });
  const cl = headline(claim, "xs ctr dimc", { top: top + 372 });
  const url = h("div", { class: "url" + (bigUrl ? " big" : ""), style: px({ top: bigUrl ? 1096 : 1180 }), html: `<span>github.com/</span>gigafrosxh/device-connector` });
  ov.append(lg, cl, url);
  logoIn(tl, lg, t);
  linesIn(tl, cl, t + 0.85, { stagger: 0.1 });
  fadeIn(tl, url, t + 1.4, 0.6, { y: 24 });
  return { lg, cl, url };
}

// Seek-safe visibility switch and a 2D "camera" (focus a point of a layer on a screen anchor).
export const appear = (el, a, b = 1e9) => onFrame((t) => { el.style.visibility = t >= a && t < b ? "visible" : "hidden"; });
export const focus = (fx, fy, s = 1, ax = 504, ay = 700) => ({ x: ax - fx * s, y: ay - fy * s, scale: s });
export const CMD = '<svg viewBox="0 0 24 24" width="62" height="62" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 9h6v6H9zM9 9H6.5A2.5 2.5 0 1 1 9 6.5zM15 9V6.5A2.5 2.5 0 1 1 17.5 9zM15 15h2.5a2.5 2.5 0 1 1-2.5 2.5zM9 15v2.5A2.5 2.5 0 1 1 6.5 15z"/></svg>';
// Small label that marks a sequence as an animated demonstration (not a screen recording).
export function demoTag(ov, tl, text, a, b, top = 1196) {
  const el = h("div", { class: "demo", style: px({ top }) }, text); ov.append(el);
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 }, a).to(el, { opacity: 0, duration: 0.3 }, b);
  return el;
}
