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
for (const [id, t] of Object.entries(STEMS)) { if (!t.sec) continue; const l = t.once ? null : [.1, .1 + t.sec]; MUSIC[id] = { calm: `mus_${id}_calm`, hot: t.stems.includes('hot') && `mus_${id}_hot`, beat: t.beat, six: t.six, root: t.root, scale: t.scale, gain: (t.gain || [1, 1]).map(g => g * LEVEL * ({ deep: .82, wrecks: .93, cathedral: 1.15 }[id] || 1)),   /* evened out against real play: 25 s of each place, recorded (Finn) */ once: t.once }; for (const k of t.stems) LOOPS[`mus_${id}_${k}`] = l; }
MUSIC.peal = MUSIC.cathedral;
const musicFiles = id => MUSIC[id] ? [MUSIC[id].calm, MUSIC[id].hot].filter(Boolean) : [];
const SCALES = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] };
const HEAD = { clank: .078, shellbreak: .09 };   // seconds of nothing at the head of a recording: the knock on a shell came five pictures after it was seen (tools/listen.mjs loud)
const LIM = { step_sand: [2, .09], step_stone: [2, .09], step_wood: [2, .09], shellbreak: [3, .05], clank: [2, .08], spit: [3, .06], column: [2, .1], whale: [2, 0], boss_step: [3, .1] };

// the single-file build carries the sounds inside the page as data URIs
const bytes = async n => { const d = window.__ASSETS?.[`assets/audio/${n}.mp3`]; if (d) { const b = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; } const r = await fetch(URL_(n)); if (!r.ok) throw r.status; return r.arrayBuffer(); };

