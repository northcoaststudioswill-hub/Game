// audio.js (voss): everything synthesised. Forty-tonne footsteps, masonry, glass, and somebody's radio still playing in the room you wear. Never throws; silent until unlock().
import { G, clamp, damp, on } from './state.js';
import { input } from './input.js';
import { OPT } from './options.js';
let offline = false, volume = 1, ac = null, out = null, wet = null, white = null, brown = null, amb = null, voices = 0;
// The audio clock stands still inside a long frame, so on a slow machine a blow would start in the past and lose its attack. Count the frame in.
let stampA = -1, stampP = 0; const nowA = () => { const c = ac.currentTime; if (offline) return c; if (c !== stampA) { stampA = c; stampP = performance.now(); } return c + Math.min(.4, (performance.now() - stampP) / 1000) + .006; };
const live = () => offline || ac.state === 'running';
const last = {}, rnd = (a, b) => a + Math.random() * (b - a);
export const debug = { error: '', played: {}, skipped: {}, get voices() { return voices; }, get ctx() { return ac; }, get bus() { return out; }, names: () => Object.keys(S) };

/** 0..1, from the options menu. */
export function setVolume(v) { volume = clamp(+v || 0); if (out) out.gain.setTargetAtTime(.75 * volume, ac.currentTime, .05); if (wet) wet.gain.setTargetAtTime(.5 * volume, ac.currentTime, .05); }
export function init() {
  const tick = () => { requestAnimationFrame(tick); if (ac) nowA(); }; if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(tick);
  if (typeof document !== 'undefined' && document.addEventListener) for (const e of ['pointerdown', 'keydown', 'touchend', 'click']) document.addEventListener(e, unlock, true);
  const at = (o, n, k = {}) => o && sfx(n, { x: o.x, z: o.z, ...k });
  on('footfall', ({ house: h, x, z, f = 1 }) => sfx('foot', { x, z, gain: (h === G.player ? .8 : 1) * (.55 + f * .45), pitch: h.boss ? .55 : 1 - Math.min(.3, (h.weight || 0) * .03) })); on('splash', ({ x, z, v = 3 }) => sfx(v > 5 ? 'splashBig' : 'splash', { x, z, gain: Math.min(1, .3 + v * .1) }));
  on('risen', ({ house: h }) => at(h, 'rise')); on('mended', ({ house: h }) => h === G.player && sfx('mend')); on('tide', ({ rising }) => rising && sfx('siren')); on('lightsOut', ({ house: h }) => at(h, 'lightsOut')); on('lightsOn', ({ house: h }) => at(h, 'lightsOn')); on('legs', ({ house: h }) => at(h, 'legs')); on('hotelWakes', () => sfx('hotelWakes', { gain: 1.2 })); on('option', ({ key, value }) => key === 'volume' && setVolume(value));
  on('tornOff', ({ from }) => at(from, 'tear')); on('worn', ({ house: h }) => h !== G.player && at(h, 'worn')); setVolume(OPT.volume);
}
export function unlock(given) {                    // called from the first tap
  try {
    if (ac && !(given instanceof (window.OfflineAudioContext || Array))) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; offline = given instanceof (window.OfflineAudioContext || Array); ac = offline ? given : new C(); if (!offline) ac.resume?.().catch?.(() => {});
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .16; comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = .75 * volume; out.connect(comp);
    white = noiseBuf(2, false); brown = noiseBuf(4, true);
    const len = ac.sampleRate * 1.8 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);          // a wide steel basin
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * .5; }
    const cv = ac.createConvolver(); cv.buffer = ir; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; wet = ac.createGain(); wet.gain.value = .5 * volume; wet.connect(lp).connect(cv).connect(comp);
    if (!offline) document.addEventListener('visibilitychange', () => { document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });
    startAmbience();
  } catch { ac = null; }
}
function noiseBuf(s, isBrown) { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (isBrown) { v = (v + .02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; } return b; }

// ---- two voices are enough for everything: a pitched one and a noise one
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(bus, type, f0, f1, d, v, o = {}) {
  const t = nowA() + (o.at || 0), n = ac.createOscillator(), g = ac.createGain(); n.type = type; n.frequency.setValueAtTime(f0, t); n.frequency.exponentialRampToValueAtTime(Math.max(8, f1), t + d);
  let head = n; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.lp, t); f.frequency.exponentialRampToValueAtTime(o.lp1 || o.lp, t + d); n.connect(f); head = f; }
  if (o.fm) { const m = ac.createOscillator(), mg = ac.createGain(); m.type = o.fmType || 'sine'; m.frequency.value = o.fm; mg.gain.value = o.dev || f0 * .5; m.connect(mg).connect(n.frequency); m.start(t); m.stop(t + d + .1); }
  head.connect(g).connect(bus); env(g, t, o.a || .003, d, v); n.start(t); n.stop(t + (o.a || .003) + d + .05); voices++; n.onended = () => { voices--; };
}
function hiss(bus, type, f0, f1, d, v, o = {}) {
  const t = nowA() + (o.at || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = o.brown ? brown : white; n.loop = true; f.type = type; f.Q.value = o.q || .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  n.connect(f).connect(g).connect(bus); env(g, t, o.a || .002, d, v); n.start(t, Math.random() * 1.5); n.stop(t + (o.a || .002) + d + .05); voices++; n.onended = () => { voices--; };
}
const metal = (b, f, d, v, at = 0) => { for (const [r, k] of [[1, 1], [1.51, .7], [2.32, .6], [3.17, .4], [4.68, .3]]) tone(b, 'sine', f * r, f * r * .985, d * (1.1 - k * .3), v * k * .4, { at }); };
const thump = (b, f, d, v, at = 0) => tone(b, 'sine', f, f * .34, d, v, { at });

const servo = (b, f0, f1, d, v) => { tone(b, 'sawtooth', f0, f1, d, v, { lp: 420, lp1: 1200, a: d * .25, fm: 23, dev: f0 * .12 }); hiss(b, 'bandpass', 700, 1100, d, v * .4, { q: 4, a: d * .3 }); };
const beam = (b, f, d, v, at = 0) => { for (const [r, k] of [[1, 1], [1.48, .6], [2.09, .5], [2.92, .3], [4.1, .18]]) tone(b, 'triangle', f * r, f * r * .96, d * (1.15 - k * .3), v * k * .42, { at, fm: 7 * r, dev: f * r * .02 }); };     // steel under load
const rubble = (b, n, d, v, at = 0) => { for (let i = 0; i < n; i++) { const t = at + d * Math.pow(Math.random(), 1.5); hiss(b, 'bandpass', rnd(180, 1300), rnd(120, 400), rnd(.03, .11), v * rnd(.25, .9) * (1 - (t - at) / d * .6), { at: t, q: rnd(.8, 3) }); } };
const wood = (b, n, d, at = 0) => { for (let i = 0; i < n; i++) { const f = rnd(260, 720), t = at + d * Math.random(); tone(b, 'triangle', f, f * .6, .05, .34, { at: t }); hiss(b, 'bandpass', f * 3, f * 1.5, .03, .6, { at: t, q: 2 }); } };

const S = {
  // moving forty tonnes: air first, then stone. Everything has a body under it (thump), a middle (rubble) and an edge (glass, grit)
  whoom: (b, p) => { hiss(b, 'bandpass', 170 * p, 620 * p, .28, .8, { q: .9, a: .09 }); tone(b, 'sine', 46 * p, 74 * p, .28, .35, { a: .08 }); servo(b, 88 * p, 150 * p, .26, .12); },
  whoomHeavy: (b, p) => { hiss(b, 'bandpass', 90 * p, 520 * p, .42, 1.2, { q: .8, a: .16 }); tone(b, 'sine', 34 * p, 66 * p, .42, .55, { a: .14 }); servo(b, 60 * p, 130 * p, .4, .18); },
  crunch: (b, p) => { thump(b, 92 * p, .3, 1.3); rubble(b, 5, .22, .7); hiss(b, 'lowpass', 1800, 240, .16, 1); hiss(b, 'bandpass', 640 * p, 300, .12, .7, { q: 1.4 }); },
  crunchHeavy: (b, p) => { thump(b, 62 * p, .6, 1.7); thump(b, 118 * p, .16, .9); rubble(b, 9, .45, .9); hiss(b, 'lowpass', 1500, 110, .42, 1.3); beam(b, 74 * p, .7, .35, .05); },
  break: (b, p) => { thump(b, 70 * p, .5, 1.5); rubble(b, 12, .75, .9); hiss(b, 'lowpass', 2200, 130, .5, 1.1); beam(b, 96 * p, .8, .4, .04); wood(b, 4, .3); },
  breakHeavy: (b, p) => { thump(b, 48 * p, .9, 1.9); thump(b, 90 * p, .22, 1); rubble(b, 20, 1.25, 1); hiss(b, 'lowpass', 1900, 80, .9, 1.4); beam(b, 58 * p, 1.4, .5, .06); wood(b, 7, .5); },
  tear: (b, p) => { S.break(b, p); tone(b, 'sawtooth', 210 * p, 62, .8, .3, { lp: 1500, lp1: 300, fm: 27, dev: 60, a: .03 }); hiss(b, 'bandpass', 1700, 420, .5, .5, { q: 2.4, a: .05 }); },
  glass: (b, p) => { for (let i = 0; i < 9; i++) { const f = rnd(2300, 6400) * p; tone(b, 'sine', f, f * .97, rnd(.05, .24), rnd(.05, .14), { at: i * .026 * rnd(.4, 1.8) }); } hiss(b, 'highpass', 5200, 3600, .16, .4); hiss(b, 'highpass', 4200, 6800, .4, .1, { at: .1 }); },
  core: (b, p) => { thump(b, 54 * p, .7, 1.8); tone(b, 'triangle', 168 * p, 150, .9, .4); tone(b, 'triangle', 253 * p, 238, .7, .22); rubble(b, 6, .3, .7); wood(b, 5, .3); },     // the bare hut: a hollow, frightened sound
  knees: (b, p) => { beam(b, 66 * p, 1.5, .7); tone(b, 'sawtooth', 130 * p, 38, 1.1, .34, { lp: 700, fm: 13, dev: 26, a: .05 }); thump(b, 44 * p, .9, 1.7, .55); hiss(b, 'lowpass', 1100, 140, .9, 1, { at: .56 }); },
  fall: (b, p) => { S.knees(b, p); thump(b, 34, 1.6, 2, 1.1); rubble(b, 26, 2, 1, .9); hiss(b, 'lowpass', 900, 90, 2, 1.2, { at: 1.1, a: .06 }); for (let i = 0; i < 3; i++) tone(b, 'sine', 392 / (1 + i * .19), 180, 1.3, .1, { at: 1.4 + i * .3, fm: 5, dev: 8 }); },
  foot: (b, p) => { thump(b, 50 * p, .36, 1.05); hiss(b, 'lowpass', 520 * p, 130, .26, .7, { a: .012 }); hiss(b, 'bandpass', 1500, 700, .3, .2, { at: .05, a: .05 }); beam(b, 118 * p, .22, .06, .02); },
  splash: (b, p) => { hiss(b, 'bandpass', 1200 * p, 500, .3, .5, { a: .02 }); thump(b, 90, .16, .4); }, splashBig: (b, p) => { thump(b, 52, .5, 1.1); hiss(b, 'lowpass', 1700 * p, 260, .8, 1, { a: .03 }); hiss(b, 'highpass', 2200, 3600, 1.1, .18, { at: .15, a: .12 }); },
  rise: (b) => { servo(b, 34, 118, 2.2, .4); beam(b, 52, 2.4, .5, .2); hiss(b, 'lowpass', 380, 1500, 2, .9, { a: .7 }); hiss(b, 'highpass', 1800, 3200, 2.6, .24, { at: .9, a: .5 }); thump(b, 40, .8, 1.3, 2); },
  lurch: (b, p) => { servo(b, 150 * p, 62, .4, .3); hiss(b, 'lowpass', 900, 210, .45, .9, { a: .04 }); thump(b, 64, .3, .9, .3); }, dodge: (b) => { tone(b, 'sine', 294, 590, .26, .2); hiss(b, 'bandpass', 320, 1300, .34, .8, { a: .05 }); },
  grab: (b, p) => { thump(b, 86 * p, .2, 1); beam(b, 142 * p, .5, .5); rubble(b, 5, .3, .6); wood(b, 3, .2); }, lift: (b) => { servo(b, 58, 140, .6, .36); beam(b, 88, .6, .24, .1); },
  worn: (b, p) => { thump(b, 58 * p, .5, 1.6); beam(b, 104, .5, .5); for (let i = 0; i < 3; i++) hiss(b, 'highpass', 3600, 5200, .05, .35, { at: .16 + i * .09 }); [196, 247, 294, 392].forEach((f, i) => tone(b, 'triangle', f, f, 1.3, .13, { at: .34 + i * .07, a: .05 })); },                      // bolts bite, then the lamps come on
  hurl: (b, p) => { hiss(b, 'bandpass', 140, 900 * p, .4, 1.1, { a: .06 }); servo(b, 70, 210, .22, .3); thump(b, 70, .3, .8); }, mend: (b) => { for (let i = 0; i < 4; i++) { wood(b, 1, .02, i * .17); thump(b, 190, .07, .6, i * .17); } tone(b, 'triangle', 294, 294, .6, .14, { at: .72 }); },
  timber: (b, p) => { wood(b, 6, .3); thump(b, 78 * p, .4, .9, .22); hiss(b, 'bandpass', 700, 260, .4, .5, { at: .2 }); }, chop: (b) => { wood(b, 2, .08); thump(b, 130, .12, .7); },
  deny: (b) => { tone(b, 'square', 104, 98, .09, .16, { lp: 700 }); tone(b, 'square', 82, 78, .13, .16, { at: .11, lp: 700 }); }, empty: (b) => S.deny(b), tick: (b, p) => { tone(b, 'triangle', 620 * p, 600 * p, .03, .14); }, lock: (b) => { tone(b, 'triangle', 392, 392, .07, .16); tone(b, 'triangle', 587, 587, .12, .14, { at: .07 }); },
  spent: (b) => { tone(b, 'sawtooth', 92, 30, 1, .34, { lp: 600, lp1: 110 }); hiss(b, 'bandpass', 900, 260, .9, .4, { q: 1.4, a: .08 }); }, legs: (b) => { servo(b, 40, 170, 1.7, .5); for (let i = 0; i < 5; i++) thump(b, 110 + i * 9, .1, .7, .2 + i * .28); },
  zap: (b) => { for (let i = 0; i < 6; i++) hiss(b, 'highpass', rnd(2400, 5200), 2000, .035, .8, { at: i * .035 * rnd(.6, 1.5) }); tone(b, 'sawtooth', 100, 98, .3, .3, { lp: 2600 }); },
  siren: (b) => { for (const d of [0, .012]) tone(b, 'sawtooth', 196, 294, 2.4, .13, { at: d, lp: 1100, a: .8 }); tone(b, 'sawtooth', 294, 196, 2.8, .13, { at: 2.4, lp: 1000, a: .1 }); }, lightsOut: (b) => { for (let i = 0; i < 4; i++) hiss(b, 'highpass', 3000, 4200, .03, .4, { at: i * .12 }); tone(b, 'sawtooth', 100, 26, 1.7, .34, { lp: 900, lp1: 90 }); }, lightsOn: (b) => { hiss(b, 'highpass', 3600, 5000, .04, .4); tone(b, 'triangle', 196, 294, .6, .18, { at: .06, a: .1 }); },
  // voices: a house has no mouth, so it uses its horn and its bones
  horn: (b, p) => { for (const r of [1, 1.26, 1.5]) tone(b, 'sawtooth', 98 * r * p, 95 * r * p, .85, .22 / r, { lp: 900, lp1: 500, a: .06 }); }, tell: (b, p) => { servo(b, 52 * p, 175 * p, .5, .34); beam(b, 84 * p, .5, .16); },
  hotelWakes: (b) => { beam(b, 31, 5, 1); beam(b, 44, 4, .8, .9); rubble(b, 40, 4.2, .9, .4); for (let i = 0; i < 9; i++) tone(b, 'sine', [523, 494, 440, 392, 349, 330, 294, 262, 247][i], [523, 494, 440, 392, 349, 330, 294, 262, 247][i] * .97, .9, .13, { at: .5 + i * .34, fm: 5, dev: 5 }); thump(b, 30, 2, 2, 3.6); hiss(b, 'lowpass', 700, 90, 3, 1.2, { at: 3.6 }); },
  bossTell: (b, p) => { beam(b, 40 * p, 1.2, .9); servo(b, 28 * p, 96 * p, 1.1, .5); }, bossDown: (b) => { S.fall(b, .6); rubble(b, 50, 5, 1, 1.2); thump(b, 26, 2.6, 2.2, 2.2); [392, 494, 587, 784].forEach((f, i) => tone(b, 'triangle', f, f, 4, .14, { at: 3.6 + i * .22, a: .3 })); },
};

export function sfx(name, o = {}) {            // o: {x,z,gain,pitch}
  if (!ac || !live() || !S[name]) return; const small = name === 'foot' || name === 'splash' || name === 'timber';
  if (voices > (small ? 80 : 320)) { debug.skipped[name] = (debug.skipped[name] || 0) + 1; return; }                  // a busy moment drops footsteps, never your fist
  if (small && o.x !== undefined && G.player && Math.hypot(o.x - G.player.x, o.z - G.player.z) > 26) return;
  const t = ac.currentTime; if (t - (last[name] ?? -1) < .045) return; last[name] = t; debug.played[name] = (debug.played[name] || 0) + 1;
  try {
    let v = o.gain ?? 1, pan = 0; const p = G.player, c = G.camera;
    if (o.x !== undefined && p) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > (o.far ? 170 : 75)) return; v *= 1 / (1 + Math.pow(d / (o.far ? 40 : 15), 1.5)); const e = c.matrixWorld.elements; pan = clamp((dx * e[0] + dz * e[2]) / Math.max(6, d), -.8, .8); }
    const g = ac.createGain(); g.gain.value = v; let tail = g;
    if (pan && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = pan; g.connect(s); tail = s; }
    tail.connect(out); const w = ac.createGain(); w.gain.value = .32; tail.connect(w).connect(wet);
    S[name](g, (o.pitch ?? 1) * (.95 + Math.random() * .1)); setTimeout(() => { tail.disconnect(); w.disconnect(); }, 6000);
  } catch (e) { debug.error = name + ': ' + e.message; }                      // sound is never worth a crash
}

