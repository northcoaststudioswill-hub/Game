// Vesper Lane. One four-note motif: 'death' lets it fall, 'rest' turns it upward and resolves it,
// 'ambient' hides its notes in a drone. Pure functions: same arguments, same samples.
const TAU = Math.PI * 2;
const PEAK = { hit: 0.9, rest: 0.6, death: 0.8, ambient: 0.4 };
const SECONDS = { hit: 0.4, rest: 3.2, death: 5, ambient: 8 };

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Struck/bowed note. partials: [ratio, gain, extra decay]; bend: semitones fallen by the end.
function note(out, sr, at, dur, freq, gain, attack, decay, partials, bend = 0) {
  const start = Math.round(at * sr), n = Math.min(out.length - start, Math.round(dur * sr));
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, f = freq * 2 ** (-(bend * t) / dur / 12);
    const a = t < attack ? 0.5 - 0.5 * Math.cos((Math.PI * t) / attack) : 1;
    const r = Math.min(1, (n - 1 - i) / (0.1 * sr)); // release, no click
    let s = 0;
    for (const [ratio, g, d] of partials)
      if (f * ratio < sr * 0.45) s += g * Math.exp(-t * d) * Math.sin(phase * ratio);
    out[start + i] += s * gain * a * r * Math.exp(-t * decay);
    phase += (TAU * f) / sr;
  }
}

function hit(out, sr) {
  const rand = rng(0x5e1f);
  let prev = 0, phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr, w = rand() * 2 - 1;
    const crack = (w - prev) * 0.6 * Math.exp(-t * 38); // differenced noise: bright
    prev = w;
    phase += (TAU * (70 + 150 * Math.exp(-t * 30))) / sr;
    const body = 0.55 * Math.sin(phase) * Math.exp(-t * 14);
    let ring = 0;
    for (const [f, g] of [[1370, 0.16], [2210, 0.13], [3190, 0.1]])
      if (f < sr * 0.45) ring += g * Math.sin(TAU * f * t) * Math.exp(-t * 17);
    out[i] = (crack + body + ring) * Math.min(1, t / 0.001);
  }
}

function rest(out, sr) {
  const bell = [[1, 1, 0], [2, 0.35, 1.5], [3, 0.16, 3], [4.2, 0.08, 6]];
  [[0, 440], [0.28, 523.25], [0.56, 587.33], [0.9, 880]].forEach(([at, f], i) =>
    note(out, sr, at, 3.2 - at, f, i === 3 ? 0.7 : 0.55, 0.012, 1.7, bell));
}

function death(out, sr) {
  const bow = [[1, 1, 0], [2, 0.3, 0.6], [3, 0.1, 1.2]];
  [[0, 146.83, 1.1], [0.75, 130.81, 1.1], [1.5, 110, 1.3], [2.35, 73.42, 2.65]].forEach(([at, f, d], i) =>
    note(out, sr, at, d, f, i === 3 ? 0.8 : 0.6, 0.06, i === 3 ? 1.1 : 0.9, bow, i === 3 ? 2 : 0));
  note(out, sr, 0, 5, 36.71, 0.4, 0.02, 0.9, [[1, 1, 0], [2, 0.4, 1]]);
}

function ambient(out, sr) {
  // Every partial and every LFO completes whole cycles in the buffer, so the loop is exact.
  const N = out.length, rand = rng(0xa1b), T = N / sr, tones = [];
  for (const [f, g] of [[110, 0.4], [110.3, 0.3], [165, 0.3], [220, 0.22], [293.66, 0.14], [440, 0.08]])
    tones.push([Math.round(f * T), g, 1 + Math.floor(rand() * 3), rand() * TAU, rand() * TAU]);
  for (let i = 0; i < 36; i++) // wind: a cluster of quiet random-phase sines
    tones.push([Math.round((500 + 700 * rand()) * T), 0.022, 1 + Math.floor(rand() * 4), rand() * TAU, rand() * TAU]);
  for (const [k, g, lfo, p, q] of tones) {
    if (k >= N * 0.45) continue;
    for (let i = 0; i < N; i++)
      out[i] += g * Math.sin((TAU * ((k * i) % N)) / N + p) * (0.7 + 0.3 * Math.sin((TAU * lfo * i) / N + q));
  }
}

const VOICES = { hit, rest, death, ambient };

export function renderCue(name, sampleRate = 44100) {
  if (!Object.hasOwn(VOICES, name)) throw new RangeError(`unknown cue: ${name}`);
  if (!(Number.isFinite(sampleRate) && sampleRate > 0)) throw new RangeError(`bad sampleRate: ${sampleRate}`);
  const N = Math.max(2, Math.round(SECONDS[name] * sampleRate));
  const out = new Float32Array(N);
  VOICES[name](out, sampleRate);

  // Remove DC. One-shots use a sin^2-shaped offset so both ends stay at zero.
  const loop = name === 'ambient';
  if (!loop) {
    const fade = Math.floor(N * 0.3);
    for (let j = 0; j < fade; j++) out[N - 1 - j] *= 0.5 - 0.5 * Math.cos((Math.PI * j) / fade);
  }
  const shape = (i) => (loop ? 1 : Math.sin((Math.PI * i) / (N - 1)) ** 2);
  let sum = 0, weight = 0, peak = 0;
  for (let i = 0; i < N; i++) { sum += out[i]; weight += shape(i); }
  for (let i = 0; i < N; i++) {
    out[i] -= (sum / weight) * shape(i);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  for (let i = 0; i < N; i++) out[i] *= PEAK[name] / peak;
  return out;
}
