// 3D stage: procedural devices in WebGL, their screens as real DOM underneath.
// The WebGL canvas has an alpha hole where each screen is, so the DOM UI shows through
// with correct occlusion, and a glare pass adds reflections on top of it. Units: millimetres.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { W, H, ACC } from "./core.js";

export { THREE };
const std = (o) => new THREE.MeshStandardMaterial(o);
export const MAT = {
  alu: () => std({ color: 0xb4b7be, metalness: 1, roughness: 0.44 }),
  aluDark: () => std({ color: 0x2a2c31, metalness: 1, roughness: 0.5 }),
  plastic: () => std({ color: 0x0f1013, metalness: 0.1, roughness: 0.62 }),
  glass: () => std({ color: 0x040405, metalness: 0, roughness: 0.18 }),
  key: () => std({ color: 0x17181c, metalness: 0, roughness: 0.68 }),
  desk: () => std({ color: 0x0b0c0f, metalness: 0, roughness: 0.82 }),
  felt: () => std({ color: 0x131418, metalness: 0, roughness: 1 }),
};
export function box(w, hh, d, r, mat, seg = 4) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, hh, d, seg, r), mat);
  m.castShadow = m.receiveShadow = true; return m;
}
function plane(w, hh, mat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat); m.receiveShadow = true; return m; }

// Screen glass: a Fresnel reflection of soft studio lights, added on top of the DOM screen.
export const GLARE = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  uniforms: { uRot: { value: 0 }, uGain: { value: 1 } },
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: `uniform float uRot, uGain; varying vec3 vN; varying vec3 vP;
    void main(){ vec3 v = normalize(cameraPosition - vP), n = normalize(vN), r = reflect(-v, n);
      float c = cos(uRot), s = sin(uRot); r = vec3(c * r.x + s * r.z, r.y, c * r.z - s * r.x);
      float f = 0.035 + 0.965 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
      float box = smoothstep(0.22, 0.42, r.y) * smoothstep(0.8, 0.62, r.y) * smoothstep(-0.55, -0.3, r.x) * smoothstep(0.6, 0.35, r.x);
      float strip = exp(-pow((r.x + 0.78) / 0.1, 2.0)) * smoothstep(-0.1, 0.25, r.y);
      gl_FragColor = vec4(vec3(1.0, 0.97, 0.93) * (box * 1.5 + strip * 0.9 + 0.1 + 0.3 * max(r.y, 0.0)) * f * uGain, 1.0); }`,
});

// A screen: alpha hole + additive glare + the DOM desktop as a CSS3D object.
export function screen(wmm, dom) {
  const hmm = (wmm * dom.h) / dom.w, g = new THREE.Group(), geo = new THREE.PlaneGeometry(wmm, hmm);
  const hole = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, toneMapped: false }));
  const glare = new THREE.Mesh(geo, GLARE);
  glare.position.z = 0.3; glare.renderOrder = 5;
  const css = new CSS3DObject(dom.el);
  css.scale.setScalar(wmm / dom.w);
  g.add(hole, glare, css);
  g.userData = { dom, s: wmm / dom.w, w: wmm, h: hmm };
  return g;
}
// World position of a DOM pixel on a screen.
export function worldOf(scr, x, y, out = new THREE.Vector3()) {
  const { dom, s } = scr.userData;
  scr.updateWorldMatrix(true, false);
  return out.set((x - dom.w / 2) * s, (dom.h / 2 - y) * s, 0).applyMatrix4(scr.matrixWorld);
}

// Camera pose that looks straight at a DOM pixel of a screen from a distance, with an offset.
export function look(scr, u, v, dist, ox = 0, oy = 0) {
  const p = worldOf(scr, u, v), n = new THREE.Vector3(0, 0, 1).transformDirection(scr.matrixWorld);
  return { x: p.x + n.x * dist + ox, y: p.y + n.y * dist + oy, z: p.z + n.z * dist, tx: p.x, ty: p.y, tz: p.z };
}

