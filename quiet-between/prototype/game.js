// The Quiet Between — Chapter One "A Loud Knock" — playable prototype.
// Third-person action slice: board the hijacked hauler Patient Ox, fight through it,
// use the engines as a weapon, and reach Derya Karaca on the bridge.
// Canon: quiet-between/LORE-BIBLE.md. Tender's first name is never used.
import * as THREE from './vendor/three.module.min.js';

// ---------------------------------------------------------------- basics
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const COARSE = matchMedia('(pointer: coarse)').matches;
if (COARSE) document.documentElement.classList.add('coarse');
if (COARSE) $('ctl').textContent = 'Left stick moves · drag right side to look · STRIKE, SHOVE, DODGE, USE';
const QS = new URLSearchParams(location.search);

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !COARSE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, COARSE ? 1.6 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020306);
scene.fog = new THREE.Fog(0x05070a, 18, 46);
const camera = new THREE.PerspectiveCamera(62, 1, 0.08, 4000);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 74 : 62; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight(0xb8c6da, 0x3a2c20, 1.9));
const keyLight = new THREE.DirectionalLight(0xffe2c0, 1.1); keyLight.position.set(4, 9, 3); scene.add(keyLight);
const playerLight = new THREE.PointLight(0xffd3a0, 6, 8, 1.6); scene.add(playerLight);
const alarmLight = new THREE.PointLight(0xff3020, 0, 16, 1.4); scene.add(alarmLight);

// ---------------------------------------------------------------- audio: everything synthesized, nothing to download
// Buses: sfx, ambience (engine hum, air, hull groans) and music (a pad that builds into a pulse in a fight),
// all into a compressor. The engine trick is heard: cutting the burn kills the hum, lighting it roars.
let AC = null, NOISE = null, MUTED = false;
const AU = {};
try { MUTED = localStorage.getItem('qb-muted') === '1'; } catch (e) { }
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } audioGraph(); }
  if (AC.state === 'suspended') AC.resume();
}
function bus(v, to) { const g = AC.createGain(); g.gain.value = v; g.connect(to); return g; }
function audioGraph() {
  const c = AC;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2; comp.connect(c.destination);
  AU.master = bus(MUTED ? 0 : .9, comp);
  AU.sfx = bus(1, AU.master); AU.amb = bus(0, AU.master); AU.music = bus(0, AU.master);
  AU.drive = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3); } AU.drive.curve = cv; AU.drive.connect(AU.sfx);
  NOISE = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const ch = NOISE.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  ambientStart(); musicStart();
}
function setMuted(m) { MUTED = m; try { localStorage.setItem('qb-muted', m ? '1' : '0'); } catch (e) { } if (AU.master) AU.master.gain.setTargetAtTime(m ? 0 : .9, AC.currentTime, .05); const b = document.getElementById('snd'); if (b) b.textContent = m ? 'SOUND OFF' : 'SOUND ON'; }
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
function musicStart() {
  const c = AC; AU.musLP = c.createBiquadFilter(); AU.musLP.type = 'lowpass'; AU.musLP.frequency.value = 1400; AU.musLP.connect(AU.music);
  AU.delay = c.createDelay(1); AU.delay.delayTime.value = BEAT * .75; const fb = c.createGain(); fb.gain.value = .38; const dl = c.createGain(); dl.gain.value = .5;
  AU.delay.connect(fb).connect(AU.delay); AU.delay.connect(dl).connect(AU.musLP);
  AU.mus = { next: c.currentTime + .3, step: 0, int: .15, mode: 'explore' };
}
function mNote(t, f, d, type, v, dest, attack = .01) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); return o;
}
function scheduleStep(s, t) {
  const m = AU.mus, I = m.int, bar = Math.floor(s / 8), st = s % 8, ch = CHORDS[bar % 4], mode = m.mode;
  if (mode === 'silent') return;
  const padV = mode === 'fight' ? .03 : .036;
  if (st === 0) for (const n of ch) for (const det of [-6, 6]) { const o = mNote(t, mtof(n), BEAT * 4.4, 'sawtooth', padV * .5, AU.musLP, 1.1); o.detune.value = det; }
  if (st === 0) mNote(t, mtof(ch[0] - 12), BEAT * 4.2, 'sine', .09, AU.musLP, .6);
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
  const bellP = mode === 'bridge' ? .5 : mode === 'explore' ? .22 : 0; // bells: the Listening, still listening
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
  if (G.phase === 'title') hum *= .5;
  AU.hum.gain.setTargetAtTime(hum, t, G.zeroG ? .06 : G.burn ? .05 : .8);
  AU.humOsc.forEach((o, i) => o.frequency.setTargetAtTime(AU.humBase[i] * pitch, t, G.burn ? .15 : .6));
  AU.hiss.gain.setTargetAtTime(G.zeroG ? .045 : .02, t, .3);
  if (t > AU.nextGroan && !G.zeroG) { groan(); AU.nextGroan = t + rnd(8, 18); }
  // music: mode and intensity
  const m = AU.mus; if (!m) return;
  if (G.phase === 'play' && AU.music.gain.value < .5 && !m.on) { m.on = true; AU.music.gain.setTargetAtTime(1, t, 2); }
  const fight = enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < 14);
  m.mode = G.musicSilentUntil > G.t ? 'silent' : G.cut || G.phase === 'end' ? 'bridge' : fight ? 'fight' : 'explore';
  const target = m.mode === 'fight' ? 1 : 0;
  m.int = damp(m.int, target, m.mode === 'fight' ? 1.2 : .5, dt);
  AU.musLP.frequency.setTargetAtTime(G.zeroG ? 320 : m.mode === 'silent' ? 200 : 1400 + m.int * 1800, t, .25);
  AU.music.gain.setTargetAtTime(m.mode === 'silent' ? 0 : m.on ? 1 : 0, t, m.mode === 'silent' ? .15 : 1.5);
  while (m.next < t + .3) { scheduleStep(m.step, m.next); m.next += BEAT / 2; m.step++; }
}

// ---------------------------------------------------------------- procedural textures
function canvasTex(w, h, draw, rep = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t;
}
const TEX = {
  wall: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3a3f45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd(0, 40) | 0},${rnd(0, 40) | 0},${rnd(0, 40) | 0},.08)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 30), rnd(1, 4)); }
    g.strokeStyle = '#1d2024'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.beginPath(); g.moveTo(0, h * .62); g.lineTo(w, h * .62); g.stroke();
    g.strokeStyle = '#555c63'; g.lineWidth = 1; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#23272b'; for (const [x, y] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.fillStyle = '#4a3a22'; g.fillRect(0, h * .62 + 4, w, 6); // patch weld band
    g.fillStyle = 'rgba(120,80,40,.18)'; g.fillRect(w * .55, h * .2, w * .3, h * .25); // old repair plate
  }),
  floor: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#25282b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#16181a'; g.lineWidth = 2; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 300; i++) g.fillRect(rnd(0, w), rnd(0, h), 2, 2);
    g.strokeStyle = '#3b3f43'; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
  }),
  hazard: canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 16, h); g.lineTo(i * 16 + 8, h); g.lineTo(i * 16 + 8 + h, 0); g.lineTo(i * 16 + h, 0); g.fill(); } }),
  crate: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#b5561c'; g.fillRect(0, 0, w, h); g.fillStyle = '#8d4012'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 6, w, 4);
    g.strokeStyle = '#3a1b08'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#efe6d0'; g.font = 'bold 18px monospace'; g.fillText('PX-ORE', 22, 70);
  }, false),
  stars: canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#010205'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const b = Math.random() ** 3; g.fillStyle = `rgba(${200 + rnd(0, 55) | 0},${200 + rnd(0, 55) | 0},255,${.25 + b * .75})`; const s = b > .85 ? 2 : 1; g.fillRect(rnd(0, w), rnd(0, h), s, s); }
    const gr = g.createLinearGradient(0, h * .3, w, h * .7); gr.addColorStop(0, 'rgba(60,70,110,0)'); gr.addColorStop(.5, 'rgba(70,80,130,.12)'); gr.addColorStop(1, 'rgba(60,70,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false),
  harbor: canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#1f5f9a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const y = rnd(0, h), band = Math.sin(y / h * 18) * .5 + .5; g.fillStyle = `rgba(${235 - band * 30 | 0},${235 - band * 20 | 0},${215 - band * 40 | 0},${rnd(.05, .22)})`; g.beginPath(); g.ellipse(rnd(0, w), y, rnd(20, 140), rnd(3, 12), 0, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(214,196,120,${rnd(.04, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 160), rnd(6, 20), 0, 0, 7); g.fill(); }
  }, false),
};
function mat(tex, color = 0xffffff, rough = .85, metal = .35) { return new THREE.MeshStandardMaterial({ map: tex || null, color, roughness: rough, metalness: metal }); }
const M = {
  wall: mat(TEX.wall, 0xc9ccd0), floor: mat(TEX.floor, 0xb0b4b8, .9, .5), ceil: mat(TEX.wall, 0x6b7076),
  hazard: mat(TEX.hazard, 0xffffff, .7, .2), crate: mat(TEX.crate, 0xffffff, .8, .2), beam: mat(null, 0x2b2f34, .6, .7),
  stripAmber: new THREE.MeshBasicMaterial({ color: 0xffa640 }), stripCold: new THREE.MeshBasicMaterial({ color: 0x9fd2ff }),
  stripRed: new THREE.MeshBasicMaterial({ color: 0xff3a2a }), glass: new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: .07, depthWrite: false }),
  screen: new THREE.MeshBasicMaterial({ color: 0x3fd28a }), dark: mat(null, 0x15181b, .5, .6),
};
// scale box UVs to world metres so textures tile evenly
function boxGeo(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  return g;
}
function box(w, h, d, m, x, y, z, parent = scene, tile = 2) { const mesh = new THREE.Mesh(boxGeo(w, h, d, tile), m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; }

// ---------------------------------------------------------------- level: the Patient Ox
// Rooms run toward -Z. Corridors overlap rooms by 1 m in the walk test so junctions are seamless.
const ROOMS = {
  airlock: { x0: -2.2, x1: 2.2, z0: -4, z1: 0, h: 3.0, strip: 'cold', name: 'Dorsal airlock' },
  c1: { x0: -1.3, x1: 1.3, z0: -12, z1: -4, h: 2.8, corr: true },
  hold1: { x0: -7, x1: 7, z0: -24, z1: -12, h: 6.5, strip: 'amber', name: 'Ore hold one', window: { side: 'x1', a0: -21.5, a1: -14.5, y0: 1.4, y1: 5 } },
  c2: { x0: -1.3, x1: 1.3, z0: -30, z1: -24, h: 2.8, corr: true },
  hold2: { x0: -6.5, x1: 6.5, z0: -42, z1: -30, h: 5.2, strip: 'amber', name: 'Ore hold two' },
  c3: { x0: -1.3, x1: 1.3, z0: -46, z1: -42, h: 2.8, corr: true },
  engine: { x0: -7.5, x1: 7.5, z0: -59, z1: -46, h: 8, strip: 'red', name: 'Engine hall', window: { side: 'x0', a0: -56, a1: -49, y0: 2, y1: 6 } },
  c4: { x0: -1.3, x1: 1.3, z0: -65, z1: -59, h: 2.8, corr: true },
  bridge: { x0: -5, x1: 5, z0: -73, z1: -65, h: 4.2, strip: 'cold', name: 'Bridge', window: { side: 'z0', a0: -4.2, a1: 4.2, y0: .9, y1: 3.7 } },
};
const WALK = Object.values(ROOMS).map(r => r.corr ? { x0: r.x0, x1: r.x1, z0: r.z0 - 1, z1: r.z1 + 1, h: r.h } : r);
const blockers = []; // static AABBs {x0,x1,z0,z1,on}
function inWalk(x, z, r) {
  let ok = false;
  for (const a of WALK) if (x > a.x0 + r && x < a.x1 - r && z > a.z0 + r && z < a.z1 - r) { ok = true; break; }
  if (!ok) return false;
  for (const b of blockers) if (b.on !== false && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
  return true;
}
function ceilingAt(x, z) { let h = 2.6; for (const a of WALK) if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1) h = Math.max(h, a.h); return h; }

const level = new THREE.Group(); scene.add(level);
function wallRun(axis, fixed, from, to, h, holes, outward) {
  // axis 'x': wall runs along X at z=fixed; 'z': runs along Z at x=fixed. holes: [{a0,a1,y0,y1}]
  const T = .3, cuts = [from, to];
  holes.forEach(o => cuts.push(o.a0, o.a1)); cuts.sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < .01) continue; const mid = (a + b) / 2, len = b - a;
    const hole = holes.find(o => mid > o.a0 && mid < o.a1);
    const segs = hole ? [[0, hole.y0], [hole.y1, h]] : [[0, h]];
    for (const [y0, y1] of segs) {
      if (y1 - y0 < .01) continue;
      if (axis === 'x') box(len, y1 - y0, T, M.wall, mid, (y0 + y1) / 2, fixed + outward * T / 2, level);
      else box(T, y1 - y0, len, M.wall, fixed + outward * T / 2, (y0 + y1) / 2, mid, level);
    }
    if (hole && hole.glass) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, hole.y1 - hole.y0), M.glass);
      gl.position.set(axis === 'x' ? mid : fixed, (hole.y0 + hole.y1) / 2, axis === 'x' ? fixed : mid); if (axis === 'z') gl.rotation.y = Math.PI / 2; level.add(gl);
      // frame
      const fr = (w, hh, x, y, z) => box(axis === 'x' ? w : .12, hh, axis === 'x' ? .12 : w, M.hazard, x, y, z, level, .5);
      if (axis === 'x') { fr(len + .2, .14, mid, hole.y0, fixed); fr(len + .2, .14, mid, hole.y1, fixed); }
      else { fr(len + .2, .14, fixed, hole.y0, mid); fr(len + .2, .14, fixed, hole.y1, mid); }
    }
  }
}
const DOOR_W = 2.6, DOOR_H = 2.8;
function buildRoom(key) {
  const r = ROOMS[key], w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  box(w, .2, d, M.floor, cx, -.1, cz, level, 2);
  box(w, .2, d, M.ceil, cx, r.h + .1, cz, level, 3);
  if (r.corr) {
    wallRun('z', r.x0, r.z0, r.z1, r.h, [], -1); wallRun('z', r.x1, r.z0, r.z1, r.h, [], 1);
    for (let z = r.z1 - 1; z > r.z0; z -= 2) { box(w, .12, .12, M.beam, cx, r.h - .1, z, level); box(.06, .05, 1.2, M.stripAmber, r.x0 + .18, r.h - .25, z - 1, level); }
    return;
  }
  const win = r.window, doorHole = { a0: -DOOR_W / 2, a1: DOOR_W / 2, y0: 0, y1: DOOR_H };
  const zHoles = side => { const hs = []; const z = side === 'z1' ? r.z1 : r.z0;
    for (const o of Object.values(ROOMS)) if (o.corr && (Math.abs(o.z0 - z) < .01 || Math.abs(o.z1 - z) < .01)) hs.push(doorHole);
    if (win && win.side === side) hs.push({ ...win, glass: true }); return hs; };
  wallRun('x', r.z1, r.x0, r.x1, r.h, zHoles('z1'), 1);
  wallRun('x', r.z0, r.x0, r.x1, r.h, zHoles('z0'), -1);
  wallRun('z', r.x0, r.z0, r.z1, r.h, win && win.side === 'x0' ? [{ ...win, glass: true }] : [], -1);
  wallRun('z', r.x1, r.z0, r.z1, r.h, win && win.side === 'x1' ? [{ ...win, glass: true }] : [], 1);
  // ribs and light strips: industrial, old, patched
  const sm = r.strip === 'red' ? M.stripRed : r.strip === 'cold' ? M.stripCold : M.stripAmber;
  for (let z = r.z1 - 2; z > r.z0 + .5; z -= 3) {
    box(.35, r.h, .35, M.beam, r.x0 + .18, r.h / 2, z, level); box(.35, r.h, .35, M.beam, r.x1 - .18, r.h / 2, z, level);
    box(w, .3, .3, M.beam, cx, r.h - .15, z, level);
  }
  box(.08, .08, d - 1, sm, r.x0 + .4, r.h - .5, cz, level); box(.08, .08, d - 1, sm, r.x1 - .4, r.h - .5, cz, level);
  box(w - 1, .02, .25, M.hazard, cx, .01, r.z1 - .5, level, .5);
}
Object.keys(ROOMS).forEach(buildRoom);
// airlock outer door (the cutter is docked on the other side)
box(4.4, 3, .3, M.dark, 0, 1.5, .15, level); box(2.2, 2.4, .1, M.hazard, 0, 1.2, -.02, level, .6);

