// 02 · Copy and paste. Bright, fast UI film: copy on Windows, paste on the Mac, and back.
import { h, px, gsap, headline, linesIn, linesOut, wordsIn, fadeIn, fadeOut, pop, cursor, curTo, curSet, click, keys, keysIn, keyPress, keysOut, appear, focus, endCard, REPO, demoTag } from "../kit/core.js";
import { wnd, seltext, icon } from "../kit/os.js";

export default function build({ root, tl, T }) {
  const cam = h("div", { class: "layer" }), ov = h("div", { class: "ov" });
  root.append(h("div", { class: "glow", style: px({ left: -200, top: 1100, width: 700, height: 700, background: "#ffb48a" }) }),
    h("div", { class: "glow", style: px({ left: 560, top: 200, width: 640, height: 640, background: "#9ec0ff" }) }), cam, ov);

  // --- the two windows (world coordinates of the camera layer) -----------------
  const A = seltext(REPO), B = seltext(T.lineB);
  const pasteB = h("span", { class: "mono", style: { fontSize: "30px" } }, T.lineB);
  const win = wnd("win", { title: T.winTitle, x: 156, y: 420, w: 768, hh: 430, light: true },
    h("h4", {}, T.winHead), h("div", { class: "mono", style: { fontSize: "27px" } }, A),
    h("div", { style: { marginTop: "46px", fontSize: "30px", color: "#7b7e86" } }, T.note), h("div", { class: "field" }, pasteB));
  const url = h("span", {}, REPO), ph = h("span", { style: { opacity: 0.4 } }, T.urlHint);
  const card = h("div", { class: "rcard" }, icon("dc"), h("div", {}, h("b", {}, "device-connector"), h("div", { class: "mono", style: { fontSize: "26px", marginTop: "10px" } }, B)),
    h("div", { class: "badges" }, h("span", { class: "pill" }, "Rust"), h("span", { class: "pill" }, "MIT")));
  const mac = wnd("mac", { title: "", x: 156, y: 1180, w: 768, hh: 470 }, card);
  const bar = h("div", { class: "urlbar mono" }, ph, url); mac.firstChild.append(bar);
  const ntp = h("div", { class: "ntp" }, h("span"), h("span"), h("span"), h("span")); mac.append(ntp); appear(ntp, 0, 5.0);
  const cur = cursor("win"), labW = h("div", { class: "oslab", style: px({ left: 156, top: 368 }) }, "Windows"), labM = h("div", { class: "oslab", style: px({ left: 156, top: 1128 }) }, "macOS");
  cam.append(labW, win, labM, mac, cur.rip, cur);
  gsap.set([A.bg, B.bg], { scaleX: 0 });
  appear(url, 4.9); appear(ph, 0, 4.9); appear(pasteB, 8.5);

  // --- camera -----------------------------------------------------------------
  const over = focus(540, 1035, 0.7, 504, 1040), fw = focus(540, 635, 1), fm = focus(540, 1415, 1);
  gsap.set(cam, over);
  const go = (f, t, d = 0.9, ease = "expo.inOut") => tl.to(cam, { ...f, duration: d, ease }, t);
  const blur = (t, a = 6, d = 0.6) => tl.to(cam, { filter: `blur(${a}px)`, duration: d * 0.4, ease: "power1.out" }, t).to(cam, { filter: "blur(0px)", duration: d * 0.6, ease: "power1.in" }, t + d * 0.4);
  go(fw, 1.45, 0.75, "expo.out"); go(focus(500, 610, 1.16), 2.05, 0.9, "power2.inOut"); go(fw, 2.95, 0.5, "power2.out");
  go(fm, 3.6, 0.9); blur(3.75, 7, 0.6);
  go(focus(540, 1385, 1.12), 6.0, 0.8, "power2.inOut");
  go(fw, 7.3, 0.9); blur(7.45, 7, 0.6);
  go(over, 9.5, 1.1);

  // --- hook -------------------------------------------------------------------
  const hook = headline(T.hook, "xl", { top: 296 });
  ov.append(hook);
  tl.fromTo(hook.words.slice(2), { opacity: 0, y: 46, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.11 }, 0.12);
  linesOut(tl, hook, 1.35, { d: 0.32 });

  // --- copy on Windows --------------------------------------------------------
  const chip = (txt, t0, t1) => { const c = h("div", { class: "chip", style: px({ left: 120, top: 322 }) }, h("i"), txt); ov.append(c); pop(tl, c, t0, 0.4); fadeOut(tl, c, t1, 0.22, { y: -14 }); };
  const kc = (labels, t0, tp, t1) => { const k = keys(labels, { left: 0, top: 1030 }); ov.append(k); gsap.set(k, { left: 504, xPercent: -50 }); keysIn(tl, k, t0); keyPress(tl, k.caps[0], tp - 0.12); keyPress(tl, k.caps[1], tp); keysOut(tl, k, t1); };
  curSet(tl, cur, 560, 760); curTo(tl, cur, 190, 606, 1.55, 0.6, "power2.out");
  curTo(tl, cur, 812, 612, 2.25, 0.6, "power2.inOut");
  tl.to(A.bg, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, 2.25);
  chip(T.copyWin, 2.5, 3.6); kc(["Ctrl", "C"], 2.9, 3.32, 3.62);
  // the copied text travels as a glass pill while the camera pans to the Mac
  const pill = (txt, t0, from, to, dur = 1.0) => {
    const p = h("div", { class: "glass pillx mono", style: px({ left: 0, top: 0 }) }, txt); ov.append(p);
    tl.fromTo(p, { opacity: 0, x: from[0], y: from[1], scale: 0.96 }, { opacity: 1, scale: 1.04, duration: 0.18, ease: "power2.out" }, t0);
    tl.to(p, { x: 504 - 0.5 * 700, y: 640, rotate: -3.5, scale: 1.08, duration: dur * 0.5, ease: "power2.out" }, t0 + 0.1);
    tl.to(p, { x: to[0], y: to[1], rotate: 0, scale: 0.8, duration: dur * 0.45, ease: "power3.in" }, t0 + 0.12 + dur * 0.5);
    tl.to(p, { opacity: 0, duration: 0.12 }, t0 + 0.12 + dur * 0.95);
  };
  pill(REPO, 3.4, [132, 632], [150, 452], 1.25);
  // --- paste on the Mac -------------------------------------------------------
  chip(T.pasteMac, 4.35, 5.95); kc(["cmd", "V"], 4.4, 4.88, 5.5);
  tl.fromTo(bar, { boxShadow: "0 0 0 0px rgba(255,106,43,0)" }, { boxShadow: "0 0 0 6px rgba(255,106,43,.55)", duration: 0.12, immediateRender: false }, 4.9).to(bar, { boxShadow: "0 0 0 0px rgba(255,106,43,0)", duration: 0.6 }, 5.05);
  tl.fromTo(card, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 5.15);
  // --- and back ---------------------------------------------------------------
  tl.set([cur, cur.rip], { x: 700, y: 1590 }, 4.6); curTo(tl, cur, 326, 1376, 5.6, 0.55, "power2.out");
  const bw = T.lineB.length * 15.6 + 12;
  curTo(tl, cur, 334 + bw, 1382, 6.2, 0.5, "power2.inOut");
  tl.to(B.bg, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 6.2);
  chip(T.copyMac, 6.3, 7.3); kc(["cmd", "C"], 6.55, 6.98, 7.3);
  pill(T.lineB, 7.1, [245, 664], [140, 786], 1.2);
  chip(T.pasteWin, 8.0, 9.45); kc(["Ctrl", "V"], 8.05, 8.5, 9.1);
  const field = win.querySelector(".field");
  tl.fromTo(field, { boxShadow: "0 0 0 0px rgba(255,106,43,0)" }, { boxShadow: "0 0 0 6px rgba(255,106,43,.55)", duration: 0.12, immediateRender: false }, 8.5).to(field, { boxShadow: "0 0 0 0px rgba(255,106,43,0)", duration: 0.6 }, 8.65);
  tl.to(cur, { opacity: 0, duration: 0.2 }, 7.2);

  // --- both at once: one clipboard --------------------------------------------
  const close = headline(T.close, "md", { top: 300 });
  const clip = h("div", { class: "glass clip", style: px({ left: 504 - 150, top: 1040 - 52, width: 300, height: 104 }), html: `<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5"/></svg><svg class="ar" viewBox="0 0 40 24" width="80" height="48" fill="none" stroke="#ff6a2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M6 10l6-6 6 6"/><path d="M28 4v16M22 14l6 6 6-6"/></svg>` });
  ov.append(close, clip);
  linesIn(tl, close, 9.75, { stagger: 0.14 });
  pop(tl, clip, 10.1, 0.5);
  tl.fromTo(clip.querySelector(".ar"), { y: 5 }, { y: -5, duration: 0.45, ease: "sine.inOut", repeat: 4, yoyo: true }, 10.3);
  // --- end card ---------------------------------------------------------------
  linesOut(tl, close, 12.55); fadeOut(tl, clip, 12.55, 0.25, { scale: 0.8 });
  tl.to(cam, { scale: 0.62, x: 504 - 540 * 0.62, y: 1700, opacity: 0, duration: 0.8, ease: "power3.in" }, 12.5);
  demoTag(ov, tl, T.demo, 1.6, 9.5, 240);
  endCard(ov, tl, 13.0, { claim: T.claim });
}
