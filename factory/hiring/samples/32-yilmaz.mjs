// Cass Yilmaz: pure-synthesis cues. Deterministic, no libraries.
const TAU = Math.PI * 2;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LENGTH = { hit: 0.42, rest: 3, death: 4.5, ambient: 8 };
const PEAK = { hit: 0.9, rest: 0.55, death: 0.85, ambient: 0.4 };

// Transient, falling body, inharmonic plate ring: attack lands on sample ~2 ms.
function hit(out, sr) {
  const rand = rng(32);
  const ring = [[1130, 0.3, 16], [1787, 0.26, 20], [2741, 0.2, 26], [3963, 0.14, 34]]
    .filter(([f]) => f < sr * 0.45);
  let phase = 0, last = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    phase += (TAU * (58 + 170 * Math.exp(-t * 38))) / sr;
    const n = rand() * 2 - 1;
    let v = 0.75 * Math.sin(phase) * Math.exp(-t * 13);
    v += 0.26 * (n - last) * Math.exp(-t * 55);
    last = n;
    for (const [f, a, d] of ring) v += a * Math.sin(TAU * f * t) * Math.exp(-t * d);
    out[i] = v * Math.min(1, t / 0.002);
  }
}

// Warm open fifths, three staggered soft strikes, slow breath out.
function rest(out, sr) {
  const notes = [[0, 293.66], [0.22, 440], [0.44, 659.26]];
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    let v = 0;
    for (const [start, f] of notes) {
      const u = t - start;
      if (u <= 0) continue;
      const env = (1 - Math.exp(-u * 14)) * Math.exp(-u * 1.7);
      v += env * (Math.sin(TAU * f * u) + 0.22 * Math.sin(TAU * 2 * f * u) * Math.exp(-u * 3)
        + 0.5 * Math.sin(TAU * f * 1.003 * u));
    }
    out[i] = v;
  }
}

// Sub gong bending down, with a failing two-beat pulse underneath.
function death(out, sr) {
  const partials = [[1, 1], [1.414, 0.5], [2.09, 0.3], [2.93, 0.14]];
  const beats = [0, 0.32, 1.25, 1.65];
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    phase += (TAU * (48 + 62 * Math.exp(-t * 0.9))) / sr;
    let v = 0;
    for (const [m, a] of partials) v += a * Math.sin(phase * m) * Math.exp(-t * (0.5 + 0.5 * m));
    v *= 1 - Math.exp(-t * 60);
    beats.forEach((b, k) => {
      const u = t - b;
      if (u > 0) v += (0.9 - k * 0.18) * Math.sin(TAU * 52 * u) * Math.exp(-u * 11);
    });
    out[i] = v;
  }
}

// Every component completes whole cycles in the buffer, so the loop is exact.
function ambient(out, sr) {
  const N = out.length, dur = N / sr, rand = rng(3232);
  const add = (f, a, ph, lfo, depth) => {
    if (f >= sr * 0.45) return;
    const w = (TAU * Math.round(f * dur)) / N, l = (TAU * lfo) / N;
    for (let i = 0; i < N; i++) {
      out[i] += a * Math.sin(w * i + ph) * (1 - depth * (0.5 - 0.5 * Math.cos(l * i)));
    }
  };
  add(73.4, 0.5, 0, 4, 0.45);
  add(110.1, 0.4, 0, 2, 0.6);
  add(155.6, 0.22, 0, 3, 0.8);
  for (let k = 0; k < 44; k++) { // wind: a band of random-phase partials
    add(380 + 1100 * rand(), 0.045, rand() * TAU, 1 + Math.floor(rand() * 5), 0.9);
  }
}

const VOICES = { hit, rest, death, ambient };

export function renderCue(name, sampleRate = 44100) {
  if (!Object.hasOwn(VOICES, name)) throw new RangeError(`unknown cue: ${name}`);
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) throw new RangeError('bad sampleRate');
  const N = Math.round(LENGTH[name] * sampleRate);
  const buf = new Float64Array(N);
  VOICES[name](buf, sampleRate);

  // Tail fade, then remove DC through a window so both ends stay at zero.
  const loop = name === 'ambient';
  const win = new Float64Array(N).fill(1);
  if (!loop) {
    const fade = Math.floor(N * 0.25);
    for (let i = 0; i < N; i++) {
      const left = N - 1 - i;
      if (left < fade) buf[i] *= 0.5 - 0.5 * Math.cos((Math.PI * left) / fade);
      win[i] = Math.sin((Math.PI * i) / (N - 1)) ** 2;
    }
  }
  let sum = 0, weight = 0;
  for (let i = 0; i < N; i++) { sum += buf[i]; weight += win[i]; }
  let peak = 0;
  for (let i = 0; i < N; i++) {
    buf[i] -= (win[i] * sum) / weight;
    peak = Math.max(peak, Math.abs(buf[i]));
  }
  const gain = PEAK[name] / peak;
  return Float32Array.from(buf, (v) => v * gain);
}