// doors: hatches the hijackers welded, cut open when a room is clear; plus the manual pressure door in c2
const doors = {};
function makeDoor(id, z, open = false, mesh = M.dark) {
  const g = new THREE.Group(); g.position.set(0, 0, z); level.add(g);
  const slab = box(DOOR_W, DOOR_H, .25, mesh, 0, DOOR_H / 2, 0, g); box(DOOR_W, .25, .27, M.hazard, 0, .4, 0, g, .5);
  const glow = box(.5, .06, .28, M.stripRed, 0, 1.9, 0, g);
  const b = { x0: -1.3, x1: 1.3, z0: z - .2, z1: z + .2, on: !open }; blockers.push(b);
  const d = { id, z, g, slab, glow, b, open, y: open ? DOOR_H - .1 : 0, t: open ? DOOR_H - .1 : 0 };
  slab.position.y = DOOR_H / 2 + d.y; doors[id] = d; return d;
}
makeDoor('hatch1', -24.2); makeDoor('press', -27, true, mat(null, 0x4b545c, .5, .7)); makeDoor('hatch2', -42.2); makeDoor('hatch3', -59.2);
function setDoor(id, open) { const d = doors[id]; if (d.open === open) return; d.open = open; d.t = open ? DOOR_H - .1 : 0; d.b.on = !open; d.glow.material = open ? M.screen : M.stripRed; SFX.door(); }
// pressure-door panel
const panel = box(.25, .5, .35, M.dark, 1.15, 1.3, -25.6, level); box(.05, .3, .22, M.screen, 1.02, 1.32, -25.6, level);

// props: crates (loose mass) and static cover
const crates = [];
function crate(x, z, s = 1, stat = false) {
  const m = box(s, s, s, M.crate, x, s / 2, z, level, 1); m.material = M.crate;
  if (stat) { blockers.push({ x0: x - s / 2, x1: x + s / 2, z0: z - s / 2, z1: z + s / 2 }); return m; }
  const c = { m, s, x, z, y: 0, vx: 0, vy: 0, vz: 0, rot: 0 }; crates.push(c); return c;
}
[[-4.5, -15], [-3.4, -15.2], [4.8, -20.5], [3.2, -17.5], [-5.5, -21.5]].forEach(([x, z]) => crate(x, z));
crate(-6, -13.2, 1.4, true); crate(6, -23, 1.4, true); crate(6.1, -21.6, 1.4, true);
[[-3, -33], [3.5, -35], [-4.5, -39.5]].forEach(([x, z]) => crate(x, z));
crate(-1.5, -37, 1.3, true); crate(2.2, -38.6, 1.3, true); crate(0, -40.6, 1.6, true);
[[-5, -48.5], [5.5, -56.5], [-5.8, -57]].forEach(([x, z]) => crate(x, z, .9));

// engine core: an obstacle and a set piece
const engine = new THREE.Group(); engine.position.set(0, 0, -53); level.add(engine);
const core = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.3, 8, 24, 1, true), mat(null, 0x3b4148, .4, .8)); core.position.y = 4; engine.add(core);
const rings = [];
for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.35, .09, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); r.rotation.x = Math.PI / 2; r.position.y = 1.2 + i * 1.8; engine.add(r); rings.push(r); }
blockers.push({ x0: -2.4, x1: 2.4, z0: -55.4, z1: -50.6 });
const consoleM = new THREE.Group(); consoleM.position.set(6.2, 0, -50.5); level.add(consoleM);
box(.9, 1.1, 1.6, M.dark, 0, .55, 0, consoleM); const consoleScr = box(.05, .55, 1.3, M.stripRed, -.47, 1.05, 0, consoleM);
blockers.push({ x0: 5.75, x1: 6.65, z0: -51.3, z1: -49.7 });
// bridge: helm and consoles
const helm = new THREE.Group(); helm.position.set(0, 0, -70.4); level.add(helm);
box(3.4, .9, .8, M.dark, 0, .45, -.9, helm); box(3.2, .05, .5, M.screen, 0, .93, -.9, helm);
box(.7, .5, .7, M.beam, 0, .25, .3, helm); box(.7, .9, .15, M.beam, 0, .8, .62, helm);
blockers.push({ x0: -1.7, x1: 1.7, z0: -71.7, z1: -70.9 });
for (const sx of [-4.2, 4.2]) { box(.8, 1, 3, M.dark, sx, .5, -68.5, level); box(.05, .4, 2.4, M.screen, sx * .87, 1, -68.5, level); blockers.push({ x0: sx - .4, x1: sx + .4, z0: -70, z1: -67 }); }

// ---------------------------------------------------------------- backdrop: space, Harbor, Meridian
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: TEX.stars, side: THREE.BackSide, fog: false, depthWrite: false }));
scene.add(sky);
const harbor = new THREE.Group(); scene.add(harbor);
const harborBall = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), new THREE.MeshBasicMaterial({ map: TEX.harbor, fog: false }));
harbor.add(harborBall);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(436, 48, 32), new THREE.MeshBasicMaterial({ color: 0xd9c98a, transparent: true, opacity: .16, side: THREE.BackSide, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
harbor.add(atmo);
// terminator shading: a dark hemisphere shell
const night = new THREE.Mesh(new THREE.SphereGeometry(421, 48, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .72, fog: false, depthWrite: false }));
harbor.add(night); night.rotation.y = -0.4;
harbor.position.set(900, -380, -250);

const meridian = new THREE.Group(); scene.add(meridian);
const drum = new THREE.Group(); meridian.add(drum);
{
  const R = 30, L = 100; // 6 km x 20 km at 1:200
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x5b636d, fog: false, wireframe: false }));
  drum.add(hull);
  const seams = new THREE.Mesh(new THREE.CylinderGeometry(R + .2, R + .2, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x2a3036, wireframe: true, fog: false })); drum.add(seams);
  const pts = []; for (let i = 0; i < 900; i++) { const a = rnd(0, 7), y = rnd(-L / 2, L / 2); pts.push(Math.cos(a) * (R + .4), y, Math.sin(a) * (R + .4)); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  drum.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd08a, size: .7, fog: false })));
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0x3d444c, fog: false, side: THREE.DoubleSide })); cap.position.y = s * L / 2; cap.rotation.x = Math.PI / 2; drum.add(cap); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false, side: THREE.DoubleSide })); win.position.y = L / 2 + .1; win.rotation.x = Math.PI / 2; drum.add(win); // the Berth Hall window
  drum.rotation.z = Math.PI / 2; // long axis along X
}
// the Listening: dishes on booms past the aft cap
const dishes = [];
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2, g = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 26, 6), new THREE.MeshBasicMaterial({ color: 0x8a939c, fog: false }));
  boom.rotation.z = Math.PI / 2; boom.position.x = -13; g.add(boom);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, .9), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false, side: THREE.DoubleSide }));
  dish.rotation.z = Math.PI / 2; dish.position.x = -27; g.add(dish);
  g.position.set(-50, Math.cos(a) * 18, Math.sin(a) * 18); meridian.add(g); dishes.push(g);
}
meridian.position.set(-220, 40, -700); meridian.rotation.y = .35;

