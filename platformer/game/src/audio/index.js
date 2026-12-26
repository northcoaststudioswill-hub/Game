// Audio engine: buses, bells on a rising scale, positional effects, adaptive music, muffle, limiter. Echo.
// Recorded files live in assets/audio (see CREDITS.md). Anything missing falls back to a synthesised version.
import { createBank } from './instruments.js';
import { playTrack, trackInstruments, TRACKS } from './score.js';
import STEMS from './stems.js';
const URL_ = n => new URL(`../../assets/audio/${n}.mp3`, import.meta.url).href;
const FILES = ['clank', 'shellbreak', 'slam', 'step_sand', 'step_stone', 'step_wood', 'throw', 'zip', 'splash', 'column', 'tell_snapper', 'tell_charger', 'tell_spitter', 'tell_drifter', 'tell_puffer', 'spit', 'greatbell', 'boss_step', 'boss_roar', 'boss_crack', 'whale'];
const LAZY = ['seareturn', 'floodrise', 'amb_mesas', 'amb_wrecks', 'amb_cathedral'];
const LOOPS = { mus_mesas: [5.93, 74.51009], floodrise: [.1, 7.0], amb_mesas: [.1, 9.0], amb_wrecks: [.1, 9.0], amb_cathedral: [.1, 9.0] };
// every piece is a calm loop, and most have a second `hot` loop in exact step with it that fades in with the action. Bells are tuned to root and scale.
const LEVEL = 1.12, MUSIC = { mesas: { calm: 'mus_mesas', beat: 60 / 112, root: 62, scale: 'major', gain: [(STEMS.mesas?.gain?.[0] ?? .9) * LEVEL] } };   // loops are matched to -18 LUFS calm, -15 with the hot layer (tools/match-loudness.py)
for (const [id, t] of Object.entries(STEMS)) { if (!t.sec) continue; const l = t.once ? null : [.1, .1 + t.sec]; MUSIC[id] = { calm: `mus_${id}_calm`, hot: t.stems.includes('hot') && `mus_${id}_hot`, beat: t.beat, six: t.six, root: t.root, scale: t.scale, gain: (t.gain || [1, 1]).map(g => g * LEVEL), once: t.once }; for (const k of t.stems) LOOPS[`mus_${id}_${k}`] = l; }
MUSIC.peal = MUSIC.cathedral;
const musicFiles = id => MUSIC[id] ? [MUSIC[id].calm, MUSIC[id].hot].filter(Boolean) : [];
const SCALES = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] };
const LIM = { step_sand: [2, .09], step_stone: [2, .09], step_wood: [2, .09], shellbreak: [3, .05], clank: [2, .08], spit: [3, .06], column: [2, .1], whale: [1, 4], boss_step: [3, .1] };

// the single-file build carries the sounds inside the page as data URIs
const bytes = async n => { const d = window.__ASSETS?.[`assets/audio/${n}.mp3`]; if (d) { const b = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; } const r = await fetch(URL_(n)); if (!r.ok) throw r.status; return r.arrayBuffer(); };

