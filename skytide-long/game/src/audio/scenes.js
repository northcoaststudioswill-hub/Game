// THE FIRST MINUTE AND THE GIFT, and the bell far off (Finn). All in code, no files. 1.0's own sounds go on underneath (audio/index.js, 'story'); here is only what the new pictures bring along.
//   'granny' { step } lean, ring, off, shut, warm (i 0, 1), end      'gift' { step } two, say, snap, down, tied, swing, let, end
//   granny(what): HER VOICE. Everybody else in this game babbles in syllables; she is the only one who really says her words, on one breath, and under the bell the brass sings along with her
import { VOICE } from './town.js';
const hz = m => 440 * 2 ** ((m - 69) / 12);
// one breath each: [seconds, first, second, third resonance of the mouth, how loud, how high as a note]. The end of 'I'll call you' is the way one calls a child in from the street: a third down
const SAY = {
  lean: { hit: [], way: [[0, 360, 1050, 2500, 0, 57], [.05, 360, 1050, 2500, .6, 58], [.14, 300, 2150, 2850, 1, 61], [.42, 290, 2250, 2900, .9, 59], [.52, 260, 1500, 2400, .4, 55], [.72, 250, 1400, 2300, 0, 53]] },
  warm: { hit: [[0, 1900, .10], [.25, 700, .04], [.41, 3400, .06]], way: [[0, 320, 2100, 2800, 0, 57], [.03, 300, 2200, 2850, .75, 57], [.17, 300, 2200, 2850, .7, 57], [.215, 330, 1500, 2500, 0, 56], [.27, 400, 1850, 2550, 0, 55], [.29, 410, 1900, 2550, .55, 55], [.355, 420, 1850, 2600, .5, 55], [.385, 400, 1700, 2600, 0, 54], [.43, 300, 620, 2200, 0, 54], [.48, 310, 640, 2200, .55, 54], [.60, 560, 880, 2350, 1, 52], [.78, 540, 960, 2200, .95, 50.2], [.90, 430, 1180, 1700, .7, 50], [1.0, 260, 1050, 2150, .42, 50], [1.22, 250, 1050, 2150, .30, 49.8], [1.40, 250, 1050, 2150, 0, 49.6]] },
  call: { hit: [[.30, 1500, .10]], way: [[0, 700, 1200, 2450, 0, 50], [.04, 760, 1250, 2500, .8, 50.5], [.15, 420, 1900, 2550, .7, 52], [.22, 380, 1000, 2600, .5, 53], [.265, 380, 1000, 2600, 0, 55], [.33, 600, 920, 2450, 0, 57], [.36, 620, 930, 2450, 1, 57], [.60, 600, 930, 2450, .95, 57], [.69, 390, 930, 2600, .6, 57], [.77, 280, 2200, 2900, .5, 56], [.86, 330, 1300, 2300, .85, 54.2], [1.14, 320, 1000, 2250, .75, 54], [1.50, 320, 950, 2250, 0, 53.8]] } };