// ---------------------------------------------------------------- characters
// Shared pose language (model space; characters face +Z, their left is +X):
//   lArm/rArm [x,y,z]: x<0 swings forward; z>0 raises left arm out, z<0 raises right arm out.
//   lFore/rFore: x<0 bends the forearm forward. lLeg/rLeg x<0 thigh forward; lKnee/rKnee x>0 bends.
//   spine [x,y,z]: x>0 leans forward, y>0 brings right shoulder forward. head likewise. crouch: metres.
const ZERO = () => ({ lArm: [0, 0, 0], rArm: [0, 0, 0], lFore: [0, 0, 0], rFore: [0, 0, 0], lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], crouch: 0 });
function blendPose(cur, tgt, k, dt) { const t = 1 - Math.exp(-k * dt); for (const key in tgt) { if (key === 'crouch') cur.crouch = lerp(cur.crouch, tgt.crouch, t); else for (let i = 0; i < 3; i++) cur[key][i] = lerp(cur[key][i], tgt[key][i], t); } }

function poseFor(s) {
  // s: {state, t, phase, speed, combo, guard}
  const p = ZERO(), ph = s.phase || 0, sp = clamp(s.speed / 5, 0, 1);
  const guard = s.guard ? 1 : 0;
  // base: idle / run / guard
  if (sp > .05) {
    const a = Math.sin(ph), b = Math.sin(ph + Math.PI);
    p.lLeg[0] = -a * .75 * sp; p.rLeg[0] = -b * .75 * sp;
    p.lKnee[0] = Math.max(0, Math.sin(ph - 1.4)) * 1.2 * sp + .1; p.rKnee[0] = Math.max(0, Math.sin(ph + Math.PI - 1.4)) * 1.2 * sp + .1;
    p.lArm[0] = a * .55 * sp * (1 - guard * .6) - guard * .4; p.rArm[0] = b * .55 * sp * (1 - guard * .6) - guard * .4;
    p.lFore[0] = -.5 - sp * .5 - guard * 1.1; p.rFore[0] = -.5 - sp * .5 - guard * 1.1;
    p.spine[0] = .12 * sp + .05; p.spine[1] = Math.sin(ph) * .12 * sp; p.crouch = .03 + Math.abs(Math.cos(ph)) * .04 * sp;
  } else {
    const br = Math.sin(s.t * 1.8) * .02;
    p.spine[0] = br + guard * .1; p.head[0] = -br;
    p.lArm = [-.1 - guard * .45, 0, .06 + guard * .1]; p.rArm = [-.1 - guard * .45, 0, -.06 - guard * .1];
    p.lFore[0] = -.25 - guard * 1.6; p.rFore[0] = -.25 - guard * 1.75;
    p.lLeg[0] = -.08 * guard; p.rLeg[0] = .12 * guard; p.lKnee[0] = .1 + guard * .15; p.rKnee[0] = .1 + guard * .2; p.crouch = guard * .06;
    p.spine[1] = guard * .25;
  }
  const k = s.k || 0; // 0..1 progress through an action
  switch (s.state) {
    case 'jab': { const e = k < .35 ? k / .35 : 1 - (k - .35) / .65;
      p.lArm = [-.4 - e * 1.15, 0, .15 - e * .05]; p.lFore[0] = -1.7 + e * 1.6; p.spine[1] = .25 - e * .55; p.spine[0] = .1 + e * .1; p.rArm = [-.6, 0, -.2]; p.rFore[0] = -1.9; p.lLeg[0] = -.3; p.rLeg[0] = .25; p.lKnee[0] = .3; p.rKnee[0] = .2; p.crouch = .1; break; }
    case 'cross': { const e = k < .35 ? k / .35 : 1 - (k - .35) / .65;
      p.rArm = [-.4 - e * 1.2, 0, -.15 + e * .05]; p.rFore[0] = -1.8 + e * 1.7; p.spine[1] = -.2 + e * .85; p.spine[0] = .12 + e * .12; p.lArm = [-.6, 0, .2]; p.lFore[0] = -1.9; p.lLeg[0] = -.35; p.rLeg[0] = .3; p.lKnee[0] = .35; p.rKnee[0] = .25; p.crouch = .12; break; }
    case 'knee': { const e = k < .4 ? k / .4 : 1 - (k - .4) / .6;
      p.rLeg[0] = -1.5 * e; p.rKnee[0] = .3 + 1.6 * e; p.lArm = [-1.2 * e - .3, 0, .3]; p.rArm = [-1.2 * e - .3, 0, -.3]; p.lFore[0] = -1.2; p.rFore[0] = -1.2; p.spine[0] = .35 * e; p.head[0] = .2 * e; p.lKnee[0] = .2; break; }
    case 'shove': { const e = k < .3 ? k / .3 : 1 - (k - .3) / .7;
      p.lArm = [-.6 - e * 1., 0, .1]; p.rArm = [-.6 - e * 1., 0, -.1]; p.lFore[0] = -1.4 + e * 1.3; p.rFore[0] = -1.4 + e * 1.3; p.spine[0] = .1 + e * .35; p.lLeg[0] = -.5 * e; p.rLeg[0] = .5 * e; p.lKnee[0] = .4; p.rKnee[0] = .1; p.crouch = .12 * e; break; }
    case 'throw': { const e = k < .4 ? k / .4 : 1 - (k - .4) / .6;
      p.lArm = [-1.3 + e * .3, 0, .2]; p.rArm = [-1.3 - e * .4, 0, -.2]; p.lFore[0] = -.6; p.rFore[0] = -.3; p.spine = [.15 + e * .25, -.6 + e * 1.4, 0]; p.lLeg[0] = -.4; p.rLeg[0] = .45; p.lKnee[0] = .45; p.rKnee[0] = .2; p.crouch = .14; break; }
    case 'counter': { const e = k < .3 ? k / .3 : 1 - (k - .3) / .7;
      p.lArm = [-.9, 0, .6]; p.lFore[0] = -1.6; p.rArm = [-.5 - e * 1.1, 0, -.1]; p.rFore[0] = -1.2 + e * 1.1; p.spine = [.2, -.5 + e * .9, 0]; p.lLeg[0] = .3; p.rLeg[0] = -.4; p.lKnee[0] = .5; p.rKnee[0] = .4; p.crouch = .2; break; }
    case 'takedown': { const e = k < .45 ? k / .45 : 1 - (k - .45) / .55;
      p.lArm = [-2.4 * e - .3, 0, .2]; p.rArm = [-2.4 * e - .3, 0, -.2]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = -.2 + e * .8; p.head[0] = .3 * e; p.lLeg[0] = -.6 * e; p.lKnee[0] = .3 + .9 * e; p.rKnee[0] = .5; p.crouch = .1 + .25 * e; break; }
    case 'dodge': p.spine[0] = .5; p.lLeg[0] = -.8; p.rLeg[0] = .4; p.lKnee[0] = 1.2; p.rKnee[0] = .9; p.lArm = [-.8, 0, .4]; p.rArm = [-.8, 0, -.4]; p.lFore[0] = -1.4; p.rFore[0] = -1.4; p.crouch = .35; break;
    case 'hit': p.spine[0] = -.35; p.head[0] = -.4; p.lArm = [.3, 0, .5]; p.rArm = [.3, 0, -.5]; p.lFore[0] = -.6; p.rFore[0] = -.6; p.crouch = .1; break;
    case 'brace': p.lLeg = [0, 0, .25]; p.rLeg = [0, 0, -.25]; p.lKnee[0] = .45; p.rKnee[0] = .45; p.crouch = .22; p.lArm = [-.3, 0, .9]; p.rArm = [-.3, 0, -.9]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = .2; break;
    case 'use': p.rArm = [-1.1, 0, -.1]; p.rFore[0] = -.6; p.spine[0] = .15; break;
    case 'windup': p.rArm = [-2.7, 0, -.2]; p.rFore[0] = -.6; p.spine = [-.15, -.35, 0]; p.lArm = [-.6, 0, .3]; p.lFore[0] = -1.2; p.crouch = .08; break;
    case 'strike': p.rArm = [-.7, 0, -.1]; p.rFore[0] = -.1; p.spine = [.4, .4, 0]; p.lArm = [.2, 0, .3]; p.lLeg[0] = -.5; p.lKnee[0] = .5; p.crouch = .15; break;
    case 'aim': p.rArm = [-1.5, 0, 0]; p.rFore[0] = -.05; p.lArm = [-1.3, 0, -.35]; p.lFore[0] = -.5; p.spine[1] = .15; break;
    case 'float': { const w = Math.sin(s.t * 2.3); p.lArm = [w * .6 - .6, 0, 1.1]; p.rArm = [-w * .6 - .6, 0, -1.1]; p.lLeg[0] = w * .5; p.rLeg[0] = -w * .5; p.lKnee[0] = .8; p.rKnee[0] = .6; p.lFore[0] = -.5; p.rFore[0] = -.5; break; }
    case 'down': p.lArm = [0, 0, .5]; p.rArm = [-.4, 0, -.7]; p.lKnee[0] = .4; break;
    case 'talk': p.lArm = [-.3, 0, .1]; p.lFore[0] = -1.1 + Math.sin(s.t * 3) * .2; p.rArm = [-.1, 0, -.05]; p.rFore[0] = -.3; break;
  }
  return p;
}

