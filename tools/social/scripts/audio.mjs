// Sound for the videos, synthesised from scratch (no samples, no third-party music).
// Each video gets one stereo WAV: a generated music bed plus sound effects placed on cue times.
import { writeFileSync } from "node:fs";

const SR = 48000, TAU = Math.PI * 2;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = (sec) => new Float32Array(Math.ceil(sec * SR));
const fill = (sec, fn) => { const b = mk(sec); for (let i = 0; i < b.length; i++) b[i] = fn(i / SR, i); return b; };
// State-variable band-pass over noise with a moving centre frequency.
function sweep(sec, f0, f1, q, seed, env) {
  const r = rng(seed), b = mk(sec); let lp = 0, bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR, u = t / sec, f = f0 * Math.pow(f1 / f0, u), g = 2 * Math.sin(Math.PI * Math.min(f, 11000) / SR);
    const x = r() * 2 - 1, hp = x - lp - q * bp; bp += g * hp; lp += g * bp; b[i] = bp * env(u);
  }
  return b;
}
const bell = (u) => Math.sin(Math.PI * u) ** 2;

export const SFX = {
  click: (s = 1) => { const r = rng(s); return fill(0.05, (t) => (r() * 2 - 1) * 0.5 * Math.exp(-t * 1100) + Math.sin(TAU * 2150 * t) * 0.42 * Math.exp(-t * 320) + Math.sin(TAU * 640 * t) * 0.4 * Math.exp(-t * 170)); },
  key: (s = 1) => { const r = rng(s), f = 150 + r() * 50; let lp = 0; return fill(0.11, (t) => { lp += 0.35 * ((r() * 2 - 1) - lp); return Math.sin(TAU * f * t) * 0.6 * Math.exp(-t * 62) + lp * 0.55 * Math.exp(-t * 420) + Math.sin(TAU * 1900 * t) * 0.1 * Math.exp(-t * 500); }); },
  tick: (s = 1) => { const r = rng(s), f = 260 + r() * 90; return fill(0.06, (t) => Math.sin(TAU * f * t) * 0.32 * Math.exp(-t * 110) + (r() * 2 - 1) * 0.22 * Math.exp(-t * 900)); },
  pop: () => fill(0.16, (t) => { const f = 300 + 520 * Math.min(1, t / 0.07); return (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t)) * 0.45 * Math.exp(-t * 34); }),
  ping: (s = 1, f = 1318.5) => fill(1.0, (t) => (Math.sin(TAU * f * t) * 0.32 + Math.sin(TAU * f * 1.5 * t) * 0.18 + Math.sin(TAU * f * 2.01 * t) * 0.06) * Math.exp(-t * 6.5) * Math.min(1, t / 0.004)),
  ok: () => { const a = SFX.ping(1, 1046.5), b = SFX.ping(1, 1568); const o = mk(1.15); a.forEach((v, i) => (o[i] += v * 0.8)); b.forEach((v, i) => { const j = i + Math.floor(0.11 * SR); if (j < o.length) o[j] += v; }); return o; },
  err: () => fill(0.42, (t) => { const f = t < 0.16 ? 311 : 233; const tt = t < 0.16 ? t : t - 0.16; const x = (f * t) % 1; return ((x < 0.5 ? 4 * x - 1 : 3 - 4 * x) * 0.3 + Math.sin(TAU * f * 0.5 * t) * 0.2) * Math.exp(-tt * 14) * Math.min(1, tt / 0.004); }),
  boom: () => { const r = rng(7); let lp = 0; return fill(1.5, (t) => { lp += 0.02 * ((r() * 2 - 1) - lp); const f = 42 + 50 * Math.exp(-t * 9); return Math.sin(TAU * (42 * t + (50 / 9) * (1 - Math.exp(-t * 9)))) * 0.8 * Math.exp(-t * 3.6) + lp * 2.5 * Math.exp(-t * 5) + 0 * f; }); },
  thud: () => fill(0.32, (t) => Math.sin(TAU * (55 * t + (70 / 22) * (1 - Math.exp(-t * 22)))) * 0.85 * Math.exp(-t * 15)),
  whoosh: (s = 1, d = 0.7, f0 = 260, f1 = 2600) => sweep(d, f0, f1, 0.9, 11 + s, bell).map((v) => v * 0.9),
  swish: (s = 1) => sweep(0.3, 900, 5200, 1.1, 23 + s, bell).map((v) => v * 0.55),
  down: (s = 1, d = 0.8) => sweep(d, 2400, 220, 0.9, 31 + s, bell).map((v) => v * 0.9),
  riser: (s = 1, d = 1.2) => { const n = sweep(d, 300, 6000, 0.7, 41 + s, (u) => u * u); return n.map((v, i) => { const t = i / SR, u = t / d; return v * 0.7 + Math.sin(TAU * (180 * t + 260 * t * u)) * 0.16 * u * u; }); },
  shimmer: (s = 1, root = 293.66) => { const ns = [1, 1.5, 2, 2.5198, 3, 4.4898]; return fill(3.0, (t) => { let v = 0; ns.forEach((m, k) => { v += Math.sin(TAU * root * m * t + k) * (0.16 / (1 + k * 0.35)) * Math.min(1, t / (0.05 + k * 0.05)) * Math.exp(-t * (1.1 + k * 0.25)); }); return v; }); },
};