export function buildEngine(ctx, { files = {}, volumes = {} } = {}) {
  const node = (t, o = {}) => { const n = ctx['create' + t](); for (const k in o) n[k]?.setValueAtTime ? n[k].value = o[k] : n[k] = o[k]; return n; };
  const lim = node('DynamicsCompressor', { threshold: -5, knee: 3, ratio: 20, attack: .002, release: .16 }), out = node('Gain'), silence = node('Gain'); out.gain.value = volumes.master ?? .9;
  silence.connect(lim); lim.connect(out); out.connect(ctx.destination);
  const sfxVol = node('Gain'), musVol = node('Gain'), sfxLP = node('BiquadFilter', { type: 'lowpass', frequency: 20000, Q: .3 }), musLP = node('BiquadFilter', { type: 'lowpass', frequency: 20000, Q: .3 }), duckG = node('Gain');
  sfxLP.connect(sfxVol); sfxVol.connect(silence); musLP.connect(duckG); duckG.connect(musVol); musVol.connect(silence);
  // bells get their own gentle compressor so a long chain stacks without turning harsh, plus a beat-synced echo
  const bellIn = node('Gain', { gain: .8 }), bellComp = node('DynamicsCompressor', { threshold: -20, knee: 12, ratio: 5, attack: .004, release: .12 }), bellHi = node('BiquadFilter', { type: 'highshelf', frequency: 3800, gain: -5 });
  bellIn.connect(bellHi); bellHi.connect(bellComp); bellComp.connect(sfxLP);
  const echo = ctx.createDelay(1.5), fb = node('Gain', { gain: .28 }), echoLP = node('BiquadFilter', { type: 'lowpass', frequency: 2200 }), echoWet = node('Gain', { gain: .22 });
  echo.delayTime.value = .4; bellHi.connect(echo); echo.connect(echoLP); echoLP.connect(fb); fb.connect(echo); echoLP.connect(echoWet); echoWet.connect(sfxLP);
  const rev = ctx.createConvolver(), revIn = node('Gain', { gain: .22 }); revIn.connect(rev); rev.connect(sfxLP); bellHi.connect(revIn);
  function room(sec, tone) { const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const x = i / n; lp += ((Math.random() * 2 - 1) - lp) * (tone * (1 - x * .75)); d[i] = lp * Math.exp(-5.5 * x) * Math.min(1, i / 300); } } rev.buffer = b; }
  room(1.4, .5);
  const bank = createBank(ctx), voices = [], last = {}; let scale = { root: 62, name: 'major' };
  const E = {
    ctx, bank, rev, revIn, room, sfxVol, musVol, musLP, sfxLP, duckG, out, silence, bellIn, echo, files, voices, voiceCount: () => voices.length,
    setScale(root, name) { scale = { root, name }; },
    degree(i) { const s = SCALES[scale.name], n = s.length; return scale.root + s[((i % n) + n) % n] + 12 * Math.floor(i / n); },
    track(name, src, g, end, max = 4) {
      const now = ctx.currentTime; for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < now) voices.splice(i, 1);
      const same = voices.filter(v => v.name === name), kill = v => { voices.splice(voices.indexOf(v), 1); try { v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, .025); v.src.stop(now + .15); } catch { } };
      if (same.length >= max) kill(same[0]); else if (voices.length >= 26) kill(voices[0]);
      voices.push({ name, src, g, end });
    },
    out3d(pan, wet = 0) { const p = ctx.createStereoPanner ? node('StereoPanner', { pan }) : node('Gain'); p.connect(sfxLP); if (wet) { const w = node('Gain', { gain: wet }); p.connect(w); w.connect(revIn); } return p; },
    sample(name, { gain = 1, rate = 1, pan = 0, wet = .4, at = 0, max } = {}) {
      const b = files[name]; if (!b) return false; const now = ctx.currentTime + at, L = LIM[name]; if (L && now - (last[name] ?? -9) < L[1]) return true; last[name] = now;
      const s = ctx.createBufferSource(), g = node('Gain', { gain }); s.buffer = b; s.playbackRate.value = rate; s.connect(g); g.connect(E.out3d(pan, wet)); s.start(now); E.track(name, s, g, now + b.duration / rate, max ?? L?.[0] ?? 3); return true;
    },
    // synthesised helpers
    tone(f0, f1, dur, { type = 'sine', gain = .3, pan = 0, at = 0, attack = .004, wet = .2 } = {}) { const t = ctx.currentTime + at, o = node('Oscillator', { type }), g = ctx.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(E.out3d(pan, wet)); o.start(t); o.stop(t + dur + .02); },
    hiss(f0, f1, dur, { gain = .3, pan = 0, at = 0, q = .8, attack = .004, wet = .2, type = 'bandpass' } = {}) { const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = node('BiquadFilter', { type, Q: q }), g = ctx.createGain(); s.buffer = E.noise ??= (() => { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })(); s.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(E.out3d(pan, wet)); s.start(t, Math.random() * .8); s.stop(t + dur + .02); },
    ring(midi, { gain = .5, pan = 0, at = 0, inst = 'bell', max = 7 } = {}) { const t = ctx.currentTime + at, p = node('StereoPanner', { pan: pan * .6 }); p.connect(bellIn); const v = bank.note(inst, midi, t, { gain, dest: p }); E.track('ring', v.s, v.g, t + 3, max); },
    // the heart of it: ring number `chain` in a row climbs the scale; past two octaves it stays high and adds harmony
    chainBell(chain, { perfect = false, pan = 0, gain = .5, dull = false } = {}) {
      let i = Math.max(0, chain - 1); if (i > 11) i = 8 + (i - 8) % 5; const m = E.degree(i);
      E.ring(m, { gain: gain * (dull ? .55 : 1), pan }); if (chain >= 4) E.ring(E.degree(i - 3), { gain: gain * .35, pan: -pan }); if (chain >= 8) E.ring(E.degree(i - 5), { gain: gain * .3, pan });
      if (perfect) { E.ring(m + 12, { gain: gain * .5, pan }); for (let k = 1; k <= 4; k++) E.ring(E.degree(i + k) + (i > 7 ? 0 : 12), { gain: gain * .2, at: .045 * k, pan: (k % 2 ? .5 : -.5), inst: 'box' }); }
    },
    chord(n = 3, gain = .3) { [0, 2, 3, 5, 7].slice(0, n).forEach((d, k) => E.ring(E.degree(d), { gain, at: k * .055, pan: (k - 1.5) * .25 })); },
    muffle(x, tc = .15) { const f = 20000 * (420 / 20000) ** Math.min(1, Math.max(0, x)); for (const n of [sfxLP, musLP]) n.frequency.setTargetAtTime(f, ctx.currentTime, tc); },
    duck(depth = .5, t = .5) { const n = ctx.currentTime, g = duckG.gain; g.cancelScheduledValues(n); g.setTargetAtTime(1 - depth, n, .015); g.setTargetAtTime(1, n + t * .35, t * .45); },
    startMusic(id, fade = 1.2) {
      const bus = ctx.createGain(), now = ctx.currentTime; bus.gain.setValueAtTime(0, now); bus.gain.linearRampToValueAtTime(files[MUSIC[id]?.calm] ? 1 : TRACKS[id]?.vol ?? 1, now + fade); bus.connect(musLP); const stopBus = (h, f) => { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, Math.max(.01, f / 3)); setTimeout(() => { h.kill?.(); bus.disconnect(); }, f * 1000 + 300); };
      const R = MUSIC[id];
      if (R && files[R.calm]) {
        const t0 = now + .06, srcs = [], put = (name, gain) => { const s = ctx.createBufferSource(), g = node('Gain', { gain }), l = LOOPS[name]; s.buffer = files[name]; if (l) { s.loop = true;[s.loopStart, s.loopEnd] = l; } s.connect(g); g.connect(bus); s.start(t0, l ? l[0] : 0); srcs.push(s); return g; };
        put(R.calm, R.gain[0]); const hot = R.hot && files[R.hot] ? put(R.hot, 0) : null; let level = 0, sh = null, next = t0, k = 0, on = false, ended = false;
        E.setScale(R.root, R.scale); echo.delayTime.setTargetAtTime(Math.min(1.4, R.beat * (R.six ? 2 / 3 : .75)), now, .05); if (R.once) srcs[0].onended = () => { ended = true; };
        if (!hot && id === 'mesas') { sh = ctx.createGain(); sh.gain.value = 0; sh.connect(bus); }   // the recording has no second loop: chains add an open D and A shimmer with no beat of its own
        return { id, get live() { return !ended; }, get hot() { return level; }, pump() { while (sh && next < ctx.currentTime + .3) { if (on && next > ctx.currentTime) bank.note('strings', [62, 69, 74, 69][k++ % 4], next, { gain: .1, dur: 1.1, attack: .5, release: .7, dest: sh }); next += .8; } },
          intensity(x) { if (sh) { on = x > .3; sh.gain.setTargetAtTime(Math.max(0, x - .3) * 1.3, ctx.currentTime, .4); } if (hot) { const w = Math.min(1, Math.max(0, (x - .15) / .45, id === 'cathedral' || id === 'peal' ? .35 : id === 'hermit' ? .25 : 0)); if (Math.abs(w - level) > .02) { hot.gain.setTargetAtTime(w * (R.gain[1] ?? R.gain[0]), ctx.currentTime, w > level ? .45 : 1.8); level = w; } } }, kill() { for (const s of srcs) try { s.stop(); } catch { } }, stop(f = 1) { stopBus(this, f); } };
      }
      const id2 = TRACKS[id] ? id : 'title', T = TRACKS[id2]; E.setScale(T.root, T.scale); const tr = playTrack(ctx, bank, id2, bus, now + .12); echo.delayTime.setTargetAtTime(Math.min(1.4, tr.beat * (T.steps === 16 ? .75 : 2 / 3)), now, .05);
      return { id, get live() { return tr.live; }, pump: a => tr.pump(a), intensity: x => tr.intensity(x), renderAll: s => tr.renderAll(s), stop(f = 1) { tr.stop(); stopBus(this, f); } };
    },
    loop(name, gain, fade = 1.5) { const b = files[name]; if (!b) return null; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true;[s.loopStart, s.loopEnd] = LOOPS[name]; g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(gain, ctx.currentTime + fade); s.connect(g); g.connect(sfxLP); s.start(); return { g, stop(f = 1) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, f / 3); s.stop(ctx.currentTime + f + .5); } }; },
  };
  return E;
}

