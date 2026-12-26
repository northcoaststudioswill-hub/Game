// YOU ARE THE BAND (Echo). Every counted pass gives the player the next two bars of the waltz, on the instrument of the country; the longer the string, the more of the band joins in.
//   events: band:note {m, L, who, n, voice}  one note of the melody, the moment it sounds (also without sound: the line under the glider draws it) · band:ring {who, what}  a pass · band:end {touch, bars}
//   G.audio.band {on, n, bars, best, play(tune) -> seconds, stop()}      tune = {from (bar), n (bars), k (country)}, the longest string of the day, kept in the last entry of save.data.line
const B = .6, BAR = 3 * B, MEL = '69:2 71:1|69:1 66:2|67:2 69:1|66:3|71:2 73:1|74:1 71:2|69:1 71:1 73:1|69:3|74:2 73:1|71:1 66:2|67:1 69:1 71:1|69:2 66:1|71:2 69:1|67:1 66:1 64:1|62:3|62:2'.split('|').map(b => { let t = 0; return b.split(' ').map(k => { const [m, L] = k.split(':').map(Number), o = { m, t: t * B, L: L * B }; t += L; return o; }); });
const CH = 'D D G D Bm G A A D Bm G D G A D D'.split(' '), CI = { D: 0, G: 1, A: 2, Bm: 3 }, TONES = { D: [62, 66, 69, 74], G: [62, 67, 71, 74], A: [64, 69, 73, 76], Bm: [62, 66, 71, 74] }, THIRD = { 71: 67, 69: 66, 66: 62, 67: 64, 73: 69, 74: 71, 64: 61, 62: 57 };
const ANCHOR = [58, 62, 66, 69, 73], SLOT = 2.3; export const WHO = ['accordion', 'zither', 'harmonica', 'fiddle'], COLOUR = { accordion: '#ffcf57', zither: '#a9dcff', harmonica: '#ff9a5e', fiddle: '#ff9fb0' };
const kindOf = w => /tree|leaf|hedge|hay|poplar|vine|orchard|wheat|stubble|hut|boat|wreck|fence/.test(w || '') ? 0 : /water|ice|sea|serac/.test(w || '') ? 3 : /bridge|house|tower|castle|mill|church|wall|light|girder|train|silo|viaduct|trestle|wire|pump|gate|rock/.test(w || '') ? 2 : 1;
export function createBand(G, io) {   // io: ctx() -> running AudioContext or null, bus() -> node, load(name), files
  const on = G.events.on.bind(G.events), Q = [], live = []; let T = 0, run = false, next = 0, bar = 0, credit = 0, vamp = 0, chord = 'D', out = null, onset = {}, str = [], heard = 0, tale = null, k0 = 0, lastPing = -9;
  const M = { on: false, n: 0, bars: 0, best: null, telling: false, get T() { return T; } };
  const slot = (b, name, i) => { const o = onset[name] ??= {}; if (o[i] === undefined) { const d = b.getChannelData(0), r = b.sampleRate, a = Math.floor(i * SLOT * r), e = Math.min(d.length, a + r * .3); let q = a; while (q < e && Math.abs(d[q]) < .012) q++; o[i] = q / r - .003; } return Math.max(0, o[i]); };
  // one note out of a file of slots. at = time on my own clock
  function sound(name, i, rate, at, L, gain) { const c = io.ctx(), b = io.files[name]; if (!c || !b) return; if (!out || out.context !== c) { out = c.createGain(); out.connect(io.bus()); } const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + Math.max(0, at - T); s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(gain, t); g.gain.setValueAtTime(gain, t + L); g.gain.setTargetAtTime(0, t + L, .05); s.connect(g); g.connect(out); s.start(t, slot(b, name, i), Math.min(SLOT - .1, (L + .3) * rate)); live.push({ s, g, end: t + L + .4 }); if (live.length > 40) live.splice(0, live.findIndex(x => x.end > c.currentTime)); }
  const lead = (who, m, at, L, g) => { let i = 0; ANCHOR.forEach((a, j) => { if (Math.abs(a - m) < Math.abs(ANCHOR[i] - m)) i = j; }); sound('b_' + who, i, 2 ** ((m - ANCHOR[i]) / 12), at, Math.min(L * .96, 1.75), g); };
  const who = () => tale ? WHO[tale.k] : WHO[Math.min(3, Math.max(0, G.land?.country?.(G.flight.pos.z) ?? 0))];
  function put(t, f) { Q.push({ t, f }); }
  function startBar(t, melody, N) {   // one bar: whoever is there by now
    const w = who(); if (melody) { chord = CH[bar % 16]; const second = N >= 6; for (const x of MEL[bar % 16]) { put(t + x.t, a => { lead(w, x.m, a, x.L, .95); if (second) lead(w, THIRD[x.m] ?? x.m, a, x.L, .5); if (N >= 10) lead(WHO[(WHO.indexOf(w) + 1) % 4], x.m, a, x.L, .5); G.events.emit('band:note', { m: x.m, L: x.L, who: w, n: N, voice: 0 }); }); } M.bars++; bar++; }
    const c = CI[chord]; if (N >= 2) for (const b of [1, 2]) put(t + b * B, a => sound('b_guitar', 4 + c, 1, a, .55, N >= 4 ? .5 : .62)); if (N >= 4 || (N >= 2 && !melody)) put(t, a => sound('b_guitar', c, 1, a, 1.2, .8));
  }
  function close(touch) {   // four seconds of nothing: a proper end. A touch: dead
    if (!run) return; run = false; M.on = false; const l = { from: k0, n: M.bars, k: WHO.indexOf(who()) }; if (!tale && M.bars && (!M.best || M.bars > M.best.n)) M.best = l; if (touch) { Q.length = 0; const c = io.ctx(); if (c && out) { out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(0, c.currentTime, .018); out = null; } } else { const w = who(), t = Math.max(T + .02, next), N = M.n; put(t, a => { lead(w, 62, a, 1.75, .8); if (N >= 2) { sound('b_guitar', 0, 1, a, 2, .8); sound('b_guitar', 4, 1, a + .02, 1.2, .5); } G.events.emit('band:note', { m: 62, L: 1.8, who: w, n: N, voice: 0 }); }); }
    if (!tale) G.events.emit('band:end', { touch: !!touch, bars: M.bars }); M.n = 0; credit = 0;
  }
  // for a beginner: a wide pass, up to four and a half metres, is one bar by itself. Nobody flies two minutes without a note
  on('skim:over', e => { if (e.cm >= 150 && e.cm < 450 && !/bounce|rest|hit/.test(e.why || '') && !run) pass({ n: 1, what: G.run?.what || '' }, 1); });
  on('mark', e => { if (!run) pass({ n: 1, what: e.what || e.name }, 2); });   // whoever flies past something that has a name has earned a line of the tune, however far away
  on('pearl', e => pass(e, 2)); function pass(e, bars) {
    if (M.telling) return; const first = !run; M.n = e.n; credit = Math.min(4, credit + bars); if (first) { run = true; M.on = true; M.bars = 0; if (bar % 16 >= 14) bar += 16 - bar % 16; k0 = bar % 16; next = T + .02; vamp = 0; for (const n of ['b_' + who(), 'b_guitar', 'b_ping']) io.load(n); }
    // the thing itself answers at once, with a note of the chord that sounds now, on the next half beat
    const i = kindOf(e.what), tones = TONES[first ? CH[bar % 16] : chord], m = tones[(e.n + i) % 4], grid = first ? T + .02 : next - Math.floor((next - T) / (B / 2)) * (B / 2); if (T - lastPing > .25) { lastPing = T; put(grid, a => sound('b_ping', i, 2 ** ((m - 74 + 12 * (i === 0 ? 0 : 0)) / 12), a, 1.2, first ? .35 : .5)); } G.events.emit('band:ring', { who: who(), what: e.what, n: e.n });
  }
  on('bounce', () => close(true)); on('graze', () => { }); on('level:start', () => { close(true); Q.length = 0; M.best = null; M.telling = false; tale = null; bar = 0; for (const n of ['b_' + who(), 'b_guitar', 'b_ping']) io.load(n); }); on('country', () => io.load('b_' + who()));
  on('rest', () => { close(false); const l = G.save.data.line?.at(-1); if (l && M.best) { l.tune = { ...M.best, n: Math.min(8, M.best.n) }; G.save.write(); } });
  // at the fire: the longest melody of the day once more. Returns how long it takes
  M.play = tune => { if (!tune?.n) return 0; Q.length = 0; for (const n of ['b_' + WHO[tune.k], 'b_guitar']) io.load(n); tale = { ...tune, left: tune.n }; bar = tune.from; M.telling = true; run = true; M.on = true; M.bars = 0; M.n = 5; next = T + .3; return tune.n * BAR + 2.2; };
  M.stop = () => { Q.length = 0; close(true); tale = null; M.telling = false; };
  let prev = null; M.frame = dt => {
    const c = io.ctx(); if (G.game.state === 'paused') { if (c) prev = c.currentTime; return; } if (c) { const now = c.currentTime; T += prev === null ? dt : Math.max(0, now - prev); prev = now; } else { T += dt; prev = null; }
    const g = G.run?.string; if (run && !tale) { if (G.game.state !== 'fly' || (g && !g.n && credit <= 0) || (!g?.n && vamp > 1)) { if (G.game.state === 'fly' || G.game.state === 'landed') close(false); else if (G.game.state !== 'paused') close(true); } }
    while (run && next < T + .14) { if (tale) { if (tale.left-- > 0) startBar(next, true, 5); else { close(false); tale = null; heard = T + 2; } } else if (credit > 0) { credit--; vamp = 0; startBar(next, true, M.n); } else { vamp++; startBar(next, false, M.n); } next += BAR; }
    if (M.telling && !tale && T > heard) M.telling = false;
    // sound is scheduled a little ahead, the picture comes exactly with it
    for (let i = 0; i < Q.length; i++) { const q = Q[i]; if (q.t <= T + (io.ctx() ? .03 : 0)) { Q.splice(i--, 1); q.f(q.t); } }
    if (out && io.ctx()) { const h = tale || G.game.state !== 'fly' ? 0 : G.audio?.hush || 0, v = .62 * (1 - .85 * h); if (Math.abs(v - (M._v ?? -1)) > .01) { M._v = v; out.gain.setTargetAtTime(v, io.ctx().currentTime, .05); } }
  };
  return M;
}