// ---- procedural suited humanoid (hijackers, Cordon troopers, Derya)
const capsule = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m);
function humanoid(o) {
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, roughness: .7, metalness: .25 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .5, metalness: .5 });
  const visor = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: o.visor, emissiveIntensity: .9, roughness: .2, metalness: .8 });
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const hips = new THREE.Group(); hips.position.y = .95; tilt.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const chest = capsule(.21, .3, suit); chest.position.y = .32; chest.scale.set(1.1, 1, .8); spine.add(chest);
  const pack = new THREE.Mesh(boxGeo(.36, .42, .16, 1), trim); pack.position.set(0, .38, -.2); spine.add(pack);
  const belt = new THREE.Mesh(boxGeo(.44, .08, .3, 1), trim); belt.position.y = .04; spine.add(belt);
  const neck = new THREE.Group(); neck.position.y = .66; spine.add(neck);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), trim); helm.position.y = .12; neck.add(helm);
  const vis = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 8, -1.1, 2.2, .9, 1), visor); vis.position.set(0, .12, .035); vis.rotation.y = 0; neck.add(vis);
  const limb = (x, y, parent, r1, l1, r2, l2, m) => {
    const up = new THREE.Group(); up.position.set(x, y, 0); parent.add(up);
    const a = capsule(r1, l1, m); a.position.y = -l1 / 2 - r1 * .6; up.add(a);
    const lo = new THREE.Group(); lo.position.y = -l1 - r1 * 1.4; up.add(lo);
    const b = capsule(r2, l2, m); b.position.y = -l2 / 2 - r2 * .6; lo.add(b);
    return [up, lo];
  };
  const [lArm, lFore] = limb(.27, .55, spine, .075, .22, .065, .22, suit);
  const [rArm, rFore] = limb(-.27, .55, spine, .075, .22, .065, .22, suit);
  const [lLeg, lKnee] = limb(.11, 0, hips, .095, .3, .08, .32, suit);
  const [rLeg, rKnee] = limb(-.11, 0, hips, .095, .3, .08, .32, suit);
  for (const k of [lKnee, rKnee]) { const boot = new THREE.Mesh(boxGeo(.15, .12, .26, 1), trim); boot.position.set(0, -.44, .04); k.add(boot); }
  for (const s of [-1, 1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), trim); pad.position.set(s * .27, .58, 0); pad.scale.set(1.2, .7, 1.1); spine.add(pad); }
  const hand = new THREE.Group(); hand.position.y = -.33; rFore.add(hand);
  const wm = new THREE.MeshStandardMaterial({ color: 0x2b2f34, roughness: .5, metalness: .7, emissive: 0xff3a10, emissiveIntensity: 0 });
  if (o.weapon === 'bar') { const w = new THREE.Mesh(boxGeo(.04, .04, .75, 1), wm); w.position.z = .25; w.rotation.x = .3; hand.add(w); }
  if (o.weapon === 'gun') { const w = new THREE.Mesh(boxGeo(.08, .12, .42, 1), wm); w.position.set(0, -.02, .16); hand.add(w); const tip = box(.05, .05, .05, M.stripRed, 0, 0, .38, w); tip.scale.set(1, 1, 1); }
  if (o.weapon === 'maul') { const w = new THREE.Mesh(boxGeo(.06, .06, .9, 1), wm); w.position.z = .3; hand.add(w); box(.22, .22, .3, wm, 0, 0, .45, w); }
  if (o.stripe) { const s = new THREE.Mesh(boxGeo(.46, .05, .36, 1), new THREE.MeshBasicMaterial({ color: o.stripe })); s.position.y = .44; spine.add(s); }
  if (o.commander) {
    // Cordon Commander: gold-edged pauldrons, rank bars on the chest, a crest down the helmet, a lean boarder's build
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .35, metalness: .8 });
    for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(.12, .018, 6, 16), gold); rim.position.set(sx * .27, .6, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(1.2, 1.1, 1); spine.add(rim); }
    for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(boxGeo(.07, .018, .02, 1), gold); bar.position.set(.1, .5 - i * .035, .175); spine.add(bar); }
    const crest = new THREE.Mesh(boxGeo(.03, .05, .3, 1), gold); crest.position.set(0, .29, -.01); neck.add(crest);
    const bell = new THREE.Mesh(boxGeo(.05, .07, .05, 1), gold); bell.position.set(-.16, .02, .12); spine.add(bell); // a tag at the belt
    chest.scale.set(1, 1, .78);
    // light she carries, so she reads in a dark hold at phone size: a lit spine bar, arm bands, a ground ring
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a });
    const bar = new THREE.Mesh(boxGeo(.05, .34, .03, 1), glow); bar.position.set(0, .4, -.29); spine.add(bar);
    for (const sx of [-1, 1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(.08, .014, 6, 14), glow); band.rotation.x = Math.PI / 2; band.position.y = -.2; (sx > 0 ? lArm : rArm).add(band); }
    const vband = new THREE.Mesh(new THREE.TorusGeometry(.172, .012, 6, 24, Math.PI * 1.2), glow); vband.position.y = .12; vband.rotation.set(Math.PI / 2, 0, -Math.PI * .1 + Math.PI); neck.add(vband);
    visor.emissiveIntensity = 1.8;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .02; root.add(ring);
  }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; root.add(warn);
  // blob shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; root.add(sh);
  root.scale.setScalar(o.scale || 1);
  scene.add(root);
  const parts = { lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee, spine, head: neck };
  const cur = ZERO();
  return {
    root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = .95 - cur.crouch; },
  };
}

// ---------------------------------------------------------------- game state
const G = {
  t: 0, timeScale: 1, hitstop: 0, shake: 0, gravity: 4.9, phase: 'title', count: 0, enc: null, checkpoint: { x: 0, z: -1.5 },
  zeroG: false, burn: false, fuel: 1, quillDown: false, cut: false, input: true, started: 0,
};
const player = {
  x: 0, z: -1.5, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.PI, hp: 100, lastHurt: -99, state: 'idle', st: 0, dur: 0, combo: 0, comboT: 0, hitDone: false,
  phase: 0, speed: 0, guardT: 0, inv: 0, ready: true,
};
// Tender as the bible has her in the field: Cordon boarding suit, helmet on (suits and helmets cut face work)
player.h = humanoid({ suit: 0x3a5a86, trim: 0x1c2838, visor: 0xffc27a, stripe: 0xd9a441, commander: true, scale: .97 });
player.root = player.h.root; player.tilt = player.h.tilt;

const enemies = [], allies = [], bolts = [], fx = [];
// story timers run on game time, so slow phones and hitstop never put beats out of order
const timers = [];
function after(fn, ms) { timers.push({ at: G.t + ms / 1000, fn }); }
function runTimers() { for (let i = timers.length - 1; i >= 0; i--) if (G.t >= timers[i].at) { const t = timers.splice(i, 1)[0]; t.fn(); } }
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two'];
const cap1 = w => w[0].toUpperCase() + w.slice(1);
function countLine(from, to) { const w = []; for (let i = from + 1; i <= to; i++) w.push(cap1(NUM[i] || String(i)) + '.'); return w.join(' ') || 'Nothing to count. I count it anyway.'; }

// ---------------------------------------------------------------- HUD + script
const capEl = $('cap'), hintEl = $('hint'), objEl = $('obj');
const queue = []; let capT = 0, capCur = null;
// who: '' = Tender's narration (italic), 'TENDER' spoken, 'NAME~' radio, 'NAME!' hostile
function say(...lines) { for (const l of lines) { const o = typeof l === 'string' ? { who: '', text: l } : { ...l }; o.at = G.t; queue.push(o); } }
// a new fight starts: drop chatter that has gone stale so lines stay on the beat they belong to
function flushStale(age = 5) { for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].fn && G.t - queue[i].at > age) queue.splice(i, 1); }
const L = (who, text, extra = {}) => ({ who, text, ...extra });
function updateCaptions(dt) {
  if (capCur) { capT -= dt; if (capT <= 0) { capCur = null; capEl.classList.remove('on'); capT = -.25; } return; }
  if (capT < 0) { capT += dt; return; }
  const n = queue.shift(); if (!n) return;
  if (n.fn) { n.fn(); return; }
  capCur = n; capT = (n.dur || clamp(1.6 + n.text.length * .052, 2, 7)) / (1 + Math.max(0, queue.length - 1) * .35);
  const radio = n.who.endsWith('~'), hostile = n.who.endsWith('!'), who = n.who.replace(/[~!]$/, '');
  capEl.className = 'on' + (n.who ? '' : ' narr');
  capEl.innerHTML = (who ? `<span class="who ${radio ? 'radio' : hostile ? 'hostile' : ''}">${who}${radio ? ' · RADIO' : ''}</span>` : '') + n.text;
  if (radio) SFX.radio();
}
const captionsBusy = () => !!capCur || queue.length > 0;
let hintTimer = 0;
function hint(text, t = 4) { hintEl.textContent = text; hintEl.classList.add('on'); hintTimer = t; }
function objective(t) { objEl.textContent = t; }
function bigCount(n) {
  const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
  const el = $('bigcount'); el.textContent = (words[n] || n) + '.'; el.classList.add('on'); clearTimeout(bigCount.t); bigCount.t = setTimeout(() => el.classList.remove('on'), 1100);
  $('cnt').textContent = n; SFX.count();
}
const KEY = COARSE ? { atk: 'STRIKE', sh: 'SHOVE', dg: 'DODGE', use: 'USE' } : { atk: 'J', sh: 'K', dg: 'Space', use: 'E' };

// ---------------------------------------------------------------- input
const keys = {}; const pressed = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'KeyM') setMuted(!MUTED);
  const map = { KeyJ: 'atk', KeyF: 'atk', KeyK: 'shove', KeyQ: 'shove', Space: 'dodge', ShiftLeft: 'dodge', KeyE: 'use', Enter: 'skip' };
  if (map[e.code]) { pressed.add(map[e.code]); e.preventDefault(); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && !COARSE && document.pointerLockElement !== canvas) { } });
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }; const look = { id: null, lx: 0, ly: 0 };
let camYaw = 0, camPitch = .28, lastLook = -99;
const stickEl = $('stick'), knob = $('knob');
stickEl.addEventListener('pointerdown', e => { audio(); stick.id = e.pointerId; const r = stickEl.getBoundingClientRect(); stick.cx = r.left + r.width / 2; stick.cy = r.top + r.height / 2; moveStick(e); stickEl.setPointerCapture(e.pointerId); });
function moveStick(e) { const dx = e.clientX - stick.cx, dy = e.clientY - stick.cy, m = Math.hypot(dx, dy), r = 50, s = m > r ? r / m : 1; stick.x = dx * s / r; stick.y = -dy * s / r; knob.style.transform = `translate(${dx * s}px,${dy * s}px)`; }
stickEl.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const endStick = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } };
stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
for (const [id, act] of [['bA', 'atk'], ['bS', 'shove'], ['bD', 'dodge'], ['bU', 'use']]) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { audio(); pressed.add(act); el.classList.add('down'); e.preventDefault(); });
  const up = () => el.classList.remove('down'); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
}
canvas.addEventListener('pointerdown', e => { audio(); if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; canvas.setPointerCapture(e.pointerId); } if (!COARSE && e.button === 0 && G.phase === 'play' && !G.cut) { } });
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== look.id) return; const dx = e.clientX - look.lx, dy = e.clientY - look.ly; look.lx = e.clientX; look.ly = e.clientY;
  camYaw -= dx * .006; camPitch = clamp(camPitch + dy * .004, .02, .9); if (Math.abs(dx) + Math.abs(dy) > 1) lastLook = G.t;
});
const endLook = e => { if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);

// ---------------------------------------------------------------- combat helpers
function facingVec(yaw) { return [Math.sin(yaw), Math.cos(yaw)]; }
const SPARK_GEO = new THREE.BoxGeometry(.05, .05, .05), SPARK_MAT = {};
function spark(x, y, z, color = 0xffc070, n = 10, sp = 5) {
  if (fx.length > 160) n = Math.min(n, 3);
  const mtl = SPARK_MAT[color] || (SPARK_MAT[color] = new THREE.MeshBasicMaterial({ color }));
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(SPARK_GEO, mtl);
    m.position.set(x, y, z); scene.add(m); fx.push({ m, vx: rnd(-sp, sp), vy: rnd(0, sp), vz: rnd(-sp, sp), life: rnd(.25, .5) });
  }
}
function shake(a) { G.shake = Math.max(G.shake, a); }
function hitstop(t) { G.hitstop = Math.max(G.hitstop, t); }

