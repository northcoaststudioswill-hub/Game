// THE EAR OF THE LONG LINE (Finn). Everything computed, no files.
// Slack: wind and grass. Tight: the line sings, live. Its pitch is what a real string's is, root of tension over length; the bow is your speed.
// THE METER: two strings sound, hers and yours. While the moment is wrong they beat against each other; the nearer the best moment to let go, the slower the beat; there it stands still. Let go in it, and the octave opens.
//   sense(G) says what the sound needs, in plain numbers, whoever counts them: {tight, T (body weights), len, good 0..1, v, ground, slide, h (metres over the land), her {x,y,z,v}, me}
import { MADE, rng } from './made.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a)), SCALE = [0, 2, 4, 7, 9];
export const pitch = (T, len, f0 = 118) => f0 * Math.sqrt(clamp(T, .15, 9)) * Math.sqrt(9 / clamp(len, 3, 60));   // Hz
export const beat = off => Math.min(8, Math.max(0, Math.abs(off) - .03) * 9);   // beats a second out of the SECONDS that are missing: a second away they flutter, they slow down evenly, stand still when it is now, and quicken again when it is past. So one can hear it coming
// out of the state everybody shares (Hana's S): nothing is asked of the others but plain numbers
const read = G => { const S = G.S; if (!S?.body) return {}; const b = S.body, h = S.her || {}, p = b.p || {}, tight = !!(S.hold && h.planted); return { tight, T: h.T ?? 1, len: h.L || 9, good: S.good || 0, off: S.best?.off ?? 1, v: b.speed ?? Math.hypot(b.v?.x || 0, b.v?.y || 0, b.v?.z || 0), ground: b.ground, slide: (b.slide || 0) > .25 ? 1 : 0, h: S.land?.height ? p.y - S.land.height(p.x, p.z) : 0, me: p, her: h.p ? { ...h.p, v: h.v ? Math.hypot(h.v.x, h.v.y, h.v.z) : 0 } : null }; };
export default function createSound(G, sense = read) {
  const RATE = 32000, quiet = G.TEST && !G.params?.has?.('audio'), log = [], bank = new Map(), R = rng(9); let ctx = null, N = null, T = 0, was = { tight: 0, ground: 1 }, f = 110, stride = 0, vol = .9, best = 0;
  const mark = n => { log.push([+T.toFixed(2), n]); if (log.length > 500) log.splice(0, 250); }, live = () => ctx?.state === 'running';
  function build() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: 'interactive' }); const g = (v = 0) => { const n = ctx.createGain(); n.gain.value = v; return n; }, bq = (type, hz, q = .7, db = 0) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; n.gain.value = db; return n; };
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; N = { out: g(vol), all: g(1), str: g(0) }; N.all.connect(lim); lim.connect(N.out); N.out.connect(ctx.destination);
    // one bowed string: a wave with a bow's corner in it, twice, and rosin
    const H = 22, re = new Float32Array(H), im = new Float32Array(H); for (let h = 1; h < H; h++) im[h] = (h % 2 ? 1 : -1) / h ** 1.05 * (1 + .5 * Math.exp(-((h - 3) ** 2) / 3)); const wave = ctx.createPeriodicWave(re, im); N.a = ctx.createOscillator(); N.b = ctx.createOscillator(); N.o8 = ctx.createOscillator(); for (const o of [N.a, N.b]) o.setPeriodicWave(wave); N.o8.type = 'sine';
    N.ga = g(.5); N.gb = g(.5); N.g8 = g(0); N.a.connect(N.ga); N.b.connect(N.gb); N.o8.connect(N.g8); N.lp = bq('lowpass', 900, .4); const b1 = bq('peaking', 280, 1.4, 5), b2 = bq('peaking', 720, 1.6, 4), b3 = bq('peaking', 2300, 1.2, 3), hp = bq('highpass', 80); N.ga.connect(N.lp); N.gb.connect(N.lp); N.lp.connect(b1); b1.connect(b2); b2.connect(b3); b3.connect(hp); hp.connect(N.str); N.g8.connect(N.str);
    const nb = buf('noise'), loop = (rate = 1) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; s.start(0, R() * 2); return s; };
    N.rosin = g(0); N.rb = bq('bandpass', 1600, 1.4); loop(1.3).connect(N.rb); N.rb.connect(N.rosin); N.rosin.connect(N.str); N.str.connect(N.all);
    // air at your ears, grass at your feet, her cloth
    N.wind = g(0); N.wl = bq('lowpass', 500, .8); loop(.8).connect(N.wl); N.wl.connect(N.wind); N.wind.connect(N.all); N.grass = g(0); N.gb2 = bq('highpass', 1500, .5); loop(1.6).connect(N.gb2); N.gb2.connect(N.grass); N.grass.connect(N.all);
    N.cloth = g(0); N.cm = g(0); N.cl = bq('bandpass', 620, .7); N.flap = ctx.createOscillator(); N.flap.type = 'sawtooth'; N.fg = g(.5); N.flap.connect(N.fg); N.fg.connect(N.cm.gain); loop(1).connect(N.cl); N.cl.connect(N.cm); N.cm.connect(N.cloth); N.cp = ctx.createStereoPanner?.(); if (N.cp) { N.cloth.connect(N.cp); N.cp.connect(N.all); } else N.cloth.connect(N.all);
    const d = ctx.createDelay(1), fb = g(.32), dl = bq('lowpass', 1800); d.delayTime.value = .31; N.echo = g(.22); N.echo.connect(d); d.connect(dl); dl.connect(fb); fb.connect(d); dl.connect(N.all); N.str.connect(N.echo);   // the valley answers
    for (const o of [N.a, N.b, N.o8, N.flap]) o.start(); for (const n of ['pluck', 'thump', 'step', 'snap']) buf(n);
  }
  const buf = (n, o, key = n) => { let b = bank.get(key); if (!b) { const x = MADE[n](RATE, rng(key.length * 31 + 7), o); b = ctx.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0); bank.set(key, b); } return b; };
  const play = (n, { gain = .5, rate = 1, at = 0, pan = 0, echo = 0 } = {}) => { mark(n); if (!live()) return; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); s.buffer = buf(n); s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); let o = g; if (p) { p.pan.value = clamp(pan, -.8, .8); g.connect(p); o = p; } o.connect(N.all); if (echo) { const e = ctx.createGain(); e.gain.value = echo; o.connect(e); e.connect(N.echo); } s.start(ctx.currentTime + at); };
  const nearest = hz => { const m = 69 + 12 * Math.log2(hz / 440), o = Math.floor(m / 12); let b = m, d = 99; for (let k = o - 1; k <= o + 1; k++) for (const s of SCALE) { const q = k * 12 + s + 2; if (Math.abs(q - m) < d) { d = Math.abs(q - m); b = q; } } return 440 * 2 ** ((b - 69) / 12); };   // D, the five notes that never quarrel
  const note = (hz, gain, at = 0) => play('pluck', { rate: hz / 220, gain, at, echo: .5 }), set = (p, v, tc = .03) => p.setTargetAtTime(v, ctx.currentTime, tc);
  const S = {
    steps: -9, log, note, play, pitch, beat, get ctx() { return ctx; }, tap: n => N?.out.connect(n), volume(v) { vol = v; if (N) set(N.out.gain, v); }, hear: null,
    unlock() { if (quiet) return; if (!ctx) build(); if (ctx?.state !== 'running') ctx?.resume(); try { navigator.audioSession && (navigator.audioSession.type = 'playback'); } catch { } },
    // let go: what you had is what sounds. good 1 = the pure moment: the octave opens and a third one above it
    go(good = 0) { const hz = nearest(f); mark(`go ${good.toFixed(2)}`); note(hz, .45 + .3 * good); if (good > .75) { note(hz * 2, .3 * good, .06); if (good > .92) { note(hz * 3, .24, .13); note(hz * 4, .16, .2); } } },
    land(v = 5, good = 1) { const k = clamp(v / 22); play('thump', { gain: .25 + .75 * k, rate: 1.2 - .35 * k }); if (good > .7) note(nearest(110 + 90 * k), .16, .02); },
    frame(dt, real = dt) {
      T += real; S.bind(G.S); const s = S.hear = sense(G) || {}, tight = s.tight ? 1 : 0, v = s.v || 0, good = clamp(s.good ?? 0), want = pitch(s.T || .3, s.len || 9); f += (want - f) * Math.min(1, real * 22); best = tight ? Math.max(best, good) : 0;
      if (tight && !was.tight) { mark('tight'); play('snap', { gain: .2 + .25 * clamp((s.T || 1) / 3), rate: .8 + R() * .1 }); } if (!tight && was.tight) mark('slack');
      if (s.ground && !s.slide && v > .6 && !(T - S.steps < 1.2)) { stride += v * real; const L = .9 + v * .11; if (stride > L) { stride = 0; play('step', { gain: .12 + .2 * clamp(v / 14), rate: .9 + R() * .25, pan: (S.foot = -(S.foot || 1)) * .15 }); } } was = { tight, ground: s.ground };
      if (!live()) return; const b = beat(s.off ?? 1 - good), k = tight ? clamp(.10 + .16 * Math.sqrt(s.T || 0) + .10 * clamp(v / 18)) : 0; set(N.a.frequency, f - b / 2, .012); set(N.b.frequency, f + b / 2, .012); set(N.o8.frequency, f * 2, .012); set(N.lp.frequency, clamp(f * (2.2 + 3.4 * clamp((s.T || 0) / 3) + 2 * good), 200, 7000), .04);
      set(N.str.gain, k, tight ? .025 : .05); set(N.g8.gain, tight ? .34 * clamp((good - .72) / .28) ** 2 : 0, .03); set(N.rosin.gain, tight ? .05 + .10 * clamp(v / 20) : 0, .05); set(N.rb.frequency, clamp(f * 7, 700, 4200), .05);
      const air = clamp(v / 28); set(N.wind.gain, .05 + .5 * air ** 1.6 + .10 * clamp((s.h || 0) / 40), .12); set(N.wl.frequency, 260 + 1500 * air, .12); set(N.grass.gain, s.ground ? (s.slide ? .34 : .07) * clamp(v / 12) : 0, .05);
      const h = s.her; if (h) { const d = Math.hypot((h.x || 0) - (s.me?.x || 0), (h.y || 0) - (s.me?.y || 0), (h.z || 0) - (s.me?.z || 0)), near = clamp(1 - d / 45), hv = clamp((h.v || 0) / 20); set(N.cloth.gain, near * (.06 + .30 * hv), .06); set(N.flap.frequency, 7 + 22 * hv, .06); set(N.cl.frequency, 420 + 900 * hv, .06); if (N.cp && G.camera && G.THREE) { const q = (S._v ??= new G.THREE.Vector3()).set(h.x, h.y, h.z).project(G.camera); set(N.cp.pan, q.z > 1 ? 0 : clamp(q.x * .7, -.7, .7), .05); } }
    },
  };
  // Hana's words: 'tight' {v}, 'go' {v, good}, 'land' {v, into, good}, 'tumble', 'step' {foot}
  let on = null; S.bind = s => { if (!s?.on || s === on) return; on = s; s.on('go', e => S.go(e?.good ?? s.good ?? 0)); s.on('land', e => S.land(e?.into ?? e?.v ?? 6, e?.good ?? 0)); s.on('tumble', () => { for (let i = 0; i < 4; i++) play('thump', { gain: .5 - i * .1, rate: 1.3 + i * .12, at: i * .16 }); }); s.on('step', e => { S.steps = T; play('step', { gain: .14 + .2 * clamp((S.hear?.v || 0) / 14), rate: .9 + R() * .25, pan: (e?.foot ? 1 : -1) * .15 }); }); };
  if (!quiet && typeof addEventListener === 'function') { for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, () => S.unlock(), { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); }); }
  return S;
}