// one table for every named sound. (E, o) => void ; o = {gain, rate, pan, note}
const S = (n, gain = 1, spread = .06, extra) => (E, o) => { if (!E.sample(n, { gain: gain * o.gain, rate: o.rate * (1 + (Math.random() * 2 - 1) * spread), pan: o.pan, ...extra })) (FALL[n.split('_')[0]] || FALL.any)(E, o); };
const FALL = {
  any: (E, o) => E.hiss(900, 300, .2, { gain: .25 * o.gain, pan: o.pan }), step: (E, o) => E.hiss(1400, 500, .06, { gain: .12 * o.gain, pan: o.pan }), slam: (E, o) => { E.tone(150, 42, .5, { gain: .8 * o.gain }); E.hiss(700, 120, .35, { gain: .4 * o.gain }); },
  clank: (E, o) => { E.tone(310, 290, .12, { type: 'triangle', gain: .5 * o.gain }); E.hiss(1800, 900, .05, { gain: .3 * o.gain }); }, throw: (E, o) => E.hiss(700, 2600, .18, { gain: .25 * o.gain }), zip: (E, o) => E.hiss(600, 4200, .2, { gain: .3 * o.gain }), splash: (E, o) => E.hiss(3000, 500, .7, { gain: .4 * o.gain }),
  tell: (E, o) => E.tone(300, 720, .4, { type: 'square', gain: .08 * o.gain, pan: o.pan }), boss: (E, o) => { E.tone(90, 32, .9, { gain: .9 * o.gain }); E.hiss(400, 80, .7, { gain: .5 * o.gain }); }, greatbell: (E, o) => E.ring(38, { inst: 'lowbell', gain: .9 * o.gain }), whale: (E, o) => E.tone(150, 230, 2.5, { gain: .12 * o.gain, attack: .6, wet: 1 }),
};
export const SOUNDS = {
  clank: S('clank', .8), shellbreak: S('shellbreak', .75, .1), slam: S('slam', .85, .04), splash: S('splash', .7), column: S('column', .5), vent: S('column', .5), spit: S('spit', .5, .1), zip: S('zip', .4), throw: S('throw', .34, .08),
  step_sand: S('step_sand', .3, .14), step_stone: S('step_stone', .26, .12), step_wood: S('step_wood', .34, .12), step_coral: S('step_stone', .22, .15), step_metal: (E, o) => { S('step_stone', .2, .1)(E, o); E.tone(620, 600, .09, { type: 'triangle', gain: .05 * o.gain }); },
  tell_snapper: S('tell_snapper', .8, .03), tell_charger: S('tell_charger', .7, .03), tell_spitter: S('tell_spitter', .75, .03), tell_drifter: S('tell_drifter', .5, .03), tell_puffer: S('tell_puffer', .6, .03),
  boss_step: S('boss_step', .95, .08), boss_roar: S('boss_roar', .9, .03), boss_crack: S('boss_crack', 1, .02), greatbell: S('greatbell', 1, 0, { wet: .9 }), whale: S('whale', .3, .1, { wet: 1 }), seareturn: S('seareturn', 1, 0),
  jump: (E, o) => { E.tone(210, 430, .13, { type: 'triangle', gain: .17 * o.gain }); E.hiss(900, 2200, .1, { gain: .06 * o.gain }); },
  flutter: (E, o) => { for (let i = 0; i < 3; i++) E.hiss(1100 + i * 350, 700, .07, { gain: .15 * o.gain, at: i * .055 }); E.tone(330, 620, .18, { type: 'triangle', gain: .14 * o.gain }); },
  longjump: (E, o) => { E.tone(160, 520, .24, { type: 'triangle', gain: .18 * o.gain }); E.hiss(600, 2800, .26, { gain: .12 * o.gain }); },
  land: (E, o) => { E.tone(130, 62, .12, { gain: .34 * o.gain }); E.hiss(700, 260, .1, { gain: .12 * o.gain }); },
  pearl: (E, o) => { const m = E.degree(5 + (o.note % 11)) + 12; E.ring(m, { inst: 'box', gain: .3 * o.gain, pan: o.pan, max: 7 }); E.tone(1500, 2600, .05, { gain: .04 * o.gain }); },
  relic: (E, o) => { [0, 2, 4, 5, 7, 9, 10].forEach((d, i) => E.ring(E.degree(d) + 12, { inst: i % 2 ? 'box' : 'bell', gain: .32 * o.gain, at: i * .085, pan: i % 2 ? .4 : -.4, max: 10 })); },
  checkpoint: (E, o) => [0, 3, 5].forEach((d, i) => E.ring(E.degree(d + 2), { gain: .36 * o.gain, at: i * .11 })),
  airring: (E, o) => { E.ring(E.degree(0) - 12, { gain: .2 * o.gain }); E.hiss(1600, 700, .12, { gain: .1 * o.gain }); },
  hurt: (E, o) => { S('clank', .7, .02)(E, { ...o, rate: .72 }); E.ring(E.degree(0) - 11, { inst: 'marimba', gain: .5 }); E.tone(320, 110, .28, { type: 'triangle', gain: .2 }); },
  death: (E, o) => { [4, 3, 1, 0].forEach((d, i) => E.ring(E.degree(d) - 12, { inst: 'marimba', gain: .42, at: i * .12 })); }, respawn: (E, o) => { E.tone(180, 520, .3, { type: 'triangle', gain: .14 }); E.ring(E.degree(2), { gain: .25, at: .16 }); },
  spring: (E, o) => { E.tone(170, 620, .22, { type: 'triangle', gain: .26 * o.gain, pan: o.pan }); E.tone(340, 900, .16, { gain: .1 * o.gain, pan: o.pan }); }, crumble: (E, o) => { for (let i = 0; i < 5; i++) E.hiss(500 + Math.random() * 900, 200, .09, { gain: .16 * o.gain, at: i * .05 + Math.random() * .03, pan: o.pan }); },
  heal: (E, o) => [0, 2].forEach((d, i) => E.ring(E.degree(d + 5), { inst: 'box', gain: .3, at: i * .09 })),
  ui_move: E => E.tone(520, 560, .05, { type: 'triangle', gain: .09, wet: 0 }), ui_ok: E => { E.ring(E.degree(2) + 12, { inst: 'box', gain: .25 }); E.ring(E.degree(5) + 12, { inst: 'box', gain: .2, at: .07 }); }, ui_back: E => E.ring(E.degree(0) + 12, { inst: 'box', gain: .22 }),
  ui_count: (E, o) => E.tone(700 + (o.note % 20) * 40, 720 + (o.note % 20) * 40, .04, { type: 'triangle', gain: .07, wet: 0 }), clear: E => { [0, 2, 3, 5, 7, 8, 10].forEach((d, i) => E.ring(E.degree(d), { gain: .34, at: i * .1, max: 10 })); },
};

