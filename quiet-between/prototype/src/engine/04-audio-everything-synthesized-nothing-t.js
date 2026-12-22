// ---------------------------------------------------------------- audio: everything synthesized, nothing to download
// Buses: sfx, ambience (engine hum, air, hull groans) and music (a pad that builds into a pulse in a fight),
// all into a compressor. The engine trick is heard: cutting the burn kills the hum, lighting it roars.
let AC = null, NOISE = null, MUTED = false;
const AU = {};
try { MUTED = localStorage.getItem('qb-muted') === '1'; } catch (e) { }
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } audioGraph(); }
  audioWake();
}
// iOS has a state of its own, 'interrupted': a call, Siri, an alarm or the lock screen stopped the sound. Only asking again
// brings it back, sometimes only from a touch, so every lifted finger asks. Never while the game is paused or out of sight.
function audioWake() { if (!AC || AC.state === 'running' || AC.state === 'closed' || document.hidden || (typeof G !== 'undefined' && G.paused)) return; try { const r = AC.resume(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
function audioSleep() { if (!AC || AC.state === 'closed') return; try { const r = AC.suspend(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
for (const ev of ['pointerup', 'touchend']) addEventListener(ev, () => audioWake(), { capture: true, passive: true });
// the first touch or key anywhere (the title menu included) starts the sound, so the title theme plays before the game does
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio(), { once: true, capture: true });
function bus(v, to) { const g = AC.createGain(); g.gain.value = v; g.connect(to); return g; }
function audioGraph() {
  const c = AC;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2; comp.connect(c.destination);
  AU.master = bus(MUTED ? 0 : (typeof SET !== 'undefined' ? SET.vol : .9), comp);
  AU.sfx = bus(1, AU.master); AU.amb = bus(0, AU.master); AU.music = bus(0, AU.master);
  AU.drive = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3); } AU.drive.curve = cv; AU.drive.connect(AU.sfx);
  NOISE = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const ch = NOISE.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  ambientStart(); musicStart();
}
function setMuted(m) { MUTED = m; try { localStorage.setItem('qb-muted', m ? '1' : '0'); } catch (e) { } if (AU.master) AU.master.gain.setTargetAtTime(m ? 0 : (typeof SET !== 'undefined' ? SET.vol : .9), AC.currentTime, .05); const b = document.getElementById('snd'); if (b) b.textContent = m ? 'SOUND OFF' : 'SOUND ON'; }
function tone(f, d, type = 'square', v = .08, slide = 0, dest) {
  if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest || AU.sfx); o.start(t); o.stop(t + d + .02);
}
function noise(d, v = .2, freq = 1200, type = 'lowpass', dest, q = .7) {
  if (!AC) return; const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NOISE; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(dest || AU.sfx); s.start(t, Math.random()); s.stop(t + d + .02);
}
const SFX = {
  swing() { noise(.1, .07, 2600, 'bandpass', null, 1.2); },
  whiff(big) { noise(big ? .22 : .15, big ? .07 : .05, big ? 700 : 1100, 'bandpass', null, .8); noise(.06, .025, 3800, 'bandpass', null, 1.5); }, // a blow that met nothing: a longer, lower rush of air
  hit(p = .3) { // thump + crack + body, heavier with power; big ones go through the drive
    tone(150, .16, 'sine', .3 + p * .4, -100, p > .5 ? AU.drive : null);
    noise(.05, .12 + p * .18, 1800, 'highpass'); noise(.2, .2 * p + .05, 420);
  },
  big() { SFX.hit(1); tone(52, .5, 'sine', .45, -18); noise(.35, .25, 300); },
  hurt() { tone(200, .16, 'sawtooth', .07, -110); noise(.12, .18, 1200); tone(90, .2, 'sine', .25, -40); },
  zap() { tone(1500, .14, 'square', .035, -1000); noise(.06, .05, 4000, 'highpass'); },
  clang() { for (const [f, v] of [[142, .14], [213, .09], [319, .06], [477, .04]]) tone(f, .7, 'triangle', v, -f * .08); noise(.25, .2, 900); },
  radio() { noise(.16, .12, 2400, 'bandpass', null, 1.4); tone(1900, .025, 'square', .03); },
  warn(big) { tone(big ? 150 : 320, big ? .35 : .14, 'triangle', .07, big ? 60 : 220); },
  count() { tone(660, .09, 'sine', .07); tone(990, .2, 'sine', .025); },
  rumble(d = 1.5) { noise(d, .5, 160); tone(42, d, 'sawtooth', .14, -10, AU.drive); },
  ui() { tone(880, .06, 'sine', .06); },
  skid() { noise(.38, .12, 2600, 'bandpass', null, 2); },
  bell(f0 = 98) { // a great bell, tuned like a real one: hum, prime, tierce (minor third), quint, nominal; a strike, then a long beating decay
    if (!AC) return; const t = AC.currentTime; noise(.06, .3, 2400, 'bandpass', null, .8);
    for (const [r, v, d] of [[.5, .16, 14], [1, .14, 10], [1.19, .1, 8], [1.5, .06, 7], [2, .08, 6], [2.51, .04, 4], [3.01, .03, 3], [4.1, .02, 2]]) for (const det of [0, .7]) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f0 * r + det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .55, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AU.sfx || AU.master); o.start(t); o.stop(t + d + .1); } },
  squelch() { noise(.09, .1, 3000, 'bandpass', null, 2); tone(2400, .04, 'square', .02, -1600); },
  thunder() { noise(3.5, .5, 120); noise(1.2, .3, 500); tone(38, 3, 'sawtooth', .1, -8, AU.drive); },
  loss() { tone(73.4, 5, 'sine', .16); tone(110, 4, 'sine', .05); },
  door() { SFX.clang(); tone(60, .4, 'sine', .3, -20); noise(.3, .25, 400); },
};
function roomKey(x, z) { for (const k in ROOMS) { const r = ROOMS[k]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return k; } return ''; }
function ambientStart() {
  const c = AC; AU.amb.gain.setTargetAtTime(1, c.currentTime, 1.5);
  AU.humLP = c.createBiquadFilter(); AU.humLP.type = 'lowpass'; AU.humLP.frequency.value = 170;
  AU.hum = c.createGain(); AU.hum.gain.value = 0; AU.humLP.connect(AU.hum).connect(AU.amb);
  AU.humBase = [37.5, 38.1, 75, 112.5];
  AU.humOsc = AU.humBase.map((f, i) => { const o = c.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = [.22, .22, .3, .07][i]; o.connect(g).connect(AU.humLP); o.start(); return o; });
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = 30; lfo.connect(lg).connect(AU.humLP.frequency); lfo.start();
  const n = c.createBufferSource(); n.buffer = NOISE; n.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = .5;
  AU.hiss = c.createGain(); AU.hiss.gain.value = .02; n.connect(bp).connect(AU.hiss).connect(AU.amb); n.start();
  AU.nextGroan = c.currentTime + 5;
  // Harbor's wind: noise through a resonant band that wanders, so it gusts and howls, and a low roar under it
  { const w = c.createBufferSource(); w.buffer = NOISE; w.loop = true; AU.windBP = c.createBiquadFilter(); AU.windBP.type = 'bandpass'; AU.windBP.frequency.value = 420; AU.windBP.Q.value = 4;
    AU.windLP = c.createBiquadFilter(); AU.windLP.type = 'lowpass'; AU.windLP.frequency.value = 260; AU.wind = c.createGain(); AU.wind.gain.value = 0; AU.windLow = c.createGain(); AU.windLow.gain.value = 0;
    w.connect(AU.windBP).connect(AU.wind).connect(AU.amb); w.connect(AU.windLP).connect(AU.windLow).connect(AU.amb); w.start(); }
  // the radio bed: band-limited hiss under anyone speaking on the band
  { const r = c.createBufferSource(); r.buffer = NOISE; r.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.3; AU.radioBed = c.createGain(); AU.radioBed.gain.value = 0; r.connect(bp).connect(AU.radioBed).connect(AU.amb); r.start(); }
}
function groan() { // hull stress: a slow bend of old metal
  const c = AC, t = c.currentTime, d = rnd(1.6, 3.2), f0 = rnd(70, 140);
  const n = c.createBufferSource(); n.buffer = NOISE; n.loop = true; n.playbackRate.value = .5;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 14; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f0 * rnd(.55, .8), t + d);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rnd(.3, .5), t + d * .3); g.gain.exponentialRampToValueAtTime(.001, t + d);
  n.connect(bp).connect(g).connect(AU.amb); n.start(t); n.stop(t + d + .1);
  const o = c.createOscillator(), og = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(rnd(180, 260), t); o.frequency.linearRampToValueAtTime(rnd(110, 160), t + d * .8);
  og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.022, t + d * .4); og.gain.linearRampToValueAtTime(0, t + d); o.connect(og).connect(AU.amb); o.start(t); o.stop(t + d);
}
// music: D minor, 84 bpm. Dm, Bb, Gm, A: the last chord never quite resolves
const BEAT = 60 / 84, CHORDS = [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
// ---- music by place. Meridian: bells, warm, unhurried (F and D, dorian). Harbor: a drone on D and A, a third that
// won't settle, a whistle in the wind, no bells. The tug: a loose tune in G mixolydian, plucked, like someone humming
// over a repair. Everything else (the Ox, orbit, the depot) keeps the original theme. Fights build the longer they go.
const PLACES = {
  meridian: { beat: 60 / 72, chords: [[53, 57, 60, 65], [48, 52, 55, 60], [50, 53, 57, 62], [46, 50, 53, 58]], bells: .45 },
  harbor: { beat: 60 / 60, chords: [[38, 45, 50, 53], [38, 45, 50, 51], [38, 45, 49, 53], [38, 45, 50, 56]], bells: 0, drone: true },
  tug: { beat: 60 / 92, chords: [[43, 50, 55, 59], [41, 48, 53, 57], [48, 52, 55, 60], [43, 50, 55, 59]], bells: .12,
    tune: [[0, 0, 67, 1], [0, 2, 71, 1], [0, 3, 72, .5], [0, 4, 74, 2], [1, 0, 72, 1], [1, 2, 69, 1], [1, 4, 65, 2], [2, 0, 64, 1], [2, 2, 67, 1], [2, 4, 72, 1.5], [2, 7, 71, .5], [3, 0, 67, 3]] },
  ship: { beat: 60 / 84, chords: CHORDS, bells: .22 } };
function musicPlace() { return typeof HB === 'undefined' ? 'ship' : TG ? 'tug' : HB ? 'harbor' : (MF || LM || MW || SP || HU || VA || BH || ST) ? 'meridian' : 'ship'; }
function musicStart() {
  const c = AC; AU.musLP = c.createBiquadFilter(); AU.musLP.type = 'lowpass'; AU.musLP.frequency.value = 1400; AU.musLP.connect(AU.music);
  AU.delay = c.createDelay(1); AU.delay.delayTime.value = BEAT * .75; const fb = c.createGain(); fb.gain.value = .38; const dl = c.createGain(); dl.gain.value = .5;
  AU.delay.connect(fb).connect(AU.delay); AU.delay.connect(dl).connect(AU.musLP);
  AU.mus = { next: c.currentTime + .3, step: 0, int: .15, mode: 'explore', place: musicPlace(), fightT: 0 }; AU.mus.P = PLACES[AU.mus.place];
}
function mNote(t, f, d, type, v, dest, attack = .01) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); return o;
}
// the title theme: "the quiet between", a slow line in D minor that climbs, waits, and comes back down one step short of home.
// [bar, step, midi, beats]; eight bars, then round again. The bells answer it from the delay.
const THEME = [[0, 0, 62, 3], [0, 3, 65, 1.5], [0, 5, 69, 2.5], [1, 0, 67, 3], [1, 4, 65, 2], [2, 0, 62, 2], [2, 2, 64, 1], [2, 3, 65, 2], [2, 6, 69, 1.5], [3, 0, 72, 4],
  [4, 0, 70, 3], [4, 3, 69, 1.5], [4, 5, 67, 2.5], [5, 0, 65, 3], [5, 4, 64, 2], [6, 0, 62, 2], [6, 2, 64, 1.5], [6, 4, 65, 3], [7, 0, 64, 6]];