const ENEMY_TYPES = {
  bruiser: { hp: 40, speed: 3.1, reach: 1.7, windup: .55, dmg: 11, poise: 0, suit: 0x8a4a22, trim: 0x3b3027, visor: 0xffa030, weapon: 'bar', scale: 1 },
  gunner: { hp: 32, speed: 2.6, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x6d5a2a, trim: 0x2f2b22, visor: 0xff5030, weapon: 'gun', scale: 1, ranged: true },
  heavy: { hp: 140, speed: 2.2, reach: 2.3, windup: .9, dmg: 22, poise: 1, suit: 0x5a3220, trim: 0x2a2420, visor: 0xff2a10, weapon: 'maul', scale: 1.28 },
};
function spawnEnemy(type, x, z, yaw = 0) {
  const T = ENEMY_TYPES[type]; const h = humanoid({ suit: T.suit, trim: T.trim, visor: T.visor, weapon: T.weapon, scale: T.scale, stripe: type === 'heavy' ? 0xff6a00 : null });
  const e = { type, T, h, x, z, y: 0, vx: 0, vy: 0, vz: 0, yaw, hp: T.hp, state: 'idle', st: 0, cd: rnd(.6, 1.6), phase: 0, speed: 0, spin: 0, alive: true, down: false, aimT: 0, wake: rnd(0, .6) };
  h.root.position.set(x, 0, z); enemies.push(e); return e;
}
function damageEnemy(e, dmg, kx, kz, kup = 0, from = 'hit') {
  if (!e.alive) return;
  e.hp -= dmg; SFX.hit(clamp(dmg / 40, .1, 1)); spark(e.x, 1.2 + e.y, e.z, 0xffc070, 8);
  const resist = e.T.poise ? .35 : 1; e.vx += kx * resist; e.vz += kz * resist; e.vy += kup * resist;
  if (e.hp <= 0) { knockOut(e); return; }
  if (e.state !== 'float' && (!e.T.poise || dmg >= 18)) { e.state = 'stagger'; e.st = 0; }
}
function knockOut(e) {
  if (!e.alive) return; e.alive = false; e.down = true; e.state = 'down'; e.st = 0; e.hp = 0;
  e.h.visorMat.emissiveIntensity = .05; hitstop(.09); shake(.25); SFX.big();
  G.count++; bigCount(G.count);
}
function hurtPlayer(dmg, fx_, fz) {
  if (player.inv > 0 || player.state === 'down' || G.cut) return false;
  if (player.state === 'dodge') return false;
  player.hp -= dmg; player.lastHurt = G.t; SFX.hurt(); shake(.3); hitstop(.05);
  $('flash').style.opacity = .28; setTimeout(() => $('flash').style.opacity = 0, 90);
  player.vx += fx_ * 4; player.vz += fz * 4; player.inv = .35;
  if (player.hp <= 0) { player.hp = 0; playerDown(); } else if (player.state === 'idle' || player.state === 'run') { player.state = 'hit'; player.st = 0; player.dur = .3; }
  return true;
}
function nearestEnemy(range, arc = Math.PI) {
  let best = null, bd = range;
  for (const e of enemies) { if (!e.alive) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d < bd && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < arc) { bd = d; best = e; } }
  return best;
}

// ---------------------------------------------------------------- player actions
const ACTIONS = {
  jab: { dur: .32, hit: .11, dmg: 9, reach: 1.55, push: 2.5, up: .6 },
  cross: { dur: .36, hit: .13, dmg: 11, reach: 1.6, push: 3.5, up: .8 },
  knee: { dur: .5, hit: .2, dmg: 20, reach: 1.45, push: 7, up: 3.5 },
  shove: { dur: .5, hit: .15, dmg: 6, reach: 1.7, push: 13, up: 1.5 },
  throw: { dur: .55, hit: .24, dmg: 8 },
  counter: { dur: .42, hit: .1, dmg: 16 },
  takedown: { dur: .62, hit: .3, dmg: 45 },
};
function startAction(name, forced) {
  player.state = name; player.st = 0; player.dur = ACTIONS[name] ? ACTIONS[name].dur : .4; player.hitDone = false; SFX.swing();
  const t = forced || nearestEnemy(3.2, 1.6); if (t) player.yaw = Math.atan2(t.x - player.x, t.z - player.z);
  if (forced) { player.vx *= .2; player.vz *= .2; return; }
  const f = facingVec(player.yaw); player.vx += f[0] * 2.2; player.vz += f[1] * 2.2;
}
function resolveHit(name) {
  const A = ACTIONS[name], f = facingVec(player.yaw); let any = false;
  // special moves act on the one opponent she chose
  const t = player.target;
  if (name === 'throw') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 17, f[1] * 17, 2.6, 'throw'); t.thrown = true; t.state = 'stagger'; t.st = -.4; hitstop(.08); shake(.25);
      if (!G.throwQuip) { G.throwQuip = true; say('Momentum is just a promise somebody else has to keep.'); } }
    return;
  }
  if (name === 'counter') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 7, f[1] * 7, 1.5, 'counter'); if (t.alive) { t.state = 'stagger'; t.st = -.6; } hitstop(.14); shake(.2);
      if (!G.counterQuip) { G.counterQuip = true; say('They always wind up. I never do.'); } }
    return;
  }
  if (name === 'takedown') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 5, f[1] * 5, 4, 'takedown'); hitstop(.16); shake(.45); spark(t.x, 1, t.z, 0xffd080, 16, 6); }
    return;
  }
  for (const e of enemies) {
    if (!e.alive) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d > A.reach * (e.T.scale || 1) || Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) > 1.1) continue;
    const air = G.zeroG ? 2.5 : 1;
    damageEnemy(e, A.dmg, f[0] * A.push * air, f[1] * A.push * air, A.up * air, name); any = true;
  }
  if (name === 'shove') for (const c of crates) {
    const dx = c.x - player.x, dz = c.z - player.z, d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < .9) { c.vx = f[0] * 11; c.vz = f[1] * 11; c.vy = G.zeroG ? 2 : 1.2; SFX.clang(); any = true; G.kicked = true; }
  }
  if (any) { hitstop(name === 'knee' || name === 'shove' ? .07 : .035); shake(name === 'knee' ? .18 : .08); }
}
function playerDown() { player.state = 'down'; player.st = 0; G.input = false; setTimeout(() => { $('dead').hidden = false; }, 1100); }

// ---------------------------------------------------------------- encounters & story
const ENC = [];
function E(def) { ENC.push(def); return def; }
const enc = {};
enc.hold1 = E({ id: 'hold1', trigger: () => player.z < -13.2, cp: { x: 0, z: -10 },
  spawn() { spawnEnemy('bruiser', -2.5, -21.5); spawnEnemy('bruiser', 2.5, -22); spawnEnemy('bruiser', 0, -20); },
  start() { objective('Clear ore hold one');
    say(L('HIJACKER!', 'Cordon! Told you they\'d come in the top.'), 'Outworkers. Rigger suits, cut-down pry bars, and the look of people who planned this.');
    hint(`${KEY.atk} strikes · tap it again to chain`, 6);
    after(() => hint(`${KEY.sh} near a crate kicks it into them`, 5), 7000);
    after(() => hint(`${KEY.dg} as they swing = counter · red ring means a swing is coming`, 6), 14000);
    after(() => hint(`Staggered? ${KEY.sh} throws them · ${KEY.atk} finishes them`, 6), 22000); },
  clear() { say(countLine(this.c0, G.count), 'I count. I always count. Afterwards is when you find out what you paid.', L('LEDGER', 'Hatch is welded. Cutting it.'));
    after(() => { setDoor('hatch1', true); objective('Push aft'); }, 2500); } });
enc.door = E({ id: 'door', trigger: () => doors.hatch1.open && player.z < -25.2, cp: { x: 0, z: -23 },
  spawn() { spawnEnemy('bruiser', 0, -32).wake = 0; spawnEnemy('bruiser', -.6, -34.5).wake = .5; spawnEnemy('bruiser', .6, -36).wake = 1.2; },
  start() { objective('Hold the pressure door');
    say(L('IDRIS~', 'Three coming up the spine at you. That pressure door is on manual.'), L('IDRIS~', 'If you shut it on someone, they\'ll remember.'));
    hint(`Stand at the panel · ${KEY.use} slams the door`, 7); },
  clear() { say(countLine(this.c0, G.count), L('TENDER', 'Door\'s a weapon. Write that down, Quill.'), L('QUILL', 'Writing it down, Commander.'), L('LEDGER', 'He is actually writing it down.')); after(() => setDoor('press', true), 1500); objective('Push aft'); } });
enc.hold2 = E({ id: 'hold2', trigger: () => player.z < -30.6, cp: { x: 0, z: -28.5 },
  spawn() { spawnEnemy('gunner', -3.5, -40.2); spawnEnemy('gunner', 4, -40.5); spawnEnemy('bruiser', -2, -36); spawnEnemy('bruiser', 2.5, -36.5); },
  start() {
    objective('Clear ore hold two');
    if (!G.quillDown) quillScene();
    else hint(`Dodge the shots · ${KEY.dg}`, 4);
  },
  clear() { say(countLine(this.c0, G.count), `${cap1(NUM[G.count + 1] || String(G.count + 1))} is on the floor by the hatch, and I don't count him yet. I'll count him at the Roll.`,
      L('LEDGER', 'I\'ll stay with him, Commander.'), L('TENDER', 'Stay with him.'));
    after(() => { setDoor('hatch2', true); objective('Take the engine hall'); }, 2500); } });
enc.engine = E({ id: 'engine', trigger: () => player.z < -47, cp: { x: 0, z: -44.5 },
  spawn() { spawnEnemy('heavy', 0, -57.5); spawnEnemy('bruiser', -5, -55); spawnEnemy('bruiser', 5, -55.5); spawnEnemy('bruiser', -4, -50.5); spawnEnemy('gunner', 4.5, -57.8); spawnEnemy('bruiser', 3.5, -49.5); },
  start() {
    objective('Engine hall · use the burn console');
    $('fuel').style.display = 'block';
    say(L('SANTOS~', 'Commander, they\'re spinning the engines up. She\'s going to burn right past Meridian.'),
      'Six of them, one of me, and an engine the size of a chapel. I love an engine.',
      L('IDRIS~', 'That\'s a lot of them, Tender.'), L('TENDER', 'That\'s a lot of mass. Different thing.'));
    hint(`Reach the console on the right · ${KEY.use}`, 8);
    alarmLight.position.set(0, 6, -52); alarmLight.intensity = 30;
  },
  clear() { say(countLine(this.c0, G.count), L('IDRIS~', 'Bridge is forward. She\'s alone up there.'));
    after(() => { setDoor('hatch3', true); objective('The bridge'); }, 2000); } });
enc.bridge = E({ id: 'bridge', trigger: () => player.z < -66, cp: { x: 0, z: -63 }, spawn() { }, start() { bridgeScene(); }, clear() { } });

function quillScene() {
  G.quillDown = true; const q = allies.find(a => a.name === 'QUILL'); if (!q) return;
  q.script = true; q.x = 0; q.z = -31; q.yaw = Math.PI;
  say(L('QUILL', 'Commander, I\'ve got the far—'));
  after(() => {
    // the shot
    const gn = enemies.find(e => e.type === 'gunner' && e.alive); if (gn) fireBolt(gn, q.x, 1.3, q.z, true);
    after(() => {
      q.down = true; q.state = 'down'; SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 10; shake(.2);
      say(L('LEDGER', 'Quill\'s down. Quill\'s down.'), 'He\'s nineteen. He falls the way people only fall once.',
        'I go very quiet.', 'Then I go to work.');
      hint(`Shots telegraph a red line · ${KEY.dg} through them`, 6);
    }, 280);
  }, 900);
}
function fireBolt(from, tx, ty, tz, scripted = false) {
  const sx = from.x + Math.sin(from.yaw) * .5, sz = from.z + Math.cos(from.yaw) * .5, sy = 1.35 * (from.T ? from.T.scale : 1);
  const d = Math.hypot(tx - sx, ty - sy, tz - sz) || 1, sp = 15;
  const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4a2a }));
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .7, 6), new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: .6 }));
  tr.rotation.x = Math.PI / 2; m.add(tr);
  m.position.set(sx, sy, sz); m.lookAt(tx, ty, tz); scene.add(m); SFX.zap();
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, vz: (tz - sz) / d * sp, life: 2, scripted });
}