// ---- ambience: swell, wind, and the radio in every lit room you wear. You can hear how much of you is left.
const RADIO = [[98, 123.5, 146.8, 185], [87.3, 110, 130.8, 164.8], [73.4, 110, 138.6, 174.6], [82.4, 103.8, 123.5, 146.8]];
function startAmbience() {
  const loop = (buf, type, f, q, v) => { const n = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = v; n.connect(k).connect(g).connect(out); n.start(0, Math.random()); return { k, g }; };
  const room = ac.createBiquadFilter(), rg = ac.createGain(); room.type = 'bandpass'; room.frequency.value = 620; room.Q.value = .6; rg.gain.value = 0; room.connect(rg); rg.connect(out); rg.connect(wet);
  const voices = RADIO[0].map((f, i) => { const n = ac.createOscillator(), g = ac.createGain(); n.type = i % 2 ? 'triangle' : 'sawtooth'; n.frequency.value = f * 2; g.gain.value = 0; n.connect(g).connect(room); n.start(); return { n, g }; });
  amb = { swell: loop(brown, 'lowpass', 240, .5, .3), lap: loop(white, 'bandpass', 900, .7, .01), wind: loop(brown, 'bandpass', 520, .8, .06), room, rg, voices, bar: 0, next: 0, beat: 0, step: 0, heat: 0 };
}
let padTry = 0;
export function update(dt) {
  if (input.device === 'pad' && (!ac || ac.state !== 'running') && (padTry -= dt) < 0) { padTry = 1; unlock(); }
  if (!ac || !amb || !live()) return; const t = ac.currentTime, set = (a, v, k = .4) => a.setTargetAtTime(v, t, k), p = G.player, play = G.mode !== 'title';
  const s = .5 + .5 * Math.sin(t * .62), s2 = .5 + .5 * Math.sin(t * .37 + 1.3); set(amb.swell.g.gain, .2 + s * .22 + G.night * .1); set(amb.swell.k.frequency, 170 + s * 190); set(amb.lap.g.gain, .008 + s2 * s2 * .03); set(amb.wind.g.gain, .03 + G.night * .06);
  const rs = p?.rooms ? Object.values(p.rooms).filter(Boolean) : [], on = play && p && !p.dead && !p.dark ? rs.filter((r) => r.lit).length : 0, hurt = p?.lastHit && G.t - p.lastHit < .5 ? 1 : 0;
  if (t > amb.next) { amb.next = t + 3.2; amb.bar = (amb.bar + 1) % 4; amb.voices.forEach((v, i) => set(v.n.frequency, RADIO[amb.bar][i] * 2, .08)); } amb.voices.forEach((v, i) => { set(v.g.gain, on > i ? .1 / (1 + i * .3) * (.75 + .25 * Math.sin(t * 4.6 + i)) : 0, .2); set(v.n.detune, hurt * (i % 2 ? 60 : -90) + Math.sin(t * .9 + i) * 5, .04); }); set(amb.rg.gain, on ? .34 + Math.min(4, on) * .05 : 0, .4); set(amb.room.frequency, hurt ? 1500 : 620, .05);
  let foes = 0; if (G.mode === 'play' && p) for (const h of G.bots || []) if (h.foe === p && !h.dead && h.state === 'fight') foes++; const boss = G.boss && !G.boss.dead && G.boss.foe ? 1 : 0; amb.heat += ((boss ? 1 : foes ? .7 : 0) - amb.heat) * Math.min(1, dt * (foes || boss ? 2.5 : .6));
  if (amb.heat > .06) { if (amb.beat < t - .4) amb.beat = t + .02; const len = 60 / (boss ? 84 : 72) / 2; while (amb.beat < t + .1) { const i = amb.step++ % 8, at = Math.max(0, amb.beat - t), v = amb.heat; if (i % 4 === 0) thump(out, i ? 58 : 48, .34, .6 * v, at); if (boss ? i % 2 === 0 : i === 0 || i === 3 || i === 6) tone(out, 'sawtooth', [55, 55, 55, 65.4, 55, 55, 49, 49][i], 50, .3, .16 * v, { at, lp: 260 + 240 * v, q: 3 }); if (i === 6 || (boss && i === 2)) beam(out, 98, .3, .12 * v, at); amb.beat += len; } }
}