function scheduleStep(s, t) {
  const m = AU.mus, I = m.int, bar = Math.floor(s / 8), st = s % 8, P = m.P || PLACES.ship, ch = (mode => mode === 'theme' ? CHORDS : P.chords)(m.mode)[bar % 4], mode = m.mode, B = P.beat;
  if (mode === 'silent') return;
  if (mode !== 'theme' && mode !== 'fight') {
    if (P.drone && st === 0 && bar % 2 === 0) { mNote(t, mtof(38 - 12), B * 16, 'sine', .07, AU.musLP, 2.5); mNote(t, mtof(45 - 12), B * 16, 'sine', .035, AU.musLP, 3); } // Harbor: the ground under everything
    if (P.drone && Math.random() < .015) { const f = mtof(86 + ((Math.random() * 2) | 0)); mNote(t, f, 3, 'sine', .01, AU.delay, 1.2); mNote(t, f * 1.06, 3, 'sine', .006, AU.delay, 1.4); } // a whistle in the wind
    if (P.tune && mode === 'explore') for (const [b, sp, n, len] of P.tune) if (b === bar % 4 && sp === st) { mNote(t, mtof(n), B * len * .5 + .25, 'triangle', .045, AU.musLP, .005); mNote(t, mtof(n) * 2, .18, 'sine', .01, AU.delay, .005); }
  }
  // a fight that goes on builds: an ostinato comes in under it, then an octave over it
  if (mode === 'fight' && m.fightT > 12) { const arp = [0, 7, 12, 7], k = Math.min(1, (m.fightT - 12) / 18);
    mNote(t, mtof(ch[0] - 12 + arp[st % 4]), .14, 'sawtooth', .035 * k, AU.musLP, .004);
    if (m.fightT > 30 && st % 2 === 0) mNote(t, mtof(ch[0] + 12 + arp[(st >> 1) % 4]), .12, 'square', .012, AU.delay, .004); }
  if (mode === 'theme') { for (const [b, sp, n, len] of THEME) if (b === bar % 8 && sp === st) { const f = mtof(n), d = BEAT * len * .5 + .6;
      mNote(t, f, d, 'triangle', .07, AU.musLP, .05); mNote(t, f * 2, d * .7, 'sine', .012, AU.delay, .05); mNote(t, f / 2, d, 'sine', .03, AU.musLP, .2); } }
  const padV = mode === 'fight' ? .03 : .036;
  if (st === 0) for (const n of ch) for (const det of [-6, 6]) { const o = mNote(t, mtof(n), B * 4.4, 'sawtooth', padV * .5, AU.musLP, 1.1); o.detune.value = det; }
  if (st === 0) mNote(t, mtof(ch[0] - 12), B * 4.2, 'sine', .09, AU.musLP, .6);
  if (I > .2) { // the pulse: low eighths, accents on the bar
    const acc = st === 0 || st === 3 || st === 6 ? 1 : .55;
    mNote(t, mtof(ch[0] - 24), .2, 'sawtooth', .11 * I * acc, AU.musLP); mNote(t, mtof(ch[0] - 12), .16, 'sine', .14 * I * acc, AU.musLP);
  }
  if (I > .5 && (st === 0 || st === 3 || st === 6)) { // low toms
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(st === 0 ? 110 : 90, t); o.frequency.exponentialRampToValueAtTime(45, t + .25);
    g.gain.setValueAtTime(.32 * I, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(AU.music); o.start(t); o.stop(t + .32);
  }
  if (I > .75 && st === 4) { // metal on the backbeat
    const s2 = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s2.buffer = NOISE; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 3;
    g.gain.setValueAtTime(.09 * I, t); g.gain.exponentialRampToValueAtTime(.0001, t + .14); s2.connect(f).connect(g).connect(AU.music); s2.start(t, Math.random()); s2.stop(t + .16);
  }
  const bellP = mode === 'bridge' ? (P.drone ? .15 : .5) : mode === 'theme' ? .3 : mode === 'explore' ? P.bells : 0; // bells: the Listening, still listening
  if (bellP && (st === 0 || st === 3 || st === 5) && Math.random() < bellP) {
    const n = ch[(Math.random() * ch.length) | 0] + (Math.random() < .5 ? 12 : 24), f = mtof(n);
    mNote(t, f, 2.6, 'sine', .035, AU.delay); mNote(t, f * 2.76, 1.2, 'sine', .008, AU.delay); mNote(t, f, 2.6, 'sine', .03, AU.musLP);
  }
}
function updateAudio(dt) {
  if (!AC || !AU.hum) return; const t = AC.currentTime;
  // ambience follows the room and the engine
  const room = roomKey(player.x, player.z);
  let hum = room === 'engine' ? .9 : room === 'bridge' ? .22 : room.startsWith('c') ? .5 : .42, pitch = 1;
  if (G.trickUsed && room === 'engine') hum = .35;
  if (G.zeroG) hum = .01; if (G.burn) { hum = 1.7; pitch = 1.7; }
  if (HB) hum = room === 'hull' ? .14 : .02;
  if (ST) hum = room === 'car' ? .7 : .12;
  if (BH) hum = .1;
  if (SP && room === 'lift') { hum = .75; pitch = 1 + Math.min(1, Math.max(0, (player.fy || 0) / 12)) * .5; } // the spoke lift: a hum that climbs as the car does
  if (MW) hum = G.sealed ? .2 : .3;
  if (G.phase === 'title') hum *= .5;
  AU.hum.gain.setTargetAtTime(hum, t, G.zeroG ? .06 : G.burn ? .05 : .8);
  AU.humOsc.forEach((o, i) => o.frequency.setTargetAtTime(AU.humBase[i] * pitch, t, G.burn ? .15 : .6));
  AU.hiss.gain.setTargetAtTime(G.zeroG ? .045 : HB ? (room === 'hull' ? .03 : .1) : MW && G.windOn ? .2 : .02, t, .3);
  if (t > AU.nextGroan && !G.zeroG) { groan(); AU.nextGroan = t + rnd(8, 18); }
  // Harbor's wind: gusts on two slow waves, louder in a storm, muffled indoors
  if (AU.wind) { const inside = HB && room === 'hull' || (HBS && HBS.insideZ !== undefined && player.z < HBS.insideZ), storm = (typeof WXF !== 'undefined' && WXF.state === 'here') || (HBS && HBS.storm) ? 1 : 0;
    const gust = .55 + .3 * Math.sin(t * .23) + .25 * Math.sin(t * .61 + 1.3) + .12 * Math.sin(t * 1.7);
    const w = HB && G.phase === 'play' ? (inside ? .05 : .16 + storm * .2) * Math.max(.15, gust) : 0;
    AU.wind.gain.setTargetAtTime(w, t, .4); AU.windLow.gain.setTargetAtTime(w * 1.6, t, .6); AU.windBP.frequency.setTargetAtTime(300 + gust * 380 + storm * 200, t, .5); }
  if (AU.radioBed) AU.radioBed.gain.setTargetAtTime(G.radioOn ? .035 : 0, t, .05);
  // music: mode and intensity
  const m = AU.mus; if (!m) return;
  if ((G.phase === 'play' || G.phase === 'title') && AU.music.gain.value < .5 && !m.on) { m.on = true; AU.music.gain.setTargetAtTime(1, t, 2); }
  const fight = enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < 14);
  m.mode = G.musicSilentUntil > G.t ? 'silent' : G.phase === 'title' ? 'theme' : G.musicForce ? G.musicForce : G.cut || G.phase === 'end' ? 'bridge' : fight ? 'fight' : 'explore';
  const target = m.mode === 'fight' ? 1 : 0; m.fightT = m.mode === 'fight' ? m.fightT + dt : Math.max(0, m.fightT - dt * 3);
  m.int = damp(m.int, target, m.mode === 'fight' ? 1.2 : .5, dt);
  AU.musLP.frequency.setTargetAtTime(G.zeroG ? 320 : m.mode === 'silent' ? 200 : 1400 + m.int * 1800, t, .25);
  AU.music.gain.setTargetAtTime(m.mode === 'silent' ? 0 : m.on ? SET.music * (REC.talking ? .55 : 1) : 0, t, m.mode === 'silent' ? .15 : REC.talking ? .12 : m.mode === 'fight' ? .5 : 1.5); REC.tick();
  while (m.next < t + .3) { scheduleStep(m.step, m.next); m.next += (m.mode === 'theme' ? BEAT : (m.P || PLACES.ship).beat) / 2; m.step++; }
}