// the engine trick: kill the burn (zero g, they float; Cordon mag boots hold me), then light everything
function engineTrick() {
  G.trickUsed = true; G.input = true; consoleScr.material = M.screen;
  say(L('TENDER', 'Cut the burn.'));
  G.zeroG = true; G.gravity = 0; SFX.rumble(.6);
  for (const e of enemies) if (e.alive) { e.state = 'float'; e.vy = rnd(.9, 1.6); e.spin = rnd(-1.2, 1.2); }
  for (const c of crates) { c.vy = rnd(.5, 1.3); }
  hint('Mag boots hold. They don\'t have any. Hit them.', 3.5);
  after(() => say('Everybody who isn\'t wearing Cordon boots learns to fly. Badly.'), 600);
  after(() => {
    say(L('TENDER', 'And now we light it. All of it.'));
    G.zeroG = false; G.burn = true; G.gravity = 34; shake(1); SFX.rumble(2.2);
    for (const e of enemies) if (e.alive && e.y > .05) e.vy = -9;
    for (const c of crates) if (c.y > .05) c.vy = -9;
    alarmLight.intensity = 60;
    after(() => { G.burn = false; G.gravity = 4.9; alarmLight.intensity = 30;
      say('Gravity comes back like a landlord.',
        L('SANTOS~', 'Commander... that burn just ate her stopping fuel. The Ox can\'t slow down now.'),
        L('TENDER', 'Right. Yes. I knew that.'), 'I did not know that.');
    }, 1700);
  }, 3800);
}

function bridgeScene() {
  G.cut = true; G.input = false; objective('');
  const derya = allies.find(a => a.name === 'DERYA'); derya.state = 'talk';
  player.x = 0; player.z = -66.6; player.yaw = Math.PI; player.state = 'idle';
  const T = (s, fn) => after(fn, s * 1000);
  say(L('DERYA!', 'You knock loud, Commander.'), L('TENDER', 'Hands off the yoke.'),
    L('DERYA!', 'Take it. She won\'t stop now anyway. You saw to that.'),
    'She\'s twenty-five, maybe. Pilot\'s hands. The calm of somebody who has already paid for this.');
  G.flyby = { t: 0, on: true };
  T(16, () => {
    say('Meridian comes up the window, the whole drum turning once every two minutes, older than anyone\'s grandmother and twice as patched.',
      'And between us and it, the Listening. Forty dishes, two hundred years of hearing nothing.');
  });
  T(27, () => { G.flyby.hit = true; });
  T(30, () => {
    say('We take one off at the boom.', 'Two centuries of listening for anybody out there, and the first thing it hears is us.',
      L('DERYA!', 'That knock was for the Council. Now they have to answer one question.'),
      L('TENDER', 'I\'m not asking.'),
      L('DERYA!', 'Ask them what\'s happening under Lowmarket.'),
      'I don\'t ask. I put her in cuffs, and I count.',
      { fn: () => after(endChapter, 1200) });
  });
}
function endChapter() {
  G.phase = 'end'; $('end').hidden = false;
  $('endq').textContent = 'In forty-one days Lowmarket will fall. And they\'ll put my name on it.';
  const s = Math.round((performance.now() - G.started) / 1000);
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
  $('endstats').textContent = `Counted: ${G.count + 1} · Time aboard: ${Math.floor(s / 60)}m ${s % 60}s · Quill, 19, read onto the Roll tomorrow.`;
}

// ---------------------------------------------------------------- allies
function spawnAlly(name, o, x, z) {
  const h = humanoid(o); const a = { name, h, x, z, y: 0, yaw: Math.PI, state: 'idle', phase: 0, speed: 0, cd: rnd(0, 1), down: false, script: false, follow: o.follow };
  h.root.position.set(x, 0, z); allies.push(a); return a;
}
spawnAlly('LEDGER', { suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'gun', follow: [1.1, 1.6] }, 1, .8 - 1.5);
spawnAlly('QUILL', { suit: 0x3f5064, trim: 0x232b36, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'bar', follow: [-1.1, 1.5] }, -1, .8 - 1.5);
const deryaA = spawnAlly('DERYA', { suit: 0x1e6a6a, trim: 0x203034, visor: 0x40fff0, stripe: 0xff6a3a }, 0, -69.5); deryaA.yaw = 0; deryaA.static = true;

$('start').disabled = false; $('start').textContent = 'Board the Ox';

// ---------------------------------------------------------------- flow
function begin() {
  audio(); $('title').hidden = true; G.phase = 'play'; G.started = performance.now(); SFX.ui();
  objective('Board the Patient Ox');
  say(L('IDRIS~', 'Cutter\'s holding against your hull. Santos says she can keep us here nine minutes.'),
    L('SANTOS~', 'Eight and a half. I was being nice.'),
    'The Patient Ox is a hauler the size of a district, carrying eleven thousand tonnes of ore toward six hundred thousand people.',
    'Somebody has stolen her. That isn\'t a crime. That\'s a bullet with a mortgage.',
    L('TENDER', 'Ledger, Quill, on me. Quill, first boarding. Try not to enjoy it.'),
    L('QUILL', 'Not enjoying it, Commander.'), L('LEDGER', 'He\'s enjoying it.'));
  hint(COARSE ? 'Left stick moves · drag to look' : 'WASD moves · drag to look', 6);
}
$('start').onclick = begin;
$('retry').onclick = () => { $('dead').hidden = true; restartEncounter(); };
$('again').onclick = () => location.reload();
if (QS.has('auto')) setTimeout(function w() { if (player.ready) begin(); else setTimeout(w, 200); }, 100);

function restartEncounter() {
  const e = G.enc; player.hp = 100; player.state = 'idle'; G.input = true; player.vx = player.vz = 0;
  for (const en of enemies.splice(0)) { scene.remove(en.h.root); if (en.aimLine) scene.remove(en.aimLine); }
  for (const b of bolts.splice(0)) scene.remove(b.m);
  queue.length = 0;
  if (e && !e.done) { G.count = e.c0; $('cnt').textContent = G.count; timers.length = 0; player.x = e.cp.x; player.z = e.cp.z; e.spawn(); if (e.id === 'door') setDoor('press', true); if (e.id === 'engine') { G.trickUsed = false; consoleScr.material = M.stripRed; G.fuel = 1; } say('Again. Slower this time. No — faster.'); }
  else { player.x = G.checkpoint.x; player.z = G.checkpoint.z; }
}

// ---------------------------------------------------------------- update: player
const _v = new THREE.Vector3();
function moveCircle(o, dx, dz, r) {
  let hitWall = false;
  if (inWalk(o.x + dx, o.z + dz, r)) { o.x += dx; o.z += dz; return false; }
  if (inWalk(o.x + dx, o.z, r)) { o.x += dx; hitWall = Math.abs(dz) > 0; }
  else if (inWalk(o.x, o.z + dz, r)) { o.z += dz; hitWall = Math.abs(dx) > 0; }
  else hitWall = true;
  return hitWall;
}
function useTarget() {
  if (G.enc && G.enc.id === 'door' && !G.enc.done) { if (Math.hypot(player.x - 1.15, player.z + 25.6) < 1.6) return 'panel'; }
  if (G.enc && G.enc.id === 'engine' && !G.trickUsed) { if (Math.hypot(player.x - 6.2, player.z + 50.5) < 2) return 'console'; }
  return null;
}
function doUse(t) {
  player.state = 'use'; player.st = 0; player.dur = .35; SFX.ui();
  if (t === 'panel') {
    const d = doors.press; const closing = d.open; setDoor('press', !d.open);
    if (closing) {
      let crushed = 0;
      for (const e of enemies) if (e.alive && Math.abs(e.z - d.z) < .75 && Math.abs(e.x) < 1.4) { damageEnemy(e, 60, 0, (e.z > d.z ? 1 : -1) * 4, 2); crushed++; e.z = d.z - .9; }
      if (crushed) { say(crushed > 1 ? 'Two for one.' : 'He remembers.'); shake(.4); } else if (!G.doorQuip) { G.doorQuip = true; say('Missed. The door doesn\'t care. Neither do I. Wait for one.'); }
    }
  }
  if (t === 'console') { G.input = false; G.fuel = 1; engineTrick(); }
}
function updatePlayer(dt) {
  const p = player; p.st += dt; p.inv = Math.max(0, p.inv - dt);
  // input vector relative to camera
  let ix = 0, iy = 0;
  if (G.input && G.phase === 'play') {
    ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
    iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y;
  }
  const m = Math.min(1, Math.hypot(ix, iy));
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  let mx = (fx * iy + rx * ix), mz = (fz * iy + rz * ix); const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
  const busy = ['jab', 'cross', 'knee', 'shove', 'throw', 'counter', 'takedown', 'dodge', 'hit', 'use', 'down'].includes(p.state);
  const inCombat = enemies.some(e => e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 9);
  // actions
  if (G.input && G.phase === 'play' && p.state !== 'down') {
    const ut = useTarget(); $('bU').classList.toggle('live', !!ut);
    const near = (r, pred) => { let b = null, bd = r; for (const e of enemies) { if (!e.alive || !pred(e)) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; b = e; } } return b; };
    const counterT = pressed.has('dodge') && !busy ? near(2.6 * 1.1, e => e.state === 'windup' && e.st > e.T.windup * .4) : null;
    const throwT = pressed.has('shove') && !busy ? near(1.9, e => e.state === 'stagger' && !e.T.poise) : null;
    const finishT = pressed.has('atk') && !busy ? near(2.1, e => e.state === 'stagger' && e.hp <= 16) : null;
    if (counterT) { p.target = counterT; startAction('counter', counterT); p.inv = .45; }
    else if (throwT) { p.target = throwT; startAction('throw', throwT); }
    else if (finishT) { p.target = finishT; startAction('takedown', finishT); }
    else if (pressed.has('dodge') && p.state !== 'dodge' && p.state !== 'hit') {
      p.state = 'dodge'; p.st = 0; p.dur = .38; p.inv = .3; SFX.swing();
      const dx = m > .1 ? mx : -Math.sin(p.yaw), dz = m > .1 ? mz : -Math.cos(p.yaw); p.vx = dx * 11; p.vz = dz * 11; if (m > .1) p.yaw = Math.atan2(dx, dz);
    } else if (pressed.has('use') && ut && !busy) doUse(ut);
    else if (pressed.has('shove') && (!busy || (p.st > p.dur * .7 && p.state !== 'dodge'))) startAction('shove');
    else if (pressed.has('atk')) {
      if (!busy) { p.combo = (G.t - p.comboT < .45) ? (p.combo + 1) % 3 : 0; startAction(['jab', 'cross', 'knee'][p.combo]); }
      else if (['jab', 'cross'].includes(p.state)) p.buffer = true;
    }
  }
  pressed.clear();
  if (p.state === 'throw' && p.target && p.target.alive && !p.hitDone) {
    // hold them: swing the body round to the front, then let go
    const f = facingVec(p.yaw + (1 - p.st / ACTIONS.throw.hit) * 1.2), t = p.target;
    t.x = damp(t.x, p.x + f[0] * .85, 18, dt); t.z = damp(t.z, p.z + f[1] * .85, 18, dt); t.vx = t.vz = 0;
  }
  if (ACTIONS[p.state]) {
    const A = ACTIONS[p.state];
    if (!p.hitDone && p.st >= A.hit) { p.hitDone = true; resolveHit(p.state); }
    if (p.st >= p.dur) { const was = p.state; p.state = 'idle'; p.comboT = G.t;
      if (p.buffer && (was === 'jab' || was === 'cross')) { p.buffer = false; p.combo = was === 'jab' ? 1 : 2; startAction(was === 'jab' ? 'cross' : 'knee'); } else p.buffer = false; }
  } else if (['dodge', 'hit', 'use'].includes(p.state) && p.st >= p.dur) p.state = 'idle';
  // locomotion
  const free = !['jab', 'cross', 'knee', 'shove', 'throw', 'counter', 'takedown', 'dodge', 'hit', 'use', 'down'].includes(p.state);
  const brace = G.zeroG || G.burn;
  const maxSp = brace ? 2.2 : 5.2;
  if (free && m > .08) {
    p.vx = damp(p.vx, mx * maxSp * m, 14, dt); p.vz = damp(p.vz, mz * maxSp * m, 14, dt);
    p.yaw += angDiff(p.yaw, Math.atan2(mx, mz)) * (1 - Math.exp(-14 * dt));
    if (G.t - lastLook > 1.2) camYaw += angDiff(camYaw, Math.atan2(-mx, -mz)) * (1 - Math.exp(-.9 * dt)) * clamp(iy, 0, 1);
  } else { const fr = p.state === 'dodge' ? 4 : 10; p.vx = damp(p.vx, 0, fr, dt); p.vz = damp(p.vz, 0, fr, dt); }
  moveCircle(p, p.vx * dt, p.vz * dt, .38);
  // push out of enemies
  for (const e of enemies) { if (e.down || e.y > .6) continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), r = .7 * (e.T.scale || 1); if (d < r && d > .001) moveCircle(p, dx / d * (r - d) * .5, dz / d * (r - d) * .5, .38); }
  for (const c of crates) { const dx = p.x - c.x, dz = p.z - c.z, r = c.s / 2 + .38; if (Math.abs(dx) < r && Math.abs(dz) < r && c.y < .5) { if (r - Math.abs(dx) < r - Math.abs(dz)) moveCircle(p, Math.sign(dx) * (r - Math.abs(dx)), 0, .38); else moveCircle(p, 0, Math.sign(dz) * (r - Math.abs(dz)), .38); } }
  p.speed = Math.hypot(p.vx, p.vz);
  p.phase += dt * (4 + p.speed * 1.7);
  if (G.t - p.lastHurt > 5 && p.hp < 100 && p.state !== 'down') p.hp = Math.min(100, p.hp + 7 * dt);
  // pose
  const guard = inCombat;
  let st = p.state; if (st === 'idle' && brace) st = 'brace'; if (st === 'run') st = 'idle';
  const tgt = poseFor({ state: st, t: G.t, phase: p.phase, speed: free ? p.speed : 0, guard, k: p.dur ? clamp(p.st / p.dur, 0, 1) : 0 });
  p.h.pose(tgt, ACTIONS[p.state] ? 30 : 12, dt);
  p.root.position.set(p.x, 0, p.z); p.root.rotation.y = p.yaw;
  if (p.state === 'down') { p.tilt.rotation.x = damp(p.tilt.rotation.x, -1.45, 6, dt); p.tilt.position.y = damp(p.tilt.position.y, .2, 6, dt); }
  else { p.tilt.rotation.x = 0; p.tilt.position.y = 0; }
  playerLight.position.set(p.x - Math.sin(camYaw) * 1.4, 2.6, p.z - Math.cos(camYaw) * 1.4);
}

