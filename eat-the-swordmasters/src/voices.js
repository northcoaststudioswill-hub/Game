// The band. Each instrument is a short recording worked out once, then replayed at different speeds, so a note costs a phone almost nothing.
// Pitched ones carry the midi number they sound at; looped ones hold a whole number of cycles, so the loop point is silent.
const SR = 32000,
  TAU = Math.PI * 2;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12),
  midi = (f) => 69 + 12 * Math.log2(f / 440);
let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
// dying sine waves: [ratio, loudness, decay per second]
function ring(f, sec, parts, o = {}) {
  const n = (SR * sec) | 0,
    b = new Float32Array(n);
  for (const [k, a, d] of parts) {
    const w = (TAU * f * k) / SR;
    if (w > 2.9) continue;
    const r = Math.exp(-d / SR),
      c = 2 * r * Math.cos(w),
      r2 = r * r;
    let y1 = 0,
      y2 = -a * Math.sin(w) * (1 / r);
    for (let i = 0; i < n; i++) {
      const y = c * y1 - r2 * y2;
      b[i] += i ? y1 : 0;
      y2 = y1;
      y1 = i ? y : a * Math.sin(w) * r;
    }
  }
  if (o.pick) {
    let lp = 0;
    const m = SR * o.pick[1];
    for (let i = 0; i < m * 5 && i < n; i++) {
      lp += (rnd() - lp) * o.pick[2];
      b[i] += lp * o.pick[0] * Math.exp(-i / m);
    }
  }
  return shape(b);
}
// starts from nothing and ends at nothing
function shape(b, pk = 0.9) {
  const n = b.length,
    a = 40,
    z = Math.min(n >> 2, 1500);
  let m = 0;
  for (let i = 0; i < n; i++) {
    if (i < a) b[i] *= i / a;
    if (i > n - z) b[i] *= (n - i) / z;
    m = Math.max(m, Math.abs(b[i]));
  }
  for (let i = 0; i < n; i++) b[i] *= pk / m;
  return b;
}
// a held note: one drawn cycle, read by a few slightly different players, over exactly half a second
function held(f, harm, o = {}) {
  const L = SR / 2,
    b = new Float32Array(L),
    T = new Float32Array(2049),
    k = Math.round(f / 2);
  harm.forEach((a, h) => {
    for (let i = 0; i <= 2048; i++) T[i] += a * Math.sin((TAU * i * (h + 1)) / 2048 + h * 0.7);
  });
  for (const [d, a] of o.ranks || [[0, 1]]) {
    const ph = rnd() * 0.5 + 0.5;
    for (let i = 0; i < L; i++) {
      let u = (ph + ((k + d) * i) / L + (o.vib || 0) * k * 0.0005 * Math.sin((TAU * 3 * i) / L)) % 1;
      if (u < 0) u += 1;
      const x = u * 2048,
        j = x | 0;
      b[i] += a * (T[j] + (T[j + 1] - T[j]) * (x - j));
    }
  }
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < L; i++) b[i] *= 0.9 / m;
  return { b, m: midi(k * 2), loop: 1 };
}
const plucked = (ms, sec, mk) => ms.map((m) => ({ b: mk(hz(m), sec), m }));
export function band() {
  const formant = (f, F) =>
    Array.from(
      { length: 14 },
      (_, h) => F.reduce((s, [c, w, a]) => s + a * Math.exp(-(((f * (h + 1) - c) / w) ** 2)), 0) + 0.02 / (h + 1),
    );
  const skin = (f0, f1, sec, k) => {
    const n = (SR * sec) | 0,
      b = new Float32Array(n);
    let p = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      p += (TAU * (f1 + (f0 - f1) * Math.exp(-t * 38))) / SR;
      b[i] = Math.sin(p) * Math.exp(-t * k) + rnd() * 0.25 * Math.exp(-t * 300);
    }
    return shape(b);
  };
  const hiss = (sec, lp, hp, k, o = {}) => {
    const n = (SR * sec) | 0,
      b = new Float32Array(n);
    let a = 0,
      c = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      a += (rnd() - a) * lp;
      c += (a - c) * hp;
      b[i] =
        (a - c) * Math.exp(-t * k) * (o.att ? Math.min(1, t / o.att) : 1) +
        (o.f ? Math.sin(TAU * o.f * t) * o.a * Math.exp(-t * o.k) : 0);
    }
    return shape(b);
  };
  const one = (b, m = 60) => [{ b, m }];
  return {
    // a gut string, plucked near the bridge
    gut: plucked([48, 60, 72], 1.5, (f, s) =>
      ring(
        f,
        s,
        Array.from({ length: 14 }, (_, i) => [
          (i + 1) * (1 + 0.00012 * i * i),
          Math.sin((i + 1) * 0.72) / (i + 1.4),
          2.4 + i * 1.5 + f * 0.002,
        ]),
        { pick: [0.5, 0.004, 0.5] },
      ),
    ),
    bass: plucked([36, 48], 1.2, (f, s) =>
      ring(
        f,
        s,
        Array.from({ length: 9 }, (_, i) => [i + 1, 1 / Math.pow(i + 1, 1.25), 2.6 + i * 2.2]),
        { pick: [0.35, 0.006, 0.12] },
      ),
    ),
    // a bar of driftwood
    wood: plucked([60, 74], 0.6, (f, s) =>
      ring(
        f,
        s,
        [
          [1, 1, 9],
          [3.98, 0.4, 24],
          [9.9, 0.16, 60],
        ],
        { pick: [0.5, 0.002, 0.7] },
      ),
    ),
    // a tine in a bowl of water
    glass: plucked([64, 78], 1.8, (f, s) =>
      ring(
        f,
        s,
        [
          [1, 1, 3],
          [2, 0.16, 5],
          [3.01, 0.2, 9],
          [6.2, 0.14, 26],
          [9.4, 0.06, 50],
        ],
        { pick: [0.12, 0.001, 0.8] },
      ),
    ),
    bell: plucked([55, 67], 2.6, (f, s) =>
      ring(f, s, [
        [0.5, 0.35, 1.3],
        [1, 1, 1.7],
        [2, 0.5, 2.6],
        [3, 0.3, 4],
        [4.2, 0.2, 7],
        [6.7, 0.12, 12],
      ]),
    ),
    // held things
    reed: [52, 62, 72].map((m) => held(hz(m), [1, 0.1, 0.62, 0.08, 0.36, 0.06, 0.2, 0.03, 0.1, 0, 0.05], { vib: 1.1 })),
    organ: [52, 64].map((m) =>
      held(hz(m), [1, 0.5, 0.36, 0.2, 0.1, 0.08, 0.05], {
        ranks: [
          [0, 1],
          [1, 0.6],
        ],
      }),
    ),
    hum: [52, 62, 72].map((m) =>
      held(
        hz(m),
        formant(hz(m), [
          [380, 260, 1],
          [820, 220, 0.35],
          [2500, 400, 0.05],
        ]),
        {
          vib: 1.4,
          ranks: [
            [0, 1],
            [1, 0.7],
            [-1, 0.7],
          ],
        },
      ),
    ),
    horn: [43, 55].map((m) => held(hz(m), [0.8, 1, 0.75, 0.5, 0.36, 0.22, 0.14, 0.08, 0.05], { vib: 0.6 })),
    // skins, sticks and seeds
    dk: one(skin(150, 47, 0.32, 13)),
    dt: one(hiss(0.17, 0.75, 0.1, 26, { f: 186, a: 0.5, k: 30 })),
    ds: one(hiss(0.07, 0.95, 0.6, 60, { att: 0.006 })),
    dw: one(
      ring(820, 0.1, [
        [1, 1, 55],
        [1.52, 0.5, 80],
        [3.1, 0.2, 120],
      ]),
    ),
    dc: one(
      ring(
        1720,
        0.07,
        [
          [1, 1, 90],
          [1.41, 0.7, 110],
          [2.3, 0.4, 150],
        ],
        { pick: [0.6, 0.001, 0.9] },
      ),
    ),
    dm: one(skin(190, 92, 0.42, 9)),
    db: one(
      ring(196, 2.2, [
        [1, 1, 1.8],
        [1.5, 0.5, 2.4],
        [2.01, 0.5, 3],
        [3.02, 0.3, 5],
        [5.1, 0.2, 9],
      ]),
    ),
  };
}
export const RATE = SR;
