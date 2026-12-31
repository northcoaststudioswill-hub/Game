/* SOUND: the band, the rain, everybody's feet, and people talking without words. Owner: audio.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     sound.play(name, { at, gain, delay, rate })     a cue from any content/cues file (what a cue may say is in cues/core.json). at: { x, y, z } or a mover puts it in the street. Effect: "cue blow"
     sound.loop(name, 0..1, seconds)                 something of yours that goes on: start, change or (0) stop it. The rain and the street need nobody's help
     sound.music(scene, seconds)                     the band plays this until sound.music(null): see ARR in compose.js. Mostly you do not call it: it follows the scene
     sound.busy()                                    something has happened. When nothing has for a minute and a half the players leave one at a time, until there is only the rain
     sound.speak(who, text, { at, radio, vo })       murmur a line. The lines of talks, the radio, barks and beats do it by themselves
     sound.log                                       the last 512 cues, for tests. In a Node game this is all there is
     sound.captions.now                              what a caption says now, with where it came from. Drawn here until the interface has pages of its own (ui.draws)
     sound.desk(), sound.sliders()                   the faders as a menu / as menu items { label, value, turn }, for whoever draws the settings
     sound.state()                                   what is playing, in words
   Other departments emit events; listen.js decides what they sound like. They call play() only for things nobody else could know.
   Heard from halfway between the lens and Dez, facing the way the picture faces. Walls muffle; round a corner it comes from the corner; far off it is dull (space.js).
   Settings: master music voice fx captions, and two of our own: mono, quiet (small differences, for a small flat at night). Nothing sounds before the first key, click or tap: there is no audio context until then.
   When the world slows (game.worldScale) the rain slows, sinks and stops with it, and the band winds down like a record under a thumb (minute.look).
   A voice recorded one day: put it in assets/sound/voice/<voice number>.mp3 and that line is no longer a murmur.
   Emits: sound.cue(name, options, how loud it is from here 0..1), sound.caption({ text, x, z, placed, turn }), sound.ready, sound.file(name)
   Saves nothing.
   How it is made: score.js the song · compose.js the next bar · band.js the players · street.js what goes on by itself · voice.js throats · space.js where · mixer.js the desk · bank.js the recordings ·
   listen.js which event is what · captions.js · make/ how the recordings were cut and the rest was made */
