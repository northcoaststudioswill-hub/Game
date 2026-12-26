// Four cues, each modelled on something you could point a microphone at.
//   hit     - wrench on hull plate: contact noise + inharmonic plate modes
//   rest    - wet glass rims around a heater: slow just-intoned swell
//   death   - a generator losing its load: falling pitch, closing filter
//   ambient - wind across a vent stack, exactly periodic so it loops
const TAU = Math.PI * 2;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
}

// Topology-preserving state variable filter; stable while sweeping.
function svf(sr) {
  let a = 0, b = 0;
  return (x, fc, q) => {
    const g = Math.tan(Math.PI * Math.min(fc, sr * 0.45) / sr), k = 1 / q;
    const v1 = (a + g * (x - b)) / (1 + g * (g + k));
    const v2 = b + g * v1;
    a = 2 * v1 - a; b = 2 * v2 - b;
    return { low: v2, band: v1 * k };
  };
}

const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

function normalise(x, peak) {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m;
  return Float32Array.from(x);
}

// Fade both ends to zero, removing DC with a window-shaped offset so the ends stay at zero.
function finish(x, sr, attack, release, peak) {
  const n = x.length, w = new Float64Array(n);
  let sx = 0, sw = 0;
  for (let i = 0; i < n; i++) {
    w[i] = smooth(i / (attack * sr)) * smooth((n - 1 - i) / (release * sr));
    x[i] *= w[i]; sx += x[i]; sw += w[i];
  }
  for (let i = 0; i < n; i++) x[i] -= w[i] * sx / sw;
  return normalise(x, peak);
}

function hit(sr) {
  const n = Math.round(0.42 * sr), x = new Float64Array(n), r = rng(341), f = svf(sr);
  const modes = [[331, .35, 13], [1187, .7, 16], [1973, .6, 19], [2891, .5, 24], [4127, .35, 32]]
    .filter((m) => m[0] < sr * 0.45);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let v = f(r(), 3200, 0.8).band * 2.2 * Math.exp(-t * 55);
    for (const [hz, a, d] of modes) v += a * Math.sin(TAU * hz * t) * Math.exp(-t * d);
    x[i] = v;
  }
  return finish(x, sr, 0.0008, 0.12, 0.9);
}

function rest(sr) {
  const n = Math.round(3.2 * sr), x = new Float64Array(n);
  const notes = [[440, 0], [660, .22], [880, .45], [1100, .7]];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let v = 0;
    for (const [hz, at] of notes) {
      const u = t - at;
      if (u <= 0) continue;
      const e = smooth(u / 0.35) * Math.exp(-u * 1.1);
      v += e * (Math.sin(TAU * hz * u) + .5 * Math.sin(TAU * (hz + .9) * u) + .12 * Math.sin(TAU * hz * 2 * u));
    }
    x[i] = v;
  }
  return finish(x, sr, 0.02, 1.0, 0.6);
}

function death(sr) {
  const n = Math.round(4.2 * sr), x = new Float64Array(n), r = rng(343), f = svf(sr), g = svf(sr);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, hz = 46 + 84 * Math.exp(-t * 1.1);
    p += hz / sr;
    let v = 0;
    // Harmonics 2-5 carry the fall on phone speakers that cannot play 46 Hz.
    for (let h = 1; h <= 5; h++) v += Math.sin(TAU * p * h) / h + .4 * Math.sin(TAU * p * h * 1.007) / h;
    v += .5 * g(r(), 220, 0.7).low;
    x[i] = Math.tanh(f(v, 140 + 700 * Math.exp(-t * 1.6), 0.8).low * 1.2) * Math.exp(-t * 0.55);
  }
  return finish(x, sr, 0.006, 1.8, 0.85);
}

function ambient(sr) {
  const n = Math.round(8 * sr), T = n / sr, x = new Float64Array(n), r = rng(344), f = svf(sr);
  const cyc = (hz) => Math.max(1, Math.round(hz * T)); // whole cycles per loop
  const noise = Float64Array.from({ length: n }, () => r());
  const c1 = cyc(82), c2 = cyc(82.6), c3 = cyc(247);
  // Pass 0 settles the filter; pass 1 is then truly periodic.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const gust = .5 + .28 * Math.sin(TAU * u) + .17 * Math.sin(TAU * 3 * u + 1.3);
      const wind = f(noise[i], 170 + 200 * gust, 4).band;
      if (pass) x[i] = wind * (.5 + gust) * 1.6 + .09 * Math.sin(TAU * c1 * u) + .07 * Math.sin(TAU * c2 * u)
        + .03 * Math.sin(TAU * c3 * u) * gust;
    }
  }
  let mean = 0;
  for (const v of x) mean += v / n;
  for (let i = 0; i < n; i++) x[i] -= mean;
  // Any rotation of a periodic buffer still loops: put the seam at the quietest crossing.
  let at = 0, best = Infinity;
  for (let i = 0; i < n; i++) {
    const a = x[(i + n - 1) % n], c = Math.abs(x[i]) + Math.abs(a) + Math.abs(x[i] - a);
    if (c < best) { best = c; at = i; }
  }
  return normalise(Float64Array.from(x, (_, i) => x[(i + at) % n]), 0.45);
}

const CUES = { hit, rest, death, ambient };

export function renderCue(name, sampleRate = 44100) {
  if (!Object.hasOwn(CUES, name)) throw new RangeError(`unknown cue: ${name}`);
  if (!(sampleRate >= 3000 && Number.isFinite(sampleRate))) throw new RangeError(`bad sampleRate: ${sampleRate}`);
  return CUES[name](sampleRate);
}