// Music bed: pad chords, a sub, optional pulse and a plucked arpeggio with an echo.
export function music({ dur, root = 146.83, chords, bar = 2, bpm = 0, pluck = 0, pad = 1, seed = 1 }) {
  const n = Math.ceil(dur * SR), L = new Float32Array(n), R = new Float32Array(n);
  const hz = (st) => root * Math.pow(2, st / 12);
  const xf = 0.35;
  for (let i = 0; i < n; i++) {
    const t = i / SR, ci = Math.floor(t / bar), u = t - ci * bar;
    let l = 0, r = 0;
    for (const [idx, w] of [[ci, Math.min(1, u / xf)], [ci - 1, 1 - Math.min(1, u / xf)]]) {
      if (idx < 0 || w <= 0) continue;
      const ch = chords[idx % chords.length];
      ch.forEach((st, k) => {
        const f = hz(st), a = (0.055 / (1 + k * 0.3)) * w * pad * (0.8 + 0.2 * Math.sin(TAU * 0.13 * t + k));
        l += Math.sin(TAU * f * 0.997 * t + k) * a + Math.sin(TAU * f * 2 * t) * a * 0.18;
        r += Math.sin(TAU * f * 1.003 * t + k * 2) * a + Math.sin(TAU * f * 2.004 * t) * a * 0.18;
      });
      const sub = Math.sin(TAU * hz(ch[0] - 12) * t) * 0.13 * w; l += sub; r += sub;
    }
    L[i] = l; R[i] = r;
  }
  if (bpm) {
    const beat = 60 / bpm, rr = rng(seed);
    for (let b = 0; b * beat < dur; b++) {
      const s0 = Math.floor(b * beat * SR);
      for (let j = 0; j < 0.3 * SR && s0 + j < n; j++) { const t = j / SR, v = Math.sin(TAU * (46 * t + (80 / 26) * (1 - Math.exp(-t * 26)))) * 0.34 * Math.exp(-t * 11); L[s0 + j] += v; R[s0 + j] += v; }
      const h0 = Math.floor((b + 0.5) * beat * SR);
      for (let j = 0; j < 0.04 * SR && h0 + j < n; j++) { const v = (rr() * 2 - 1) * 0.05 * Math.exp(-(j / SR) * 180); L[h0 + j] += v; R[h0 + j] -= v * 0.6; }
    }
    if (pluck) {
      const step = beat / 2, rp = rng(seed + 5);
      for (let k = 0; k * step < dur; k++) {
        const t0 = k * step, ch = chords[Math.floor(t0 / bar) % chords.length];
        const f = hz(ch[(k * 3 + (k >> 2)) % ch.length] + 12 + (rp() < 0.25 ? 12 : 0));
        for (const [dl, g, pan] of [[0, 1, -0.3], [step * 1.5, 0.45, 0.6], [step * 3, 0.2, -0.6]]) {
          const s0 = Math.floor((t0 + dl) * SR);
          for (let j = 0; j < 0.32 * SR && s0 + j < n; j++) { const t = j / SR, v = (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t)) * 0.06 * pluck * g * Math.exp(-t * 13) * Math.min(1, t / 0.003); L[s0 + j] += v * (1 - pan) * 0.5 * 2 * 0.5; R[s0 + j] += v * (1 + pan) * 0.5; }
        }
      }
    }
  }
  return [L, R];
}

// Mix one video: { duration, music, cues: [[t, name, gain, pan, ...args]] } -> WAV file.
export function mixTrack(meta, file) {
  const dur = meta.duration, n = Math.ceil(dur * SR);
  const [L, R] = music({ dur, ...meta.music });
  const mg = meta.music.gain ?? 0.55;
  for (let i = 0; i < n; i++) { L[i] *= mg; R[i] *= mg; }
  meta.cues.forEach(([t, name, gain = 1, pan = 0, ...args], ci) => {
    const s = SFX[name](ci + 1, ...args), s0 = Math.floor(t * SR);
    for (let j = 0; j < s.length && s0 + j < n; j++) { L[s0 + j] += s[j] * gain * (1 - Math.max(0, pan)); R[s0 + j] += s[j] * gain * (1 + Math.min(0, pan)); }
  });
  // fades, soft limit, peak at -1.5 dBFS
  const fi = 0.25 * SR, fo = (meta.fadeOut ?? 1.2) * SR;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const g = Math.min(1, i / fi, (n - i) / fo);
    L[i] = Math.tanh(L[i] * g * 1.5); R[i] = Math.tanh(R[i] * g * 1.5);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const k = 0.84 / (peak || 1), pcm = Buffer.alloc(44 + n * 4);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + n * 4, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { pcm.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4); pcm.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4); }
  writeFileSync(file, pcm);
}
