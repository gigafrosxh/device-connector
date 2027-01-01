// 03 · The ultimate setup. Cinematic desk: detail shots, then four features in one take each.
import { h, px, gsap, headline, linesIn, linesOut, fadeIn, fadeOut, pop, curTo, click, typeText, appear, during, endCard, rng, demoTag } from "../kit/core.js";
import { winDesktop, macDesktop, wnd, fileRow, seltext } from "../kit/os.js";
import { createStage, monitor, laptop, mechKeyboard, mouse, tower, bridge, worldOf, look, box, MAT, THREE } from "../kit/stage3d.js";
import { TYPE3 } from "./meta.js";

export default function build({ root, tl, T, ratio }) {
  const world = h("div", { class: "fill" }), ov = h("div", { class: "ov" }), scrim = h("div", { class: "scrim" });
  root.append(world, h("div", { class: "vig" }), scrim, ov);
  const st = createStage(world, { ratio }), cam = st.cam, L = st.lights;

  // --- screens ---------------------------------------------------------------
  const win = winDesktop(), mac = macDesktop();
  const fileW = fileRow("setup.png", "2.1 MB"), clipSrc = seltext(T.clip);
  win.add(wnd("win", { title: T.files, x: 90, y: 120, w: 680, hh: 500 }, fileRow("device-connector", "", true), fileRow("notes.txt", "12 KB"), fileW, fileRow("roadmap.md", "8 KB")));
  win.add(wnd("win", { title: T.notes, x: 830, y: 150, w: 680, hh: 330 }, h("h4", {}, T.todo), h("div", {}, clipSrc)));
  const typed = h("div", {}), pasted = h("div", { style: { marginTop: "14px" } }, T.clip), fileM = fileRow("setup.png", "2.1 MB");
  mac.add(wnd("mac", { title: T.notes, x: 60, y: 110, w: 760, hh: 430, light: true }, h("h4", {}, T.todo), typed, pasted));
  mac.add(wnd("mac", { title: T.files, x: 880, y: 170, w: 500, hh: 430 }, fileRow("Desktop", "", true), fileRow("Screens", "", true), fileM));
  const ghost = () => h("div", { class: "ghost" }, h("span", { class: "fi" }), "setup.png");
  const gW = ghost(), gM = ghost(); win.cur.append(gW); mac.cur.append(gM);
  gsap.set([clipSrc.bg], { scaleX: 0 }); gsap.set(mac.cur, { opacity: 0 });
  appear(pasted, 15.0); appear(fileM, 17.55); appear(gW, 15.72, 16.5); appear(gM, 16.9, 17.55);
  during(fileW, "hot", 15.7, 17.6); during(fileM, "hot", 17.55, 18.2); during(pasted, "flash", 15.0, 15.45);

  // --- desk: the Mac stands to the right of the PC monitor -------------------
  const mon = monitor(win, { sw: 600, lift: 215 }); mon.position.set(-130, 0, -300);
  const lap = laptop(mac); lap.position.set(335, 0, -30); lap.rotation.y = -0.3;
  const kb = mechKeyboard(); kb.position.set(-130, 3, 250);
  const ms = mouse(); ms.rotation.y = -0.12;
  const tw = tower(); tw.position.set(-600, 0, -330); tw.rotation.y = Math.PI - 0.6;
  const mat = box(640, 3, 300, 1.4, MAT.felt()); mat.position.set(-40, 1.5, 250);
  st.scene.add(mon, lap, kb, ms, tw, mat);
  const winGlow = new THREE.PointLight(0x5a8cff, 1.0, 900, 0); winGlow.position.set(-130, 380, -60);
  const macGlow = new THREE.PointLight(0xff9a5c, 0.7, 480, 0); macGlow.position.set(300, 120, 110);
  st.scene.add(winGlow, macGlow);
  const ws = mon.userData.scr, msc = lap.userData.scr, EY = 560;
  const br = bridge(st.scene, worldOf(ws, 1600, EY), worldOf(msc, 0, EY), 70);
  const P = { a: 0 }, M = { x: 0, z: 0 };
  // key presses: a fixed rhythm while text is typed on the Mac
  const r = rng(5), keysMesh = kb.userData.keys, presses = TYPE3.times.map((t) => ({ t, j: 16 + Math.floor(r() * 50) }));
  st.hooks.push(() => {
    br.set(P.a); ms.position.set(100 + M.x, 3, 270 + M.z);
    const t = tl.time();
    for (const p of presses) { const u = (t - p.t) / 0.13; keysMesh.press(p.j, u > 0 && u < 1 ? 3.6 * Math.sin(Math.PI * u) : 0); }
  });

  // --- camera: hard cuts between set-ups, slow moves inside each -----------------
  const cut = (t, a, b, d, ease = "none") => { tl.set(cam, a, t); tl.to(cam, { ...b, duration: d, ease }, t + 0.001); };
  const to = (t, pose, d, ease = "power3.inOut") => tl.to(cam, { ...pose, duration: d, ease }, t);
  const blur = (t, a = 5, d = 0.6) => tl.to(world, { filter: `blur(${a}px)`, duration: d * 0.4, ease: "power1.out" }, t).to(world, { filter: "blur(0px)", duration: d * 0.6, ease: "power1.in" }, t + d * 0.4);
  Object.assign(L, { key: 1.6, rim: 2.6, env: 0.3, rot: 0.6 });
  Object.assign(cam, { x: -350, y: 92, z: 500, tx: -210, ty: 24, tz: 250, fov: 26 });
  tl.to(cam, { x: -160, y: 104, z: 485, tx: -60, tz: 242, duration: 1.75, ease: "none" }, 0);                                    // keyboard macro
  cut(1.75, { x: 320, y: 78, z: 510, tx: 100, ty: 20, tz: 270 }, { x: 250, y: 96, z: 458 }, 1.0);                                  // mouse
  cut(2.75, { x: -120, y: 250, z: 900, tx: -610, ty: 225, tz: -300, fov: 34 }, { x: -210, y: 330, z: 850, ty: 245 }, 1.05);            // tower
  cut(3.8, { ...look(msc, 720, 470, 1080, -260, 40), fov: 30 }, look(msc, 720, 470, 1020, -120, 90), 1.4);                         // laptop
  tl.to(L, { rot: -0.5, duration: 5.2, ease: "none" }, 0);
  // feature 1: mouse. Both screens, then follow the cursor over the edge.
  const both = { x: 420, y: 660, z: 2450, tx: 60, ty: 270, tz: -160, fov: 35 };
  cut(5.2, { ...both, x: 520, z: 2600 }, both, 1.0, "power2.out");
  tl.set(L, { key: 3.0, rim: 1.6, env: 0.45 }, 5.2);
  to(6.3, look(ws, 1250, 520, 1000, 80, 100), 1.0);
  to(7.3, look(msc, 380, 450, 760, -40, 70), 1.25);
  // feature 2: keyboard, then whip over to the Mac
  cut(9.0, { x: -290, y: 300, z: 540, tx: -140, ty: 18, tz: 242, fov: 28 }, { x: -250, y: 330, z: 580 }, 1.2);
  to(10.15, look(msc, 430, 300, 640, -50, 50), 1.0); blur(10.3, 7, 0.7);
  tl.to(cam, { ...look(msc, 450, 300, 610, -30, 56), duration: 1.3, ease: "none" }, 11.16);
  // feature 3: clipboard
  cut(12.5, look(ws, 1130, 340, 1000, 70, 70), look(ws, 1150, 340, 940, 50, 70), 1.15, "power1.out");
  to(13.65, look(ws, 1480, 520, 960, 40, 80), 0.5, "power2.in");
  to(14.15, look(msc, 430, 380, 700, -40, 60), 0.9, "power3.out");
  // feature 4: files
  cut(15.5, look(ws, 430, 420, 980, 0, 80), look(ws, 450, 420, 930, 0, 80), 0.35);
  to(15.85, look(ws, 1480, 540, 960, 40, 80), 0.65, "power2.in");
  to(16.5, look(msc, 900, 430, 780, 20, 60), 1.0, "power3.out");
  // wide
  const wide = { x: 760, y: 1380, z: 2800, tx: -10, ty: 290, tz: -60, fov: 35 };
  cut(18.2, { ...wide, x: 500, y: 900, z: 2100 }, wide, 2.4, "expo.out"); blur(18.2, 6, 0.5);
  tl.to(cam, { x: 660, duration: 2.6, ease: "none" }, 20.6);
  tl.set(L, { key: 3.4, rim: 1.4, env: 0.5 }, 18.2);

  // --- feature labels --------------------------------------------------------
  const label = (n, txt, t0, t1, tag) => {
    const c = h("div", { class: "chip big", style: px({ left: 120, top: 306 }) }, h("span", { class: "n" }, n), txt, tag ? h("span", { class: "tag" }, tag) : null);
    ov.append(c); tl.fromTo(c, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out" }, t0); fadeOut(tl, c, t1, 0.2, { x: 30 });
  };
  label("01", T.f1, 5.35, 8.85); label("02", T.f2, 9.1, 12.35); label("03", T.f3, 12.6, 15.35); label("04", T.f4, 15.6, 18.05, T.proto);
  const kchip = (txt, t0) => { const c = h("div", { class: "chip mono acc", style: px({ left: 120, top: 410 }) }, txt); ov.append(c); pop(tl, c, t0, 0.35); fadeOut(tl, c, t0 + 0.9, 0.2); };
  kchip("Ctrl + C", 13.4); kchip("Cmd + V", 14.85);

  // --- cursor choreography ---------------------------------------------------
  const cross = (t, d = 0.42) => {
    tl.to(win.cur, { opacity: 0, duration: 0.04 }, t); tl.fromTo(P, { a: 0 }, { a: 1, duration: d, ease: "power1.inOut", immediateRender: false }, t);
    tl.to(mac.cur, { opacity: 1, duration: 0.04 }, t + d - 0.02);
  };
  const enter = (x, y, t, d) => tl.fromTo([mac.cur, mac.cur.rip], { x: -20, y: EY }, { x, y, duration: d, ease: "power2.out", immediateRender: false }, t);
  const setCur = (c, x, y, t) => tl.set([c, c.rip], { x, y }, t);
  gsap.set([win.cur, win.cur.rip], { x: 1180, y: 330 }); gsap.set([mac.cur, mac.cur.rip], { x: -20, y: EY });
  // 1 mouse: across the Windows screen, over the right edge, onto the Mac
  curTo(tl, win.cur, 900, 600, 5.5, 0.8); tl.to(M, { x: -20, z: 22, duration: 0.8, ease: "power2.inOut" }, 5.5);
  curTo(tl, win.cur, 1606, EY, 6.45, 0.8, "power2.in"); tl.to(M, { x: 34, z: 18, duration: 0.8, ease: "power2.in" }, 6.45);
  cross(7.25);
  enter(430, 330, 7.65, 1.0); tl.to(M, { x: 78, z: 2, duration: 1.0, ease: "power2.out" }, 7.65);
  click(tl, mac.cur, 8.72);
  // 2 keyboard: typed on the PC keyboard, appears on the Mac
  typeText(typed, T.typed, TYPE3.t0, T.typed.length / TYPE3.dur);
  tl.set(mac.cur, { opacity: 0 }, 9.0);
  // 3 clipboard
  tl.set(win.cur, { opacity: 1 }, 12.5); setCur(win.cur, 1300, 420, 12.5);
  curTo(tl, win.cur, 866, 320, 12.6, 0.45, "power2.out"); curTo(tl, win.cur, 880 + T.clip.length * 17.4, 326, 13.05, 0.4);
  tl.to(clipSrc.bg, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 13.05);
  curTo(tl, win.cur, 1606, EY, 13.65, 0.5, "power2.in"); cross(14.15, 0.36);
  enter(300, 372, 14.5, 0.5);
  // 4 files: drag a file over the edge (prototype feature)
  tl.set(mac.cur, { opacity: 0 }, 15.5); tl.set(win.cur, { opacity: 1 }, 15.5); setCur(win.cur, 520, 520, 15.5);
  curTo(tl, win.cur, 300, 404, 15.5, 0.2, "power2.out"); click(tl, win.cur, 15.7);
  curTo(tl, win.cur, 1606, EY, 15.85, 0.65, "power2.in"); cross(16.5, 0.4);
  enter(1090, 476, 16.9, 0.62);
  click(tl, mac.cur, 17.55);
  curTo(tl, mac.cur, 1010, 640, 17.7, 0.5);

  // --- type ------------------------------------------------------------------
  const hook = headline(T.hook, "", { top: 300 }), close = headline(T.close, "md", { top: 300 });
  ov.append(hook, close);
  tl.fromTo(hook.lines[1], { yPercent: 135, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" }, 0.45);
  linesOut(tl, hook, 1.6, { d: 0.3 });
  linesIn(tl, close, 18.55, { stagger: 0.14 }); linesOut(tl, close, 20.25, { d: 0.3 });
  tl.to(scrim, { opacity: 0.88, duration: 0.7, ease: "power2.inOut" }, 20.2);
  tl.to(world, { filter: "blur(16px)", duration: 0.7, ease: "power2.inOut" }, 20.2);
  demoTag(ov, tl, T.demo, 5.3, 18.1, 240);
  endCard(ov, tl, 20.5, { claim: T.claim });
  return st.render;
}