// ---------------------------------------------------------------- update: enemies, allies, crates, bolts
function attackers() { return enemies.filter(e => e.alive && (e.state === 'windup' || e.state === 'strike' || e.state === 'aim')).length; }
function updateEnemy(e, dt) {
  e.st += dt; e.cd -= dt; e.wake -= dt;
  const dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz), toP = Math.atan2(dx, dz), T = e.T;
  let sp = 0;
  // physics: knockback arcs, gravity, walls
  const grounded = e.y <= 0 && e.vy <= 0;
  if (!grounded || G.zeroG) { e.vy -= G.gravity * dt; e.y += e.vy * dt; if (G.zeroG) { e.vx *= Math.pow(.6, dt); e.vz *= Math.pow(.6, dt); } }
  if (e.y > ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1)) { e.y = ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1); e.vy = -Math.abs(e.vy) * .3; }
  if (e.y < 0) {
    const impact = -e.vy; e.y = 0; e.vy = 0;
    if (impact > 6 && G.burn) { damageEnemy(e, T.poise ? 70 : 55, 0, 0, 0, 'slam'); spark(e.x, .2, e.z, 0xff8a40, 14, 6); shake(.35); }
    else if (impact > 4) { spark(e.x, .1, e.z, 0xaaaaaa, 4, 3); }
    if (e.state === 'float') { e.state = e.alive ? 'stagger' : 'down'; e.st = 0; }
  }
  const spd = Math.hypot(e.vx, e.vz);
  if (spd > .01) {
    const wall = moveCircle(e, e.vx * dt, e.vz * dt, .36 * (T.scale || 1));
    if (wall && spd > 6) { damageEnemy(e, Math.round(spd * 2.2), -e.vx * .3, -e.vz * .3, 0, 'wall'); spark(e.x, 1 + e.y, e.z, 0xffffff, 10, 4); shake(.15); if (!G.wallQuip) { G.wallQuip = true; say('The wall does most of the work. I just introduce them.'); } e.vx *= -.2; e.vz *= -.2; }
    const fr = e.y > 0 || G.zeroG ? .5 : 9; e.vx = damp(e.vx, 0, fr, dt); e.vz = damp(e.vz, 0, fr, dt);
  }
  // burn while standing: crushed flat
  if (G.burn && e.alive && e.y === 0 && e.state !== 'down' && !e.burned) { e.burned = true; damageEnemy(e, T.poise ? 35 : 30, 0, 0, 0); if (e.alive) { e.state = 'stagger'; e.st = -.8; } }
  if (!e.alive) { e.state = 'down'; }
  else if (e.state === 'float') { e.yaw += e.spin * dt; }
  else if (e.wake > 0) { e.yaw = toP; }
  else if (e.state === 'stagger') { if (e.st > .4) { e.state = 'idle'; e.cd = Math.max(e.cd, .4); } }
  else if (e.state === 'windup') { e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 6); if (e.st > T.windup) { e.state = 'strike'; e.st = 0; e.vx += Math.sin(e.yaw) * 4; e.vz += Math.cos(e.yaw) * 4; SFX.swing(); } }
  else if (e.state === 'strike') {
    if (!e.struck && e.st > .08) { e.struck = true; if (d < T.reach + .3 && Math.abs(angDiff(e.yaw, toP)) < 1) hurtPlayer(T.dmg, dx / (d || 1), dz / (d || 1)); }
    if (e.st > .35) { e.state = 'idle'; e.cd = rnd(1, 1.9) + (T.poise ? .6 : 0); e.struck = false; }
  }
  else if (e.state === 'aim') {
    e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 5);
    if (!e.aimLine) { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); e.aimLine = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: .8 })); scene.add(e.aimLine); }
    e.aimLine.visible = true; const pa = e.aimLine.geometry.attributes.position;
    pa.setXYZ(0, e.x + Math.sin(e.yaw) * .5, 1.35, e.z + Math.cos(e.yaw) * .5); pa.setXYZ(1, player.x, 1.1, player.z); pa.needsUpdate = true;
    e.aimLine.material.opacity = .3 + .5 * Math.abs(Math.sin(e.st * 20));
    if (e.st > .8) { e.aimLine.visible = false; fireBolt(e, player.x + player.vx * .15, 1.15, player.z + player.vz * .15); e.state = 'idle'; e.cd = rnd(1.6, 2.4); }
  }
  else if (player.state !== 'down' && !G.cut) {
    // idle / approach
    e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 5);
    if (T.ranged) {
      const want = d < 5 ? -1 : d > 9 ? 1 : 0;
      if (d < 1.9 && e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; }
      else if (want) { sp = T.speed * want; }
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'aim'; e.st = 0; }
      else { const s = Math.sin(G.t * .7 + e.x) > 0 ? 1 : -1; e.vx += Math.cos(toP) * s * dt * 3; e.vz -= Math.sin(toP) * s * dt * 3; }
    } else {
      if (d > T.reach * .85) sp = T.speed;
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; e.struck = false; }
      else if (d < 1.2) sp = -1.2;
    }
  }
  if (e.aimLine && e.state !== 'aim') e.aimLine.visible = false;
  // telegraph: visor flares red, weapon heats, a ring on the floor fills out to the reach of the swing
  const tele = e.alive && (e.state === 'windup' || e.state === 'aim') ? clamp(e.st / (e.state === 'aim' ? .8 : T.windup), 0, 1) : 0;
  if (e.alive) {
    e.h.visorMat.emissive.setHex(tele > 0 ? 0xff2a10 : T.visor);
    e.h.visorMat.emissiveIntensity = .9 + tele * 3.5 + (tele > .7 ? Math.abs(Math.sin(G.t * 30)) * 2 : 0);
    e.h.weaponMat.emissiveIntensity = tele * 3;
    if (tele > 0 && !e.warned) { e.warned = true; SFX.warn(T.poise); } else if (!tele) e.warned = false;
  } else e.h.weaponMat.emissiveIntensity = 0;
  const wr = e.h.warn;
  if (e.state === 'windup' && e.alive) { wr.visible = true; wr.scale.setScalar(T.reach * (.35 + .65 * tele) / (T.scale || 1)); wr.material.opacity = .45 + .5 * tele; }
  else wr.visible = false;
  if (sp && e.y === 0) { moveCircle(e, Math.sin(toP) * sp * dt, Math.cos(toP) * sp * dt, .36 * (T.scale || 1)); }
  e.speed = damp(e.speed || 0, Math.abs(sp), 8, dt); e.phase += dt * (4 + e.speed * 2);
  // thrown bodies bowl into other people
  if (e.thrown) {
    if (spd < 2.5) e.thrown = false;
    else for (const o of enemies) { if (o === e || !o.alive || o.y > 1) continue; if (Math.hypot(o.x - e.x, o.z - e.z) < .85) {
      damageEnemy(o, 20, e.vx * .7, e.vz * .7, 2.5, 'body'); damageEnemy(e, 8, 0, 0, 0); e.vx *= .35; e.vz *= .35; e.thrown = false; shake(.3);
      if (!G.bowlQuip) { G.bowlQuip = true; say('Two of them. One throw. I\'ll take it.'); } break; } }
  }
  // crates block the living
  if (e.alive && e.y < .5) for (const c of crates) { if (c.y > .5) continue; const cx = e.x - c.x, cz = e.z - c.z, r = c.s / 2 + .36; if (Math.abs(cx) < r && Math.abs(cz) < r) { if (r - Math.abs(cx) < r - Math.abs(cz)) moveCircle(e, Math.sign(cx) * (r - Math.abs(cx)), 0, .36); else moveCircle(e, 0, Math.sign(cz) * (r - Math.abs(cz)), .36); } }
  // separation
  for (const o of enemies) { if (o === e || !o.alive || !e.alive) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz); if (od < .8 && od > .001) moveCircle(e, ox / od * (.8 - od) * .5, oz / od * (.8 - od) * .5, .36); }
  // render
  e.h.root.position.set(e.x, e.y, e.z); e.h.root.rotation.y = e.yaw;
  e.h.shadow.position.y = .015 - e.y; e.h.shadow.material.opacity = .35 / (1 + e.y);
  if (e.state === 'down') { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, -1.5, 8, dt); e.h.tilt.position.y = damp(e.h.tilt.position.y, .2, 8, dt); }
  else if (e.state === 'float') { e.h.tilt.rotation.x += e.spin * dt * .7; }
  else { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, 0, 8, dt); e.h.tilt.position.y = 0; }
  const ps = e.state === 'idle' ? 'idle' : e.state === 'stagger' ? 'hit' : e.state;
  e.h.pose(poseFor({ state: ps, t: G.t + e.x, phase: e.phase, speed: e.speed, guard: d < 4, k: 0 }), e.state === 'strike' ? 28 : 12, dt);
}
function updateAlly(a, dt) {
  if (a.down) { a.h.tilt.rotation.x = damp(a.h.tilt.rotation.x, -1.5, 7, dt); a.h.tilt.position.y = damp(a.h.tilt.position.y, .2, 7, dt); a.h.pose(poseFor({ state: 'down', t: G.t }), 8, dt); a.h.root.position.set(a.x, 0, a.z); return; }
  let sp = 0, state = 'idle';
  if (a.static) { state = a.state; a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw; a.h.pose(poseFor({ state, t: G.t, phase: 0, speed: 0 }), 8, dt); return; }
  if (a.script) { sp = 0; }
  else if (a.name === 'LEDGER' && G.quillDown && enc.hold2.done) { // stays with Quill
    const q = allies.find(x => x.name === 'QUILL'); const tx = q.x + .9, tz = q.z - .3, d = Math.hypot(tx - a.x, tz - a.z);
    if (d > .3) { const ang = Math.atan2(tx - a.x, tz - a.z); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 6); sp = Math.min(4, d * 3); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); } else { state = 'brace'; a.yaw += angDiff(a.yaw, Math.atan2(q.x - a.x, q.z - a.z)) * dt * 4; }
  } else {
    const [ox, oz] = a.follow, cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
    const tx = player.x - sy * oz + cy * ox, tz = player.z - cy * oz - sy * ox;
    const tgtE = enemies.find(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 2.2);
    if (tgtE && !G.zeroG) {
      a.yaw += angDiff(a.yaw, Math.atan2(tgtE.x - a.x, tgtE.z - a.z)) * Math.min(1, dt * 8); a.cd -= dt;
      if (a.cd <= 0) { a.cd = rnd(1.1, 1.7); a.swing = .3; damageEnemy(tgtE, 4, Math.sin(a.yaw) * 2, Math.cos(a.yaw) * 2, .3); }
    } else {
      const d = Math.hypot(tx - a.x, tz - a.z);
      if (d > .4 && (inWalk(tx, tz, .3))) { const ang = Math.atan2(tx - a.x, tz - a.z); sp = Math.min(5.4, d * 2.5); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 8); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); }
      else a.yaw += angDiff(a.yaw, player.yaw) * Math.min(1, dt * 3);
    }
    a.swing = Math.max(0, (a.swing || 0) - dt); if (a.swing > 0) state = 'strike';
  }
  // keep allies from passing closed doors: simple — they use inWalk too
  a.speed = damp(a.speed, sp, 8, dt); a.phase += dt * (4 + a.speed * 2);
  a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw;
  a.h.pose(poseFor({ state, t: G.t + a.x, phase: a.phase, speed: a.speed, guard: enemies.some(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 5), k: 0 }), 12, dt);
}
function updateCrates(dt) {
  for (const c of crates) {
    if (G.zeroG) { c.y += c.vy * dt; c.vy *= Math.pow(.7, dt); c.rot += dt * .6; }
    else if (c.y > 0 || c.vy > 0) { c.vy -= G.gravity * dt; c.y += c.vy * dt; if (c.y <= 0) { if (c.vy < -8) { shake(.15); SFX.clang(); } c.y = 0; c.vy = 0; } }
    const sp = Math.hypot(c.vx, c.vz);
    if (sp > .05) {
      const wall = moveCircle(c, c.vx * dt, c.vz * dt, c.s / 2);
      if (wall) { if (sp > 4) { SFX.clang(); spark(c.x, .5, c.z, 0xffffff, 6, 3); } c.vx *= -.25; c.vz *= -.25; }
      for (const e of enemies) {
        if (!e.alive || e.y > 1) continue; const dx = e.x - c.x, dz = e.z - c.z;
        if (Math.abs(dx) < c.s / 2 + .4 && Math.abs(dz) < c.s / 2 + .4 && sp > 3) {
          damageEnemy(e, Math.round(14 + sp * 1.6), c.vx * .8, c.vz * .8, 2.5, 'crate'); c.vx *= .35; c.vz *= .35;
          if (!G.crateQuip) { G.crateQuip = true; say('In half a g, a crate is just a punch waiting for somebody to throw it.'); }
        }
      }
      const fr = c.y > 0 || G.zeroG ? .3 : 3.2; c.vx = damp(c.vx, 0, fr, dt); c.vz = damp(c.vz, 0, fr, dt);
    }
    // burn: floating crates slam down on whoever is under them
    if (G.burn && c.y > .5) for (const e of enemies) if (e.alive && Math.hypot(e.x - c.x, e.z - c.z) < c.s * .8) { damageEnemy(e, 30, 0, 0, 0); }
    c.m.position.set(c.x, c.s / 2 + c.y, c.z); c.m.rotation.set(c.rot * .3, c.rot, 0);
    if (!G.zeroG) c.rot = damp(c.rot, Math.round(c.rot / (Math.PI / 2)) * (Math.PI / 2), 6, dt);
  }
}
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.life -= dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    const p = b.m.position; let dead = b.life <= 0 || !inWalk(p.x, p.z, 0) || p.y < 0;
    if (!b.scripted && Math.hypot(p.x - player.x, p.z - player.z) < .45 && p.y > .2 && p.y < 1.9) {
      if (hurtPlayer(12, b.vx / 15, b.vz / 15)) dead = true; else if (player.state === 'dodge' && !G.dodgeQuip) { G.dodgeQuip = true; say('The trick to being shot at is being somewhere else.'); }
    }
    if (b.scripted) { const q = allies.find(a => a.name === 'QUILL'); if (q && Math.hypot(p.x - q.x, p.z - q.z) < .5) { dead = true; spark(q.x, 1.3, q.z, 0xff6a4a, 12, 3); } }
    if (dead) { scene.remove(b.m); bolts.splice(i, 1); }
  }
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.vy -= 9 * dt; f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt; if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); } }
}

