// 05 · Can you fix this bug? A real open issue (#63), the real code, and the way to a pull request.
// Nothing here pretends the bug is fixed: the film ends where the contribution starts.
import { h, px, at, headline, linesIn, linesOut, fadeIn, fadeOut, pop, typeText, during, appear, endCard } from "../kit/core.js";
import { fileRow } from "../kit/os.js";
import { codePanel, section, label, ambient } from "../kit/dev.js";

// crates/dc-core/src/remotefs.rs, lines 446 to 455 (FsOp::List), indentation removed.
const LIST = `let mut out = Vec::new();
for e in fs::read_dir(dir)? {
    let Ok(e) = e else { continue };
    let name = e.file_name().to_string_lossy().into_owned();
    if let Ok(en) = entry(name, &e.path()) {
        out.push(en);
    }
}
out.sort_by(|a, b| a.name.cmp(&b.name));
Ok(FsData::Entries(out))`;
const ISSUE = "[Files][Drives] Report unreadable directory entries instead of silently omitting them";

export default function build({ root, tl, T }) {
  const cam = h("div", { class: "layer" }), ov = h("div", { class: "ov" });
  root.append(h("div", { class: "grid" }), h("div", { class: "glow", style: px({ left: 520, top: 1240, width: 760, height: 760, background: "#ff5d5d", opacity: 0.14 }) }),
    h("div", { class: "glow", style: px({ left: -240, top: 60, width: 620, height: 620, background: "#ff6a2b", opacity: 0.14 }) }), ambient(tl, LIST, 23), h("div", { class: "vig" }), cam, ov);
  const head = (txt, a, b, cls = "md", top = 296) => { const e = headline(txt, cls, { top }); ov.append(e); linesIn(tl, e, a, { d: 0.6 }); linesOut(tl, e, b, { d: 0.3 }); return e; };
  const chip = (txt, a, b, top) => { const c = h("div", { class: "chip", style: px({ left: 120, top }) }, h("i"), txt); ov.append(c); pop(tl, c, a, 0.4); fadeOut(tl, c, b, 0.22, { y: -14 }); return c; };

  // --- hook: a file that is there, and then is not ------------------------------
  const hook = headline(T.hook, "xl", { top: 296 }); ov.append(hook);
  tl.fromTo(hook.words, { opacity: 0, y: 46, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.36, ease: "back.out(1.7)", stagger: 0.07 }, 0.08);
  linesOut(tl, hook, 1.6, { d: 0.28 });
  const lock = h("span", { class: "tag bad" }, T.locked);
  const files = [fileRow("assets", "", true), fileRow("notes.txt", "12 KB"), fileRow("report.pdf", "2.1 MB"), fileRow("setup.png", "840 KB"), fileRow("todo.md", "3 KB")];
  const gone = files[2]; gone.lastChild.before(lock); gone.classList.add("clip");
  const list = h("div", { class: "panel", style: at(120, 640, 768) }, h("div", { class: "ph" }, h("u"), h("u"), h("u"), h("span", { class: "tab" }, T.drive), h("span", { class: "tag", style: { marginLeft: "auto" } }, T.proto)),
    h("div", { class: "rows" }, ...files));
  const demo = h("div", { class: "demo", style: px({ top: 1204 }) }, T.demo);
  const lg = h("div", { class: "fill" }, list, demo); cam.append(lg);
  section(tl, lg, 0.2, 5.75);
  // the entry flickers and the list closes over it
  const vanish = (t) => tl.to(gone, { keyframes: [{ opacity: 0.15, x: 10 }, { opacity: 1, x: -8 }, { opacity: 0.1, x: 6 }, { opacity: 0.7, x: 0 }, { opacity: 0 }], duration: 0.34, ease: "none" }, t)
    .to(gone, { height: 0, duration: 0.3, ease: "power3.inOut" }, t + 0.3);
  tl.set(lock, { opacity: 0 }, 0);
  vanish(1.0);
  tl.to(list, { y: -170, duration: 0.7, ease: "expo.inOut" }, 1.62);
  tl.to(gone, { height: 76, opacity: 1, duration: 0.35, ease: "expo.out" }, 2.05);
  tl.fromTo(lock, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)", immediateRender: false }, 2.2);
  chip(T.a, 2.0, 3.3, 322);
  chip(T.b, 3.4, 5.5, 322);
  vanish(3.5);
  const no = headline(T.no, "md", { top: 940 }); ov.append(no);
  linesIn(tl, no, 4.2, { stagger: 0.16 }); linesOut(tl, no, 5.45, { d: 0.28 });

  // --- the issue ---------------------------------------------------------------
  head(T.real, 5.8, 8.35);
  const labs = [label("bug", "d73a4a"), label("help wanted", "008672"), label("P2", "ededed", true), label("Rust", "dea584", true)];
  const issue = h("div", { class: "panel gh card", style: at(120, 440, 768) }, h("div", { class: "mono rp" }, "gigafrosxh/device-connector"),
    h("div", { class: "ititle", html: ISSUE.replace("[Files][Drives] ", "<span>[Files][Drives]</span> ") + " <span>#63</span>" }),
    h("div", { class: "badges" }, h("span", { class: "pill open" }, "Open"), ...labs));
  cam.append(issue); section(tl, issue, 5.75, 8.65);
  tl.fromTo(labs, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.32, ease: "back.out(2)", stagger: 0.1 }, 6.5);
  const fit = h("div", { class: "sub", style: px({ top: 1010 }) }, T.fit); ov.append(fit);
  fadeIn(tl, fit, 7.1, 0.5, { y: 24 }); fadeOut(tl, fit, 8.3, 0.25);

  // --- the code ----------------------------------------------------------------
  head(T.where, 8.75, 12.75);
  const ed = codePanel({ file: "crates/dc-core/src/remotefs.rs", hunks: [[446, LIST]], x: 90, y: 440, w: 900, hh: 560 });
  ed.classList.add("fader"); cam.append(ed); section(tl, ed, 8.65, 13.05);
  tl.fromTo(ed.all, { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.24, ease: "power2.out", stagger: 0.04 }, 8.9);
  during(ed.rows[448], "hit", 9.7); during(ed.rows[450], "hit", 11.1);
  chip(T.n1, 9.75, 11.0, 1040); chip(T.n2, 11.15, 12.7, 1040);
  tl.to(ed.code, { scale: 1.07, transformOrigin: "0% 35%", duration: 2.6, ease: "sine.inOut" }, 9.7);

  // --- fork, fix, test, pull request -------------------------------------------
  head(T.how, 13.1, 18.0);
  const steps = [[T.f1, "github.com/gigafrosxh/device-connector", 1], [T.f2, "git switch -c fix/63-unreadable-entries", 1], [T.f3, "cargo test -p dc-core remotefs", 1], [T.f4, T.pr, 0]].map(([title, det, mono], i) => {
    const d = h("div", { class: "det" + (mono ? " mono" : "") });
    const el = h("div", { class: "step", style: at(120, 440 + i * 190, 768, 166) }, h("b", { class: "mono" }, String(i + 1)), h("div", {}, h("div", { class: "st" }, title), d));
    const t0 = 13.55 + i * 1.12;
    typeText(d, det, t0 + 0.08, mono ? 64 : 90, { caret: false });
    during(el, "on", t0, i === 3 ? 99 : t0 + 1.12); during(el, "was", t0 + 1.12);
    return el;
  });
  const fl = h("div", { class: "fill" }, ...steps); cam.append(fl);
  section(tl, fl, 13.05, 18.3);
  tl.fromTo(steps, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.07 }, 13.15);

  // --- close and end card ------------------------------------------------------
  const close = headline(T.close, "", { top: 400 }); ov.append(close);
  linesIn(tl, close, 18.3, { stagger: 0.14 }); linesOut(tl, close, 19.75, { d: 0.3 });
  endCard(ov, tl, 20.0, { claim: T.claim, bigUrl: true });
}