// Keyboard rows in key units (15u wide).
const ROWS = [Array(15).fill(1), [...Array(13).fill(1), 2], [1.5, ...Array(12).fill(1), 1.5], [1.75, ...Array(11).fill(1), 2.25], [2.25, ...Array(10).fill(1), 2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]];
// Instanced keys. Returns the mesh plus press(i, amount).
export function keyGrid({ pitch, gap, height, radius, mat, accent = [] }) {
  const n = ROWS.reduce((a, r) => a + r.length, 0);
  const kw = pitch - gap, mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(kw, height, kw, 3, radius), mat, n);
  mesh.castShadow = mesh.receiveShadow = true;
  const keys = [], m = new THREE.Matrix4(), col = new THREE.Color();
  let i = 0;
  ROWS.forEach((row, r) => {
    let x = -7.5 * pitch;
    row.forEach((u) => {
      keys.push({ x: x + (u * pitch) / 2, z: (r - 2.5) * pitch, w: u * pitch - gap, d: pitch - gap, r });
      x += u * pitch; i++;
    });
  });
  const put = (k, j, dy = 0) => { m.makeScale(k.w / kw, 1, 1); m.setPosition(k.x, height / 2 - dy, k.z); mesh.setMatrixAt(j, m); };
  keys.forEach((k, j) => { put(k, j); mesh.setColorAt(j, col.set(accent.includes(j) ? ACC : 0xffffff)); });
  mesh.press = (j, a) => { put(keys[j], j, a); mesh.instanceMatrix.needsUpdate = true; };
  mesh.keys = keys; mesh.size = { w: 15 * pitch, d: 6 * pitch };
  return mesh;
}

export function laptop(dom, lid = 1.83) {
  const g = new THREE.Group(), w = 304, d = 212, bh = 9, alu = MAT.alu();
  const base = box(w, bh, d, 3.2, alu); base.position.y = bh / 2 + 1; g.add(base);
  const well = plane(274, 112, MAT.plastic()); well.rotation.x = -Math.PI / 2; well.position.set(0, bh + 1.06, -34); g.add(well);
  const keys = keyGrid({ pitch: 18, gap: 2.2, height: 1.4, radius: 0.6, mat: MAT.key() });
  keys.position.set(0, bh + 1.1, -34); g.add(keys);
  const pad = plane(120, 74, std({ color: 0xa9acb3, metalness: 1, roughness: 0.32 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, bh + 1.07, 64); g.add(pad);
  const pivot = new THREE.Group(); pivot.position.set(0, bh + 1.6, -d / 2 + 3); g.add(pivot);
  const shell = box(w, 4.4, d, 3, alu); shell.position.set(0, 2.2, d / 2 - 3); pivot.add(shell);
  const bez = plane(w - 4, d - 4, MAT.glass()); bez.rotation.x = Math.PI / 2; bez.position.set(0, -0.05, d / 2 - 3); pivot.add(bez);
  const scr = screen(288, dom); scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.2, d / 2 - 1); pivot.add(scr);
  pivot.rotation.x = -lid;
  Object.assign(g.userData, { pivot, scr, keys });
  return g;
}

export function monitor(dom, { sw = 540, lift = 190 } = {}) {
  const g = new THREE.Group(), sh = (sw * dom.h) / dom.w, cy = lift + sh / 2, dark = MAT.plastic();
  const panel = box(sw + 12, sh + 12, 16, 5, dark); panel.position.set(0, cy, 0); g.add(panel);
  const bez = plane(sw + 8, sh + 8, MAT.glass()); bez.position.set(0, cy, 8.05); g.add(bez);
  const scr = screen(sw, dom); scr.position.set(0, cy, 8.2); g.add(scr);
  const neck = box(52, cy, 12, 4, MAT.aluDark()); neck.position.set(0, cy / 2, -18); g.add(neck);
  const foot = box(250, 8, 180, 4, MAT.aluDark()); foot.position.set(0, 4, -14); g.add(foot);
  Object.assign(g.userData, { scr, cy, sh });
  return g;
}

export function mechKeyboard() {
  const g = new THREE.Group();
  const kcase = box(300, 16, 128, 7, MAT.aluDark()); kcase.position.y = 8; g.add(kcase);
  const keys = keyGrid({ pitch: 19.05, gap: 1.6, height: 9, radius: 2.2, mat: std({ color: 0xe9e7e1, roughness: 0.55 }), accent: [0, 57] });
  keys.position.y = 15; g.add(keys);
  g.rotation.x = 0.07; g.userData.keys = keys;
  return g;
}
export function mouse() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshPhysicalMaterial({ color: 0x141519, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
  body.scale.set(31, 21, 56); body.position.y = 8; body.castShadow = true; g.add(body);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 5, 32), std({ color: ACC, roughness: 0.4, emissive: ACC, emissiveIntensity: 0.25 }));
  wheel.rotation.z = Math.PI / 2; wheel.position.set(0, 22.4, -30); g.add(wheel);
  return g;
}
export function tower() {
  const g = new THREE.Group(), w = 210, hh = 450, d = 430;
  const body = box(w, hh, d, 8, MAT.plastic()); body.position.y = hh / 2 + 6; g.add(body);
  const side = plane(d - 40, hh - 40, std({ color: 0x050506, roughness: 0.32, metalness: 0 }));
  side.rotation.y = -Math.PI / 2; side.position.set(-w / 2 - 0.3, hh / 2 + 6, 0); g.add(side);
  const ring = new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false });
  g.userData.rings = [];
  [[-120, 320], [-120, 190], [60, 255]].forEach(([z, y], i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(i === 2 ? 70 : 52, 3.2, 12, 64), ring);
    r.rotation.y = Math.PI / 2; r.position.set(-w / 2 - 0.8, y, z); g.add(r); g.userData.rings.push(r);
  });
  const glow = new THREE.PointLight(ACC, 1.2, 700, 0); glow.position.set(-w / 2 - 120, 260, 0); g.add(glow);
  g.userData.glow = glow;
  return g;
}

