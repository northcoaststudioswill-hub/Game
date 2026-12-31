// THE FIRST TOWN, EVERYTHING ONE HEARS (Finn). All in code, no files, nothing of 1.0's places is touched.
//   TRACK, playTown: one piece in 6/8, D major, 60 beats a minute: one beat is one second, because the tower clock belongs to it. It begins with few voices and gains one with every level cleared (G.town.k(id) 0..1). Until the clock goes it has no beat at all.
//   createTownSound(G, A): water, market, wind, the well, the clock, Nod's bells, people's voices, finds, the evening song.
import plan from '../town/plan.js';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a)), mix = (a, b, k) => a + (b - a) * k, hz = m => 440 * 2 ** ((m - 69) / 12);
const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
const line = s => { let t = 0; const out = []; for (const w of s.split(/\s+/)) { if (!w || w === '|') continue; const [n, d] = w.split(':'); if (n !== '-') out.push([t, +d, midi(n)]); t += +d; } return out; };
const CH = { '': [0, 4, 7], m: [0, 3, 7], s: [0, 5, 7], m7: [0, 3, 10], M9: [0, 4, 14] }, chords = s => s.split(/[ |]+/).map(c => { const m = /^([A-G]#?)(\w*)$/.exec(c); return { r: midi(m[1] + '2'), iv: CH[m[2]] }; }), tone = (c, i) => c.r + c.iv[((i % 3) + 3) % 3] + 12 * Math.floor(i / 3);

// ---- the piece: four parts of sixteen bars. A the tune, B the answer, C only the place itself (nobody plays a tune), A again with another hand. Two minutes and eight seconds, and never twice the same way
const A = { ch: chords('D Bm7 G As | D F#m G A | D Bm7 Em7 A | G A D D'), mel: line('A4:4 D5:2 E5:2 F#5:4 | E5:4 D5:2 B4:6 | D5:4 E5:2 B4:4 A4:2 | A4:12 | A4:4 D5:2 E5:2 F#5:4 | A5:4 F#5:2 C#5:6 | B4:4 D5:2 G5:4 F#5:2 | E5:12 | F#5:4 E5:2 D5:4 A4:2 | B4:6 D5:6 | E5:4 G5:2 F#5:4 E5:2 | E5:8 C#5:4 | B4:4 D5:2 G5:6 | E5:4 C#5:2 A4:6 | D5:12 | -:12'),
  low: line('F#4:12 | F#4:12 | G4:12 | E4:12 | F#4:12 | A4:12 | B4:12 | A4:12 | A4:12 | B4:12 | G4:12 | E4:12 | G4:12 | E4:12 | F#4:12 | -:12') };
const B = { ch: chords('G D Em7 Bm | G D A A | G F#m Bm Bm7 | Em7 G As A'), mel: line('B5:6 A5:2 G5:4 | F#5:8 D5:4 | G5:4 F#5:2 E5:6 | D5:12 | B4:4 D5:2 G5:4 A5:2 | F#5:6 D5:6 | E5:12 | -:12 | B5:4 A5:2 G5:6 | A5:4 F#5:2 C#5:6 | D5:6 F#5:6 | D5:12 | G5:4 F#5:2 E5:6 | D5:4 B4:2 D5:6 | E5:12 | -:12'),
  low: line('B4:12 | A4:12 | G4:12 | F#4:12 | G4:12 | F#4:12 | E4:12 | C#4:12 | G4:12 | A4:12 | B4:12 | A4:12 | G4:12 | B4:12 | D5:12 | C#5:12') };
const C = { ch: chords('DM9 GM9 DM9 GM9 | Bm7 GM9 Em7 A | DM9 GM9 DM9 GM9 | Bm7 Em7 GM9 As'), mel: [], low: [] };
export const FORM = [A, B, C, A], STEPS = 12, BPM = 60, SEC = 60 / BPM / 6, BARS = 64;
// who brings what. lead = the hand that may take the tune once it has come home, [instrument, gain, octave]
export const VOICES = { base: { lead: ['box', .20, 12] }, rigging: { lead: ['bouz', .20, 0] }, scales: { lead: ['marimba', .30, 0] }, lock: { lead: ['piano', .19, 0] }, clock: { lead: ['bell', .11, 0] }, sleepers: { lead: ['reed', .075, 0] } }, KEYS = ['rigging', 'scales', 'lock', 'clock', 'sleepers'];
export const TRACK = { vol: 1.9, bpm: BPM, steps: STEPS, root: 62, scale: 'major', layers: ['pad', 'harp', 'box', 'bouz', 'marimba', 'piano', 'bell', 'reed', 'strings', 'bass', 'rim', 'tom', 'lowbell'].map(inst => ({ inst, at: 0 })) };
const PAN = { pad: 0, harp: -.35, box: .2, bouz: .38, marimba: -.45, piano: -.12, bell: .1, reed: .15, strings: -.05, bass: 0, rim: .25, tom: -.2, lowbell: 0 };
export function playTown(ctx, bank, dest, t0 = ctx.currentTime + .12, { k = () => 0, hour = () => .28, seed = 5 } = {}) {
  let s = seed * 7919 % 2147483647; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, G = {}, on = {}, pan = {};
  for (const id of ['base', ...KEYS]) { G[id] = ctx.createGain(); G[id].gain.value = id === 'base' ? 1 : k(id); G[id].connect(dest); }
  const out = (id, inst) => pan[id + inst] ??= (() => { const p = ctx.createStereoPanner(); p.pan.value = PAN[inst] || 0; p.connect(G[id]); return p; })();
  let step = 0, live = true, lead = 'base', rest = new Set(), fresh = null, leads = [], harpWay = 0, last = null, n0 = null;
  const note = (id, inst, m, t, o) => bank.note(inst, m, t + rnd() * .009, { ...o, gain: o.gain * (.9 + rnd() * .2), dest: out(id, inst) }), ev = () => cl((hour() - .58) / .28);
  function part(p, round) {   // a new part begins: whose tune, where does he leave a phrase out, which way does the harp go
    const home = ['base', ...KEYS.filter(d => k(d) > .5)]; if (fresh) { lead = fresh; fresh = null; } else { const c = home.filter(d => d !== last); lead = c.length ? c[rnd() * c.length | 0] : home[0]; } last = lead; leads.push(lead); rest = new Set(); if (round || p) for (let q = 1; q < 4; q++) if (rnd() < .26) rest.add(q); harpWay = rnd() * 3 | 0;
  }
  function at(step, t) {
    const bar = Math.floor(step / STEPS) % BARS, p = bar >> 4, b = bar & 15, i = step % STEPS, F = FORM[p], ch = F.ch[b], e = ev(), pos = b * STEPS + i, round = Math.floor(step / STEPS / BARS); if (pos === 0) part(p, round);
    // the place itself, always: a breath and a harp that goes round slowly
    if (i === 0) for (const v of [0, 1, 2]) note('base', 'pad', tone(ch, v) + 12, t, { gain: .085 + .02 * e, dur: STEPS * SEC - .15, attack: .5, release: .7 });
    if (i % 2 === 0 && !(p === 2 && b % 4 === 3 && i > 5)) { const q = [[0, 1, 2, 3, 4, 3], [0, 2, 1, 3, 2, 4], [0, 3, 2, 4, 3, 1]][harpWay][i / 2]; note('base', 'harp', tone(ch, q) + 24, t, { gain: (i ? .085 : .12) * (1 - .25 * e), dur: 1.1, damp: true }); }
    // the tune: whoever has it
    const V = VOICES[lead].lead, silent = !F.mel.length || rest.has(b >> 2); if (!silent) for (const [a, d, m] of F.mel) if (a === pos) { const o = e > .5 && V[2] ? V[2] - 12 : V[2]; note(lead, V[0], m + o, t, { gain: V[1] * (i ? .9 : 1), dur: d * SEC * .94, attack: .05, release: .22 }); if (lead === 'scales' && d >= 6) for (let r = 2; r < d; r += 2) note(lead, 'marimba', m + o, t + r * SEC, { gain: V[1] * .42 * (1 - r / d * .5) }); }
    if (k('rigging') > .01 && lead !== 'rigging' && (i === 4 || i === 10 || (i === 6 && b % 2))) for (const v of i === 6 ? [0] : [1, 2]) note('rigging', 'bouz', tone(ch, v) + 24, t + (v - 1) * .018, { gain: .075, dur: .5, damp: true });
    if (k('scales') > .01 && lead !== 'scales' && p !== 2 && i % 2 === 0) { const q = [0, 2, 4, 2, 3, 2][i / 2]; note('scales', 'marimba', tone(ch, q) + 24, t, { gain: (i % 6 ? .10 : .15) * (1 - .6 * e) }); }
    if (k('lock') > .01) { if (i === 0 || i === 8 && b % 2 === 0 || i === 10 && b % 4 === 3) note('lock', 'bass', ch.r > 45 ? ch.r - 12 : ch.r, t, { gain: i ? .20 : .34, dur: i ? .5 : 1.3, damp: true }); if (p === 2 && i % 6 === 0) note('lock', 'piano', tone(ch, i ? 2 : 4) + 24, t, { gain: .07 }); }
    // the clock: tick and tock, once a second; in the third part one hears it almost alone
    if (k('clock') > .01 && i % 6 === 0) { note('clock', 'rim', i ? 81 : 86, t, { gain: (i ? .055 : .075) * (1 - .45 * e) }); if (p !== 2 && e < .6 && i === 0 && b % 2 === 0) note('clock', 'tom', 57, t, { gain: .06 }); if (b === 0 && i === 0) note('clock', 'bell', p === 3 ? 74 : 69, t, { gain: .06 }); }
    if (k('sleepers') > .01) for (const [a, d, m] of F.low) if (a === pos && !(lead === 'sleepers' && !silent)) note('sleepers', 'strings', m, t, { gain: .062 + .015 * e, dur: d * SEC * .97, attack: .45, release: .6 });
  }
  return { id: 'town', beat: SEC * 6, loopSec: BARS * STEPS * SEC, leads, get live() { return live; }, get step() { return step; }, get t0() { return t0; }, newVoice(id) { fresh = id; },
    mix(now = ctx.currentTime) { for (const id of KEYS) { const g = k(id); if (Math.abs(g - (on[id] ?? -1)) > .004) { on[id] = g; G[id].gain.setTargetAtTime(g ** 1.5, now, .12); } } const q = 1 - .24 * ev(); if (Math.abs(q - (n0 ?? -1)) > .01) { n0 = q; for (const x of ['base']) G[x].gain.setTargetAtTime(q, now, 1.5); } },
    pump(ahead = .25) { this.mix(); while (live && t0 + step * SEC < ctx.currentTime + ahead) { const t = t0 + step * SEC; if (t > ctx.currentTime - .02) at(step, Math.max(t, ctx.currentTime)); step++; } }, intensity() { }, stop() { live = false; },
  };
}

// ---- THE EVENING SONG: the title's own first five notes, then a leap, then the note that leans on the great bell. Every gong knows its own note, so the order is his and the pace is his
export const SONG = [69, 74, 76, 78, 76, 81, 85], SONG_END = 86;
// ---- the seven, each by figure. f = how high, len = seconds a syllable, m = the size of the mouth (1 = grown up), way = where it goes in a sentence, air = breath
export const VOICE = {
  pim: { v: .6, f: 415, len: .095, m: 1.42, way: 1.10, air: .05, vow: 'iaie', wild: .22, type: 'triangle' }, bru: { f: 205, len: .16, m: 1.02, way: .94, air: .06, vow: 'aoau', wild: .10 }, odd: { v: 1.25, f: 168, len: .10, m: 1.0, way: 1.16, air: .12, vow: 'eieo', wild: .20 },
  marl: { f: 138, len: .20, m: .92, way: .90, air: .08, vow: 'oaoa', wild: .05 }, quill: { v: .9, f: 268, len: .085, m: 1.16, way: 1.04, air: .10, vow: 'eiee', wild: .14, type: 'square' }, nod: { f: 88, len: .29, m: .82, way: .93, air: .05, vow: 'ouou', wild: .04 },
  hermit: { f: 66, len: .25, m: .66, way: .88, air: .22, vow: 'ooau', wild: .07, rattle: 23 }, small: { v: .8, f: 560, len: .07, m: 1.7, way: 1.05, air: .06, vow: 'iiei', wild: .2, type: 'triangle' } };
const VOW = { a: [760, 1250], o: [470, 860], e: [470, 1850], u: [330, 760], i: [310, 2250] };
export const syllables = l => Math.min(5, Math.max(3, Math.round(String(l || '').split(/\s+/).filter(Boolean).length * .55)));

export default function createTownSound(G, A) {
  const P = plan, log = [], mark = n => { log.push([+(G.time?.t || 0).toFixed(2), n]); if (log.length > 400) log.shift(); }; let E = null, N = null, on = false, tr = null, bellAt = -1, bellT = -9, well = 1, stuck = 3, songT = -99, song = [], sung = false, murmurOn = null, quarter = 150, T = 0;
  const live = () => E && E.ctx.state === 'running', here = () => G.game?.levelId === 'town', town = () => G.town;
  // where a thing is heard: side and nearness. r0 = full until there, r1 = gone from there on
  const at = (p, r0 = 6, r1 = 40) => { const c = G.camera, e = c.matrixWorld.elements, H = G.player?.pos || c.position, dx = p[0] - e[12], dy = p[1] - e[13], dz = p[2] - e[14], d = Math.hypot(p[0] - H.x, p[1] - H.y, p[2] - H.z), l = Math.hypot(dx, dy, dz) || 1; return { pan: cl((dx * e[0] + dy * e[1] + dz * e[2]) / l, -.85, .85), g: cl(1 - (d - r0) / (r1 - r0)) ** 1.5, d }; };
  // one voice: a throat and a mouth, syllable by syllable
  function speak(id, l, { g = 1, when = 0, n = syllables(l), pan = 0, wet = .25, dest } = {}) {
    if (!live()) return 0; const V = VOICE[id] || VOICE.bru, ctx = E.ctx, ask = /\?\s*$/.test(l || ''), loud = /!/.test(l || ''), to = dest || E.out3d(pan, wet); let t = ctx.currentTime + .02 + when, h = 0; for (const c of String(l || id)) h = h * 31 + c.charCodeAt(0) | 0; const r = () => ((h = h * 1103515245 + 12345 | 0) >>> 16 & 1023) / 1023;
    for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0, last = i === n - 1, d = V.len * (last ? 1.5 : .85 + r() * .4), f = V.f * V.way ** (k * 2 - 1) * (1 + (r() - .5) * 2 * V.wild) * (last ? ask ? 1.38 : .86 : 1), F = VOW[V.vow[(i + (h >>> 7 & 3)) % V.vow.length]], o = ctx.createOscillator(), e = ctx.createGain(); o.type = V.type || 'sawtooth'; o.frequency.setValueAtTime(f * (last && ask ? .8 : 1.05), t); o.frequency.linearRampToValueAtTime(f, t + d * .6);
      const peak = .42 * (V.v ?? 1) * g * (loud ? 1.25 : 1) * (i ? .85 + r() * .2 : 1); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(peak, t + Math.min(.03, d * .25)); e.gain.setTargetAtTime(peak * .75, t + d * .3, d * .3); e.gain.setTargetAtTime(0, t + d * .8, d * .12);
      F.forEach((c, q) => { const b = ctx.createBiquadFilter(), v = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q ? 7 : 4.5; b.frequency.setValueAtTime(c * V.m * .85, t); b.frequency.linearRampToValueAtTime(c * V.m, t + d * .35); v.gain.value = q ? 1.5 : 2.4; o.connect(b); b.connect(v); v.connect(e); }); if (V.type === 'triangle' || V.f < 100) { const v = ctx.createGain(); v.gain.value = .55; o.connect(v); v.connect(e); }
      if (V.rattle) { const lf = ctx.createOscillator(), lg = ctx.createGain(); lf.type = 'square'; lf.frequency.value = V.rattle; lg.gain.value = peak * .4; lf.connect(lg); lg.connect(e.gain); lf.start(t); lf.stop(t + d * .8); }
      e.connect(to); o.start(t); o.stop(t + d * 1.7 + .05); if (!dest && r() < .75) E.hiss(1800 * V.m, 1200 * V.m, .035, { gain: V.air * g, pan, at: t - ctx.currentTime }); t += d + (r() < .2 ? .06 : .012); }
    return t - ctx.currentTime; }
  // the loops that belong to the place. Built when he comes, gone when he goes
  function open() {
    const ctx = E.ctx, g = () => { const x = ctx.createGain(); x.gain.value = 0; x.connect(E.sfxLP); return x; }, pan = d => { const p = ctx.createStereoPanner(); p.connect(d); return p; }, f = (type, hz, q = .7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = hz; x.Q.value = q; return x; }; E.noise || E.hiss(400, 400, .01, { gain: 0 }); const src = [], loop = rate => { const s = ctx.createBufferSource(); s.buffer = E.noise; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random()); src.push(s); return s; };
    N = { src }; N.sea = g(); N.seaP = pan(N.sea); N.sl = f('lowpass', 420, .6); loop(.5).connect(N.sl); N.sl.connect(N.seaP); N.lap = g(); N.lapP = pan(N.lap); N.lf = f('bandpass', 900, 1.1); loop(.8).connect(N.lf); N.lf.connect(N.lapP); N.run = g(); N.runP = pan(N.run); const rf = f('bandpass', 1300, .5), r2 = f('highpass', 500); loop(1.1).connect(rf); rf.connect(r2); r2.connect(N.runP); N.wind = g(); N.wf = f('bandpass', 420, 1.6); loop(.6).connect(N.wf); N.wf.connect(N.wind); N.crowd = g(); N.crowdP = pan(N.crowd); N.cf = f('lowpass', 1100, .5); N.cf.connect(N.crowdP); N.hole = g(); N.hf = f('bandpass', 130, 4); loop(.4).connect(N.hf); N.hf.connect(N.hole);
  }
  function close() { if (!N) return; const n = N; N = null; for (const k of ['sea', 'lap', 'run', 'wind', 'crowd', 'hole']) n[k].gain.setTargetAtTime(0, E.ctx.currentTime, .2); setTimeout(() => { for (const s of n.src) try { s.stop(); } catch { } }, 1200); }
  const box = (m, g, a = 0, pan = 0, inst = 'box') => E.ring(m, { inst, gain: g, at: a, pan, max: 12 });
  const deep = (m, g, a = 0, pan = 0, inst = 'lowbell') => E.bank.note(inst, m, E.ctx.currentTime + a, { gain: g, dest: E.out3d(pan, .9) });   // the engine lets only a few bells ring at once and silences the oldest; the great one must never be that one
  const S = {
    log, speak, get nodes() { return N; }, get track() { return tr; }, set track(v) { tr = v; }, engine(e) { E = e; }, music: (ctx, bank, dest, t0) => tr = playTown(ctx, bank, dest, t0, { k: id => town()?.k?.(id) ?? 0, hour: () => town()?.hour ?? .28, seed: 1 + (Date.now() / 1000 | 0) % 997 }),
    // a gong of the evening song? then it has its own note, whatever the chain says. true = it is done here
    ring(p) { if (!here() || !p) return false; const i = P.SONG.findIndex(s => Math.hypot(s.pos[0] - p.x, s.pos[1] - p.y, s.pos[2] - p.z) < 2.6); if (i < 0) return false; if (!live()) return true;
      song = T - songT < 25 && !song.includes(i) ? [...song, i] : [i]; songT = T; mark('song ' + (i + 1)); const w = at(P.SONG[i].pos, 20, 90), inOrder = song.every((q, j) => q === j), depth = inOrder ? song.length : 1; E.ring(SONG[i], { gain: .5, pan: w.pan }); box(SONG[i] + 12, .16, .02, w.pan); if (depth > 1) [[62], [62, 66], [62, 69], [59, 66], [55, 62], [57, 64], [57, 61, 64]][i].forEach((m, q) => E.bank.note('strings', m, E.ctx.currentTime + .03, { gain: .05 + .006 * depth, dur: 1.5, attack: .3, release: 1.4, dest: E.out3d((q - 1) * .3, .6) })); E.base = Math.max(.22, 1 - .13 * song.length); E.duck(0, .3); return true; },
    end() { if (sung || !live()) return; sung = true; mark('song, the end'); const c = E.ctx.currentTime; deep(38, .85, .1); deep(SONG_END, .42, .1, 0, 'bell'); deep(62, .42, .1, 0, 'bell'); [50, 57, 62, 66, 69].forEach((m, i) => E.bank.note('strings', m, c + .15, { gain: .075, dur: 5, attack: .8, release: 3, dest: E.out3d((i - 2) * .25, .7) })); [0, 2, 4, 5, 4, 7, 9, 12].forEach((d, i) => box(E.degree(d) + 12, .15, 1.6 + i * .21, i % 2 ? .5 : -.5)); [3.4, 5.1, 7].forEach((a, i) => deep(38, .34 - i * .09, a)); setTimeout(() => { E.base = 1; E.duck(0, 2); sung = false; song = []; }, 8500); },
    stroke(g = 1) { if (!live()) return; const w = at(P.CHURCH.clock.pos, 25, 190), v = Math.max(.22, w.g); mark('strike'); deep(50, .42 * v * g, 0, w.pan * .7); deep(62, .16 * v * g, 0, w.pan * .7, 'bell'); },
    frame(dt, real = dt) {
      if (!E || !live()) return; if (!here()) { if (on) { on = false; close(); E.base = 1; } return; } if (!on) { on = true; open(); song = []; stuck = 3; quarter = 150; } T += real; const t = E.ctx.currentTime, set = (p, v, c = .15) => p.setTargetAtTime(v, t, c), H = G.player.pos, W = town(), still = G.game.state === 'paused' ? .35 : 1, k = id => W?.k?.(id) ?? 0, ev = cl(((W?.hour ?? .28) - .58) / .28), sway = Math.sin(T * .72) * .5 + .5, sway2 = Math.sin(T * .41 + 2) * .5 + .5;
      // THE HARBOUR: the sea come home. Broad and low from everywhere below, small slaps at the quay
      const hx = cl(H.x, -60, 60), sea = at([hx, 0, Math.max(H.z, 62)], 10, 95), quay = at([hx, 1, Math.max(H.z, 60)], 4, 30); set(N.sea.gain, still * sea.g * (.26 + .16 * sway)); set(N.sl.frequency, 300 + 260 * sway * sea.g); set(N.seaP.pan, sea.pan * .6); set(N.lap.gain, still * quay.g * (.03 + .20 * sway2 ** 5)); set(N.lf.frequency, 700 + 700 * sway2); set(N.lapP.pan, quay.pan * .7);
      // THE CANAL: a thread of water, and once the lock-keeper is home it runs
      const cz = cl(H.z, P.CANAL.z0, P.CANAL.z1), can = at([19.5, 0, cz], 3, 24); set(N.run.gain, still * can.g * mix(.012, .06, k('lock'))); set(N.runP.pan, can.pan * .8);
      // THE WIND, up on the roofs
      const up = cl((H.y - P.ground(H.x, H.z) - 4) / 9), high = cl((H.y - 20) / 25), v = Math.hypot(G.player.vel.x, G.player.vel.y, G.player.vel.z); set(N.wind.gain, still * (.34 * up * (.6 + .4 * sway2) + .30 * high + .12 * cl((v - 14) / 16))); set(N.wf.frequency, 340 + 260 * sway * up + 340 * high + 10 * v);
      // THE MARKET: nobody one could understand. The more are home again, the more there are
      const hall = at([P.HALL.x, P.HALL.y + 1.5, P.HALL.z], 7, 42); set(N.crowd.gain, still * hall.g * (1 - .75 * ev)); set(N.crowdP.pan, hall.pan * .8); if (hall.g > .02 && (murmurOn ??= .1, (murmurOn -= real) <= 0)) { murmurOn = mix(1.15, .34, (W?.n ?? 0) / 5) * (.5 + Math.random()); const who = ['bru', 'marl', 'odd', 'quill', 'nod', 'bru', 'pim'][Math.random() * 7 | 0]; speak(who, Math.random() < .3 ? '?' : 'x' + (Math.random() * 1e6 | 0), { g: .24 + Math.random() * .16, n: 2 + (Math.random() * 4 | 0), dest: N.cf }); }
      // THE WELL breathes, and something drips a long way down
      const wl = at([P.CISTERN.well[0], 6, P.CISTERN.well[1]], 2, 11); set(N.hole.gain, still * wl.g * (.22 + .3 * sway)); if ((well -= real) <= 0) { well = 1.1 + Math.random() * 2.4; if (wl.g > .05 || H.y < 4 && Math.abs(H.x) < 14 && H.z > -8 && H.z < 14) { mark('drip'); E.tone(1150 + Math.random() * 500, 1900, .05, { gain: .07 * Math.max(wl.g, .6), pan: wl.pan, wet: 1.4 }); } }
      // THE CLOCK that stands still: it wants to, every few seconds, and falls back. Afterwards it goes, and strikes
      if (k('clock') < .5) { if ((stuck -= real) <= 0) { stuck = 7 + Math.random() * 5; const w = at(P.CHURCH.clock.pos, 14, 55); if (w.g > .03) { mark('the clock tries'); const g = w.g; [0, .16].forEach((a, i) => E.ring(76 + i * 3, { inst: 'rim', gain: .30 * g, at: a, pan: w.pan })); E.tone(190, 260, .5, { type: 'sawtooth', gain: .03 * g, at: .3, attack: .2, pan: w.pan, wet: .5 }); E.ring(62, { inst: 'rim', gain: .42 * g, at: .95, pan: w.pan }); E.tone(150, 92, .22, { type: 'triangle', gain: .10 * g, at: .95, pan: w.pan, wet: .6 }); } } }
      else if ((quarter -= real) <= 0) { quarter = 180; S.stroke(.8); }
      // NOD'S ROW: he runs along it, they answer one after the other
      const B = W?.bells; if (B?.length && v > 1.2) { let i = -1, m = 1.6; for (let q = 0; q < B.length; q++) { const b = B[q], d = Math.hypot(b.x - H.x, b.z - H.z); if (d < m && Math.abs(b.y - H.y) < 3.2) { m = d; i = q; } } if (i >= 0 && (i !== bellAt || T - bellT > 2.5)) { const b = B[i]; mark('nod ' + i); box(E.degree(i) + 12, .22 + .1 * cl(v / 14), 0, at([b.x, b.y, b.z], 3, 20).pan); box(E.degree(i) + 24, .05, .01); G.events.emit('town:bell', { i, n: B.length }); } if (i >= 0) { bellAt = i; bellT = T; } }
    },
  };
  const ev = (n, f) => G.events.on(n, e => { if (here() && live()) f(e || {}); }), pos = id => P.PEOPLE.find(p => p.id === id)?.pos;
  const heard = {}, says = e => { if (T - (heard[e.id] ?? -9) < .6) return; heard[e.id] = T; e = { ...e, line: e.line ?? (e.lines || []).join(' ') }; const p = e.pos ? [e.pos.x ?? e.pos[0], e.pos.y ?? e.pos[1], e.pos.z ?? e.pos[2]] : pos(e.id), w = p ? at(p, 7, 34) : { pan: 0, g: 1 }; mark('say ' + e.id); if (w.g > .02) { const d = speak(e.id, e.line, { g: w.g, pan: w.pan }); E.duck(.4 * w.g, d); } }; ev('town:say', says); ev('town:talk', says);   // Bo's word is 'talk'
  ev('town:find', e => { mark('find ' + e.kind); if (e.id === 'song') { setTimeout(() => S.end(), 900); return; }
    if (e.kind === 'letter') { for (let i = 0; i < 7; i++) E.hiss(2600 + Math.random() * 3800, 1800 + Math.random() * 1500, .03 + Math.random() * .05, { gain: .10 + Math.random() * .10, at: i * .045 + Math.random() * .03, pan: Math.random() * .4 - .2, wet: .1 }); [0, 2, 4].forEach((d, i) => box(E.degree(d) + 12, .2, .42 + i * .11)); }
    else if (e.kind === 'small') { [0, .11, .2, .3, .38].forEach((a, i) => speak('small', 'hi' + i, { n: 1, when: a, g: .6 - i * .07, pan: .25 - i * .1 })); box(E.degree(5) + 12, .16, .62); box(E.degree(7) + 12, .16, .74); } else { box(E.degree(2) + 12, .2); box(E.degree(4) + 12, .2, .1); }
    if (e.of && e.n >= e.of) [0, 2, 4, 5, 7].forEach((d, i) => box(E.degree(d) + 12, .22, .9 + i * .08, (i - 2) * .3)); });
  // Kit: the street breaks the song off. Two notes that sink, no scolding, and the music comes back
  ev('town:unsung', () => { if (!song.length) return; mark('unsung'); song = []; E.ring(69, { gain: .2 }); E.ring(66, { gain: .17, at: .22 }); E.base = 1; E.duck(0, 1); });
  const P3 = e => e.pos ? [e.pos.x, e.pos.y, e.pos.z] : null;
  ev('town:giggle', e => { const w = at(P3(e), 3, 17); if (w.g < .03) return; mark('giggle'); [0, .12, .21].forEach((a, i) => speak('small', 'h' + e.n + i, { n: 1, when: a, g: (.42 - i * .08) * w.g, pan: w.pan })); });
  // water (Otto): wading, swimming, a drop in the cistern, the canal that comes home
  let wadeT = -9; ev('town:wade', e => { if (T - wadeT < .16) return; wadeT = T; A.sfx('splash', { gain: .22 + Math.random() * .08, rate: 1.25 + Math.random() * .3 }); }); ev('town:swim', e => { mark('swim ' + e.on); A.sfx('splash', { gain: e.on ? .8 : .45, rate: e.on ? .9 : 1.2 }); });
  ev('town:drip', e => { const w = at(P3(e), 2, 16); if (w.g > .03) { mark('drip'); E.tone(1050 + Math.random() * 600, 1900, .05, { gain: .09 * w.g, pan: w.pan, wet: 1.4 }); } });
  ev('town:canal', e => { mark('the canal comes'); E.hiss(300, 1500, 6, { gain: .30, attack: 2.2, q: .5, wet: .5 }); E.tone(62, 98, 5, { gain: .22, attack: 2, wet: .4 }); });
  // A DOOR: behind each of them plays the one instrument the town still lacks, four notes that ask. Going through: it opens and draws him in. Shut: a knock, and the same notes from behind the wood
  const behind = (id, g, a = 0, wet = 1.2) => { const V = VOICES[id]?.lead || VOICES.base.lead; [[0, 69], [.34, 74], [.5, 76], [.67, 78]].forEach(([q, m]) => E.bank.note(V[0], m + V[2], E.ctx.currentTime + a + q, { gain: V[1] * g, dur: q > .6 ? 1.6 : .3, attack: .05, release: .7, dest: E.out3d(0, wet) })); };
  ev('town:door', e => { mark('door ' + e.id); E.duck(.75, 2.2); deep(50, .3, .02); E.hiss(260, 2600, 1.3, { gain: .26, attack: .5, q: .6, wet: .8 }); E.tone(73, 147, 1.4, { gain: .24, attack: .3, wet: .6 }); behind(e.id, 1.5, .25); });
  ev('town:shut', e => { mark('shut ' + e.id); [0, .19].forEach((a, i) => E.tone(150 - i * 14, 78, .16, { type: 'triangle', gain: .55, at: a, wet: .5 })); behind(e.id, 1.0, .5, 1.8); });
  // somebody has come home: the new voice takes the tune in the next part, and says so at once
  ev('town:clear', e => { mark('home ' + e.id); tr?.newVoice(e.id); E.duck(.5, 1.6); const V = VOICES[e.id]?.lead; if (V) [[0, 69], [.32, 74], [.48, 76], [.64, 78]].forEach(([a, m]) => E.bank.note(V[0], m + V[2], E.ctx.currentTime + .1 + a, { gain: V[1] * 1.5, dur: a > .5 ? 1.4 : .3, attack: .04, release: .4, dest: E.out3d(0, .5) })); if (e.id === 'clock') for (let i = 0; i < 8; i++) setTimeout(() => here() && S.stroke(1), 2600 + i * 1600); });
  return S;
}
