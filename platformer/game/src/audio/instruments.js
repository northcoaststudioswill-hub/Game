// Instruments rendered once into AudioBuffers (cheap to play on a phone). Echo.
const TAU = Math.PI * 2, SR = 32000;
const buf = (ctx, sec) => ctx.createBuffer(1, Math.ceil(sec * SR), SR);
const norm = (d, peak = 0.8) => { let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); if (m) for (let i = 0; i < d.length; i++) d[i] *= peak / m; return d; };
export const hz = m => 440 * 2 ** ((m - 69) / 12);

// decaying partials: [ratio, level, seconds to -60 dB, detune Hz]
function struck(ctx, midi, sec, parts, { attack = 0.002, noise = 0, noiseT = 0.01 } = {}) {
  const b = buf(ctx, sec), d = b.getChannelData(0), f = hz(midi);
  for (const [r, a, t, det = 0] of parts) for (const o of det ? [-det / 2, det / 2] : [0]) {
    const w = TAU * (f * r + o) / SR; if (w > Math.PI * 0.95) continue;
    const k = Math.exp(-6.9 / (t * SR)), c = 2 * Math.cos(w), amp = det ? a / 2 : a; let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), e = amp;   // resonator recursion: no Math.sin per sample
    for (let i = 0; i < d.length; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * e; e *= k; }
  }
  const na = attack * SR; for (let i = 0; i < na; i++) d[i] *= i / na;
  if (noise) for (let i = 0; i < noiseT * SR * 5 && i < d.length; i++) d[i] += (Math.random() * 2 - 1) * noise * Math.exp(-i / (noiseT * SR));
  const tail = Math.min(d.length, 0.05 * SR); for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
  norm(d); return { buf: b, midi, sec };
}
function pluck(ctx, midi, sec, bright = 0.5, damp = 0.996) {
  const b = buf(ctx, sec), d = b.getChannelData(0), n = SR / hz(midi), N = Math.floor(n - 0.5), frac = n - 0.5 - N, line = new Float32Array(N + 2); let lp = 0;
  for (let i = 0; i < N + 2; i++) { lp += ((Math.random() * 2 - 1) - lp) * bright; line[i] = lp; }
  let p = 0, prev = 0; const M = N + 2;
  for (let i = 0; i < d.length; i++) { const a = line[(p + 1) % M], a0 = line[(p + 2) % M], v = a0 * (1 - frac) + a * frac; const y = damp * 0.5 * (v + prev); prev = v; d[i] = y; line[p] = y; p = (p + 1) % M; }
  const tail = 0.1 * SR; for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail; for (let i = 0; i < 40; i++) d[i] *= i / 40;
  norm(d); return { buf: b, midi, sec };
}
// perfectly looping sustained tone: every partial fits a whole number of cycles into the loop; voices beat slowly against each other
function sustained(ctx, midi, sec, harm, voices = [0, 1, -1]) {
  const b = buf(ctx, sec), d = b.getChannelData(0), base = Math.round(hz(midi) * sec); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  harm.forEach((a, h) => { if (a) for (const v of voices) { const cyc = base * (h + 1) + v * (1 + (h >> 1)), w = TAU * cyc / d.length; if (w > 2.9) continue; const ph = rnd() * TAU, c = 2 * Math.cos(w); let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w); for (let i = 0; i < d.length; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * a; } } });
  norm(d); return { buf: b, midi, sec, loop: true, trueMidi: 69 + 12 * Math.log2(base / sec / 440) };
}
function drum(ctx, sec, f0, f1, sweep, noise, noiseT, decay, hp = false) {
  const b = buf(ctx, sec), d = b.getChannelData(0); let ph = 0, last = 0;
  for (let i = 0; i < d.length; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / sweep)) / SR; let n = Math.random() * 2 - 1; const raw = n; if (hp) n = (raw - last) * 0.5; last = raw; d[i] = Math.sin(ph) * Math.exp(-t / decay) * (f0 ? 1 : 0) + n * noise * Math.exp(-t / noiseT); }
  norm(d); return { buf: b, midi: 60, sec };
}
const saw = (n, tilt) => Array.from({ length: n }, (_, i) => 1 / (i + 1) ** tilt);
const DEFS = {
  // hand bell tuned for melody: strong prime, twelfth, slow beating; upper partials die fast so stacks stay sweet
  bell: c => [62, 74, 86].map(m => struck(c, m, 3.2, [[1, 1, 3.4, 0.9], [2, .34, 1.9, 1.3], [3, .30, 1.3], [4.18, .12, .55], [5.43, .08, .3], [6.8, .05, .16], [.5, .16, 2.6]], { noise: .12, noiseT: .003 })),
  lowbell: c => [struck(c, 38, 6, [[1, .9, 7, .5], [2, 1, 6, .7], [2.4, .5, 4.5, .6], [3, .5, 3.6], [4, .55, 3, .9], [5.02, .25, 1.6], [6.7, .14, .9], [8.1, .08, .5]], { noise: .15, noiseT: .006 })],
  marimba: c => [50, 62, 74].map(m => struck(c, m, 1.1, [[1, 1, 1.1], [3.98, .28, .22], [9.6, .1, .06]], { noise: .1, noiseT: .002 })),
  box: c => [74, 86].map(m => struck(c, m, 2.2, [[1, 1, 2.4], [2.01, .12, 1.2], [5.9, .16, .35], [9.1, .05, .1]], { noise: .05, noiseT: .001 })),
  piano: c => [50, 62, 74].map(m => struck(c, m, 3, [[1, 1, 3.4, .5], [2.003, .45, 2.4, .6], [3.01, .22, 1.6], [4.03, .12, 1], [5.06, .06, .6]], { attack: .004, noise: .02, noiseT: .004 })),
  harp: c => [52, 64, 76].map(m => pluck(c, m, 2.2, .45, .997)),
  bouz: c => [50, 62].map(m => pluck(c, m, 1.4, .85, .994)),
  bass: c => [pluck(c, 38, 1.6, .22, .996)],
  pad: c => [50, 62, 74].map(m => sustained(c, m, 3, saw(9, 1.7))),
  strings: c => [48, 60, 72].map(m => sustained(c, m, 2.5, saw(14, 1.15))),
  reed: c => [57, 69].map(m => sustained(c, m, 2, [1, .55, .7, .3, .42, .16, .22, .1, .1], [0, 1])),
  organ: c => [45, 57, 69].map(m => sustained(c, m, 2.5, [1, .7, .35, .5, 0, .2, 0, .25, 0, 0, 0, .08], [0, .5].map(Math.round))),
  brass: c => [38, 50].map(m => sustained(c, m, 2, saw(16, .85), [0, 1])),
  taiko: c => [drum(c, 1.1, 120, 52, .05, .35, .012, .28)],
  tom: c => [drum(c, .5, 210, 105, .04, .25, .008, .13)],
  shaker: c => [drum(c, .14, 0, 0, 1, 1, .028, 1, true)],
  rim: c => [struck(c, 88, .12, [[1, 1, .09], [2.7, .7, .05]], { noise: .5, noiseT: .004 })],
  anvil: c => [struck(c, 81, .9, [[1, 1, .7], [1.49, .8, .5], [2.63, .6, .3], [4.1, .4, .15]], { noise: .4, noiseT: .004 })],
};
export function createBank(ctx) {
  const cache = {}, zone = (z, m) => z.reduce((a, b) => Math.abs(b.midi - m) < Math.abs(a.midi - m) ? b : a);
  return {
    get: n => cache[n] ??= DEFS[n](ctx),
    async preload(names) { for (const n of names) if (!cache[n]) { cache[n] = DEFS[n](ctx); await new Promise(r => setTimeout(r)); } },
    // play a pitched note into dest. dur matters only for sustained instruments
    note(name, midi, t, { gain = 1, dur = 0.5, dest, attack, release, cents = 0, damp = false } = {}) {
      const z = zone(this.get(name), midi), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = z.buf; s.playbackRate.value = 2 ** ((midi - (z.trueMidi ?? z.midi) + cents / 100) / 12); s.connect(g); g.connect(dest);
      if (z.loop) { const a = attack ?? .08, r = release ?? .25; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + a); g.gain.setValueAtTime(gain, Math.max(t + a, t + dur)); g.gain.linearRampToValueAtTime(0, Math.max(t + a, t + dur) + r); s.start(t, Math.random() * z.sec); s.stop(Math.max(t + a, t + dur) + r + .02); }
      else { g.gain.setValueAtTime(gain, t); s.start(t); if (damp) { g.gain.setTargetAtTime(0, t + dur, .05); s.stop(t + dur + .3); } }
      return { s, g };
    },
  };
}
