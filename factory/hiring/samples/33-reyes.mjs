// Hollis Reyes: four cues, pure synthesis, deterministic.
// Spectral lanes so cues never mask each other: ambient < death < rest < hit.
const TAU = Math.PI * 2;
const DUR = { hit: 0.42, rest: 3.0, death: 4.0, ambient: 8.0 };
const PEAK = { hit: 0.85, rest: 0.6, death: 0.8, ambient: 0.4 };

function rng(seed) { // mulberry32, uniform 0..1
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

const synth = {
  // Metal on armour: bright noise crack, inharmonic ring, short body thump.
  hit(out, sr) {
    const rand = rng(33);
    const ring = [[1870, 1, 16], [2930, 0.7, 20], [4310, 0.45, 26], [6170, 0.25, 34]].filter((p) => p[0] < sr * 0.45);
    let prev = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / sr, n = rand() * 2 - 1;
      let s = (n - prev) * 0.55 * Math.exp(-t * 45);
      prev = n;
      for (const [f, a, d] of ring) s += 0.45 * a * Math.sin(TAU * f * t) * Math.exp(-t * d);
      s += 0.5 * Math.sin(TAU * (90 * t + 3 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 22);
      out[i] = s;
    }
  },
  // Safety: rising open D chord, soft bells.
  rest(out, sr) {
    const notes = [[293.66, 0], [440, 0.18], [587.33, 0.36], [739.99, 0.54]];
    for (let i = 0; i < out.length; i++) {
      const t = i / sr;
      let s = 0;
      for (const [f, at] of notes) {
        const u = t - at;
        if (u <= 0) continue;
        s += smooth(u / 0.06) * Math.exp(-u * 1.5) *
          (Math.sin(TAU * f * u) + 0.25 * Math.sin(TAU * 2 * f * u) * Math.exp(-u * 3));
      }
      out[i] = s;
    }
  },
  // Collapse: tritone pair sliding 196 -> 49 Hz with darkening harmonics.
  death(out, sr) {
    let p = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / sr;
      p += (49 + 147 * Math.exp(-t * 1.3)) / sr;
      let s = 0;
      for (let h = 1; h <= 5; h++) {
        const a = Math.exp(-t * 0.6 * (h - 1)) / h;
        s += a * (Math.sin(TAU * h * p) + 0.6 * Math.sin(TAU * h * p * Math.SQRT2));
      }
      out[i] = s * smooth(t / 0.04) * Math.exp(-t * 0.7);
    }
  },
  // Every partial and every LFO completes whole cycles in the buffer, so it loops exactly.
  // Mixed signs cancel the slope at sample 0: the seam sits on a quiet zero crossing.
  ambient(out, sr) {
    const L = out.length, secs = L / sr, rand = rng(7);
    const bank = [[55, 1], [55.25, -0.7], [82.5, -0.5], [110, 0.3], [164.875, -0.12]];
    for (let k = 0; k < 14; k++) bank.push([180 + rand() * 240, k % 2 ? -0.025 : 0.025]); // airy hull hiss, phone-audible
    for (const [f, a] of bank) {
      const c = Math.round(f * secs), lfo = 1 + Math.floor(rand() * 3), ph = rand() * TAU;
      for (let i = 0; i < L; i++) {
        const x = i / L;
        out[i] += a * (0.75 + 0.25 * Math.sin(TAU * lfo * x + ph)) * Math.sin(TAU * c * x);
      }
    }
  },
};

export function renderCue(name, sampleRate = 44100) {
  if (!Object.hasOwn(synth, name)) throw new RangeError(`unknown cue: ${name}`);
  if (!(sampleRate > 0 && Number.isFinite(sampleRate))) throw new RangeError('bad sampleRate');
  const L = Math.round(DUR[name] * sampleRate), buf = new Float64Array(L);
  synth[name](buf, sampleRate);

  // One-shots get a window that is zero at both ends; DC is removed in proportion
  // to that window, so the correction never reintroduces an edge click.
  const win = new Float64Array(L).fill(1);
  if (name !== 'ambient') {
    const a = Math.max(1, 0.001 * sampleRate), r = L * 0.35;
    for (let i = 0; i < L; i++) win[i] = smooth(i / a) * smooth((L - 1 - i) / r);
  }
  let sum = 0, wsum = 0;
  for (let i = 0; i < L; i++) { buf[i] *= win[i]; sum += buf[i]; wsum += win[i]; }
  let peak = 0;
  for (let i = 0; i < L; i++) { buf[i] -= (sum / wsum) * win[i]; peak = Math.max(peak, Math.abs(buf[i])); }
  const g = PEAK[name] / peak, out = new Float32Array(L);
  for (let i = 0; i < L; i++) out[i] = buf[i] * g;
  return out;
}