export default function create(G) {
  const set = G.save.data.settings, vol = k => (set[k] ?? { master: .9, music: .7, sfx: .9 }[k]); let ctx = null, E = null, mus = null, wanted = null, muffle = .12, tMuffle = 0, heat = 0, amb = null, flood = null, pearlN = 0, pearlT = -9, whaleT = 12, silenced = false, silentTimer = 0, pendingSilence = null;
  const files = {}, log = [], raw = {};
  // decoding needs no user gesture, so everything is ready before the first tap
  const off = () => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
  const load = n => raw[n] ??= bytes(n).then(b => off().decodeAudioData(b)).then(b => { files[n] = b; return b; }).catch(() => null);
  const quiet = G.TEST && !G.params.has('audio');
  const right = { x: 1, y: 0, z: 0 };
  function space(pos) { if (!pos) return { pan: 0, g: 1 }; const c = G.camera, e = c.matrixWorld.elements, dx = pos.x - c.position.x, dy = pos.y - c.position.y, dz = pos.z - c.position.z, d = Math.hypot(dx, dy, dz) || 1; return { pan: Math.max(-.85, Math.min(.85, (dx * e[0] + dy * e[1] + dz * e[2]) / d * Math.min(1, d / 6))), g: d < 14 ? 1 : Math.max(0, 1 - (d - 14) / 48) ** 1.6 }; }
  // decoded music is big (about 20 MB a loop). Small devices hold only what is playing; others also keep the breach and the piece before, so changes are instant.
  const small = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4; let recent = [];
  const evict = id => { recent = small ? [id] : [id, ...recent.filter(x => x !== id)].slice(0, 2); const keep = new Set([...recent, ...(small ? [] : ['breach'])].flatMap(musicFiles)); for (const n in files) if (n.startsWith('mus_') && !keep.has(n)) { delete files[n]; delete raw[n]; } };
  const A = {
    SOUNDS, log, files, get engine() { return E; }, get current() { return wanted; },
    unlock() {
      if (quiet) return; if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: 'interactive' }); E = buildEngine(ctx, { files, volumes: { master: vol('master') } }); A.volumes(); E.bank.preload(['bell', 'box', 'marimba']); E.muffle(muffle, .01); setInterval(pump, 60); if (wanted) { const w = wanted; wanted = null; A.music(w); } if (G.game?.level) ambience(G.game.levelId); }
      if (ctx.state !== 'running') ctx.resume();   // iOS also reports 'interrupted' after a call: any touch brings it back
      if (!A.primed) { A.primed = true; try { navigator.audioSession && (navigator.audioSession.type = 'playback'); } catch { } const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(); }
    },
    volumes() { if (!E) return; const t = ctx.currentTime; E.out.gain.setTargetAtTime(vol('master'), t, .03); E.musVol.gain.setTargetAtTime(vol('music') ** 1.5, t, .03); E.sfxVol.gain.setTargetAtTime(vol('sfx') ** 1.2, t, .03); },
    sfx(name, { pos, gain = 1, rate = 1, note = 0 } = {}) { if (G.TEST) { log.push([+G.time.t.toFixed(2), name]); if (log.length > 400) log.shift(); } if (!SOUNDS[name]) { if (!A.unknown.has(name)) { A.unknown.add(name); console.warn('no sound named', name); } return; } if (!E || ctx.state !== 'running') return; const s = space(pos); if (s.g < .02) return; SOUNDS[name](E, { gain: gain * s.g, rate, pan: s.pan, note }); },
    unknown: new Set(),
    music(id, fade = 1.2) {
      if (id === wanted) return; wanted = id; if (G.TEST) log.push([+G.time.t.toFixed(2), 'music:' + id]); if (!E) { if (!quiet) musicFiles(id).forEach(load); return; } mus?.stop(fade); mus = null; if (!id) return;
      Promise.all(musicFiles(id).map(load)).then(async () => { if (!files[MUSIC[id]?.calm]) await E.bank.preload(trackInstruments(TRACKS[id] ? id : 'title')); else if (id === 'mesas') await E.bank.preload(['strings']); if (wanted === id && !mus) { mus = E.startMusic(id, fade); evict(id); } });
    },
    setMuffle(x) { muffle = x; E?.muffle(x, .25); }, duck(d, t) { E?.duck(d, t); },
    // everything stops dead for `sec` (Infinity = until silence(0))
    silence(sec) { silenced = sec > 0; silentTimer = sec; if (E) { const g = E.silence.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(sec > 0 ? 0 : 1, t, sec > 0 ? .02 : .01); } },
    levelStart() { },
    frame(dt, real) {
      flushRing(); const P = G.player, st = G.game?.state; if (!P || !E) return;
      if (pendingSilence && (pendingSilence.in -= real) <= 0) { A.silence(pendingSilence.time + 1); pendingSilence = null; } if (silenced && (silentTimer -= real) <= 0) A.silence(0);
      tMuffle = Math.max(0, tMuffle - real); const sub = st === 'paused' ? .62 : st === 'dead' ? .5 : tMuffle > 0 ? .45 : P.state === 'swim' ? 0 : P.health === 1 && st === 'playing' ? .3 : muffle; if (Math.abs(sub - (A._m ?? -1)) > .01) { A._m = sub; E.muffle(sub, .12); }
      heat = Math.max(0, heat - real * .09); const sp = Math.hypot(P.vel.x, P.vel.z), want = Math.min(1, heat + Math.min(.55, (P.chain || 0) * .11) + (sp > 5 ? .22 : 0)); A.intensity = (A.intensity || 0) + (want - (A.intensity || 0)) * Math.min(1, real * (want > (A.intensity || 0) ? 3 : .5)); if (((A._i = (A._i || 0) + real)) > .25) { A._i = 0; if (G.peal?.active) heat = Math.max(heat, Math.min(.8, 1 - G.peal.water / 30)); if (flood && G.combat.flood?.on) flood.g.gain.setTargetAtTime(.1 + .55 * Math.max(0, Math.min(1, 1 - (P.pos.y - G.combat.flood.y - 3) / 16)), ctx.currentTime, .4); mus?.intensity(G.game.levelId === 'hermit' ? Math.max(A.intensity, A.phase * .3) : A.intensity); }
      if ((whaleT -= real) < 0 && st !== 'paused') { whaleT = 26 + Math.random() * 30; A.sfx('whale', { rate: .85 + Math.random() * .3 }); }
    },
    phase: 0, intensity: 0,
  };
  function pump() { if (ctx?.state === 'running' && !document.hidden) mus?.pump?.(.28); if (mus && mus.live === false && wanted === 'ending') A.music('title', 2); }
  function ambience(id) { if (!E) return; amb?.stop(1.5); amb = null; const f = { mesas: ['amb_mesas', .5], wrecks: ['amb_wrecks', .32], peal: ['amb_mesas', .5], deep: ['amb_cathedral', .55], cathedral: ['amb_cathedral', .5], hermit: ['amb_cathedral', .4] }[id]; if (f) load(f[0]).then(() => { if (G.game.levelId === id && !amb) amb = E.loop(...f); }); E.room({ mesas: 1.3, wrecks: 1, deep: 4.4, cathedral: 3.2, hermit: 2.8 }[id] || 1.2, id === 'mesas' ? .5 : .35); E.revIn.gain.value = id === 'deep' ? .6 : id === 'cathedral' || id === 'hermit' ? .4 : .24; }
  if (!quiet) FILES.forEach(load);
  for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, () => A.unlock(), { capture: true, passive: true });
  const quietDown = () => ctx?.suspend(), wake = () => { if (!document.hidden) ctx?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? quietDown() : wake()); addEventListener('pagehide', quietDown); addEventListener('pageshow', wake);

  const on = (n, f) => G.events.on(n, f), sfx = A.sfx; let stepN = 0;
  const levelMusic = () => G.game.levelId;
  on('level:start', ({ id }) => { if (!quiet && !small && id !== 'hermit' && G.game.state !== 'title') setTimeout(() => load('mus_breach_calm'), 6000); A.phase = 0; heat = 0; flood?.stop(.5); flood = null; A.silence(0); ambience(id); if (G.game.state === 'title' || G.game.state === 'boot') A.music('title'); else A.music(id); });
  on('state', ({ state, from }) => { if (state === 'title') A.music('title'); else if (state === 'playing' && (from === 'boot' || from === 'title' || from === 'clear' || from === 'ending')) A.music(levelMusic()); else if (state === 'ending') { A.silence(0); A.music('ending', 2); } if (state === 'paused') sfx('ui_back'); });
  on('player:jump', e => sfx(e.long ? 'longjump' : e.air ? 'flutter' : 'jump'));
  on('player:land', e => { sfx('land', { gain: Math.min(1.4, .3 + (e.speed || 0) / 22) }); sfx(stepName(e.surface), { gain: 1.4 }); });
  const stepName = s => SOUNDS['step_' + s] ? 'step_' + s : 'step_sand';
  on('player:step', e => sfx(stepName(e.surface), { rate: stepN++ % 2 ? 1.07 : .95 }));
  on('player:throw', () => sfx('throw')); on('player:zip', () => sfx('zip')); on('player:slam', () => sfx('throw', { rate: .7 }));
  let ringInfo = null;   // the bell waits for the same frame's enemy:hit so it knows if this was dull or perfect
  on('ring', e => { const s = space(e.pos);
    if (e.kind === 'air' || (!e.target && e.kind !== 'slam')) return sfx('airring');
    if (e.kind === 'slam') { sfx('slam', { gain: Math.min(1.1, .6 + (e.power || 1) * .25) }); E?.duck(.35, .35); if (!e.target) { if (E && ctx.state === 'running') E.ring(E.degree(0) - 12, { gain: .3 }); return; } }
    ringInfo = { chain: e.chain || 1, pan: s.pan }; });
  let hit = null;
  function flushRing() { if (!ringInfo) { hit = null; return; } const r = ringInfo; ringInfo = null; if (G.TEST) log.push([+G.time.t.toFixed(2), `bell:${r.chain}${hit?.perfect ? ':perfect' : hit ? ':dull' : ''}`]); if (E && ctx.state === 'running') { E.chainBell(r.chain, { pan: r.pan, perfect: hit?.perfect, dull: hit && !hit.perfect }); if (hit?.perfect) E.duck(.45, .5); if (G.game.levelId === 'deep') [[.5, 0, -.8, .16], [1.05, 2, .85, .09]].forEach(([at, up, pan, gain]) => E.ring(E.degree(Math.min(11, r.chain - 1) + up), { at, pan, gain, inst: 'box' })); } /* down here something answers */ hit = null; }
  on('enemy:hit', e => { hit = e; heat = Math.min(1, heat + .25); if (!e.perfect) sfx('clank', { pos: e.pos }); });
  on('enemy:die', e => { sfx('shellbreak', { pos: e.pos, rate: e.perfect ? 1.1 : .95 }); heat = Math.min(1, heat + .15); });
  on('enemy:tell', e => { heat = Math.min(1, heat + .2); if (SOUNDS['tell_' + e.type]) sfx('tell_' + e.type, { pos: e.pos }); else sfx(e.type === 'boss' || e.type === 'hermit' ? 'boss_roar' : 'tell_charger', { pos: e.pos, gain: .7, rate: e.type === 'hermit' || e.type === 'boss' ? 1.35 : 1 }); });
  on('chain:end', e => { if (e.count >= 4 && E && ctx.state === 'running') E.chord(Math.min(5, e.count - 1), .2); });
  on('player:hurt', () => { sfx('hurt'); tMuffle = .5; E?.duck(.6, .6); }); on('player:death', () => sfx('death')); on('player:respawn', () => sfx('respawn'));
  on('collect', e => { if (e.kind === 'pearl') { const t = G.time.real; pearlN = t - pearlT < 1.1 ? pearlN + 1 : 0; pearlT = t; sfx('pearl', { note: pearlN }); } else if (e.kind === 'relic') { sfx('relic'); E?.duck(.55, 1.6); } });
  on('checkpoint', () => sfx('checkpoint')); on('player:heal', () => sfx('heal'));
  on('level:clear', () => { flood?.stop(1); flood = null; if (G.game.levelId !== 'hermit') setTimeout(() => sfx('clear'), 900); });
  let wash = null; on('ride', e => { if (e.step === 'start') { A.silence(0); A.music('breach', .8); sfx('whale', { gain: 1.2 }); if (E) load('floodrise').then(() => { wash ??= E.loop('floodrise', .4, 1.2); }); } else if (e.step === 'whale') { sfx('whale', { gain: 1.3 }); E?.duck(.7, .8); } else if (e.step === 'bay') { wash?.stop(2.5); wash = null; if (E && ctx.state === 'running') E.chord(5, .3); } }); on('level:unload', () => { wash?.stop(.3); wash = null; });
  on('breach', e => { sfx('splash', { gain: 1.1 }); if (e.enter) { A.music('breach', 1.5); } else A.music(levelMusic(), 1); });
  on('flood', () => { E && load('floodrise').then(() => { if (!flood) flood = E.loop('floodrise', .45, 3); }); heat = 1; });
  on('boss:start', () => { load('seareturn'); if (!small) load('mus_ending_calm'); A.phase = 1; sfx('boss_roar'); }); on('boss:phase', e => { A.phase = e.phase; });
  on('player:bounce', () => sfx('spring', { gain: .5 })); on('player:slide', () => sfx('throw', { rate: .55, gain: .7 })); on('player:skid', () => sfx('step_sand', { rate: .6, gain: 1.6 })); on('player:stroke', () => sfx('splash', { gain: .35, rate: 1.3 }));
  on('vent:open', e => sfx('vent', { pos: e.pos, gain: 1.3 })); on('gong', () => { heat = Math.min(1, heat + .08); }); on('bell:great', e => { sfx('greatbell', { pos: e.pos }); E?.duck(.7, 3); });
  on('enemy:return', e => { sfx('spit', { pos: e.pos, rate: 1.4 }); if (E && ctx.state === 'running') E.ring(E.degree(9), { gain: .35 }); }); on('enemy:bonk', e => sfx('clank', { pos: e.pos, rate: .8 })); on('enemy:bowl', e => sfx('shellbreak', { pos: e.pos, rate: 1.2 }));
  on('encounter:start', () => { heat = 1; }); on('encounter:clear', () => { heat = 0; if (E && ctx.state === 'running') E.chord(5, .3); });
  on('boss:stomp', e => { sfx('boss_step', { pos: e.pos }); E?.duck(.25, .3); }); on('boss:step', e => { if (E && ctx.state === 'running') { E.chord(2 + (e.step || 1) * 2, .32); } }); on('boss:hit', e => { if (e.by === 'crown') { sfx('boss_crack'); sfx('greatbell', { gain: .7 }); E?.duck(.6, 1.4); } }); on('boss:stagger', () => sfx('boss_roar', { rate: 1.2, gain: .7 })); on('boss:reset', () => { A.phase = 1; });
  // Lantern Deep: a lamp holds its note after it is rung, a door answers with a chord. The anglerfish breathes before it moves.
  on('lamp', e => { if (!E || ctx.state !== 'running') return; const s = space(e.pos), d = e.note ?? 2, bus = E.out3d(s.pan, .8); [0, 2].forEach(k => E.bank.note('pad', E.degree(d + k), ctx.currentTime, { gain: .09 * s.g, dur: 3.5, attack: .25, release: 2.5, dest: bus })); E.ring(E.degree(d + 5), { inst: 'box', gain: .3 * s.g, pan: s.pan, at: .08 }); });
  on('lamp:door', e => { sfx('crumble', { pos: e.pos, rate: .7, gain: 1.4 }); if (E && ctx.state === 'running') E.chord(5, .32); });
  on('angler:wake', () => { sfx('boss_roar', { rate: .55, gain: .6 }); E?.duck(.7, 2); }); on('angler:rise', () => { sfx('whale', { rate: .6, gain: 2 }); heat = 1; });
  // the cathedral bell goes down into the flood, and something puts it on
  on('bell:fall', () => A.music(null, .3)); on('hermit:wake', () => A.silence(0));
  on('peal:band', e => { if (e.band && E && ctx.state === 'running') { E.chord(Math.min(5, 2 + e.band), .32); heat = Math.min(1, heat + .3); } }); on('peal:over', e => { sfx('splash', { gain: 1.1 }); setTimeout(() => sfx(e.record ? 'clear' : 'death'), 700); });
  // prologue and epilogue (Pip's events)
  const say = (d, o) => { if (E && ctx.state === 'running') E.ring(E.degree(d), o); };
  on('cine:intro', () => sfx('greatbell', { gain: .28 }));
  on('story', e => { const st = e.step;
    if (st === 'calm') { A.music(null, .8); amb?.stop(.8); amb = null; load('seareturn'); load('floodrise'); A.setMuffle(.5); sfx('whale', { gain: 1.4 }); say(2, { gain: .14, at: 1.2, pan: -.7 }); say(4, { gain: .12, at: 1.9, pan: .6 }); say(5, { gain: .1, at: 2.7, pan: -.3 }); }
    else if (st === 'toll') sfx('greatbell', { gain: .9 });
    else if (st === 'crack') { sfx('greatbell', { gain: 1, rate: .92 }); sfx('boss_crack', { gain: 1.1 }); pendingSilence = { in: .5, time: 3 }; }
    else if (st === 'lift') { A.silence(0); pendingSilence = null; A.setMuffle(.3); if (E) load('floodrise').then(() => { flood?.stop(.2); flood = E.loop('floodrise', .7, 1.6); setTimeout(() => { A.setMuffle(.08); }, 1800); setTimeout(() => { flood?.stop(2.5); flood = null; }, 3600); }); sfx('whale', { rate: 1.15, gain: 2 }); }
    else if (st === 'dry') { flood?.stop(1.2); flood = null; A.setMuffle(.12); if (E) load('amb_mesas').then(() => { amb?.stop(.5); amb = E.loop('amb_mesas', .5, 1); }); }
    else if (st === 'eyes') { sfx('step_metal', { gain: 1.6 }); say(4, { inst: 'box', gain: .3 }); say(6, { inst: 'box', gain: .3, at: .12 }); }
    else if (st === 'boots') { sfx('step_wood', { gain: 2, rate: .95 }); sfx('land', { gain: .6 }); }
    else if (st === 'up') [4, 5, 6, 7].forEach((d, i) => say(d, { gain: .4, at: [0, .34, .5, .68][i] }));   // the theme's first four notes, on Tolly's own bell
    else if (st === 'end') { A.silence(0); pendingSilence = null; flood?.stop(.5); flood = null; A.setMuffle(.12); if (G.game.state === 'title') A.music('title'); }
    else if (st === 'home') { A.setMuffle(.12); if (!amb && E) load('amb_mesas').then(() => { amb ??= E.loop('amb_mesas', .4, 2); }); }
    else if (st === 'answer') say(5 + (e.n || 0) % 6, { gain: .32, pan: e.pan || 0 }); });
  // the finale (Knox's events): the shell opens and the music goes; inside, every good swing tolls lower and wider;
  // the last strike lands for a third of a second and then there is nothing at all, until the ring gets out and the sea comes home
  on('boss:die', () => { A.phase = 0; A.music(null, 1.5); sfx('boss_crack', { rate: .8 }); E?.chord(5, .3); });
  on('boss:finale', e => { if (e.step === 'fall') sfx('zip', { rate: .55 }); else if (e.step === 'inside') { amb?.stop(.4); amb = null; sfx('land', { rate: .8 }); } else if (e.step === 'ring') { A.silence(0); sfx('greatbell'); if (E && ctx.state === 'running') E.chord(5, .35); } });
  on('boss:swing', e => { if (e.good) sfx('greatbell', { gain: .22 + Math.min(.4, e.n * .07), rate: 1 }), E && ctx.state === 'running' && E.ring(E.degree(e.n + 1), { gain: .45 }); else sfx('step_wood', { gain: .8, rate: .7 }); });
  on('boss:bell', () => sfx('greatbell', { gain: 1.2 })); on('silence', e => { pendingSilence = { in: .34, time: e.time || 2.6 }; });
  on('ending', () => { sfx('seareturn'); A.music('ending', 2.5); });
  return A;
}
