// 01 · One mouse, two computers. Minimal product film: a monitor above a laptop, one cursor.
import { h, px, gsap, headline, linesIn, linesOut, fadeIn, fadeOut, pop, curTo, curSet, click, endCard, demoTag } from "../kit/core.js";
import { winDesktop, macDesktop, wnd, fileRow } from "../kit/os.js";
import { createStage, monitor, laptop, bridge, worldOf, look, THREE } from "../kit/stage3d.js";

export default function build({ root, tl, T, ratio }) {
  const world = h("div", { class: "fill" });
  const ov = h("div", { class: "ov" }), scrim = h("div", { class: "scrim" });
  root.append(world, h("div", { class: "vig" }), scrim, ov);
  const st = createStage(world, { ratio });

  // --- screens -----------------------------------------------------------
  const win = winDesktop(), mac = macDesktop();
  win.add(wnd("win", { title: T.winTitle, x: 250, y: 130, w: 820, hh: 520 },
    fileRow("device-connector", "", true), fileRow("notes.txt", "12 KB"), fileRow("setup.png", "2.1 MB"), fileRow("roadmap.md", "8 KB")));
  const todo = (txt) => h("div", { class: "todo" }, h("span", { class: "cb" }, h("i", { html: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' })), h("span", {}, txt));
  const rows = T.todo.map(todo);
  mac.add(wnd("mac", { title: T.macTitle, x: 330, y: 150, w: 800, hh: 560, light: true }, h("h4", {}, T.today), ...rows));
  const EY = 560, CB = [389, 358];
  const edgeW = win.add(h("div", { class: "edge v", style: px({ right: 0, top: EY - 260 }) }));
  const edgeM = mac.add(h("div", { class: "edge v", style: px({ left: 0, top: EY - 260 }) }));

  // The Mac stands to the right of the PC, so the cursor leaves through the right edge.
  const mon = monitor(win, { sw: 540, lift: 200 }); mon.position.set(-120, 0, -170);
  const lap = laptop(mac); lap.position.set(300, 0, 120); lap.rotation.y = -0.32;
  st.scene.add(mon, lap);
  const winGlow = new THREE.PointLight(0x5a8cff, 1.1, 900, 0); winGlow.position.set(-120, 330, 120);
  const macGlow = new THREE.PointLight(0xff9a5c, 0.8, 520, 0); macGlow.position.set(260, 120, 250);
  st.scene.add(winGlow, macGlow);
  const ws = mon.userData.scr, msc = lap.userData.scr;
  const A = worldOf(ws, 1600, EY), B = worldOf(msc, 0, EY);
  const br = bridge(st.scene, A, B), brUp = bridge(st.scene, B, A);
  const P = { a: 0, b: 0 };
  st.hooks.push(() => { br.set(P.a); brUp.set(P.b); });

  // --- camera ------------------------------------------------------------
  const cam = st.cam, L = st.lights;
  const wideA = { x: 680, y: 740, z: 2900, tx: 100, ty: 240, tz: -30 }, wideB = { x: -220, y: 710, z: 2950, tx: 110, ty: 240, tz: -30 };
  Object.assign(cam, { x: 800, y: 810, z: 3100, tx: 100, ty: 240, tz: -30, fov: 30 });
  Object.assign(L, { key: 1.1, rim: 2.2, env: 0.22, rot: -1.2 });
  tl.to(cam, { ...wideA, duration: 1.7, ease: "power2.out" }, 0);
  tl.to(L, { key: 3.2, rim: 1.4, env: 0.5, rot: 0, duration: 1.9, ease: "power2.out" }, 0);
  const blur = (t, a = 5, d = 0.5) => tl.to(world, { filter: `blur(${a}px)`, duration: d * 0.4, ease: "power1.out" }, t).to(world, { filter: "blur(0px)", duration: d * 0.6, ease: "power1.in" }, t + d * 0.4);
  tl.to(cam, { ...look(ws, 1160, 480, 1040, 90, 110), duration: 1.25, ease: "expo.inOut" }, 1.5); blur(1.75, 6, 0.7);   // push in on Windows
  tl.to(cam, { ...look(msc, 300, 500, 900, -70, 90), duration: 1.3, ease: "power3.inOut" }, 3.2);                       // follow the cursor to the Mac
  tl.to(cam, { ...look(msc, 650, 400, 650, 30, 50), duration: 1.0, ease: "expo.out" }, 4.55);                           // zoom to the cursor
  tl.to(cam, { ...look(msc, 670, 400, 615, 10, 56), duration: 1.3, ease: "none" }, 5.55);
  tl.to(cam, { ...wideB, duration: 1.7, ease: "expo.inOut" }, 6.75); blur(7.1, 5, 0.8);                                 // pull back, then drift
  tl.to(cam, { x: -80, y: 700, z: 2880, duration: 6.6, ease: "none" }, 8.45);

  // --- cursor ------------------------------------------------------------
  curSet(tl, win.cur, 700, 330); curSet(tl, mac.cur, -30, EY);
  gsap.set(mac.cur, { opacity: 0 });
  curTo(tl, win.cur, 560, 470, 0.5, 1.0); curTo(tl, win.cur, 1040, 400, 1.7, 0.8);
  curTo(tl, win.cur, 1606, EY, 2.55, 1.0, "power2.in");
  tl.to(win.cur, { opacity: 0, duration: 0.05 }, 3.55);
  tl.fromTo(edgeW, { opacity: 0 }, { opacity: 1, duration: 0.12, immediateRender: false }, 3.5).to(edgeW, { opacity: 0, duration: 0.5 }, 3.65);
  tl.fromTo(P, { a: 0 }, { a: 1, duration: 0.52, ease: "power1.inOut" }, 3.55);
  tl.fromTo(edgeM, { opacity: 0 }, { opacity: 1, duration: 0.12, immediateRender: false }, 4.0).to(edgeM, { opacity: 0, duration: 0.5 }, 4.15);
  tl.to(mac.cur, { opacity: 1, duration: 0.05 }, 4.05);
  tl.fromTo([mac.cur, mac.cur.rip], { x: -20, y: EY }, { x: CB[0], y: CB[1], duration: 1.15, ease: "power2.out", immediateRender: false }, 4.05);
  click(tl, mac.cur, 5.4);
  const cb = rows[0].querySelector(".cb i"), txt = rows[0].lastChild;
  gsap.set(rows.map((r) => r.querySelector(".cb i")), { scale: 0 });
  tl.fromTo(cb, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2.6)" }, 5.46);
  tl.to(txt, { opacity: 0.45, duration: 0.3 }, 5.5);
  curTo(tl, mac.cur, 560, 520, 5.9, 0.9);
  // second crossing in the wide shot: back to Windows
  curTo(tl, mac.cur, -30, EY, 8.7, 0.7, "power2.in");
  tl.to(mac.cur, { opacity: 0, duration: 0.05 }, 9.38);
  tl.fromTo(P, { b: 0 }, { b: 1, duration: 0.5, ease: "power1.inOut" }, 9.38);
  tl.set([win.cur, win.cur.rip], { x: 1600, y: EY }, 9.8).to(win.cur, { opacity: 1, duration: 0.05 }, 9.85);
  curTo(tl, win.cur, 1000, 300, 9.86, 0.9, "power2.out");

  // --- type --------------------------------------------------------------
  const hook = headline(T.hook, "", { top: 300 });
  const chipW = h("div", { class: "chip", style: px({ left: 120, top: 330 }) }, h("i"), "Windows");
  const chipM = h("div", { class: "chip", style: px({ left: 120, top: 330 }) }, h("i"), "macOS");
  const close = headline(T.close, "md", { top: 310 });
  ov.append(hook, chipW, chipM, close);
  tl.fromTo(hook.lines[1], { yPercent: 135, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75, ease: "expo.out" }, 0.5);
  linesOut(tl, hook, 1.45);
  pop(tl, chipW, 2.2, 0.45); fadeOut(tl, chipW, 3.45, 0.25, { y: -16 });
  pop(tl, chipM, 4.3, 0.45); fadeOut(tl, chipM, 6.6, 0.25, { y: -16 });
  linesIn(tl, close, 7.75, { stagger: 0.12 }); linesOut(tl, close, 10.5);

  // --- end card ----------------------------------------------------------
  tl.to(scrim, { opacity: 0.87, duration: 0.9, ease: "power2.inOut" }, 10.55);
  tl.to(world, { filter: "blur(16px)", duration: 0.9, ease: "power2.inOut" }, 10.55);
  demoTag(ov, tl, T.demo, 1.7, 7.6, 240);
  endCard(ov, tl, 11.0, { claim: T.claim });
  return st.render;
}