// ---------------------------------------------------------------- encounters tick
function updateEncounters() {
  for (const e of ENC) {
    if (!e.started && !e.done && e.trigger() && (!G.enc || G.enc.done)) { e.started = true; G.enc = e; G.checkpoint = e.cp; e.c0 = G.count; flushStale(); e.spawn(); e.start(); }
  }
  const e = G.enc;
  if (e && e.started && !e.done && e.id !== 'bridge' && enemies.length && enemies.every(x => !x.alive)) {
    e.done = true; after(() => { e.clear(); }, 700);
    if (e.id === 'engine') { alarmLight.intensity = 0; }
  }
  // tidy: remove long-dead enemies from earlier rooms
  for (let i = enemies.length - 1; i >= 0; i--) { const x = enemies[i]; if (!x.alive && G.enc && G.enc.done && x.st > 8) { scene.remove(x.h.root); if (x.aimLine) scene.remove(x.aimLine); enemies.splice(i, 1); } }
}

// ---------------------------------------------------------------- camera
const camPos = new THREE.Vector3(0, 2.2, 3), camLook = new THREE.Vector3();
function updateCamera(dt) {
  if (G.cut && G.flyby) {
    // bridge: over Tender's shoulder, out the big window
    const tp = new THREE.Vector3(1.6, 2.2, -64.2), lk = new THREE.Vector3(-.4, 1.9, -78);
    camPos.lerp(tp, 1 - Math.exp(-2 * dt)); camLook.lerp(lk, 1 - Math.exp(-2 * dt));
    camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt); return;
  }
  const dist = 3.9, ty = 1.45;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
  const cp = Math.cos(camPitch), spch = Math.sin(camPitch);
  let want = new THREE.Vector3(player.x - fx * dist * cp, ty + dist * spch, player.z - fz * dist * cp);
  // collide: walk from player to want, stop before walls/ceiling
  let lastOk = 0; const steps = 14;
  for (let i = 1; i <= steps; i++) { const t = i / steps, x = lerp(player.x, want.x, t), z = lerp(player.z, want.z, t), y = lerp(ty, want.y, t); if (!inWalk(x, z, .18) || y > ceilingAt(x, z) - .25) break; lastOk = t; }
  want.set(lerp(player.x, want.x, lastOk), lerp(ty, want.y, lastOk), lerp(player.z, want.z, lastOk));
  camPos.lerp(want, 1 - Math.exp(-12 * dt));
  camLook.set(player.x, ty + .05, player.z);
  camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt);
}
function applyShake(dt) { if (G.shake > 0) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; G.shake = Math.max(0, G.shake - dt * 2.2); } }

// ---------------------------------------------------------------- world animation
function updateWorld(dt) {
  for (const k in doors) { const d = doors[k]; d.y = damp(d.y, d.t, 14, dt); d.slab.position.y = DOOR_H / 2 + d.y; }
  drum.rotation.y += dt * (Math.PI * 2 / 116); // once every 116 seconds
  harborBall.rotation.y += dt * .002;
  const spin = G.burn ? 6 : G.trickUsed ? .3 : enc.engine.started ? 2 : .5;
  rings.forEach((r, i) => { r.material.color.setHSL(.04 + (G.zeroG ? .5 : 0), 1, .45 + .15 * Math.sin(G.t * spin + i)); });
  if (alarmLight.intensity > 0) alarmLight.intensity = (G.burn ? 60 : 30) * (.6 + .4 * Math.sin(G.t * 6));
  if (enc.engine.started) { G.fuel = G.trickUsed ? damp(G.fuel, 0, G.burn ? 2.5 : .8, dt) : G.fuel; $('fuelbar').style.width = (G.fuel * 100).toFixed(1) + '%'; }
  // flyby: Meridian swings into the bridge window; one Listening dish is clipped
  if (G.flyby && G.flyby.on) {
    const f = G.flyby; f.t += dt; const k = clamp(f.t / 40, 0, 1);
    meridian.position.set(lerp(-160, 260, k), lerp(25, -10, k), lerp(-380, -300, k)); meridian.rotation.y = lerp(.9, .2, k);
    if (f.hit && !f.broke) {
      f.broke = true; const dsh = dishes[2]; const wp = new THREE.Vector3(); dsh.getWorldPosition(wp);
      // bring the doomed dish right across the window, then break it
      const piece = dsh.children[1]; meridian.remove(dsh); scene.add(dsh); dsh.position.set(-14, 3, -100); dsh.rotation.set(0, 1, 0); dsh.scale.setScalar(.6);
      f.dish = dsh; f.dt = 0; SFX.rumble(1.6);
    }
    if (f.dish) {
      f.dt += dt; f.dish.position.x += dt * 22; f.dish.rotation.z += dt * .4;
      if (f.dt > .7 && !f.shattered) {
        f.shattered = true; shake(1.2); SFX.big(); SFX.clang();
        $('flash').style.background = '#ffffff'; $('flash').style.opacity = .5; setTimeout(() => { $('flash').style.opacity = 0; $('flash').style.background = '#ff2a1a'; }, 140);
        for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(rnd(.2, 1.2), .08, rnd(.2, 1.2)), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false })); m.position.copy(f.dish.position); scene.add(m); fx.push({ m, vx: rnd(4, 30), vy: rnd(-6, 10) + 9, vz: rnd(-8, 8), life: rnd(2, 4) }); }
        f.dish.visible = false;
      }
    }
  }
}

// ---------------------------------------------------------------- main loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= .08; }
  G.t += dt;
  if (G.phase === 'play' || G.phase === 'end') {
    updatePlayer(dt);
    for (const e of enemies) updateEnemy(e, dt);
    for (const a of allies) updateAlly(a, dt);
    updateCrates(dt); updateBolts(dt); runTimers(); updateEncounters(); updateCaptions(dt);
    if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hintEl.classList.remove('on'); }
    const hpw = Math.round(player.hp); if (hpw !== G.hpShown) { G.hpShown = hpw; $('hpbar').style.width = hpw + '%'; }
  } else if (player.ready) {
    // title: let her idle in the airlock
    updatePlayer(dt); for (const a of allies) updateAlly(a, dt);
  }
  updateWorld(dt); updateCamera(dt); updateAudio(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// debug hooks for automated playtests
window.QB = { AU, AC: () => AC, knockOut, damageEnemy, useTarget, doUse, ENC, G, player, enemies, allies, crates, doors, enc, setDoor, begin, camera, camSet: (y, p) => { camYaw = y; camPitch = p; }, press: a => pressed.add(a), stick };
$('snd').addEventListener('click', e => { e.stopPropagation(); audio(); setMuted(!MUTED); });
setMuted(MUTED);
