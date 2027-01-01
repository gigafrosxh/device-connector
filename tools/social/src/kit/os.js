// Generic desktop UIs drawn in DOM (original designs, no vendor logos), so text stays sharp at any zoom.
import { h, px, cursor } from "./core.js";

const G = {
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#fff"/>',
  note: '<path d="M6 3h9l4 4v14H6z" fill="#fff"/><path d="M9 11h7M9 14.5h7M9 18h4" stroke="#c98a1c" stroke-width="1.6" stroke-linecap="round"/>',
  globe: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M3.5 12h17M12 3.5c3.2 3 3.2 14 0 17M12 3.5c-3.2 3-3.2 14 0 17" fill="none" stroke="#fff" stroke-width="1.8"/>',
  term: '<path d="M5 8l4 4-4 4M11 16h7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  music: '<path d="M9 17V6l10-2v11" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="7" cy="17" r="2.6" fill="#fff"/><circle cx="17" cy="15" r="2.6" fill="#fff"/>',
  gear: '<circle cx="12" cy="12" r="3.4" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  mail: '<rect x="3" y="6" width="18" height="13" rx="2.5" fill="#fff"/><path d="M4 8l8 6 8-6" fill="none" stroke="#3b6fe0" stroke-width="1.8"/>',
  dc: '<rect x="2.5" y="4" width="12" height="9" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="12" y="11" width="9.5" height="7" rx="1.8" fill="#14151a" stroke="#fff" stroke-width="2"/>',
};
const C = { folder: ["#5aa6ff", "#2b6be6"], note: ["#ffd86b", "#f2a51d"], globe: ["#5fd3c0", "#1c9c8a"], term: ["#3a3d47", "#17181d"], music: ["#ff7a8a", "#e0365a"], gear: ["#a3a8b5", "#6b7080"], mail: ["#7db4ff", "#3b6fe0"], dc: ["#ff8a52", "#f2581a"] };
export function icon(name) {
  return h("div", { class: "ic", style: { background: `linear-gradient(180deg, ${C[name][0]}, ${C[name][1]})` }, html: `<svg viewBox="0 0 24 24">${G[name]}</svg>` });
}

function desktop(kind, w, hh, chrome) {
  const el = h("div", { class: "scr " + kind, style: px({ width: w, height: hh }) }, h("div", { class: "wall" }), ...chrome);
  const cur = cursor(kind);
  el.append(cur.rip, cur);
  return { el, cur, w, h: hh, kind, add: (...n) => { for (const x of n) el.insertBefore(x, cur.rip); return n[0]; } };
}
export function winDesktop(w = 1600, hh = 900) {
  const icons = ["dc", "folder", "globe", "note", "mail", "term"].map(icon);
  const d = desktop("win", w, hh, [h("div", { class: "taskbar" }, ...icons, h("div", { class: "tray", html: "10:24<br>Fri 15" }))]);
  d.icons = icons; return d;
}
export function macDesktop(w = 1440, hh = 900) {
  const icons = ["folder", "globe", "note", "mail", "music", "term", "dc"].map(icon);
  const dock = h("div", { class: "dock" }, ...icons);
  dock.style.transform = "translateX(-50%)";
  const d = desktop("mac", w, hh, [
    h("div", { class: "menubar", html: "<b>Notes</b><span>File</span><span>Edit</span><span>View</span><span>Window</span><span class='r'>Fri 10:24</span>" }), dock]);
  d.icons = icons; d.dock = dock; return d;
}

// A window. kind "win" puts the controls on the right, "mac" the three dots on the left.
export function wnd(kind, { title = "", x, y, w, hh, light = false }, ...body) {
  const bar = kind === "mac"
    ? h("div", { class: "bar" }, h("i", { class: "tl" }), h("i", { class: "tl" }), h("i", { class: "tl" }), title)
    : h("div", { class: "bar" }, title, h("div", { class: "wc", html: "<span>&#x2500;</span><span>&#x25A2;</span><span>&#x2715;</span>" }));
  const b = h("div", { class: "body" }, ...body);
  const el = h("div", { class: "wnd" + (light ? " lt" : "") + (kind === "mac" ? " m" : ""), style: px({ left: x, top: y, width: w, height: hh }) }, bar, b);
  el.body = b; return el;
}
// Selectable text: a highlight box behind the glyphs that can be swept open.
export function seltext(text) {
  const bg = h("span", { class: "selbg" });
  const el = h("span", { class: "tx" }, bg, h("span", {}, text));
  el.bg = bg; return el;
}
export function fileRow(name, meta, dir = false) {
  return h("div", { class: "row" }, h("span", { class: "fi" + (dir ? " d" : "") }), h("span", {}, name), h("span", { class: "meta" }, meta || ""));
}