// A streak of light that carries the cursor across the gap between two screens.
export function bridge(scene, a, b, lift = 90) {
  const mid = a.clone().lerp(b, 0.5); mid.z += lift; mid.y += lift * 0.25;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b), SEG = 90, RAD = 8;
  const geo = new THREE.TubeGeometry(curve, SEG, 1.8, RAD, false);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false }));
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,200,160,1)"); gr.addColorStop(0.25, "rgba(255,120,50,.55)"); gr.addColorStop(1, "rgba(255,106,43,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  head.scale.setScalar(70); head.renderOrder = 9;
  const light = new THREE.PointLight(ACC, 0, 500, 0);
  mesh.visible = head.visible = false; scene.add(mesh, head, light);
  return {
    curve,
    set(p) {
      const on = p > 0.001 && p < 0.999;
      mesh.visible = head.visible = on; light.intensity = on ? 2.2 * Math.sin(Math.PI * p) : 0;
      if (!on) return;
      const tail = Math.max(0, p - 0.34), s = Math.floor(tail * SEG), e = Math.ceil(p * SEG);
      geo.setDrawRange(s * RAD * 6, (e - s) * RAD * 6);
      curve.getPoint(p, head.position); light.position.copy(head.position);
    },
  };
}

export function createStage(root, { ratio = 2, bg = 0x07080a } = {}) {
  const css = new CSS3DRenderer(); css.setSize(W, H); css.domElement.classList.add("css3d");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); renderer.domElement.classList.add("gl");
  renderer.setClearColor(bg, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  root.append(css.domElement, renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(bg, 2600, 7000);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(9000, 64), MAT.desk());
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const key = new THREE.SpotLight(0xfff0e0, 3.2, 0, 0.62, 0.95, 0);
  key.position.set(700, 1500, 1100); key.target.position.set(0, 120, 0);
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.6; key.shadow.radius = 5;
  key.shadow.camera.near = 600; key.shadow.camera.far = 4200;
  const rim = new THREE.DirectionalLight(0x9fb9ff, 1.4); rim.position.set(-900, 800, -1100);
  scene.add(key, key.target, rim);

  const camera = new THREE.PerspectiveCamera(30, W / H, 20, 24000);
  const cam = { x: 0, y: 500, z: 2000, tx: 0, ty: 200, tz: 0, fov: 30, roll: 0 };
  const lights = { key: 3.2, rim: 1.4, env: 0.5, rot: 0, glare: 1 };
  const hooks = [];
  function render() {
    camera.position.set(cam.x, cam.y, cam.z);
    camera.up.set(Math.sin(cam.roll), Math.cos(cam.roll), 0);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    key.intensity = lights.key; rim.intensity = lights.rim; scene.environmentIntensity = lights.env; scene.environmentRotation.y = lights.rot; GLARE.uniforms.uRot.value = lights.rot; GLARE.uniforms.uGain.value = lights.glare;
    for (const f of hooks) f();
    renderer.render(scene, camera);
    css.render(scene, camera);
  }
  return { scene, camera, renderer, cam, lights, hooks, render, floor, key, rim };
}