export default function createScenes(G, A, Town) {
  let E = null, sea = null, brass = null, muffled = false, quietBells = false, off = null; const wait = [], log = [], mark = n => { log.push([+(G.time?.real || 0).toFixed(2), n]); if (log.length > 200) log.shift(); };
  const live = () => E && E.ctx.state === 'running', soon = (s, f) => wait.push([s, f]), box = (m, g, a = 0, pan = 0, inst = 'box') => E.ring(m, { inst, gain: g, at: a, pan, max: 12 }), deep = (m, g, a = 0, pan = 0, inst = 'lowbell', wet = .9) => E.bank.note(inst, m, E.ctx.currentTime + a, { gain: g, dest: E.out3d(pan, wet) });
  const F = (type, f, q = .7, gain = 0) => { const x = E.ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.gain.value = gain; return x; }, V = g => { const x = E.ctx.createGain(); x.gain.value = g; return x; };
  // THE INSIDE OF A BELL. What goes in comes out near and warm; and the tones that are the bell's own go on for a moment after the word has ended. Not through the dull glass that lies over everything else
  function inside() {
    if (brass) return brass; const i = V(1), out = V(1), near = F('lowpass', 2900, .5), body = F('peaking', 420, .8, 4); i.connect(near); near.connect(body); const dry = V(.62); body.connect(dry); dry.connect(out);
    for (const [f, q, g] of [[146.8, 34, .8], [293.7, 60, 1.3], [349.2, 70, .30], [440, 80, 1.3], [587.3, 90, 1.1], [880, 110, .9], [1174.7, 120, .6]]) { const b = F('bandpass', f, q), g_ = V(g); body.connect(b); b.connect(g_); g_.connect(out); }
    for (const [d, fb, g] of [[.0021, .42, .20], [.0037, .38, .16]]) { const x = E.ctx.createDelay(.02), b = V(fb), l = F('lowpass', 2400, .4), w = V(g); x.delayTime.value = d; body.connect(x); x.connect(l); l.connect(b); b.connect(x); l.connect(w); w.connect(out); }
    out.connect(E.sfxVol); return brass = { i, out };
  }
  // what = lean | warm | call; brass: through the bell, else in the open
  function granny(what, { g = 1, when = 0, open = false } = {}) {
    if (!live()) return 0; const S = SAY[what], c = E.ctx, t = c.currentTime + .03 + when, end = S.way.at(-1)[0], to = V(g), voice = c.createOscillator(), low = c.createOscillator(), amp = V(0), glow = F('lowpass', 2600, .5), shake = c.createOscillator(), deepness = V(0), air = c.createBufferSource(), airG = V(.10);
    E.noise || E.hiss(400, 400, .01, { gain: 0 }); voice.type = 'sawtooth'; low.type = 'triangle'; shake.frequency.value = 5.1; shake.connect(deepness); deepness.connect(voice.detune); deepness.connect(low.detune); deepness.gain.setValueAtTime(6, t); deepness.gain.linearRampToValueAtTime(24, t + end * .9);   /* she is old: where a note stands, it trembles a little */
    const lowG = V(.38); low.connect(lowG); lowG.connect(amp); voice.connect(glow); air.buffer = E.noise; air.loop = true; air.connect(airG); airG.connect(glow); const M = [[5, 1.9], [7, 2.3], [9, 1.0]].map(([q, v]) => { const b = F('bandpass', 500, q), x = V(v); glow.connect(b); b.connect(x); x.connect(amp); return b; }); const chest = V(.16); glow.connect(chest); chest.connect(amp);
    S.way.forEach(([s, a, b, d, v, m], i) => { const T = t + s, put = (p, x) => i ? p.linearRampToValueAtTime(x, T) : p.setValueAtTime(x, T); put(voice.frequency, hz(m)); put(low.frequency, hz(m)); [a, b, d].forEach((f, q) => put(M[q].frequency, f)); put(amp.gain, v * .5); });
    for (const [s, f, v] of S.hit) { const n = c.createBufferSource(), b = F('bandpass', f, 1.6), x = V(0); n.buffer = E.noise; n.connect(b); b.connect(x); x.connect(to); x.gain.setValueAtTime(0, t + s); x.gain.linearRampToValueAtTime(v * 2.6, t + s + .004); x.gain.exponentialRampToValueAtTime(.0008, t + s + .045); n.start(t + s, .3); n.stop(t + s + .06); }
    amp.connect(to); if (open) to.connect(E.out3d(-.12, .3)); else to.connect(inside().i); for (const o of [voice, low, shake]) { o.start(t); o.stop(t + end + .05); } air.start(t, .1); air.stop(t + end + .05); return when + end;
  }
  // the sea round the two of them. It is loud, and when the rim is down it is outside
  function roar(on) {
    if (on && !sea) { E.noise || E.hiss(400, 400, .01, { gain: 0 }); const c = E.ctx, s = c.createBufferSource(), lp = F('lowpass', 900, .5), g = V(0), ringG = V(0), slow = c.createOscillator(), sg = V(.10), sum = V(1); s.buffer = E.noise; s.loop = true; s.playbackRate.value = .7; s.connect(lp); lp.connect(g); g.connect(sum); for (const f of [146.8, 293.7]) { const b = F('bandpass', f, 22); s.connect(b); b.connect(ringG); } ringG.connect(sum); slow.frequency.value = .33; slow.connect(sg); sg.connect(g.gain); sum.connect(E.sfxVol); s.start(); slow.start(); sea = { s, slow, lp, g, sg, ringG, sum }; }
    else if (!on && sea) { const x = sea; sea = null; x.sum.gain.setTargetAtTime(0, E.ctx.currentTime, .16); setTimeout(() => { for (const n of [x.s, x.slow]) try { n.stop(); } catch { } x.sum.disconnect(); }, 1400); }
  }
  // HER BELL, NEAR. The same two notes that will answer him from far away for the rest of the game
  const herBell = (g, a = 0) => { deep(74, .34 * g, a, -.1, 'bell', .6); deep(62, .30 * g, a, -.1, 'bell', .6); };
  const clean = () => { if (brass) brass.out.gain.setTargetAtTime(0, E.ctx.currentTime, .06);   /* whoever skips cuts her off, too */ wait.length = 0; roar(false); quietBells = false; if (muffled) { muffled = false; A.setMuffle(.12); } if (off && E) { E.base = 1; E.duck(0, .5); } off = null; };
  G.events.on('granny', e => { mark('granny ' + e.step + (e.i ?? '')); if (!live()) { if (e.step === 'end') wait.length = 0; return; }
    if (e.step === 'lean') { E.duck(.45, 1.1); granny('lean', { g: .60, open: true }); }
    else if (e.step === 'ring') { herBell(1); E.hiss(2600, 900, .05, { gain: .1 }); }
    else if (e.step === 'off') {   // she takes it off: brass over wool, the clapper touches once and is caught. The sea is already there
      roar(true); sea.g.gain.setTargetAtTime(.34, E.ctx.currentTime, .55); sea.lp.frequency.setTargetAtTime(1500, E.ctx.currentTime, .5); E.hiss(900, 2600, .34, { gain: .16, attack: .16 }); E.tone(294, 392, .38, { type: 'triangle', gain: .10, attack: .06 }); box(86, .14, .30, -.1); const n = E.bank.note('bell', 74, E.ctx.currentTime + .30, { gain: .15, dur: .16, damp: true, dest: E.out3d(-.1, .3) }); void n; }
    else if (e.step === 'shut') {  // the rim comes down. Half a second and everything there was is on the other side of the brass
      const t = E.ctx.currentTime; roar(true); sea.lp.frequency.cancelScheduledValues(t); sea.lp.frequency.setTargetAtTime(150, t, .16); sea.g.gain.cancelScheduledValues(t); sea.g.gain.setTargetAtTime(.15, t, .25); sea.sg.gain.setTargetAtTime(.05, t, .2); sea.ringG.gain.setTargetAtTime(.17, t, .3); muffled = true; A.setMuffle(1);
      const i = inside().i, c = E.ctx; brass.out.gain.cancelScheduledValues(t); brass.out.gain.setTargetAtTime(1, t, .01); const n = E.bank.note('bell', 50, t + .34, { gain: .20, dest: i }); void n; E.bank.note('lowbell', 38, t + .34, { gain: .12, dest: E.sfxVol }); const o = c.createOscillator(), g = V(0); o.frequency.setValueAtTime(150, t + .34); o.frequency.exponentialRampToValueAtTime(52, t + .5); g.gain.setValueAtTime(0, t + .34); g.gain.linearRampToValueAtTime(.5, t + .345); g.gain.exponentialRampToValueAtTime(.001, t + .62); o.connect(g); g.connect(E.sfxVol); o.start(t + .34); o.stop(t + .65); }
    else if (e.step === 'warm') { granny(e.i ? 'call' : 'warm', { g: .74 }); if (sea) { const t = E.ctx.currentTime; sea.g.gain.setTargetAtTime(e.i ? .04 : .08, t, .7); sea.ringG.gain.setTargetAtTime(e.i ? .05 : .10, t, .7); if (e.i) soon(1.3, () => roar(false)); } }
    else if (e.step === 'end') clean(); });
  // 1.0's little bell on dry sand: from here on 1.0 has the word again
  G.events.on('story', e => { if (e.step === 'dry') { roar(false); muffled = false; } });
  G.events.on('gift', e => { mark('gift ' + e.step + (e.lines ? ' ' + e.lines[0].slice(0, 12) : '')); if (!live()) { if (e.step === 'end') wait.length = 0; return; }
    const herm = (l, a = 0, g = 1) => soon(a, () => { mark('hermit: ' + l); Town.speak('hermit', l, { g: .95 * g, pan: .05, wet: .4 }); }), knock = (a, r = 1, g = 1) => soon(a, () => { E.tone(210 * r, 120 * r, .09, { type: 'triangle', gain: .4 * g, wet: .3 }); E.hiss(1800 * r, 700, .035, { gain: .22 * g }); });
    if (e.step === 'two') { quietBells = true; off = true; }   // the bells behind the hill keep still from here on
    else if (e.step === 'say') { const L = e.lines || [];
      if (/isn't/.test(L.join(' ')) || L[0]?.startsWith('Nearly')) { A.music(null, 1.1); herm(L[0]); herm(L[1] || '', 1.22); soon(2.36, () => { mark('nothing'); A.silence(1.62); }); }   /* and now nothing. No wind, no reverb, nothing. Then he comes */
      else { herm(L[0]); if (L[1]) herm(L[1], 1.25, .9); } }
    else if (e.step === 'snap') { E.hiss(5200, 900, .05, { gain: .6 }); E.tone(900, 240, .07, { type: 'square', gain: .16 }); soon(.05, () => A.sfx('boss_crack', { gain: .42, rate: 1.9 })); soon(.16, () => Town.speak('hermit', 'oh', { n: 1, g: .5 })); }
    else if (e.step === 'down') { knock(0, 1, 1); knock(.11, 1.25, .5); knock(.18, 1.4, .25); }
    else if (e.step === 'tied') { E.hiss(700, 2300, .16, { gain: .2, attack: .08 }); E.tone(170, 330, .16, { type: 'triangle', gain: .13, at: .10, attack: .03 }); [0, 1, 2].forEach(i => box(E.degree([0, 2, 4][i]) + 12, .22, .26 + i * .12)); }   // it holds
    else if (e.step === 'swing') { A.sfx('throw', { gain: .9 }); A.sfx('clank', { gain: .3, rate: 1.7 }); [.35, 1.43, 2.5].forEach((a, i) => { soon(a, () => { E.hiss(420, 1500, .8, { gain: .20, attack: .38, q: .6, pan: i % 2 ? .4 : -.4 }); E.tone(120 + i * 20, 92, .3, { type: 'sawtooth', gain: .035, attack: .1 }); }); }); [4, 5, 6, 7].forEach((d, i) => soon([.6, 1.35, 1.75, 2.15][i], () => box(E.degree(d), .3, 0, 0, 'bell'))); }   // the four notes with which he got up out of the sand
    else if (e.step === 'let') { A.sfx('zip', { gain: .8, rate: .9 }); E.chord(5, .34); E.hiss(500, 5200, 1.1, { gain: .22, attack: .4, wet: .6 }); E.tone(220, 880, .9, { type: 'triangle', gain: .13, attack: .2, wet: .6 }); }
    else if (e.step === 'end') clean(); });
  // THE BELL FAR OFF, in the first stretch: each time the sea has carried him to the next place and it is calm. The first ride, on which she sits behind him, has none
  G.events.on('ride', e => { if (e.step === 'bay' && !G.ride?.opening) soon(2.9, () => { mark('far'); G.events.emit('town:her', { far: true, pos: null }); }); if (e.step === 'start') wait.length = 0; });
  G.events.on('level:unload', () => { if (sea || off) clean(); });
  return { log, granny, get hush() { return quietBells; }, get dark() { return muffled; }, get sea() { return sea; }, SAY, inside, wait, VOICE, engine(e) { E = e; },
    frame(real) { const dt = Math.min(real || 0, .05); for (let i = 0; i < wait.length; i++) { const w = wait[i]; if ((w[0] -= dt) <= 0) { wait.splice(i--, 1); if (live()) w[1](); } } } };   // on the scene's own clock, so that word and picture stay together when a picture takes long
}
