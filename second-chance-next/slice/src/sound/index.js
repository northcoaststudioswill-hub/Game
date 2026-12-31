/* SOUND: rain, steps, blows, voices and the band. Owner: audio.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     sound.play(name, { at, gain, delay, rate })     a cue from any content/cues file. at: { x, y, z } places it in the street (heard from the lens; walls muffle it). Effect: "cue blow"
     sound.loop(name, 0..1, seconds)                 start, change or (0) stop something that goes on
     sound.music(scene, seconds)                     which arrangement the band plays: 'street' 'fight' 'talk' 'minute' 'none'
     sound.log                                       the last 64 cues, for tests. In a Node game this is all there is
   Other departments emit events; this one decides what they sound like (the table below). They call play() only for things nobody else could know.
   Every cue that means something to the player has "caption": the interface shows it, with an arrow, when captions are on.
   Slider names in settings: master, music, voice, fx. Nothing sounds before the first key, click or tap (browsers insist).
   When the world slows (game.worldScale) the rain slows with it.
   Emits: sound.cue(name, options), sound.ready
   Saves nothing.
   TODAY: every cue is a short made-up noise. No music. */
export function install(game) {
  const { bus, assets, settings, content, cam } = game, cues = Object.assign({}, ...Object.values(content.cues || {})), log = [], loops = new Map(), rng = game.rng('sound'); let ctx = null, out = {}, noise = null, busyRain = null;
  delete cues._note;
  const S = {
    log, cues,
    play(name, o) { const c = cues[name]; if (!c) { if (game.strict) throw new Error('no cue called ' + name); return; } if (log.length > 63) log.shift(); log.push(name); bus.emit('sound.cue', name, o); if (ctx && ctx.state === 'running') make(c, o || NONE); },
    loop(name, v, secs = 0.5) { const c = cues[name]; if (!c) throw new Error('no cue called ' + name); loops.set(name, v); if (ctx && c.synth === 'rain') rainTo(v * c.gain, secs); },
    music() {}, fixed() { if (busyRain) busyRain.f.frequency.value = 500 + 3600 * game.worldScale; }, reset() { loops.clear(); if (ctx) rainTo(0, 0.1); }
  };
  const NONE = {}, on = (e, f) => bus.on(e, f);
  /* what the game's events sound like */
  on('people.step', (f, how) => { const m = f.mover; STEP.at = m; STEP.gain = how === 'run' ? 1.5 : 1; S.play(STEPS[game.world.floor(m.x, m.z, m.y)] || 'step.road', STEP); }); const STEP = { at: null, gain: 1 }, STEPS = { road: 'step.road', pave: 'step.pave', roof: 'step.roof', iron: 'step.iron', wood: 'step.wood' };
  on('world.lamp', (id, v) => S.play(v > 0.5 ? 'lamp.on' : 'lamp.off', { at: at(game.world.lamp(id)) })); on('fight.hit', m => S.play('blow', { at: m.body })); on('fight.struck', () => S.play('struck')); on('fight.windup', m => S.play('windup', { at: m.body })); on('minute.in', () => S.play('dip')); on('minute.out', () => S.play('dip')); on('minute.light', () => S.play('snuff')); on('minute.entered', () => S.play('entered')); on('minute.put', () => S.play('card'));
  on('world.loaded', () => S.loop('rain', 1, 1)); on('layer', l => S.loop('rain', l === 'tonight' ? 1 : 0, 0.3));
  const at = l => ({ x: l.at[0], y: l.at[1], z: l.at[2] });
  game.rules.effect('cue', ['?'], n => S.play(n)); if (game.headless) return S;
  on('input.gesture', () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ctx = new C(); } catch (e) { return; } build(); } if (ctx.state === 'suspended') ctx.resume().then(() => bus.emit('sound.ready')).catch(() => {}); }); on('settings.change', vol);
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  function build() { out.master = ctx.createGain(); const lim = ctx.createDynamicsCompressor(); out.master.connect(lim); lim.connect(ctx.destination); for (const b of ['music', 'voice', 'fx']) { out[b] = ctx.createGain(); out[b].connect(out.master); } vol(); noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rng.next() * 2 - 1; for (const [n, v] of loops) if (cues[n].synth === 'rain') rainTo(v * cues[n].gain, 0.5); }
  function vol() { if (!ctx) return; const s = settings.v; out.master.gain.value = s.master; out.music.gain.value = s.music; out.voice.gain.value = s.voice; out.fx.gain.value = s.fx; }
  function rainTo(v, secs) { if (!busyRain) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 4000; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out.fx); s.start(); busyRain = { f, g }; } busyRain.g.gain.setTargetAtTime(v, ctx.currentTime, Math.max(0.02, secs / 3)); }
  function make(c, o) {
    const t = ctx.currentTime + (o.delay || 0), g = ctx.createGain(), len = c.len || 0.2; let v = (c.gain || 0.3) * (o.gain || 1), node = g; if (o.at) { const q = cam.three.position, dx = o.at.x - q.x, dy = (o.at.y || 0) - q.y, dz = o.at.z - q.z, d = Math.hypot(dx, dy, dz) || 1; v /= Math.max(1, d / 3); if (!game.world.sees(q.x, q.y, q.z, o.at.x, (o.at.y || 0) + 1, o.at.z)) v *= 0.4; const p = ctx.createStereoPanner(), y = cam.yaw(); p.pan.value = Math.max(-0.8, Math.min(0.8, (-dx * Math.cos(y) + dz * Math.sin(y)) / d)); g.connect(p); node = p; } node.connect(out[c.bus || 'fx']);
    const files = c.files && c.files.filter(f => assets.has(f)); if (files && files.length) { play(files[rng.int(files.length)], g, v, t, o.rate); return; }
    g.gain.setValueAtTime(c.synth === 'swell' ? 0.0001 : v, t); if (c.synth === 'swell') g.gain.linearRampToValueAtTime(v, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (c.synth === 'tick') { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = c.f * (0.9 + rng.next() * 0.2); f.Q.value = 1.2; s.connect(f); f.connect(g); s.start(t, rng.next()); s.stop(t + len); } else { const s = ctx.createOscillator(); s.type = c.synth === 'ring' ? 'triangle' : 'sine'; s.frequency.setValueAtTime(c.f * (c.synth === 'thud' ? 2 : 1), t); if (c.synth === 'thud') s.frequency.exponentialRampToValueAtTime(c.f, t + len * 0.4); s.connect(g); s.start(t); s.stop(t + len); }
  }
  const decoded = new Map(); function play(name, g, v, t, rate) { const go = b => { const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = v; s.connect(g); s.start(t); }; if (decoded.has(name)) go(decoded.get(name)); else ctx.decodeAudioData(assets.get(name).slice(0)).then(b => { decoded.set(name, b); go(b); }).catch(() => {}); }
  return S;
}