import { makeBank } from './bank.js'; import { makeDesk } from './mixer.js'; import { makeSpace } from './space.js'; import { makeBand } from './band.js'; import { makeStreet } from './street.js'; import { makeVoice } from './voice.js'; import { makeCaptions } from './captions.js'; import { makeListen } from './listen.js'; import { ARR } from './compose.js';
const NONE = {};
export function install(game) {
  const { bus, assets, settings, content } = game, rng = game.rng('sound'), log = [], loops = new Map(), files = new Map(); let ctx = null, desk = null, noise = null, held = null, asked = false, taped = false;
  for (const k of ['mono', 'quiet']) if (settings.v[k] === undefined) settings.v[k] = false;
  /* ours win over anybody else's stand-in of the same name */
  const all = content.cues || {}, cues = Object.assign({}, ...Object.keys(all).filter(k => k !== 'core').map(k => all[k]), all.core); delete cues._note;
  /* what each witness heard is one recording here; where there are no recordings the minute plays its own sequence, step by step, and its tests listen for the steps */
  if (game.headless) for (const k in cues) if (k.startsWith('hear.')) delete cues[k];
  const E = { get ctx() { return ctx; }, get desk() { return desk; }, bank: null, place: 'alley' }, env = () => ctx && desk && (taped || ctx.state === 'running') ? E : null, space = makeSpace(game), H = { g: 1, lp: 20000, pan: 0, back: 0, side: 0, ahead: 0, d: 0, way: '' };
  E.bank = makeBank(game); env.one = (take, v, pan, rate, room) => { const k = E.bank.pick(take); if (k && env()) shot(k, v, pan, 20000, rate, desk.fx, room, ctx.currentTime); };
  const street = makeStreet(game, env, space), voice = makeVoice(game, { now: env, space }), captions = makeCaptions(game, space), band = makeBand(game, env);
  const S = {
    log, cues, band, street, voice, captions, space, bank: E.bank,
    play(name, o) {
      const c = cues[name]; if (!c) { if (game.strict) throw new Error('no cue called ' + name); return; } if (log.length > 511) log.shift(); log.push(name); o = o || NONE;
      const at = o.at || null, reach = c.reach || 1; let v = (c.gain ?? 0.3) * (o.gain ?? 1), pan = 0, lp = 20000; H.d = 0; if (at) { space.hear(at.x, (at.y || 0) + (o.y ?? 1), at.z, H); v *= reach > 1 ? Math.min(1, H.g * reach) : H.g; pan = H.pan; lp = H.lp; }
      bus.emit('sound.cue', name, o === NONE ? undefined : o, v); if (!(v >= 0)) return; /* somebody is nowhere at all */ if (c.caption && v > 0.02 && !o.quiet) captions.say(name, c.caption, at); if (v < 0.003 || !env()) return; const t = ctx.currentTime + (o.delay || 0); if (c.duck !== undefined && v > 0.12) desk.duck(c.duck, 0.16);
      const k = c.take && E.bank.pick(c.take), rate = (c.rate || 1) * (o.rate || 1) * (c.pitch ? Math.pow(2, (rng.next() * 2 - 1) * c.pitch / 12) : 1), to = c.bus === 'close' ? desk.close : c.bus === 'voice' ? desk.voice : c.bus === 'music' ? desk.music : desk.fx;
      if (k) shot(k, v, pan, lp, rate, to, (c.room || 0) * (H.way === 'wall' ? 0.5 : 1), t); else if (c.files && c.files.length) alone(c.files[rng.int(c.files.length)], v, pan, lp, rate, to, c.room || 0); else if (c.synth) made(c, v, pan, lp, to, t);
    },
    loop(name, v, secs = 0.5) { const c = cues[name]; if (!c) throw new Error('no cue called ' + name); loops.set(name, { v, secs }); if (name === 'rain') return; const e = env(), k = e && c.take && E.bank.pick(c.take); let n = files.get('~' + name); if (!n && k && v > 0) { const src = ctx.createBufferSource(), g = desk.G(0); src.buffer = k.buf; src.loop = true; src.loopStart = k.at; src.loopEnd = k.at + k.len; src.connect(g); g.connect(desk.fx); src.start(ctx.currentTime, k.at); files.set('~' + name, n = { src, g }); } if (n) { n.g.gain.setTargetAtTime(v * (c.gain ?? 0.3), ctx.currentTime, Math.max(0.02, secs / 3)); if (v <= 0) { n.src.stop(ctx.currentTime + secs * 2 + 0.1); files.delete('~' + name); } } },
    music(scene, secs) { if (scene && scene !== 'none' && !ARR[scene]) throw new Error(`no arrangement "${scene}". There are: ${Object.keys(ARR).join(' ')}`); held = scene === undefined || scene === null ? null : scene; if (held === 'none') band.stop(secs || 0.8); else if (held) band.go(held); },
    speak: (who, text, o) => voice.say(who, text, o), busy() { band.S.quiet = 0; },
    state: () => ({ running: !!env(), files: E.bank.open, band: band.playing, bar: band.S.bar | 0, notes: band.notes, quiet: Math.round(band.S.quiet), bend: Math.round(band.bend * 100) / 100, rain: Math.round(street.level.rain * 100) / 100, cover: street.cover(), voice: voice.talking, captions: captions.now.map(q => q.text + (q.placed ? ' (' + captions.where(q) + ')' : '')), going: street.list().filter(s => s.v > 0.004).map(s => s.id) }),
    sliders() {
      const L = (id, fb) => { const t = game.data.line(id); return t === id ? fb : t; }, step = (k, d) => settings.set(k, Math.max(0, Math.min(1, Math.round((settings.get(k) + d * 0.1) * 10) / 10))), pc = k => () => Math.round(settings.get(k) * 100) + '%', flip = k => () => { settings.v[k] = !settings.v[k]; settings.set('master', settings.v.master); }, yes = k => () => settings.v[k] ? L('sound_yes', 'On') : L('sound_no', 'Off');
      return [['master', 'All of it'], ['music', 'The band'], ['voice', 'Voices'], ['fx', 'Rain, feet and blows']].map(([k, n]) => ({ label: L('sound_' + k, n), value: pc(k), turn: d => { step(k, d); if (k === 'fx') S.play('step.road'); if (k === 'voice') voice.say('nell', 'Can you hear me now?', { secs: 1.2 }); } })).concat([{ label: L('sound_captions', 'Captions for sounds'), value: yes('captions'), turn: () => settings.set('captions', !settings.get('captions')) }, { label: L('sound_mono', 'The same in both ears'), value: yes('mono'), turn: flip('mono') }, { label: L('sound_quiet', 'Late at night (nothing much louder than anything else)'), value: yes('quiet'), turn: flip('quiet') }]);
    },
    desk() { const back = game.paused; game.ui.menu({ title: game.data.line('sound'), items: S.sliders(), close: () => { if (back) bus.emit('flow.pause', true); else game.mode.pop('menu'); } }); if (!back) game.mode.push('menu'); },
    fixed(dt) { space.step(); if (!game.paused) { if (held) band.S.quiet = 0; else listen.fixed(dt); } else band.level(0.45); captions.fixed(dt); street.fixed(dt); band.fixed(dt); voice.fixed(dt); },
    reset() { band.reset(); street.reset(); voice.hush(0.03); captions.reset(); listen.reset(); held = null; for (const n of loops.keys()) if (n !== 'rain') S.loop(n, 0, 0.1); loops.clear(); },
    /* on any audio context: this is how a test records the mix, note for note as a player would hear it */
    async open(c, Context) { taped = true; ctx = c; E.bank.Context = Context || null; Object.assign(cues, all.core); delete cues._note; buildDesk(); await E.bank.load(); return S; }
  };
  const listen = makeListen(game, S, band, street, voice, captions, space); game.rules.effect('cue', ['?'], n => S.play(n)); game.rules.effect('music', ['?'], n => S.music(n === 'scene' ? null : n));
  /* one row in the pause menu until the interface has a page for it (ui.withSound = true) */
  let wrapped = false;
  function wrap() { const ui = game.ui; if (wrapped || !ui || !ui.menu || ui.draws) return; wrapped = true; const inner = ui.menu; ui.menu = m => { if (m && !ui.withSound && m.title === game.data.line('pause')) { const i = m.items.findIndex(q => q.label === game.data.line('sound')); if (i >= 0) m.items[i] = { label: game.data.line('sound'), run: S.desk }; } return inner(m); }; }
  bus.on('flow.checkpoint', wrap); bus.on('game.ready', wrap); bus.on('settings.change', () => { if (desk) desk.volume(settings.v); }); if (game.headless) return S;

  bus.on('game.ready', () => { E.bank.load(); });
  bus.on('input.gesture', () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C || asked) return; asked = true; try { ctx = new C({ latencyHint: 'interactive' }); } catch (e) { return; } buildDesk(); E.bank.load(); } if (ctx.state !== 'running' && ctx.resume && !document.hidden) ctx.resume().then(() => bus.emit('sound.ready')).catch(() => {}); });
  document.addEventListener('visibilitychange', () => { if (ctx && ctx.suspend) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
  function buildDesk() { desk = makeDesk(ctx, game.rng('rooms'), game.quality.tier === 'phone'); desk.volume(settings.v); const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = rng.next() * 2 - 1; }
  function chain(v, pan, lp, to, room, t) { const g = desk.G(v); let end = g; if (lp < 15000) { const f = desk.F('lowpass', Math.max(160, lp), 0, 0.5); g.connect(f); end = f; } if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; end.connect(p); end = p; } end.connect(to); if (room > 0.01) { const r = desk.G(room); end.connect(r); r.connect(desk.rooms[game.layers.now === 'minute' ? 'void' : E.place]); } void t; return g; }
  function shot(k, v, pan, lp, rate, to, room, t) { const s = ctx.createBufferSource(); s.buffer = k.buf; s.playbackRate.value = rate; s.connect(chain(v, pan, lp, to, room, t)); s.start(t, k.at, k.len + 0.03); }
  function alone(f, v, pan, lp, rate, to, room) { const go = b => { const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(chain(v, pan, lp, to, room)); s.start(); }; if (files.has(f)) go(files.get(f)); else if (assets.manifest[f]) assets.load(f).then(b => ctx.decodeAudioData(b.slice(0))).then(b => { files.set(f, b); go(b); }).catch(() => {}); }
  /* a stand-in for a cue nobody has made yet */
  function made(c, v, pan, lp, to, t) {
    const g = chain(1, pan, lp, to, 0.1, t), a = g.gain, len = c.len || 0.2; a.setValueAtTime(c.synth === 'swell' ? 0.0001 : v, t); if (c.synth === 'swell') a.linearRampToValueAtTime(v, t + len * 0.8); a.exponentialRampToValueAtTime(0.0001, t + len);
    if (c.synth === 'tick') { const s = ctx.createBufferSource(), f = desk.F('bandpass', c.f * (0.9 + rng.next() * 0.2), 0, 1.2); s.buffer = noise; s.connect(f); f.connect(g); s.start(t, rng.next() * 0.5); s.stop(t + len); } else { const s = ctx.createOscillator(); s.type = c.synth === 'ring' ? 'triangle' : 'sine'; s.frequency.setValueAtTime(c.f * (c.synth === 'thud' ? 2 : 1), t); if (c.synth === 'thud') s.frequency.exponentialRampToValueAtTime(c.f, t + len * 0.4); s.connect(g); s.start(t); s.stop(t + len); }
  }
  return S;
}