// what a phone's speaker takes away from each piece, given back above 400 Hz (Finn; measured with everything under 450 Hz removed)
const CHEST = { mesas: 8, deep: 5, hermit: 4, title: 4, wrecks: 4, cathedral: 3, peal: 3, breach: 3, ending: 3 };
export function buildEngine(ctx, { files = {}, volumes = {} } = {}) {
  const node = (t, o = {}) => { const n = ctx['create' + t](); for (const k in o) n[k]?.setValueAtTime ? n[k].value = o[k] : n[k] = o[k]; return n; };
  const lim = node('DynamicsCompressor', { threshold: -5, knee: 3, ratio: 20, attack: .002, release: .16 }), out = node('Gain'), silence = node('Gain'); out.gain.value = volumes.master ?? .9;
  const low = node('BiquadFilter', { type: 'highpass', frequency: 10, Q: .7 }), chest = node('BiquadFilter', { type: 'peaking', frequency: 640, Q: .5, gain: 0 }); let phone = false; silence.connect(low); low.connect(lim); lim.connect(out); out.connect(ctx.destination);
  const sfxVol = node('Gain'), musVol = node('Gain'), sfxLP = node('BiquadFilter', { type: 'lowpass', frequency: 20000, Q: .3 }), musLP = node('BiquadFilter', { type: 'lowpass', frequency: 20000, Q: .3 }), duckG = node('Gain');
  sfxLP.connect(sfxVol); sfxVol.connect(silence); musLP.connect(chest); chest.connect(duckG); duckG.connect(musVol); musVol.connect(silence);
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
    // a small speaker: away with what it cannot play, so the limiter has room for what it can
    get phone() { return phone; }, speaker(on) { phone = on; const t = ctx.currentTime; low.frequency.setTargetAtTime(on ? 140 : 10, t, .05); E.chest(E.now); }, chest(id) { E.now = id; chest.gain.setTargetAtTime(phone ? CHEST[id] ?? 3 : 0, ctx.currentTime, .1); },
    // THE SEAM (Finn): the old piece keeps going until the new one is really there, hands over on its own next beat, and four small bells in the new key run up to that beat
    beatAfter(m, wait = .34) { const n = ctx.currentTime + wait; return m?.t0 && m.beat ? m.t0 + Math.ceil((n - m.t0) / m.beat) * m.beat : n; },
    bridge(id, at, big = false) { const R = MUSIC[id]; if (R) E.setScale(R.root, R.scale); const n = ctx.currentTime, d = Math.max(.1, at - n); for (let k = 0; k < 4; k++) { const t = d - (4 - k) * .105; if (t > .01) E.ring(E.degree(k + (big ? 2 : 0)) + 12, { inst: 'box', gain: .13 + k * .035, at: t, pan: -.45 + k * .3, max: 10 }); } E.hiss(350, 5200, d + .05, { gain: big ? .16 : .08, attack: d * .92, q: .5, wet: .5 }); E.ring(E.degree(big ? 5 : 0) + (big ? 0 : 12), { gain: big ? .36 : .22, at: d }); if (big) E.tone(120, 46, .7, { gain: .3, at: d }); },
    degree(i) { const s = SCALES[scale.name], n = s.length; return scale.root + s[((i % n) + n) % n] + 12 * Math.floor(i / n); },
    track(name, src, g, end, max = 4) {
      const now = ctx.currentTime; for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < now) voices.splice(i, 1);
      const same = voices.filter(v => v.name === name), kill = v => { voices.splice(voices.indexOf(v), 1); try { v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, .025); v.src.stop(now + .15); } catch { } };
      if (same.length >= max) kill(same[0]); else if (voices.length >= 26) kill(voices[0]);
      voices.push({ name, src, g, end });
    },
    out3d(pan, wet = 0) { const p = ctx.createStereoPanner ? node('StereoPanner', { pan }) : node('Gain'); p.connect(sfxLP); if (wet) { const w = node('Gain', { gain: wet }); p.connect(w); w.connect(revIn); } return p; },
    sample(name, { gain = 1, rate = 1, pan = 0, wet = .4, at = 0, max, free } = {}) {
      const b = files[name]; if (!b) return false; const now = ctx.currentTime + at, L = LIM[name]; if (!free) { if (L && now - (last[name] ?? -9) < L[1]) return true; last[name] = now; }
      const s = ctx.createBufferSource(), g = node('Gain', { gain }); s.buffer = b; s.playbackRate.value = rate; s.connect(g); g.connect(E.out3d(pan, wet)); s.start(now, HEAD[name] || 0); E.track(free ? 'free' : name, s, g, now + b.duration / rate, max ?? L?.[0] ?? 3); return true;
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
    startMusic(id, fade = 1.2, when = 0) {
      const bus = ctx.createGain(), now = ctx.currentTime, full = files[MUSIC[id]?.calm] ? 1 : TRACKS[id]?.vol ?? 1; bus.gain.setValueAtTime(0, now); if (when) { bus.gain.setValueAtTime(0, when - .012); bus.gain.linearRampToValueAtTime(full, when + .02); } else bus.gain.linearRampToValueAtTime(full, now + fade); E.chest(id); const cut = (h, at) => { bus.gain.cancelScheduledValues(at - .01); bus.gain.setTargetAtTime(0, at - .01, .11); setTimeout(() => { h.kill?.(); bus.disconnect(); }, (at - ctx.currentTime) * 1000 + 900); }; bus.connect(musLP); const stopBus = (h, f) => { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, Math.max(.01, f / 3)); setTimeout(() => { h.kill?.(); bus.disconnect(); }, f * 1000 + 300); };
      const R = MUSIC[id];
      if (R && files[R.calm]) {
        // THE CREDITS (Echo): 24 bars of 2 s. Bars 9 to 16 begin on the same chord as the last eight, so they can go round as long as names are shown; credits(sec) says when the last chord has to fall, and it does
        if (id === 'ending') {
          const t0 = when || now + .06, gain = R.gain[0], b = files[R.calm], live = []; let end = t0 + 32, want = 0, last = false; E.setScale(R.root, R.scale); echo.delayTime.setTargetAtTime(Math.min(1.4, R.beat * 2 / 3), now, .05);
          const seg = (from, at) => { const s = ctx.createBufferSource(), g = ctx.createGain(), p = live[live.length - 1]; s.buffer = b; g.gain.setValueAtTime(from ? 0 : gain, Math.max(now, at - .03)); if (from) g.gain.linearRampToValueAtTime(gain, at); s.connect(g); g.connect(bus); s.start(Math.max(ctx.currentTime, at - .03), .1 + from - (from ? .03 : 0)); if (p) { p.g.gain.setValueAtTime(gain, at - .03); p.g.gain.linearRampToValueAtTime(0, at + .012); p.s.stop(at + .05); } live.push({ s, g }); return s; }; seg(0, t0); let over = false;
          return { id, t0, beat: R.beat, cut(at) { cut(this, at); }, get live() { return !over; }, get hot() { return 0; }, intensity() { }, get at() { return ctx.currentTime - t0; }, segments: live,
            pump() { if (last || ctx.currentTime < end - .4) return; if (want && end + 12 >= want - 1) { last = true; seg(32, end).onended = () => { over = true; }; } else { seg(16, end); end += 16; } },
            credits(sec) { const n = ctx.currentTime; if (last) return Math.max(sec, end + 12 - n); want = n + sec; let e = end; while (e + 12 < want - 1) e += 16; return e + 12 - n; },
            kill() { for (const x of live) try { x.s.stop(); } catch { } }, stop(f = 1) { stopBus(this, f); } };
        }
        const t0 = when || now + .06, srcs = [], put = (name, gain) => { const s = ctx.createBufferSource(), g = node('Gain', { gain }), l = LOOPS[name]; s.buffer = files[name]; if (l) { s.loop = true;[s.loopStart, s.loopEnd] = l; } s.connect(g); g.connect(bus); s.start(t0, l ? l[0] : 0); srcs.push(s); return g; };
        put(R.calm, R.gain[0]); const hot = R.hot && files[R.hot] ? put(R.hot, 0) : null; let level = 0, sh = null, next = t0, k = 0, on = false, ended = false;
        E.setScale(R.root, R.scale); echo.delayTime.setTargetAtTime(Math.min(1.4, R.beat * (R.six ? 2 / 3 : .75)), now, .05); if (R.once) srcs[0].onended = () => { ended = true; };
        if (!hot && id === 'mesas') { sh = ctx.createGain(); sh.gain.value = 0; sh.connect(bus); }   // the recording has no second loop: chains add an open D and A shimmer with no beat of its own
        return { id, t0, beat: R.beat, cut(at) { cut(this, at); }, get live() { return !ended; }, get hot() { return level; }, pump() { while (sh && next < ctx.currentTime + .3) { if (on && next > ctx.currentTime) bank.note('strings', [62, 69, 74, 69][k++ % 4], next, { gain: .1, dur: 1.1, attack: .5, release: .7, dest: sh }); next += .8; } },
          intensity(x) { if (sh) { on = x > .3; sh.gain.setTargetAtTime(Math.max(0, x - .3) * 1.3, ctx.currentTime, .4); } if (hot) { const w = Math.min(1, Math.max(0, (x - .15) / .45, id === 'cathedral' || id === 'peal' ? .35 : id === 'hermit' ? .25 : 0)); if (Math.abs(w - level) > .02) { hot.gain.setTargetAtTime(w * (R.gain[1] ?? R.gain[0]), ctx.currentTime, w > level ? .45 : 1.8); level = w; } } }, kill() { for (const s of srcs) try { s.stop(); } catch { } }, stop(f = 1) { stopBus(this, f); } };
      }
      const id2 = TRACKS[id] ? id : 'title', T = TRACKS[id2]; E.setScale(T.root, T.scale); const tr = playTrack(ctx, bank, id2, bus, when || now + .12); echo.delayTime.setTargetAtTime(Math.min(1.4, tr.beat * (T.steps === 16 ? .75 : 2 / 3)), now, .05);
      return { id, t0: when || now + .12, beat: tr.beat, cut(at) { cut(this, at); setTimeout(() => tr.stop(), (at - ctx.currentTime) * 1000 + 500); }, get live() { return tr.live; }, pump: a => tr.pump(a), intensity: x => tr.intensity(x), renderAll: s => tr.renderAll(s), stop(f = 1) { tr.stop(); stopBus(this, f); } };
    },
    // THE VOICE OF A PLACE is nine seconds long, and as a loop the same gull cried every 8.9 s for the whole game. So it is laid in pieces: another beginning each time, a little higher or lower, from another side, one fading into the next
    air(name, gain, fade = 1.5) {
      const b = files[name]; if (!b) return null; const [a, z] = LOOPS[name], g = ctx.createGain(), X = .7, live = new Set(); let at = ctx.currentTime, from = a + Math.random() * (z - a), tm = 0, off = false; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + fade); g.connect(sfxLP);
      const lay = () => { if (off) return; if (at < ctx.currentTime) at = ctx.currentTime; const len = 2.8 + Math.random() * 3.2, rate = .92 + Math.random() * .16, s = ctx.createBufferSource(), v = ctx.createGain(), p = node('StereoPanner', { pan: Math.random() * .9 - .45 }); s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = z; s.playbackRate.value = rate; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(1, at + X); v.gain.setValueAtTime(1, at + len); v.gain.linearRampToValueAtTime(0, at + len + X); s.connect(v); v.connect(p); p.connect(g); s.start(at, from); s.stop(at + len + X + .05); live.add(s); s.onended = () => { live.delete(s); p.disconnect(); };
        at += len; from = a + (from - a + len * rate + 1.5 + Math.random() * (z - a - 3)) % (z - a); tm = setTimeout(lay, Math.max(50, (at - ctx.currentTime - .6) * 1000)); }; lay();
      return { g, stop(f = 1) { off = true; clearTimeout(tm); const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, f / 3); for (const s of live) try { s.stop(n + f + .5); } catch { } } };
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
  tell_snapper: S('tell_snapper', 1.35, .03), tell_charger: S('tell_charger', .7, .03), tell_spitter: S('tell_spitter', .95, .03), tell_drifter: S('tell_drifter', .5, .03), tell_puffer: S('tell_puffer', .6, .03),
  boss_step: (E, o) => { S('boss_step', .95, .08)(E, o); if (E.phone) E.hiss(900, 260, .22, { gain: .5 * o.gain, pan: o.pan }); }, boss_roar: S('boss_roar', .9, .03), boss_crack: S('boss_crack', 1, .02), greatbell: S('greatbell', 1, 0, { wet: .9 }), whale: (E, o) => { S('whale', .3, .1, { wet: 1 })(E, o); if (E.phone) E.sample('whale', { gain: .55 * o.gain, rate: 2.6 * o.rate, pan: o.pan, wet: 1, max: 2 }); },   // two octaves and a bit higher beside it: a phone has never heard her otherwise
  seareturn: S('seareturn', 1, 0),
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
  spring: (E, o) => { E.tone(170, 620, .22, { type: 'triangle', gain: .26 * o.gain, pan: o.pan }); E.tone(340, 900, .16, { gain: .1 * o.gain, pan: o.pan }); }, crumble: (E, o) => { E.tone(118, 58, .16, { gain: .3 * o.gain, pan: o.pan }); for (let i = 0; i < 5; i++) { const at = i * .055 + Math.random() * .03; if (!E.sample('step_stone', { gain: (.85 - i * .12) * o.gain, rate: (.42 + Math.random() * .3) * o.rate, pan: o.pan, at, wet: .5, free: true, max: 8 })) E.hiss(500 + Math.random() * 900, 200, .09, { gain: .16 * o.gain, at, pan: o.pan }); } },   // the floor gives way: that has to be heard above the music. It lay 20 dB under it (tools/listen.mjs loud)
  heal: (E, o) => [0, 2].forEach((d, i) => E.ring(E.degree(d + 5), { inst: 'box', gain: .3, at: i * .09 })),
  // the menus are played on the same bells as the game: moving walks up and down the scale, yes opens, no closes, may not is wood
  ui_move: (E, o) => { const w = E.walk = ((E.walk ?? 0) + (o.rate < 1 ? 5 : 1)) % 6; E.ring(E.degree([0, 1, 2, 3, 2, 1][w]) + 12, { inst: 'box', gain: .11 * o.gain, max: 5 }); }, ui_tick: (E, o) => E.ring(E.degree(Math.max(0, Math.min(10, o.note | 0))) + 12, { inst: 'box', gain: .15 * o.gain, max: 4 }), ui_deny: E => { E.bank.note('marimba', E.degree(0) - 12, E.ctx.currentTime, { gain: .4, dest: E.out3d(0, .1) }); E.bank.note('marimba', E.degree(0) - 13, E.ctx.currentTime + .09, { gain: .3, dest: E.out3d(0, .1) }); },
  // the Hermit's flick, past your ear (Echo)
  swish: (E, o) => { E.hiss(700, 5200, .17, { gain: .42 * o.gain, pan: o.pan, attack: .05 }); E.tone(1500, 520, .05, { type: 'triangle', gain: .22 * o.gain, pan: o.pan }); },
  ui_play: E => { [0, 2, 4, 5, 7].forEach((d, i) => E.ring(E.degree(d), { gain: .26, at: i * .06, max: 10 })); E.hiss(300, 3000, .6, { gain: .1, attack: .3 }); }, ui_open: E => { E.hiss(500, 1800, .22, { gain: .07, attack: .08, wet: .1 }); E.ring(E.degree(3) + 12, { inst: 'box', gain: .12 }); }, ui_ask: E => { E.ring(E.degree(4), { gain: .2 }); E.ring(E.degree(3), { gain: .2, at: .16 }); }, ui_ok: E => { E.ring(E.degree(2) + 12, { inst: 'box', gain: .25 }); E.ring(E.degree(5) + 12, { inst: 'box', gain: .2, at: .07 }); }, ui_back: E => E.ring(E.degree(0) + 12, { inst: 'box', gain: .22 }),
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
  const burst = {}; const A = {
    SOUNDS, log, files, get engine() { return E; }, get current() { return wanted; },
    unlock() {
      if (quiet) return; if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: 'interactive' }); E = buildEngine(ctx, { files, volumes: { master: vol('master') } }); A.volumes(); E.bank.preload(['bell', 'box', 'marimba']); E.muffle(muffle, .01); setInterval(pump, 60); if (wanted) { const w = wanted; wanted = null; A.music(w); } if (G.game?.level) ambience(G.game.levelId); }
      if (ctx.state !== 'running') ctx.resume();   // iOS also reports 'interrupted' after a call: any touch brings it back
      if (!A.primed) { A.primed = true; try { navigator.audioSession && (navigator.audioSession.type = 'playback'); } catch { } const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(); }
    },
    volumes() { if (!E) return; const t = ctx.currentTime, sp = (set.speaker ?? (matchMedia('(pointer:coarse)').matches ? 'phone' : 'big')) === 'phone'; if (sp !== E.phone) E.speaker(sp); E.out.gain.setTargetAtTime(vol('master'), t, .03); E.musVol.gain.setTargetAtTime(vol('music') ** 1.5, t, .03); E.sfxVol.gain.setTargetAtTime(vol('sfx') ** 1.2, t, .03); },
    sfx(name, { pos, gain = 1, rate = 1, note = 0 } = {}) { if (G.TEST) { log.push([+G.time.t.toFixed(2), name]); if (log.length > 400) log.shift(); } if (!SOUNDS[name]) { if (!A.unknown.has(name)) { A.unknown.add(name); console.warn('no sound named', name); } return; } if (!E || ctx.state !== 'running') return; const s = space(pos); if (s.g < .02) return;
      // the same sound again within 45 ms is one lump twice as loud. So the second and third come a moment later and softer, like stones of one wall; a fourth not at all, a second footstep neither
      const now = ctx.currentTime, l = burst[name] ??= { t: -1, n: 0 }, o = { gain: gain * s.g, rate, pan: s.pan, note }; if (now - l.t < .045) { if (++l.n > 2 || name.startsWith('step_')) return; o.gain *= l.n > 1 ? .5 : .7; return void setTimeout(() => SOUNDS[name](E, o), l.n * 60); } l.t = now; l.n = 0; SOUNDS[name](E, o); },
    unknown: new Set(),
    music(id, fade = 1.2) {
      if (id === wanted) return; wanted = id; if (G.TEST) log.push([+G.time.t.toFixed(2), 'music:' + id]); if (!E) { if (!quiet) musicFiles(id).forEach(load); return; } const old = id && mus && fade <= 1.25 && !silenced && ctx.state === 'running' ? mus : null; if (!old) { mus?.stop(fade); mus = null; } if (!id) return;
      Promise.all(musicFiles(id).map(load)).then(async () => { if (!files[MUSIC[id]?.calm]) await E.bank.preload(trackInstruments(TRACKS[id] ? id : 'title')); else if (id === 'mesas') await E.bank.preload(['strings']); if (wanted !== id || (mus && mus !== old)) return; if (old && mus === old) { const at = E.beatAfter(old); if (id !== 'breach') E.bridge(id, at, old.id === 'title' && id !== 'title'); old.cut(at); mus = E.startMusic(id, fade, at); } else mus = E.startMusic(id, fade); evict(id); });
    },
    // the names need `sec` seconds: returns how long they may take so that the last chord falls exactly on the last word
    credits(sec) { if (G.TEST) log.push([+G.time.t.toFixed(2), 'credits:' + sec.toFixed(1)]); return ctx?.state === 'running' && mus?.id === 'ending' && mus.credits ? mus.credits(sec) : sec; },
    setMuffle(x) { muffle = x; E?.muffle(x, .25); }, duck(d, t) { E?.duck(d, t); },
    // everything stops dead for `sec` (Infinity = until silence(0))
    silence(sec) { silenced = sec > 0; silentTimer = sec; if (E) { const g = E.silence.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(sec > 0 ? 0 : 1, t, sec > 0 ? .02 : .01); } },
    levelStart() { },
    frame(dt, real) {
      flushRing(); const P = G.player, st = G.game?.state; if (!P || !E) return;
      if (pendingSilence && (pendingSilence.in -= real) <= 0) { A.silence(pendingSilence.time + 1); pendingSilence = null; } if (silenced && (silentTimer -= real) <= 0) A.silence(0);
      tMuffle = Math.max(0, tMuffle - real); const sub = st === 'paused' ? .62 : st === 'dead' ? .5 : tMuffle > 0 ? .45 : P.state === 'swim' ? 0 : P.health === 1 && st === 'playing' ? .3 : muffle; if (Math.abs(sub - (A._m ?? -1)) > .01) { A._m = sub; E.muffle(sub, .12); }
      heat = Math.max(0, heat - real * .09); const sp = Math.hypot(P.vel.x, P.vel.z), want = Math.min(1, heat + Math.min(.55, (P.chain || 0) * .11) + (sp > 5 ? .22 : 0)); A.intensity = (A.intensity || 0) + (want - (A.intensity || 0)) * Math.min(1, real * (want > (A.intensity || 0) ? 3 : .5)); if (((A._i = (A._i || 0) + real)) > .25) { A._i = 0; if (G.peal?.active) heat = Math.max(heat, Math.min(.8, 1 - G.peal.water / 30)); if (flood && G.combat.flood?.on) flood.g.gain.setTargetAtTime(.1 + .55 * Math.max(0, Math.min(1, 1 - (P.pos.y - G.combat.flood.y - 3) / 16)), ctx.currentTime, .4); mus?.intensity(G.game.levelId === 'hermit' ? Math.max(A.intensity, A.phase * .3) : A.intensity); }
      // whoever is glad (Nia's crabs) dances in time: a soft tick on every half beat of the music, louder the more they are
      if (mus?.t0 && mus.beat && st === 'playing') { const h = Math.floor((ctx.currentTime - mus.t0) / mus.beat * 2); if (h !== A._h) { A._h = h; const n = G.chars.life?.where?.()?.glad || 0; if (n) E.hiss(h % 2 ? 2600 : 1900, 1400, .035, { gain: .035 + .012 * Math.min(6, n), pan: h % 2 ? .35 : -.35, wet: .1 }); } }
      if ((whaleT -= real) < 0 && st !== 'paused') { whaleT = 26 + Math.random() * 30; A.sfx('whale', { rate: .85 + Math.random() * .3 }); }
    },
    phase: 0, intensity: 0,
    // the map: whoever stands on a place hears its first two bars on two instruments, the music of the menu makes room. Nothing is loaded for it
    place(id) {
      const T = id === 'mesas' ? { ...TRACKS.title, bpm: 132 } : TRACKS[id === 'peal' ? 'cathedral' : id]; for (const v of A._pv || []) { try { v.g.gain.setTargetAtTime(0, ctx.currentTime, .05); v.s.stop(ctx.currentTime + .4); } catch { } } A._pv = []; if (G.TEST) log.push([+G.time.t.toFixed(2), 'place:' + id]); if (!E || ctx.state !== 'running' || !T || id === A._place) return; A._place = id; clearTimeout(A._pt); A._pt = setTimeout(() => { A._place = null; }, 4000);
      const l = T.layers.filter(l => l.mel).sort((a, b) => (a.start || 0) - (b.start || 0) || b.gain - a.gain)[0]; if (!l) return; const step = 60 / T.bpm / (T.steps === 16 ? 4 : 3), dest = E.out3d(0, .5), first = l.mel.notes[0]?.[0] || 0, inst = { mesas: 'marimba', wrecks: 'harp', deep: 'box', cathedral: 'bell', hermit: 'lowbell', peal: 'box' }[id] || 'box', t = ctx.currentTime + .12;
      E.bank.preload([inst]).then(() => { for (const [at, , m] of l.mel.notes) { const s = (at - first) * step; if (s > 2.6) break; A._pv.push(E.bank.note(inst, m, t + s, { gain: .3, dest })); } }); E.duck(.6, 2.6);
    },
  };
  function pump() { if (ctx?.state === 'running' && !document.hidden) mus?.pump?.(.28); if (mus && wanted === 'ending' && !mus.credits && (mus.live === false || (mus.t0 && ctx.currentTime > mus.t0 + STEMS.ending.sec - 5))) A.music('breach', 5); }   // only where the recording is missing: the quiet piece from inside the sea underneath
  function ambience(id) { if (!E) return; amb?.stop(1.5); amb = null; const f = { mesas: ['amb_mesas', .5], wrecks: ['amb_wrecks', .32], peal: ['amb_mesas', .5], deep: ['amb_cathedral', .55], cathedral: ['amb_cathedral', .5], hermit: ['amb_cathedral', .4] }[id]; if (f) load(f[0]).then(() => { if (G.game.levelId === id && !amb) amb = E.air(...f); }); E.room({ mesas: 1.3, wrecks: 1, deep: 4.4, cathedral: 3.2, hermit: 2.8 }[id] || 1.2, id === 'mesas' ? .5 : .35); E.revIn.gain.value = id === 'deep' ? .6 : id === 'cathedral' || id === 'hermit' ? .4 : .24; }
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
  let hit = null, bowls = 0, bowlT = -9;
  function flushRing() { if (!ringInfo) { hit = null; return; } const r = ringInfo; ringInfo = null; if (G.TEST) log.push([+G.time.t.toFixed(2), `bell:${r.chain}${hit?.perfect ? ':perfect' : hit ? ':dull' : ''}`]); if (E && ctx.state === 'running') { E.chainBell(r.chain, { pan: r.pan, perfect: hit?.perfect, dull: hit && !hit.perfect }); if (hit?.perfect) E.duck(.45, .5); if (G.game.levelId === 'deep') [[.5, 0, -.8, .16], [1.05, 2, .85, .09]].forEach(([at, up, pan, gain]) => E.ring(E.degree(Math.min(11, r.chain - 1) + up), { at, pan, gain, inst: 'box' })); } /* down here something answers */ hit = null; }
  on('enemy:hit', e => { hit = e; heat = Math.min(1, heat + .25); if (!e.perfect) sfx('clank', { pos: e.pos }); });
  on('enemy:die', e => { sfx('shellbreak', { pos: e.pos, rate: e.perfect ? 1.1 : .95 }); heat = Math.min(1, heat + .15); });
  on('enemy:tell', e => { heat = Math.min(1, heat + .2); if (e.pos && G.player.pos && Math.hypot(e.pos.x - G.player.pos.x, e.pos.z - G.player.pos.z) < 18) E?.duck(.3, .55);   /* a danger near you: the music steps back for half a second */
    /* whoever cannot be seen calls louder: behind the lens or outside the picture the ear is all one has (Echo) */ let unseen = 1; if (e.pos && G.THREE) { const v = new G.THREE.Vector3(e.pos.x, e.pos.y, e.pos.z).project(G.camera); if (v.z > 1 || Math.abs(v.x) > 1.02 || Math.abs(v.y) > 1.1) unseen = 1.5; } if (SOUNDS['tell_' + e.type]) sfx('tell_' + e.type, { pos: e.pos, gain: unseen }); else sfx(e.type === 'boss' || e.type === 'hermit' ? 'boss_roar' : 'tell_charger', { pos: e.pos, gain: .7, rate: e.type === 'hermit' || e.type === 'boss' ? 1.35 : 1 }); });
  on('chain:end', e => { if (e.count >= 4 && E && ctx.state === 'running') E.chord(Math.min(5, e.count - 1), .2); });
  on('player:hurt', () => { sfx('hurt'); tMuffle = .5; E?.duck(.6, .6); }); on('player:death', () => sfx('death')); on('player:respawn', () => sfx('respawn'));
  on('collect', e => { if (e.kind === 'pearl') { const t = G.time.real; pearlN = t - pearlT < 1.1 ? pearlN + 1 : 0; pearlT = t; sfx('pearl', { note: pearlN }); } else if (e.kind === 'relic') { sfx('relic'); E?.duck(.55, 1.6); } });
  on('checkpoint', () => sfx('checkpoint')); on('player:heal', () => setTimeout(() => sfx('heal'), 170));   /* the heart comes with the perfect hit (Knox): first the blow, then the heart */
  on('level:clear', () => { flood?.stop(1); flood = null; if (G.game.levelId !== 'hermit') setTimeout(() => sfx('clear'), 900); });
  let wash = null; on('ride', e => { if (e.step === 'start') { A.silence(0); A.music('breach', .8); sfx('whale', { gain: 1.2 }); if (E) load('floodrise').then(() => { wash ??= E.loop('floodrise', .4, 1.2); }); } else if (e.step === 'whale') E?.duck(.7, .8);   /* her voice comes from the ride itself, once */  else if (e.step === 'bay') { wash?.stop(2.5); wash = null; if (E && ctx.state === 'running') E.chord(5, .3); } }); on('level:unload', () => { wash?.stop(.3); wash = null; });
  on('breach', e => { sfx('splash', { gain: 1.1 }); if (e.enter) { A.music('breach', 1.5); } else A.music(levelMusic(), 1); });
  // HIGH TIDE (Pip's events). Three sounds decide it: when the sea holds its breath the music is GONE, only what you do still sounds; then it draws back, one long drag downwards; and the last bell.
  // And the sea itself has a pitch: every lift is a small bell as high as the water stands. One hears how far it is.
  let ebb = null; const ebbOut = t => { ebb?.stop(t); ebb = null; };
  on('tide', e => { const go = E && ctx.state === 'running'; if (e.step === 'start') { load('floodrise'); sfx('whale', { gain: 1 }); heat = .3; }
    else if (e.step === 'still') { if (go) { E.duckG.gain.cancelScheduledValues(ctx.currentTime); E.duckG.gain.setTargetAtTime(0, ctx.currentTime, .03); amb?.g.gain.setTargetAtTime(0, ctx.currentTime, .05); } }
    else if (e.step === 'pull') { if (go) { E.duckG.gain.cancelScheduledValues(ctx.currentTime); E.duckG.gain.setTargetAtTime(.35, ctx.currentTime, .5); E.hiss(3400, 240, 4, { gain: .26, attack: .5, q: .5, wet: .5 }); E.tone(190, 48, 3.6, { gain: .34, attack: .3 }); load('floodrise').then(() => { ebbOut(.2); ebb = E.loop('floodrise', .6, .3); }); } sfx('whale', { gain: 1.4, rate: .8 }); heat = 1; }
    else if (e.step === 'held') { ebbOut(1.2); if (go) { E.duckG.gain.setTargetAtTime(1, ctx.currentTime, .15); amb?.g.gain.setTargetAtTime(.4, ctx.currentTime, .6); if (e.n) E.chord(Math.min(5, 2 + e.n), .3); } }
    else if (e.step === 'mark') { heat = 1; const n = Math.max(0, (e.n || 1) - 1); say(n, { gain: .26 }); say(n + 2, { gain: .2, at: .09, pan: .3 }); say(n + 7, { inst: 'box', gain: .16, at: .18, pan: -.3 }); }   /* each mark one step higher: the marks are a scale (Pip) */
    else if (e.step === 'great') { sfx('column', { pos: e.pos, gain: 1.5, rate: .8 }); if (go) { E.duck(.7, 2.2); for (let i = 0; i < 6; i++) say(i * 2, { gain: .2, at: .25 + i * .13, pan: i % 2 ? .5 : -.5 }); E.tone(90, 210, 1.6, { gain: .22, attack: .4 }); } } else if (e.step === 'wave') sfx('splash', { gain: .4, rate: e.up ? 1.2 : .9 });
    else if (e.step === 'top') { ebbOut(.6); sfx('greatbell', { gain: 1.1 }); if (go) { E.duckG.gain.setTargetAtTime(1, ctx.currentTime + 1.6, .8); for (let i = 0; i < 9; i++) say(i, { gain: .3, at: .5 + i * .11, pan: i % 2 ? .4 : -.4, max: 12 }); E.chord(5, .3); } sfx('seareturn', { gain: .5 }); }
    else if (e.step === 'dry') { ebbOut(2.5); if (go) E.duckG.gain.setTargetAtTime(1, ctx.currentTime, .5); sfx('whale', { gain: .9 }); sfx('death', { gain: .7 }); } }); on('level:unload', () => { ebbOut(.3); if (E) E.duckG.gain.setTargetAtTime(1, ctx.currentTime, .1); });
  on('tide:lift', e => { const k = Math.max(0, Math.min(1, ((e.level || 0) - (e.low || 0)) / Math.max(1, (e.top || 1) - (e.low || 0)))); if (E && ctx.state === 'running') E.ring(E.degree(Math.round(k * 12)) + 12, { inst: 'box', gain: .2, at: .09, pan: 0 }); });
  on('tide:gate', e => { const p = { x: e.x, y: G.tide?.st?.level || 0, z: e.z }; sfx('splash', { pos: p, gain: .8, rate: .8 }); live(() => { E.hiss(900, 3200, .6, { gain: .12, attack: .2 }); E.ring(E.degree(6), { gain: .2, at: .12 }); }); }); on('tide:vent', e => { if (e.near) live(() => { E.tone(160, 640, .7, { type: 'triangle', gain: .16, attack: .1 }); [2, 4, 7].forEach((d, i) => say(d, { inst: 'box', gain: .18, at: .1 + i * .1 })); }); });
  on('tideship', e => { if (e.step === 'wake') { sfx('whale', { pos: e.pos, gain: 1.6, rate: .7 }); sfx('step_wood', { pos: e.pos, gain: 3, rate: .38 }); } else if (e.step === 'out') { sfx('column', { pos: e.pos, gain: 1.8, rate: .7 }); sfx('splash', { pos: e.pos, gain: 1.4, rate: .7 }); say(4, { gain: .35 }); say(7, { gain: .3, at: .14 }); } else if (e.step === 'free') { sfx('crumble', { pos: e.pos, gain: 1.8, rate: .6 }); say(9, { gain: .4, at: .2 }); } });
  // the bubble that carries whoever has fallen (Hana): it bubbles up beside him, it takes him with it, or it pops
  on('help', e => { if (!E || ctx.state !== 'running') return; const g = e.gold ? 1.25 : 1; if (e.step === 'show') { for (let i = 0; i < 6; i++) E.tone(260 + i * 70 + Math.random() * 60, 520 + i * 110, .09, { gain: .07 * g, at: i * .09 + Math.random() * .03, pan: (i % 2 ? .3 : -.3) }); say(4, { inst: 'box', gain: .2 * g, at: .55 }); if (e.gold) [7, 9, 11].forEach((d, i) => say(d, { inst: 'box', gain: .16, at: .7 + i * .09 })); } else if (e.step === 'take') { E.tone(170, 620, 1.1, { type: 'triangle', gain: .16, attack: .2, wet: .5 }); for (let i = 0; i < 8; i++) say(i, { inst: 'box', gain: .12, at: i * .12 }); } else if (e.step === 'pop') { E.tone(700, 1500, .05, { gain: .16 }); E.hiss(2600, 900, .09, { gain: .16 }); } });
  // things that had happened in silence until now
  on('boss:crash', e => { sfx('slam', { pos: e.pos, gain: 1.2, rate: .75 }); sfx('boss_crack', { pos: e.pos, gain: .7, rate: 1.2 }); E?.duck(.7, 1.2); }); on('boss:charge', () => { heat = 1; }); on('encounter:wave', e => { heat = 1; if (E && ctx.state === 'running') E.chord(Math.min(5, 1 + (e.wave || 1)), .24); }); on('enemy:sting', e => sfx('spit', { pos: e.pos, rate: 1.7, gain: .9 }));
  on('peal:start', () => { sfx('greatbell', { gain: .5 }); sfx('splash', { gain: .7 }); heat = .6; }); on('ghost:split', e => { if ((e.delta || 0) <= 0) { say(5, { inst: 'box', gain: .22 }); say(7, { inst: 'box', gain: .22, at: .08 }); } else say(1, { inst: 'box', gain: .18 }); });
  on('flood', () => { E && load('floodrise').then(() => { if (!flood) flood = E.loop('floodrise', .45, 3); }); heat = 1; });
  on('boss:start', () => { load('seareturn'); if (!small) load('mus_ending_calm'); A.phase = 1; sfx('boss_roar'); }); on('boss:phase', e => { A.phase = e.phase; });
  on('player:bounce', () => sfx('spring', { gain: .5 })); on('player:slide', () => sfx('throw', { rate: .55, gain: .7 })); on('player:skid', () => sfx('step_sand', { rate: .6, gain: 1.6 })); on('player:stroke', () => sfx('splash', { gain: .35, rate: 1.3 }));
  on('vent:open', e => sfx('vent', { pos: e.pos, gain: 1.3 })); on('gong', () => { heat = Math.min(1, heat + .08); }); on('bell:great', e => { sfx('greatbell', { pos: e.pos }); E?.duck(.7, 3); });
  on('enemy:return', e => { sfx('spit', { pos: e.pos, rate: 1.4 }); if (E && ctx.state === 'running') E.ring(E.degree(9), { gain: .35 }); }); on('enemy:bonk', e => sfx('clank', { pos: e.pos, rate: .8 })); on('enemy:bowl', e => { const t = G.time.real; bowls = t - bowlT < 1.6 ? bowls + 1 : 1; bowlT = t; sfx('shellbreak', { pos: e.pos, rate: 1 + bowls * .12 }); for (let i = 0; i <= Math.min(4, bowls); i++) say(3 + bowls + i * 2, { gain: .24, at: .05 + i * .07 }); });   // one shell takes the next with it: that was YOU, twice, and one hears it count
  on('encounter:start', () => { heat = 1; }); let lastAt = -9; on('encounter:last', e => { lastAt = G.time.real; if (E && ctx.state === 'running') { const g = E.duckG.gain, t = ctx.currentTime, w = e.slow || .2; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .008); g.setTargetAtTime(1, t + w + .25, .35); } });
  on('encounter:clear', () => { heat = 0; const w = G.time.real - lastAt < .3 ? .2 : 0; if (E && ctx.state === 'running') { E.ring(E.degree(0) - 12, { inst: 'lowbell', gain: w ? .5 : 0, at: w }); [0, 2, 3, 5, 7].forEach((d, k) => E.ring(E.degree(d), { gain: .32, at: w + k * .06, pan: (k - 2) * .25 })); } });   // the last one of a fight: nothing for a breath, then the bell of the place answers (Knox)
  // the clapper meets something that does not ring: one hears what it is made of
  on('player:clink', e => { const s = e.surface, p = e.pos; if (s === 'metal') sfx('step_metal', { pos: p, gain: 1.3, rate: 1.4 }); else if (s === 'wood') sfx('step_wood', { pos: p, gain: 1.1, rate: 1.5 }); else if (s === 'sand') sfx('step_sand', { pos: p, gain: 1, rate: 1.6 }); else { sfx('step_stone', { pos: p, gain: 1.4, rate: 1.7 }); live(() => E.tone(2100, 1900, .05, { type: 'triangle', gain: .06, pan: space(p).pan })); } });
  on('player:struck', e => { sfx('slam', { pos: e.from, gain: .55, rate: 1.6 }); });   // from the side it came
  // THE GREAT BELL, three strokes and three pictures (Kit): he hangs from it; the PLACE answers; his face, and it still hums in him. The first stroke is 'bell:great'
  const LAND = { mesas: ['box', [0, 2, 4, 5, 7, 9, 10, 12]], wrecks: ['harp', [0, 3, 2, 5, 4, 7, 6, 9]], deep: ['box', [0, 4, 2, 7, 5, 9, 7, 12]] };
  // THE LOOK (Vera): two who have both lost their house, the same frame twice. So the sounds are the same twice, too: two pats that find nothing and a sigh, very low, and then the same two octaves higher
  const LOOK = {
    lift: () => { /* the great bell itself is the finale's own, a picture earlier: once is enough */ live(() => { E.tone(98, 294, 2.1, { gain: .12, attack: .5, wet: .7 }); for (let i = 0; i < 6; i++) say(i * 2, { gain: .13, at: .4 + i * .3, pan: i % 2 ? .4 : -.4 }); }); },
    big: () => { after(.3, () => sfx('step_wood', { gain: 2.4, rate: .42 })); after(.85, () => sfx('step_wood', { gain: 2.2, rate: .38 })); after(1.15, () => live(() => { E.tone(131, 98, .6, { type: 'triangle', gain: .2, attack: .12, wet: .5 }); E.hiss(380, 160, .6, { gain: .07, attack: .15, wet: .5 }); })); },
    small: () => { after(.3, () => sfx('step_sand', { gain: 1.3, rate: 1.5 })); after(.85, () => sfx('step_sand', { gain: 1.2, rate: 1.4 })); after(1.15, () => live(() => { E.tone(523, 392, .6, { type: 'triangle', gain: .13, attack: .1, wet: .4 }); })); },
    reach: () => { sfx('step_wood', { gain: 1.3, rate: .34 }); after(.6, () => sfx('step_wood', { gain: 1, rate: .3 })); }, take: () => { sfx('step_metal', { gain: .8, rate: .8 }); live(() => E.tone(260, 392, .5, { type: 'triangle', gain: .09, attack: .1 })); },
    tock: () => live(() => { E.tone(430, 300, .09, { type: 'triangle', gain: .34 }); E.hiss(1500, 700, .04, { gain: .16 }); E.ring(E.degree(5), { gain: .16, at: .03 }); }),
    eyes: () => { say(4, { inst: 'box', gain: .3 }); say(6, { inst: 'box', gain: .3, at: .1 }); after(.55, () => live(() => { E.bank.preload(['lowbell']).then(() => { E.ring(E.degree(4) - 24, { inst: 'lowbell', gain: .3 }); E.ring(E.degree(6) - 24, { inst: 'lowbell', gain: .3, at: .16 }); }); })); after(1, () => { say(7, { inst: 'box', gain: .28 }); say(9, { inst: 'box', gain: .28, at: .1 }); live(() => E.chord(5, .24)); }); },
  };
  on('cine', e => { if (e.name === 'look') { LOOK[e.step]?.(); return; } if (e.name !== 'bell') return; const L = LAND[e.id];
    if (e.step === 'land' && L) { sfx('greatbell', { gain: 1.05 }); sfx('column', { gain: 1.7, rate: .8 }); live(() => { E.duck(.85, 3.2); E.bank.preload([L[0]]).then(() => L[1].forEach((d, i) => E.ring(E.degree(d), { inst: L[0], gain: .3 - i * .012, at: .06 + i * .085, pan: -.7 + i * .2, max: 12 }))); E.hiss(500, 4200, .9, { gain: .13, attack: .25, wet: .6 }); }); }
    else if (e.step === 'face' && L) { sfx('greatbell', { gain: .6 }); live(() => { E.bank.preload(['pad']).then(() => [0, 2, 4].forEach((d, k) => E.bank.note('pad', E.degree(d), ctx.currentTime + .05, { gain: .1, dur: 1.4, attack: .3, release: 1.6, dest: E.out3d((k - 1) * .4, .7) }))); say(7, { inst: 'box', gain: .28, at: .55 }); say(9, { inst: 'box', gain: .28, at: .67 }); }); } });
  // the lantern that swims under the sand of the Deep (Moss)
  on('tidefish', e => { const k = e.step; if (k === 'wake') { sfx('whale', { pos: e.pos, gain: 1.8, rate: .62 }); E?.duck(.6, 1.8); live(() => E.bank.note('pad', E.degree(0), ctx.currentTime, { gain: .12, dur: 2, attack: .8, release: 2, dest: E.out3d(0, .8) })); } else if (k === 'sigh') { sfx('whale', { pos: e.pos, gain: 1.6, rate: .5 }); live(() => E.hiss(500, 160, 2.4, { gain: .12, attack: 1, wet: .7 })); } else if (k === 'lamp') { say(4 + (lampN = (lampN + 1) % 6), { inst: 'box', gain: .24 }); say(lampN, { gain: .14, at: .05 }); } else if (k === 'leap') { sfx('splash', { pos: e.pos, gain: 1.3, rate: .75 }); sfx('whale', { pos: e.pos, gain: 1.6, rate: 1.1 }); after2(.9, () => sfx('splash', { pos: e.pos, gain: 1.2, rate: .65 })); } }); let lampN = 0; const after2 = (s, f) => setTimeout(() => { if (G.game.state === 'playing') f(); }, s * 1000);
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
  let crossing = false; const live = f => { if (E && ctx.state === 'running') f(); }, after = (s, f) => setTimeout(() => { if (G.chars.storyOn !== false && ['title', 'cutscene', 'ending', 'boot'].includes(G.game.state)) f(); }, s * 1000);
  on('cine:intro', e => { if (!SCENE[e?.id]) sfx('greatbell', { gain: .28 }); });
  // ARRIVALS (Gil's three cuts and Tolly's face, 'cine:beat' {id, n}): 0 the place, 1 the thing, 2 how he takes it, 3 he is yours. Written to his acting, in seconds since the cut
  const soon = (s, f) => setTimeout(() => { if (G.game.state === 'cutscene') f(); }, s * 1000), rattle = (at, n, g = .5) => { for (let i = 0; i < n; i++) soon(at + i * .07, () => sfx('step_metal', { gain: g * (1 - i / n * .5), rate: 1.5 + (i % 2) * .25 })); }, mid = f => { if (E && ctx.state === 'running') f(); };
  const SCENE = {
    hermit: [() => { sfx('greatbell', { gain: .42, rate: .8 }); mid(() => E.hiss(240, 520, 1.4, { gain: .12, attack: .8, wet: .7 })); }, () => { sfx('boss_roar', { gain: .26, rate: .36 }); sfx('step_wood', { gain: 1.6, rate: .3 }); mid(() => E.tone(66, 48, 1, { gain: .26, attack: .4 })); }, () => { E?.duck(.7, 2); }],
    peal: [() => { [0, 2, 3, 5, 7, 8, 10, 12, 14].forEach((d, i) => say(d, { gain: .2 - i * .013, at: .1 + i * .13, pan: Math.sin(i) * .5, max: 12 })); mid(() => E.hiss(300, 2600, 1.4, { gain: .08, attack: .9, wet: .7 })); }, , () => { sfx('splash', { gain: .3, rate: .6 }); }],
    mesas: [() => { sfx('whale', { gain: 1.1 }); say(0, { gain: .16 }); say(4, { gain: .13, at: .5, pan: -.5 }); }, () => { say(2, { gain: .2 }); say(5, { gain: .18, at: .35, pan: .4 }); }, () => { soon(.42, () => { sfx('jump', { gain: .9, rate: 1.1 }); say(7, { inst: 'box', gain: .26 }); }); soon(.72, () => sfx('land', { gain: .5 })); soon(.8, () => { sfx('jump', { gain: .6 }); say(9, { inst: 'box', gain: .22 }); }); soon(1.02, () => sfx('land', { gain: .35 })); }],
    wrecks: [() => { sfx('step_wood', { gain: 2.6, rate: .36 }); soon(.7, () => sfx('step_wood', { gain: 2.2, rate: .3 })); mid(() => E.hiss(260, 700, 1.4, { gain: .16, attack: .7, wet: .6 })); }, () => { sfx('clank', { gain: .28, rate: .5 }); soon(.75, () => sfx('step_wood', { gain: 2.6, rate: .33 })); }, () => { soon(.3, () => sfx('step_wood', { gain: 2, rate: .5 })); soon(.45, () => { sfx('clank', { gain: 1.1, rate: .82 }); E?.duck(.7, .7); }); rattle(.95, 6, .6); }],
    deep: [() => { sfx('greatbell', { gain: .16, rate: .7 }); }, () => { mid(() => E.bank.note('pad', E.degree(2), ctx.currentTime, { gain: .09, dur: 1.2, attack: .3, release: 1.5, dest: E.out3d(.3, .8) })); say(7, { inst: 'box', gain: .16, at: .2, pan: .3 }); }, () => { soon(.3, () => { say(4, { inst: 'box', gain: .3 }); say(6, { inst: 'box', gain: .3, at: .09 }); }); soon(.66, () => sfx('boss_roar', { gain: .13, rate: .42 })); rattle(.82, 9, .28); }],
    cathedral: [() => sfx('greatbell', { gain: .4 }), () => { [0, 2, 4, 5, 7, 9].forEach((d, i) => say(d, { gain: .13 + i * .015, at: i * .2, pan: i % 2 ? .4 : -.4 })); }, () => { soon(.72, () => mid(() => E.tone(900, 260, .26, { type: 'triangle', gain: .13 }))); soon(.98, () => { sfx('clank', { gain: .9, rate: 1.1 }); sfx('land', { gain: .7 }); }); rattle(1.04, 3, .4); soon(1.28, () => sfx('spring', { gain: .55, rate: 1.1 })); soon(1.6, () => sfx('land', { gain: .3 })); }],
  };
  // the crab with the bottle cap (Lou): everything Tolly does, one beat later and three octaves smaller
  const peep = (a, b, d = .07, g = .07) => mid(() => E.tone(a, b, d, { type: 'triangle', gain: g, pan: .35, wet: .25 })), cap = () => { peep(1350, 1020, .045, .1); mid(() => E.hiss(4200, 2600, .02, { gain: .05, pan: .35 })); }, NIP = {
    mesas: () => { soon(.68, () => peep(980, 1650)); soon(.92, () => peep(420, 300, .04)); soon(1.0, () => peep(1100, 1800)); soon(1.24, cap); }, wrecks: () => { soon(.84, () => { cap(); peep(500, 340, .05); }); soon(1.14, () => peep(820, 1300, .09)); soon(1.34, cap); }, deep: () => { soon(.5, () => { say(10, { inst: 'box', gain: .12, pan: .3 }); say(12, { inst: 'box', gain: .12, at: .07, pan: .3 }); }); }, cathedral: () => { soon(1.2, () => { cap(); peep(480, 320, .05); }); },
    hermit: () => soon(.76, () => mid(() => E.hiss(1500, 600, .26, { gain: .1, pan: .35 }))), home: () => { after(1.0, () => mid(() => E.hiss(1500, 700, .3, { gain: .1, pan: -.35 }))); after(1.36, () => peep(700, 1500, .09, .09)); after(1.55, () => { say(11, { inst: 'box', gain: .17, pan: -.3 }); say(14, { inst: 'box', gain: .17, at: .09, pan: -.3 }); }); },
  }; NIP.peal = NIP.hermit; on('cine:beat', e => { if (e.n === 2) NIP[e.id]?.(); }); on('story', e => { if (e.step === 'rest') NIP.home(); });
  on('cine:beat', e => { const f = SCENE[e.id]?.[e.n]; if (f) f(); else if (e.n === 3) { mid(() => E.hiss(300, 1500, .7, { gain: .07, attack: .35 })); say(5, { gain: .22, at: .55 }); } });
  on('story', e => { const st = e.step;
    if (st === 'calm') { A.music(null, .8); amb?.stop(.8); amb = null; load('seareturn'); load('floodrise'); A.setMuffle(.5); sfx('whale', { gain: 1.4 }); say(2, { gain: .14, at: 1.2, pan: -.7 }); say(4, { gain: .12, at: 1.9, pan: .6 }); say(5, { gain: .1, at: 2.7, pan: -.3 }); }
    else if (st === 'toll') sfx('greatbell', { gain: .9 });
    // the Hermit takes the bell (Vera): first only something very large that breathes, then two claws round the brass
    else if (st === 'shadow') { sfx('boss_roar', { gain: .3, rate: .4 }); live(() => { E.tone(74, 50, 1.1, { gain: .3, attack: .35 }); E.hiss(420, 140, 1.1, { gain: .14, attack: .5 }); }); }
    else if (st === 'claw') { sfx('clank', { gain: 1.2, rate: .5 }); after(.13, () => { sfx('clank', { gain: 1, rate: .42 }); sfx('step_metal', { gain: 1.4, rate: .6 }); }); }
    else if (st === 'lamp') { live(() => E.tone(1500, 520, .7, { gain: .05, attack: .1, wet: .6 })); after(.72, () => { sfx('step_metal', { gain: .7, rate: 1.7 }); say(7, { inst: 'box', gain: .2 }); }); after(2.3, () => { live(() => E.hiss(1800, 300, .5, { gain: .07, attack: .02 })); say(2, { inst: 'box', gain: .13 }); }); }
    // the bridge into High Tide: he turns his bell over, sits down in it, laughs, and the sea lifts him like a cork
    else if (st === 'bridge') { crossing = true; E?.duck(.55, 5); load('floodrise'); } else if (st === 'flip') { sfx('step_metal', { gain: 1.8, rate: .62 }); live(() => E.tone(250, 470, .5, { type: 'triangle', gain: .13, attack: .1 })); after(.55, () => { sfx('clank', { gain: .45, rate: .7 }); sfx('land', { gain: .5 }); }); after(.95, () => { say(7, { inst: 'box', gain: .26 }); say(9, { inst: 'box', gain: .26, at: .1 }); }); }
    else if (st === 'up2') { sfx('column', { gain: 1.4 }); sfx('splash', { gain: .9 }); live(() => { E.tone(130, 820, 2.6, { type: 'triangle', gain: .15, attack: .4, wet: .5 }); for (let i = 0; i < 16; i++) E.tone(300 + i * 45, 620 + i * 70, .08, { gain: .06, at: i * .15 + Math.random() * .05, pan: Math.random() - .5 }); for (let i = 0; i < 8; i++) say(i + 1, { gain: .12 + i * .012, at: .3 + i * .24, pan: i % 2 ? .4 : -.4 }); }); }
    else if (st === 'sky') { crossing = false; live(() => { E.hiss(700, 6000, 1, { gain: .14, attack: .5, wet: .7 }); E.chord(5, .3); }); }
    else if (st === 'crack') { sfx('greatbell', { gain: 1, rate: .92 }); sfx('boss_crack', { gain: 1.1 }); pendingSilence = { in: .5, time: 3 }; }
    else if (st === 'lift') { A.silence(0); pendingSilence = null; A.setMuffle(.3); if (E) load('floodrise').then(() => { flood?.stop(.2); flood = E.loop('floodrise', .7, 1.6); setTimeout(() => { A.setMuffle(.08); }, 1800); setTimeout(() => { flood?.stop(2.5); flood = null; }, 3600); }); sfx('whale', { rate: 1.15, gain: 2 }); }
    else if (st === 'dry') { flood?.stop(1.2); flood = null; A.setMuffle(.12); if (E) load('amb_mesas').then(() => { amb?.stop(.5); amb = E.air('amb_mesas', .5, 1); }); }
    else if (st === 'eyes') { sfx('step_metal', { gain: 1.6 }); say(4, { inst: 'box', gain: .3 }); say(6, { inst: 'box', gain: .3, at: .12 }); }
    else if (st === 'boots') { sfx('step_wood', { gain: 2, rate: .95 }); sfx('land', { gain: .6 }); }
    else if (st === 'up') [4, 5, 6, 7].forEach((d, i) => say(d, { gain: .4, at: [0, .34, .5, .68][i] }));   // the theme's first four notes, on Tolly's own bell
    else if (st === 'end') { A.silence(0); pendingSilence = null; flood?.stop(.5); flood = null; A.setMuffle(.12); if (G.game.state === 'title') A.music('title'); }
    else if (st === 'home') { A.setMuffle(.12); if (!amb && E) load('amb_mesas').then(() => { amb ??= E.air('amb_mesas', .4, 2); }); }
    else if (st === 'answer') { if (crossing) sfx('greatbell', { gain: .8 }); say(5 + (e.n || 0) % 6, { gain: .32, pan: e.pan || 0 }); } if (st === 'end') crossing = false; });
  // his bell is too big for him (Lou): it slips over his eyes, tock, and he pushes it up again. 'cine:bell' {step: slip | up | down ...}
  on('cine:bell', e => live(() => { if (e.step === 'slip') { E.tone(430, 300, .07, { type: 'triangle', gain: .2 }); E.hiss(1500, 700, .03, { gain: .1 }); } else if (e.step === 'down') { if (e.who === 'hide') { for (let i = 0; i < 9; i++) E.tone(i % 2 ? 310 : 260, 200, .045, { type: 'triangle', gain: .09, at: .2 + i * .068, wet: .05 }); }   /* only two boots are left, and the knees */ E.tone(380, 240, .12, { type: 'triangle', gain: .13 }); E.hiss(1200, 500, .05, { gain: .07 }); } else if (e.step === 'up') { E.tone(300, 520, .16, { type: 'triangle', gain: .1, attack: .04 }); } else if (e.step === 'stamp') { sfx('land', { gain: .7 }); sfx('step_metal', { gain: .8, rate: .9 }); } else if (e.step === 'float') [7, 9, 11].forEach((d, i) => say(d, { inst: 'box', gain: .2, at: i * .12 })); }));
  // the finale (Knox's events): the shell opens and the music goes; inside, every good swing tolls lower and wider;
  // the last strike lands for a third of a second and then there is nothing at all, until the ring gets out and the sea comes home
  on('boss:die', () => { A.phase = 0; A.music(null, 1.5); sfx('boss_crack', { rate: .8 }); E?.chord(5, .3); });
  on('boss:finale', e => { if (e.step === 'fall') sfx('zip', { rate: .55 }); else if (e.step === 'inside') { amb?.stop(.4); amb = null; sfx('land', { rate: .8 }); } else if (e.step === 'ring') { A.silence(0); sfx('greatbell'); if (E && ctx.state === 'running') E.chord(5, .35); } });
  on('boss:swing', e => { if (e.good) sfx('greatbell', { gain: .22 + Math.min(.4, e.n * .07), rate: 1 }), E && ctx.state === 'running' && E.ring(E.degree(e.n + 1), { gain: .45 }); else sfx('step_wood', { gain: .8, rate: .7 }); });
  // HE TRIES YOUR BELL ON: it rings its way up, sits askew, he hums a question as low as he is big, everything waits; then he flicks it back (Echo, to Esme's seconds: .06 .3 .5 .24 .5)
  on('boss:hat', e => { if (!E || ctx.state !== 'running') return; const s = space(e.pos), pan = s.pan; if (e.step === 'grab') E.duck(.75, 1.5); else if (e.step === 'up') [2, 4, 7].forEach((d, i) => E.ring(E.degree(d) + 12, { inst: 'box', gain: .3, pan, at: i * .09 })); else if (e.step === 'on') { E.ring(E.degree(7) + 13, { inst: 'box', gain: .26, pan, at: .03 }); E.tone(78, 73, .16, { type: 'sawtooth', gain: .2, pan, at: .14, attack: .03, wet: .5 }); E.tone(82, 124, .22, { type: 'sawtooth', gain: .24, pan, at: .29, attack: .04, wet: .6 }); } else if (e.step === 'flick') [0, 1, 2, 3].forEach(i => E.ring(E.degree(9 - i) + 12, { inst: 'box', gain: .22 - i * .03, pan: pan + (0 - pan) * i / 3, at: .03 + i * .05 })); else if (e.step === 'land') { E.ring(E.degree(0), { gain: .42 }); E.tone(190, 120, .08, { type: 'triangle', gain: .4 }); } });
  on('boss:bell', () => sfx('greatbell', { gain: 1.2 })); on('silence', e => { pendingSilence = { in: .34, time: e.time || 2.6 }; });
  addEventListener('preview', e => { const c = e.target; if (!c?.classList?.contains('card')) return; const n = (c.dataset.place || c.textContent || '').toLowerCase(), id = Object.entries({ mesas: 'mesa', wrecks: 'wreck', deep: 'deep', cathedral: 'cathedral', hermit: 'hermit', peal: 'peal' }).find(([, w]) => n.includes(w))?.[0]; if (id && c.getAttribute('aria-disabled') !== 'true') A.place(id); }, true);
  on('ending', () => { load('mus_breach_calm'); sfx('seareturn'); A.music('ending', 2.5); });
  return A;
}
