// Lucian Moor. Four cues, pure synthesis, deterministic at any sample rate.
const TAU = Math.PI * 2;
const PEAK = { hit: 0.9, rest: 0.5, death: 0.85, ambient: 0.35 };
const SECONDS = { hit: 0.42, rest: 3.2, death: 4.5, ambient: 8 };

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Struck plate: a short sub thump under inharmonic steel and a noise crack.
function hit(out, sr) {
  const r = rng(31);
  const partials = [[523, 1], [1187, 0.8], [1963, 0.7], [3121, 0.5], [4373, 0.35]]
    .filter(([f]) => f < sr * 0.45);
  let phase = 0, last = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    phase += TAU * (55 + 110 * Math.exp(-t * 40)) / sr;
    let v = 0.8 * Math.sin(phase) * Math.exp(-t * 16);
    partials.forEach(([f, a], k) => { v += 0.4 * a * Math.sin(TAU * f * t) * Math.exp(-t * (12 + 5 * k)); });
    const n = r() * 2 - 1;
    v += 0.7 * (n - last) * Math.exp(-t * 55);
    last = n;
    out[i] = v * Math.min(1, t / 0.001);
  }
}

// Open fifths entering one at a time with gaps: relief, but no major third.
function rest(out, sr) {
  const notes = [[0, 293.66], [0.45, 440], [1.0, 587.33], [1.6, 880]];
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    let v = 0;
    for (const [at, f] of notes) {
      const u = t - at;
      if (u <= 0) continue;
      const env = (1 - Math.exp(-u * 18)) * Math.exp(-u * 1.7);
      v += env * (Math.sin(TAU * f * u) + 0.5 * Math.sin(TAU * f * 1.003 * u) + 0.15 * Math.sin(TAU * f * 2 * u));
    }
    out[i] = v;
  }
}

// Minor second sinking an octave. Harmonics keep it audible on a phone speaker.
function death(out, sr) {
  let a = 0, b = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    const f = 55 + 55 * Math.exp(-t * 1.1);
    a += TAU * f / sr;
    b += TAU * f * 1.0595 / sr;
    const env = (1 - Math.exp(-t * 30)) * Math.exp(-t * 0.75);
    const grit = 0.3 * Math.exp(-t * 1.5);
    out[i] = env * (Math.sin(a) + 0.7 * Math.sin(b) + grit * (Math.sin(2 * a) + Math.sin(3 * a) + 0.5 * Math.sin(5 * b)));
  }
}

// Every component completes a whole number of cycles in the buffer, so the
// loop is exactly periodic: no crossfade, no seam, no DC.
function ambient(out) {
  const r = rng(1931), N = out.length, comps = [];
  const add = (hz, amp, swell) =>
    comps.push([Math.round(hz * SECONDS.ambient), amp, r() * TAU, swell, r() * TAU]);
  add(73.5, 0.5, 1); add(110, 1, 1); add(110.375, 0.8, 2); add(165, 0.6, 3); add(233.125, 0.4, 2);
  for (let k = 0; k < 60; k++) { // wind through a hull, 200 to 900 Hz
    const hz = 200 + 700 * r();
    add(hz, 0.16 * (200 / hz) ** 0.5, 1 + (k % 3));
  }
  for (const [cycles, amp, ph, swell, sp] of comps) {
    const w = TAU * cycles / N, s = TAU * swell / N;
    for (let i = 0; i < N; i++) out[i] += amp * Math.sin(w * i + ph) * (0.65 + 0.35 * Math.sin(s * i + sp));
  }
}

const CUES = { hit, rest, death, ambient };

export function renderCue(name, sampleRate = 44100) {
  if (!Object.hasOwn(CUES, name)) throw new Error(`Unknown cue: ${name}`);
  if (!Number.isFinite(sampleRate) || sampleRate < 3000) throw new RangeError(`Bad sample rate: ${sampleRate}`);
  const N = Math.round(SECONDS[name] * sampleRate);
  const x = new Float64Array(N);
  CUES[name](x, sampleRate);

  if (name !== 'ambient') {
    // Fade the tail to zero, then remove DC with a window so both ends stay at zero.
    const fade = Math.floor(N * 0.3);
    for (let i = 0; i < fade; i++) x[N - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fade);
    const win = i => 0.5 - 0.5 * Math.cos(TAU * i / (N - 1));
    let sum = 0, wsum = 0;
    for (let i = 0; i < N; i++) { sum += x[i]; wsum += win(i); }
    for (let i = 0; i < N; i++) x[i] -= win(i) * sum / wsum;
  }

  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  return Float32Array.from(x, v => v * PEAK[name] / peak);
}
