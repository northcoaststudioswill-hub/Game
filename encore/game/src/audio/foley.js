// The weight in a break (Dov): the bull's own body in every hit, and every piece that lands, computed in the browser when the sound starts.
// A piece is played from what it is made of and how big it is: a large shard rings low, a sliver high, wood knocks, stone thuds, tin sings.
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
// f: lowest tone of a piece 20 cm across, k: how fast the tone climbs as it gets smaller, d: ring in s, m: partials, n: noise of the touch, lp: its colour, hop: chance to hop on
const M = {
  china: { f: 1900, k: .85, d: .15, m: [1, 1.71, 2.63, 3.9], n: .5, lp: .75, hop: .85 }, glass: { f: 3100, k: .7, d: .2, m: [1, 1.52, 2.31, 2.9], n: .45, lp: .95, hop: .8 }, doll: { f: 1500, k: .8, d: .085, m: [1, 1.83, 2.9], n: .55, lp: .6, hop: .7 },
  terracotta: { f: 560, k: .75, d: .05, m: [1, 1.62, 2.4], n: .8, lp: .3, hop: .6 }, stone: { f: 210, k: .8, d: .055, m: [1, 1.9, 3.1], n: 1, lp: .2, hop: .35 }, wood: { f: 215, k: .7, d: .075, m: [1, 1.58, 2.24, 2.92], n: .6, lp: .25, hop: .55 },
  tin: { f: 840, k: .6, d: .34, m: [1, 1.61, 2.49, 3.6, 5.1], n: .35, lp: .6, hop: .9 }, clock: { f: 640, k: .6, d: .3, m: [1, 1.5, 2.67, 4.2], n: .5, lp: .5, hop: .7 },
};
const SIZE = [.05, .13, .3];                       // half the length of the piece, metres: sliver, shard, slab
export function createFoley(G, ctx, bus, room) {
  const SR = 32000, buf = {}, voices = [], todo = []; let made = 0;
  const mk = (sec, f) => { const n = Math.ceil(sec * SR), b = ctx.createBuffer(1, n, SR), x = b.getChannelData(0); f(x, n); let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(x[i])); const g = .9 / (p || 1), e = Math.min(n, 900); for (let i = 0; i < n; i++) x[i] *= g * Math.min(1, (n - i) / e); return b; };
  const ping = (x, at, f, d, a) => { if (f > SR * .46) return; const s = at * SR | 0, n = Math.min(x.length - s, d * 7 * SR | 0), w = TAU * f / SR, q = Math.exp(-1 / (d * SR)); let e = a; const ph = R(0, TAU) * .1; for (let i = 0; i < n; i++) { x[s + i] += Math.sin(w * i + ph) * e * Math.min(1, i / 14); e *= q; } };
  const tap = (x, at, d, a, lp) => { const s = at * SR | 0, n = Math.min(x.length - s, d * 6 * SR | 0), q = Math.exp(-1 / (d * SR)); let e = a, y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * lp; x[s + i] += y * e; e *= q; } };
  // one piece coming down: the touch, then smaller and quicker hops, until it lies
  function piece(mat, k) {
    const D = M[mat], r = SIZE[k], f0 = Math.min(9000, D.f * (.1 / r) ** D.k) * R(.9, 1.12);
    return mk(Math.min(.75, .12 + D.d * 3 + (D.hop > .6 ? .28 : .16)), x => { let at = 0, a = 1, gap = R(.055, .085) * (1 + k * .5), n = 0; do { for (let i = 0; i < D.m.length; i++) ping(x, at, f0 * D.m[i] * R(.985, 1.015), D.d * R(.7, 1.2) / D.m[i] ** .6, a / D.m[i] ** 1.1); tap(x, at, .0016 + k * .0012, a * D.n * 1.3, D.lp); if (k === 2) ping(x, at, Math.max(95, f0 * .27), .035, a * .8); at += gap; gap *= R(.55, .7); a *= R(.38, .55); } while (++n < 6 && Math.random() < D.hop && at < .4); });
  }
  // the bull in it: a low push you feel, a knock two octaves up that a phone can also play, and the hide
  const thud = k => mk([.22, .4, .75][k], (x, n) => { const f0 = [150, 135, 118][k], f1 = [72, 54, 38][k], d = [.05, .095, .17][k]; let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / (d * .3))) / SR; x[i] = Math.tanh(Math.sin(ph) * 2.6 * Math.exp(-t / d)) * Math.min(1, i / 20); } ping(x, 0, [310, 255, 205][k], .03 + k * .012, .55); ping(x, 0, [470, 390, 330][k], .018 + k * .008, .3); tap(x, 0, .004 + k * .004, 1.1, .16); if (k === 2) for (let i = 0; i < 7; i++) tap(x, .05 + i * R(.02, .06), .012, .25 * (1 - i / 9), .07); });
  // wood and porcelain giving way under strain, for things that crack before they fall
  const creak = () => mk(.5, x => { let at = 0, g = .04; while (at < .42) { ping(x, at, R(300, 420), .012, R(.3, .8)); tap(x, at, .002, .5, .35); at += g; g = Math.max(.008, g * R(.75, 1.05)); } });
  const back = b => { const o = ctx.createBuffer(1, b.length, b.sampleRate), s = b.getChannelData(0), d = o.getChannelData(0); for (let i = 0, n = s.length; i < n; i++) d[i] = s[n - 1 - i]; return o; };
  for (let k = 0; k < 3; k++) todo.push(() => { buf['thud' + k] = [thud(k)]; });
  for (const m of ['china', 'wood', 'glass', 'terracotta', 'tin', 'stone', 'doll', 'clock']) for (let k = 0; k < 3; k++) todo.push(() => { buf[m + k] = [piece(m, k), piece(m, k)]; });
  todo.push(() => { buf.hollow = [0, 1].map(() => mk(.3, x => { const f = R(330, 420); ping(x, 0, f, .05, 1); ping(x, 0, f * 1.55, .035, .6); ping(x, 0, f * .5, .06, .7); tap(x, 0, .002, .8, .4); })); });
  todo.push(() => { buf.creak = [creak(), creak()]; });
  const work = () => { const t = performance.now(); while (todo.length && performance.now() - t < 5) { todo.shift()(); made++; } if (todo.length) setTimeout(work, 12); };
  if (G.TEST) while (todo.length) { todo.shift()(); made++; } else setTimeout(work, 60);
  function play(id, { gain = 1, rate = 1, pan = 0, out = 0, at = 0, max = 14, rev = false } = {}) {
    let bs = buf[id]; if (!bs) return false; if (rev) bs = buf['<' + id] ??= bs.map(back); const t = ctx.currentTime; for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < t) voices.splice(i, 1);
    if (voices.length >= max) { let q = 0; for (let i = 1; i < voices.length; i++) if (voices[i].gain < voices[q].gain) q = i; if (voices[q].gain > gain) return false; const v = voices.splice(q, 1)[0]; v.g.gain.setTargetAtTime(0, t, .008); try { v.s.stop(t + .05); } catch { } }
    const b = bs[Math.random() * bs.length | 0], s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.() || ctx.createGain(); if (p.pan) p.pan.value = pan; s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(p); p.connect(bus[out]); s.start(t + at); voices.push({ s, g, gain, end: t + at + b.duration / rate }); return true;
  }
  // the way home: a mended thing is a note. China a celesta, wood a xylophone, tin and clocks a chime; one sample an octave, tuned by speed
  const NOTE = { celesta: [[1, 1, .42], [4, .2, .12], [10.2, .05, .03]], xylo: [[1, 1, .1], [3, .4, .04], [6.1, .15, .02]], chime: [[1, .8, .6], [2, .45, .42], [2.76, .3, .28], [5.4, .1, .12]] }, VO = { wood: 'xylo', tin: 'chime', clock: 'chime', stone: 'xylo', terracotta: 'xylo' };
  function tuneUp() { for (const v in NOTE) for (let n = 48; n <= 96; n += 12) buf[v + n] ??= [mk(v === 'xylo' ? .5 : 1.5, x => { for (const [h, a, d] of NOTE[v]) ping(x, 0, 440 * 2 ** ((n - 69) / 12) * h, d, a); })]; }
  function note(midi, gain, mat, at, pan) { while (midi > 98) midi -= 12; const v = VO[mat] || 'celesta', b = Math.max(48, Math.min(96, Math.round(midi / 12) * 12)); play(v + b, { gain, rate: 2 ** ((midi - b) / 12), pan, at, max: 40 }); }
  // ---- pieces: many land in one picture; the two that matter most are heard, a hair apart, so it is a patter and not a rattle
  let heap = [], busy = 0;
  return {
    get count() { return voices.length; }, get made() { return made; }, play, tuneUp, note, kinds: M, buf,
    land(e, near, pan, out) { const D = M[e.mat] ? e.mat : 'china', r = e.r || .1, k = r < .085 ? 0 : r < .2 ? 1 : 2, w = near * (.25 + k * .3 + Math.min(.3, (e.v || 3) * .04)); heap.push({ id: D + k, w, r, k, pan, out, back: !!e.back }); },
    tick(real) { busy = Math.max(0, busy - real * 9); if (!heap.length) return; heap.sort((a, b) => b.w - a.w); const n = Math.min(heap.length, 2); for (let i = 0; i < n; i++) { const h = heap[i]; busy += 1; play(h.id, { gain: h.w * .4 / (1 + busy * .07), rate: Math.min(1.5, Math.max(.7, (SIZE[h.k] / h.r) ** .4)) * R(.94, 1.06), pan: h.pan, out: h.out, at: i ? R(.004, .015) : 0, rev: h.back }); } heap.length = 0; },
  };
}
// the great hall answers: two thousand square metres of parquet and glass, five storeys high
export function hallImpulse(ctx, sec = 1.5) {
  const SR = ctx.sampleRate, n = sec * SR | 0, b = ctx.createBuffer(2, n, SR);
  for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; if (t > .018) { y += (Math.random() * 2 - 1 - y) * Math.max(.05, .55 - t * .55); x[i] = y * Math.exp(-t * 4.4) * Math.min(1, (t - .018) / .03); } } for (const [t, a] of [[.019, .5], [.031, -.42], [.047, .36], [.071, -.26], [.103, .2]]) x[(t + c * .0037) * SR | 0] += a * 1.6; }
  return b;
}
