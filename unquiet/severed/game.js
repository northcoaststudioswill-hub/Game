// UNQUIET: a roguelite in the silent city of Halcyon, played with Severed Identity characters.
import * as THREE from './three.module.min.js';
import { buildCharacter } from './si-build.js';
import { G, surfMat } from './si-mat.js';
import { Actor } from './si-anim.js';
import { CAST, STILLED, BELLWARDEN } from './cast.js';

const $ = id => document.getElementById(id);
const HN = 6, ROOMS = 5, YEL = '#3fd6c8', RED = '#a24cff', CAMP = new THREE.Vector3(60, 0, 0);
const rnd = (a, b) => a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrapA = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (touch) document.body.classList.add('touch');

/* ---------- renderer, camera ---------- */
const cv = $('c'), ov = $('ov'), og = ov.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setClearColor(0x070806); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const ISO = new THREE.Vector3(1, 1.12, 1).normalize(), camT = new THREE.Vector3(), camP = new THREE.Vector3();
let W = 0, H = 0, DPR = 1, zoom = 4.2, zoomT = 4.2, shake = 0;
const SK = 'unquiet-v1'; let save; try { save = JSON.parse(localStorage.getItem(SK)); } catch (e) { }
save = Object.assign({ embers: 0, runs: 0, wins: 0, hpLv: 0, dmgLv: 0, best: 0 }, save || {});
save.opts = Object.assign({ sfx: .8, mus: .75, shk: 1, q: touch ? 1 : 2 }, save.opts || {});
const store = () => { try { localStorage.setItem(SK, JSON.stringify(save)); } catch (e) { } };
const O = save.opts, qCap = () => Math.min(devicePixelRatio || 1, [1, 1.5, 2][O.q]);
let dprCap = qCap();
const addShake = v => { shake = Math.max(shake, v * O.shk); };
function resize() {
  DPR = dprCap; W = innerWidth; H = innerHeight;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false); ov.width = W * DPR; ov.height = H * DPR;
}
addEventListener('resize', resize); resize();

/* ---------- world ---------- */
function attrs(geo, kind = 7, col = [1, 1, 1]) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 4), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { c.set([col[0], col[1], col[2], 1], i * 4); f[i * 4 + 1] = kind; f[i * 4 + 2] = 9; }
  geo.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(f, 4)); return geo;
}
const envU = () => ({ uControl: { value: -1 }, uSeize: { value: 0 }, uDesat: { value: 0 } });
function mesh(geo, mat, x, y, z, parent = scene, order = -2) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = order; parent.add(m); return m; }
const floorMat = surfMat(envU(), [.2, .205, .2]), wallMat = surfMat(envU(), [.21, .22, .2]), campMat = surfMat(envU(), [.6, .57, .52]);
mesh(attrs(new THREE.BoxGeometry(12, 1, 12)), floorMat, 0, -.5, 0);
mesh(attrs(new THREE.BoxGeometry(.6, 3.2, 12.6)), wallMat, -6.3, 1.6, -.3);
mesh(attrs(new THREE.BoxGeometry(5.3, 3.2, .6)), wallMat, -3.65, 1.6, -6.3);
mesh(attrs(new THREE.BoxGeometry(5.3, 3.2, .6)), wallMat, 3.65, 1.6, -6.3);
mesh(attrs(new THREE.BoxGeometry(2, .8, .6)), wallMat, 0, 2.8, -6.3);
const basic = (color, opacity, add) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
const doorRed = mesh(new THREE.PlaneGeometry(2, 2.4), basic(0x7a3cff, .6, true), 0, 1.2, -6.02, scene, 1);
const doorLight = mesh(new THREE.PlaneGeometry(2, 3), basic(0x3fd6c8, .22, true), 0, .02, -4.6, scene, 1); doorLight.rotation.x = -Math.PI / 2;
const doorEye = mesh(new THREE.SphereGeometry(.16, 12, 8), basic(0x7a3cff, 1), 0, 3.5, -6.0, scene, 1); doorEye.scale.set(1.6, .7, .4);
// the Static's camp, out on the Saltreach
mesh(attrs(new THREE.BoxGeometry(16, 1, 16)), campMat, CAMP.x, -.5, CAMP.z);
for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; mesh(attrs(new THREE.BoxGeometry(.6, rnd(.4, 1.4), .5)), wallMat, CAMP.x + Math.cos(a) * 6.5, .3, CAMP.z + Math.sin(a) * 6.5).rotation.y = a; }
const fire = mesh(new THREE.SphereGeometry(.22, 10, 8), basic(0xffa030, .9, true), CAMP.x + 1.2, .25, CAMP.z + 1.3, scene, 1);
mesh(attrs(new THREE.CylinderGeometry(.5, .6, .15, 10), 2, [.15, .1, .07]), wallMat, CAMP.x + 1.2, .07, CAMP.z + 1.3);
let pillars = [], pillarMeshes = [];
const pillarGeo = attrs(new THREE.CylinderGeometry(.42, .48, 2.6, 16));

/* ---------- effects: telegraphs, rings, shots, particles ---------- */
const fx = []; // {m, t, upd}
const ringGeo = new THREE.RingGeometry(.955, 1, 64), discGeo = new THREE.CircleGeometry(1, 40), orbGeo = new THREE.SphereGeometry(.13, 10, 8), haloGeo = new THREE.SphereGeometry(.26, 10, 8);
function flat(geo, mat, x, z, r) { const m = mesh(geo, mat, x, .03, z, scene, 1); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); return m; }
const PMAX = 700, pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }));
pts.frustumCulled = false; pts.renderOrder = 2; scene.add(pts);
let parts = [];
const C_RED = [.55, .3, .95], C_YEL = [.25, .85, .78], C_INK = [.86, .85, .82], C_DUST = [.62, .61, .58]; // violet, signal teal, porcelain shards, dust
function burst(x, y, z, n, col, sp = 3, up = 3, life = .6) {
  for (let i = 0; i < n && parts.length < PMAX; i++) { const a = Math.random() * 6.28, s = rnd(.3, 1) * sp; parts.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(.2, 1) * up, t: life * rnd(.6, 1), c: col }); }
}

/* ---------- sound ---------- */
let AC = null;
function snd(f, d = .08, type = 'square', v = .04, slide = 0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    gn.gain.setValueAtTime(Math.max(.00011, v * O.sfx), t); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { }
}
// Our own music: drop mp3 files into music/ with these names and the game plays them instead of the synth.
const TRACKS = { camp: 'music/camp.mp3', run: 'music/run.mp3', boss: 'music/boss.mp3' }, tracks = {};
let curKey = null, curTrack = null, audioOn = false;
for (const k in TRACKS) { const a = new Audio(); a.loop = true; a.preload = 'auto'; a.addEventListener('canplay', () => { tracks[k] = a; }, { once: true }); a.addEventListener('error', () => { }); a.src = TRACKS[k]; }
const unlock = () => { audioOn = true; snd(1, .001, 'sine', .0001); };
addEventListener('pointerdown', unlock, { once: true }); addEventListener('keydown', unlock, { once: true });
const atCamp = () => state === 'hub' || state === 'load' || state === 'title';
function musicKey() { return atCamp() ? 'camp' : run && run.room === ROOMS ? 'boss' : 'run'; }
let duck = 1;
// Tracks crossfade. The boss falls back to the run track if boss.mp3 is missing, so the song keeps playing through the fight.
function tracksUpdate(dt) {
  if (!audioOn) return; const k = musicKey(), a = tracks[k] || (k === 'boss' ? tracks.run : null) || null;
  if (a !== curTrack) { curKey = k; curTrack = a; if (a) { if (a.paused) { a.currentTime = 0; a._v = 0; a.volume = 0; a.play().catch(() => { }); } } }
  curKey = k;
  for (const t of Object.values(tracks)) {
    const goal = t === curTrack ? O.mus * duck : 0; t._v = t._v === undefined ? 0 : t._v; t._v += clamp(goal - t._v, -dt * 1.2, dt * .8);
    t.volume = clamp(t._v, 0, 1); if (t !== curTrack && t._v <= .002 && !t.paused) t.pause();
  }
}
let beatT = 0, beatN = 0;
function music(dt) {
  if (!AC || state !== 'play' || paused || tracks[musicKey()] || (musicKey() === 'boss' && tracks.run) || O.mus < .02) return; const mv = O.mus / .75 / Math.max(O.sfx, .05); beatT -= dt; if (beatT > 0) return; beatT = .25;
  const boss = run.room === ROOMS, root = [110, 110, 98, 98, 87.3, 87.3, 98, 98][(beatN >> 3) % 8];
  if (beatN % 4 === 0) snd(55, .18, 'sine', (boss ? .09 : .06) * mv, -20); if (beatN % 4 === 2 && boss) snd(180, .05, 'square', .02 * mv, -100);
  if (beatN % 2 === 0) snd(root * (beatN % 8 < 4 ? 2 : 3), .12, 'triangle', .018 * mv); beatN++;
}

/* ---------- save ---------- */

/* ---------- characters ---------- */
const BUILT = {};
const ED = {
  f: { name: 'Stilled', hp: 34, spd: 2.2, r: .38, dmg: 10, ember: 1 },
  v: { name: 'Lantern Moth', hp: 22, spd: 2.7, r: .35, dmg: 8, ember: 2 },
  b: { name: 'Bellwarden', hp: 100, spd: 1.5, r: .55, dmg: 18, ember: 4 },
  k: { name: 'Cantor Orsolo', hp: 760, spd: 2, r: .6, dmg: 14, ember: 60 }
};
function flashInit(a) { a.fm = [a.mesh.body.material, a.mesh.head.material].map(m => ({ m, base: m.uniforms.uTint.value.clone() })); a.flash = 0; a.flashCol = [1, 1, 1]; }
function flashUpd(a, dt) {
  if (!a.fm) return; a.flash = Math.max(0, a.flash - dt * 6); const k = a.flash, c = a.flashCol;
  for (const f of a.fm) f.m.uniforms.uTint.value.setRGB(f.base.r * (1 + k * (c[0] * 3 - 1)), f.base.g * (1 + k * (c[1] * 3 - 1)), f.base.b * (1 + k * (c[2] * 3 - 1)));
}
function removeActor(a) { scene.remove(a.group); if (a.trail) scene.remove(a.trail.m); if (a.echo) a.echo.forEach(e => scene.remove(e.g)); if (a.shadowMesh) scene.remove(a.shadowMesh); }

// Lantern moths: pale, soft and drawn to Ode's light. They spit violet hush.
class Moth {
  constructor() {
    const g = this.group = new THREE.Group(), mat = surfMat(envU(), [.62, .6, .55]); this.mat = mat;
    const body = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 14, 10), 2), mat); body.scale.set(.16, .15, .34); g.add(body);
    const head = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 10, 8), 2), mat); head.scale.set(.1, .1, .13); head.position.set(0, .1, .36); g.add(head);
    const beak = new THREE.Mesh(attrs(new THREE.ConeGeometry(.04, .16, 6), 2, [3, 2.6, 2]), mat); beak.rotation.x = Math.PI / 2; beak.position.set(0, .07, .5); g.add(beak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xa24cff })); eye.position.set(.06, .13, .44); g.add(eye); const e2 = eye.clone(); e2.position.x = -.06; g.add(e2);
    const sh = new THREE.Shape(); sh.moveTo(0, -.3); sh.quadraticCurveTo(.7, -.55, .85, -.1); sh.quadraticCurveTo(1.0, .35, .55, .42); sh.quadraticCurveTo(.25, .45, 0, .2);
    const wg = attrs(new THREE.ShapeGeometry(sh), 2); wg.rotateX(-Math.PI / 2);
    this.wings = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(s * .12, .04, 0); const w = new THREE.Mesh(wg, mat); w.scale.x = s; p.add(w); g.add(p); return p; });
    scene.add(g);
    this.shadowMesh = flat(discGeo, basic(0x000000, .38), 0, 0, .55); this.shadowMesh.scale.set(.75, .45, 1); this.shadowMesh.renderOrder = 0;
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.t = Math.random() * 9; this.seize = 0;
    this.fm = [{ m: mat, base: mat.uniforms.uTint.value.clone() }]; this.flash = 0; this.flashCol = [1, 1, 1];
  }
  update(dt) {
    this.x += this.vx * dt; this.z += this.vz * dt; this.t += dt;
    if (Math.hypot(this.vx, this.vz) > .1) this.yaw += wrapA(Math.atan2(this.vx, this.vz) - this.yaw) * Math.min(1, dt * 6);
    const fl = Math.sin(this.t * (this.wind ? 22 : 11)), y = 1.7 + Math.sin(this.t * 2.3) * .14 + (this.sink ? -this.sink : 0);
    this.wings[0].rotation.z = fl * .55; this.wings[1].rotation.z = -fl * .55;
    this.group.position.set(this.x, y, this.z); this.group.rotation.set(this.wind ? -.35 : .08, this.yaw, 0);
    const sx = this.x - G.uSun.value.x / G.uSun.value.y * y, sz = this.z - G.uSun.value.z / G.uSun.value.y * y;
    this.shadowMesh.position.set(sx, .025, sz); this.shadowMesh.rotation.z = -this.yaw;
  }
}

function spawnActor(key, def) {
  const a = new Actor(BUILT[key], scene), heavy = key === 'warden' || key === 'orsolo'; a.onHit = null; flashInit(a);
  // footfalls kick up salt dust; heavy bodies more of it
  a.onStep = (x, z, sp) => { if (state === 'play' || atCamp()) burst(x, .03, z, heavy ? 3 : sp > 3 ? 2 : 1, C_DUST, heavy ? 1 : .55, .35, .4); };
  return a;
}

/* ---------- game state ---------- */
let state = 'load', run = null, pl = null, pa = null, ents = [], shots = [], tele = [], rings = [], texts = [], door = false;
let waves = [], waveI = 0, waveT = 0, clearT = -1, winT = -1, banner = null, hitstop = 0, impactT = 0, boss = null, time = 0;
let camp = [], paused = false, hurtT = 0, wipeT = 0, comboN = 0, comboT = 0, hpLagV = 1, back = null, typeT = 0, typeS = '', talkI = 0;

const ICON = {
  'Signal Wire': '<path d="M4 20c4-4 0-8 4-12s8 0 12-4"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="4" r="1.5"/>',
  'Lamp Oil': '<path d="M12 3c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z"/><path d="M12 17a2 2 0 0 1-2-2"/>',
  'Salt Boots': '<path d="M7 3v10l-3 4v3h15v-2l-6-2-2-3V3z"/><path d="M4 20h15"/>',
  'Static Step': '<path d="M3 12h7"/><path d="M3 7h4"/><path d="M3 17h4"/><path d="M13 4l-2 8h5l-3 8"/>',
  'Loud Heart': '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M2 12h4M18 12h4"/>',
  'Patched Coat': '<path d="M8 3l4 3 4-3 4 4-3 3v11H7V10L4 7z"/><path d="M10 13h4v4h-4z"/>',
  'Overdrive': '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l5-7"/><circle cx="12" cy="18" r="1.4"/>',
  'Echo Thief': '<circle cx="9" cy="8" r="3"/><path d="M4 20c0-4 2-7 5-7s5 3 5 7"/><path d="M16 5a3 3 0 0 1 0 6M18 13c2 1 3 4 3 7" stroke-dasharray="2 2"/>',
  'Campfire Song': '<path d="M12 3c2 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/><path d="M5 21l14-3M5 18l14 3"/>'
};
const KIND = { 'Signal Wire': 'body', 'Lamp Oil': 'strike', 'Salt Boots': 'move', 'Static Step': 'dash', 'Loud Heart': 'noise', 'Patched Coat': 'body', 'Overdrive': 'strike', 'Echo Thief': 'echo', 'Campfire Song': 'heal' };
const BOONS = [
  { n: 'Signal Wire', d: '+25 max HP and heal 25. Wrap it tight. It hums when you\'re close.', f: () => { pl.maxhp += 25; pl.hp = Math.min(pl.maxhp, pl.hp + 25); } },
  { n: 'Lamp Oil', d: '+25% damage.', f: () => pl.dmg *= 1.25 },
  { n: 'Salt Boots', d: '+15% movement speed.', f: () => pl.spd *= 1.15 },
  { n: 'Static Step', d: '+1 dash charge.', f: () => { pl.dashMax++; pl.dashCh++; } },
  { n: 'Loud Heart', d: 'Noise recharges 30% faster.', f: () => pl.flareMax *= .7 },
  { n: 'Patched Coat', d: 'Take 15% less damage.', f: () => pl.dr = 1 - (1 - pl.dr) * .85 },
  { n: 'Overdrive', d: '+20% chance to land a double-damage strike.', f: () => pl.crit += .2 },
  { n: 'Echo Thief', d: 'Heal 3 HP each time an enemy falls silent.', f: () => pl.leech += 3 },
  { n: 'Campfire Song', d: 'Heal to full. The porcelain cracks off your hands.', f: () => pl.hp = pl.maxhp },
];
const TB = [
  "You're awake. Good. You're inside Halcyon again, Ode. The gate is in the north wall. Cantor Orsolo keeps it.",
  "They carried you back while you slept. They always do. Waking up is the one part they can't do for you.",
  "Halcyon is built to be quiet. So make noise. The Cantors can't bear it, and the moths go blind in it.",
  "The Stilled weren't born that way. They stopped making sound, one day at a time. Swing anyway, but remember them.",
  "When you're hurt, your hands go white and glassy. That's the Stillness getting in. Don't let it reach your face.",
  "The Cantors call it the long hush. A rest that never ends. Don't you dare believe them.",
  "Every time you wake, you remember more of the songs. So do they.",
  "Keep your wire wrapped and your lamp lit. Keep going.",
];
const TB_WIN = "You broke Orsolo's gate. We heard it from out here. Hollis heard it too. Rest. Then we go louder.";
const DISTRICTS = ['', 'THE QUIET MARKET', 'THE HUSHED STAIR', 'THE BELLYARD', 'THE LISTENING HALLS'];

/* ---------- loading ---------- */
async function build(key, def, frac) { BUILT[key] = await buildCharacter(def, m => $('msg').textContent = m); $('bar').firstChild.style.width = frac * 100 + '%'; }
(async () => {
  try {
    await build('ode', CAST[0], .2); await build('calder', CAST[1], .4);
    pa = spawnActor('ode'); const tb = spawnActor('calder'); camp = [tb];
    tb.x = CAMP.x - .3; tb.z = CAMP.z - .6; tb.yaw = .5; pa.x = CAMP.x + 1.1; pa.z = CAMP.z + .2; pa.yaw = -1.6;
    $('load').classList.add('hidden'); showTitle(); requestAnimationFrame(frame);
    await build('stilled', STILLED, .55); await build('warden', BELLWARDEN, .7); await build('orsolo', CAST[3], .85); await build('static', CAST[5], 1);
    const bd = spawnActor('static'); bd.x = CAMP.x + .4; bd.z = CAMP.z + 2.4; bd.yaw = 2.6; camp.push(bd);
    ready = true; $('go').disabled = false; $('go').textContent = 'Enter Halcyon';
  } catch (e) { $('msg').textContent = 'Could not build the characters: ' + e.message; console.error(e); }
  window.__game = { get state() { return state; }, get pl() { return pl; }, get pa() { return pa; }, get ents() { return ents; }, get run() { return run; }, enterRoom: k => enterRoom(k), hub: () => showHub(), get paused() { return paused; } };
})();

/* ---------- title, camp, menus ---------- */
let ready = false;
const SCREENS = ['title', 'hub', 'boon', 'dead', 'win', 'pause', 'settings', 'credits'];
const show = id => { for (const k of SCREENS) $(k).classList.toggle('hidden', k !== id); };
function showTitle() {
  state = 'title'; show('title'); ['hud', 'boss', 'tb'].forEach(i => $(i).classList.add('hidden'));
  $('tPlay').textContent = save.runs ? 'Continue' : 'Wake up';
  $('tFoot').textContent = save.runs ? `${save.runs} escapes tried · ${save.wins} gates broken` : 'v0.3 · chapter one: the north gate';
  setTimeout(() => $('tPlay').focus(), 50);
}
$('tPlay').onclick = () => { snd(330, .15, 'triangle', .05); snd(495, .2, 'triangle', .04); showHub(); };
$('tSet').onclick = () => openSettings('title'); $('tCred').onclick = () => { back = 'title'; show('credits'); };
$('cBack').onclick = () => show(back || 'title');
$('hubSet').onclick = () => openSettings('hub');
const cost = lv => 20 + lv * 20, MAXLV = 8;
function say(line) { typeS = line; typeT = 0; $('tbLine').textContent = ''; }
function showHub() {
  state = 'hub'; paused = false; show('hub'); ['hud', 'boss', 'tb'].forEach(i => $(i).classList.add('hidden')); document.body.classList.remove('cine');
  clearRoom(); pa.x = CAMP.x + 1.1; pa.z = CAMP.z + .2; pa.yaw = -1.6; pa.seize = 0; pa.vx = pa.vz = 0; pa.sink = 0; pa.group.visible = true; pa.echoAmt = 0; pa.control = 0; pa.slots = [];
  talkI = Math.min(save.runs, TB.length - 1); say(save.wins && save.runs % 2 === 0 ? TB_WIN : TB[talkI]);
  hubShop();
}
function hubShop() {
  $('hubEmb').textContent = save.embers; $('hubRuns').textContent = save.runs; $('hubWins').textContent = save.wins;
  for (const [id, pid, lv] of [['buyHp', 'pHp', save.hpLv], ['buyDmg', 'pDmg', save.dmgLv]]) {
    $(pid).innerHTML = Array.from({ length: MAXLV }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
    $(id).textContent = lv >= MAXLV ? 'Mastered' : `Upgrade · ${cost(lv)} ✦`; $(id).disabled = lv >= MAXLV || save.embers < cost(lv);
  }
}
$('talk').onclick = () => { talkI = (talkI + 1) % TB.length; say(TB[talkI]); snd(440, .04, 'triangle', .02); };
const buy = k => { const lv = save[k]; if (lv < MAXLV && save.embers >= cost(lv)) { save.embers -= cost(lv); save[k]++; store(); snd(660, .12, 'triangle', .06); snd(880, .16, 'triangle', .04); hubShop(); say(k === 'hpLv' ? "There. Wound it twice. It'll hold a little longer." : "Fresh oil. It'll burn louder when you swing."); } };
$('buyHp').onclick = () => buy('hpLv'); $('buyDmg').onclick = () => buy('dmgLv');
$('go').onclick = () => { if (!ready) return; snd(220, .3, 'sawtooth', .04, 200); show(null); newRun(); };
$('deadBtn').onclick = () => showHub();
$('winBtn').onclick = () => showHub();
// settings
function openSettings(from) {
  back = from; show('settings');
  for (const [id, k, f] of [['oSfx', 'sfx', v => Math.round(v * 100)], ['oMus', 'mus', v => Math.round(v * 100)], ['oShk', 'shk', v => Math.round(v * 100)]]) {
    const el = $(id); el.value = O[k]; $(id + 'V').textContent = f(O[k]);
    el.oninput = () => { O[k] = +el.value; $(id + 'V').textContent = f(O[k]); if (k === 'shk') addShake(.15); store(); };
    el.onchange = () => { if (k === 'sfx') snd(660, .08, 'triangle', .05); };
  }
  $('oQ').querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.q === O.q); b.onclick = () => { O.q = +b.dataset.q; store(); dprCap = qCap(); resize(); openSettings(back); }; });
}
$('oBack').onclick = () => show(back === 'pause' ? 'pause' : back);
$('oReset').onclick = () => { if (confirm('Erase all tones, upgrades and records?')) { Object.assign(save, { embers: 0, runs: 0, wins: 0, hpLv: 0, dmgLv: 0, best: 0 }); store(); if (state === 'hub') hubShop(); } };
// pause
function setPause(v) {
  if (state !== 'play' && state !== 'boon') return; if (state === 'boon' && v) return;
  paused = v; show(v ? 'pause' : null); if (v) { $('pRes').focus(); joy = null; jx = jy = 0; for (const k in keys) keys[k] = 0; }
  duck = v ? .3 : 1;
}
$('pBtn').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); setPause(true); });
$('pRes').onclick = () => setPause(false); $('pSet').onclick = () => openSettings('pause');
$('pQuit').onclick = () => { paused = false; show(null); die(true); };
addEventListener('blur', () => { if (state === 'play' && !paused) setPause(true); });

/* ---------- run ---------- */
function newRun() {
  run = { room: 0, kills: 0, embers: 0 };
  pl = { r: .34, maxhp: 100 + save.hpLv * 15, hp: 0, dmg: 12 * (1 + save.dmgLv * .12), spd: 4.3, face: Math.PI * 1.25,
    dashCh: 1, dashMax: 1, dashCd: 0, dashCdMax: .6, inv: 0, atkT: 0, atkCd: 0, combo: 0, comboT: 0, swing: 0, buf: 0,
    flareCd: 0, flareMax: 7, dr: 0, crit: 0, leech: 0, hurt: 0 };
  pl.hp = pl.maxhp; state = 'play'; beatN = 0; run.t0 = time; run.best = 0; comboN = 0; hpLagV = 1;
  $('hud').classList.remove('hidden'); if (touch) $('tb').classList.remove('hidden');
  $('dashP').innerHTML = '';
  enterRoom(1);
}
function clearRoom() {
  ents.forEach(e => removeActor(e.a)); ents = []; shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = [];
  tele.forEach(t => scene.remove(t.m)); tele = []; rings.forEach(r => scene.remove(r.m)); rings = []; parts = []; texts = [];
  pillarMeshes.forEach(m => scene.remove(m)); pillarMeshes = []; pillars = []; boss = null; door = false;
}
function enterRoom(k) {
  clearRoom(); run.room = k; clearT = -1; wipeT = .7; document.body.classList.remove('cine');
  $('rooms').innerHTML = Array.from({ length: ROOMS }, (_, i) => `<i class="${i + 1 < k ? 'done' : i + 1 === k ? 'now' : ''}${i + 1 === ROOMS ? ' boss' : ''}"></i>`).join('');
  pa.x = 0; pa.z = HN - 1.3; pa.yaw = Math.PI * 1.25; pa.vx = pa.vz = 0; pl.face = pa.yaw;
  floorMat.uniforms.uTint.value.setRGB(...(k === ROOMS ? [.22, .2, .28] : [.34, .34, .33]));
  if (k < ROOMS) {
    const n = 2 + ri(3);
    for (let i = 0; i < 40 && pillars.length < n; i++) {
      const x = rnd(-4.5, 4.5), z = rnd(-3.5, 3);
      if (Math.abs(x) < 1.6 && Math.abs(z) < 1.6) continue; if (Math.abs(x) < 2.2 && z < -2.4) continue;
      if (pillars.some(p => Math.hypot(p.x - x, p.z - z) < 2.6)) continue; pillars.push({ x, z, r: .48 });
    }
    waves = []; const nw = k === 1 ? 1 : k < 4 ? 2 : 3;
    for (let w = 0; w < nw; w++) {
      const L = []; for (let i = 0; i < 1 + k + w; i++) L.push('f');
      if (k >= 2) for (let i = 0; i < k - 1 + (w > 0); i++) L.push('v');
      if (k >= 3 && w === nw - 1) L.push('b'); if (k === 4 && w > 0) L.push('b'); waves.push(L);
    }
    waveI = 0; waveT = 1.2;
    showBanner(DISTRICTS[k], k === 1 ? 'Find the gate. Make some noise.' : ['', '', 'Every step echoes here.', 'Listen for the bells.', 'The walls are listening back.'][k]);
  } else {
    banner = null;
    pillars = [[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z]) => ({ x, z, r: .48 }));
    waves = []; waveI = 0; const e = mkEnemy('k', 0, -3); e.st = 'intro'; e.stT = 2.8; ents.push(e); boss = e;
    document.body.classList.add('cine'); const bi = $('bossIntro'); bi.classList.remove('go'); void bi.offsetWidth; bi.classList.add('go'); snd(55, 1.4, 'sawtooth', .05, -10); snd(82, 1.4, 'sine', .05);
  }
  for (const p of pillars) pillarMeshes.push(mesh(pillarGeo, wallMat, p.x, 1.3, p.z));
}
function mkEnemy(t, x, z) {
  const d = ED[t], s = 1 + (run.room - 1) * .13;
  const a = t === 'v' ? new Moth() : spawnActor(t === 'f' ? 'stilled' : t === 'b' ? 'warden' : 'orsolo');
  a.x = x; a.z = z; a.yaw = Math.atan2(pa.x - x, pa.z - z);
  return { t, a, r: d.r, hp: d.hp * s, maxhp: d.hp * s, spd: d.spd * rnd(.9, 1.1), dmg: d.dmg * s, st: 'chase', stT: 0, cd: .7 + Math.random(), stun: 0, kx: 0, kz: 0, strafe: Math.random() < .5 ? 1 : -1, pat: 0, summ: 0, struck: 0, dying: 0 };
}
function showBanner(a, b) { banner = { a, b, t: 2.6 }; }
function stamp(txt) { const el = $('stamp'); el.textContent = txt; el.classList.remove('hidden', 'go'); void el.offsetWidth; el.classList.add('go'); }
function chain(n) { comboN += n; comboT = 2.2; run.best = Math.max(run.best, comboN); const c = $('combo'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }

/* ---------- input ---------- */
const keys = {}; let jx = 0, jy = 0, joy = null;
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = 1; if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  if (k === 'escape' || k === 'p') { if (!$('settings').classList.contains('hidden')) { $('oBack').click(); return; } if (state === 'play') setPause(!paused); return; }
  if (state === 'boon' && k >= '1' && k <= '3') { const c = $('cards').children[+k - 1]; if (c) c.click(); return; }
  if (state === 'title' && (k === 'enter' || k === ' ')) { $('tPlay').click(); return; }
  if (state !== 'play' || paused) return;
  if (k === 'j' || k === ' ') attack(); if (k === 'k' || k === 'shift') dash(); if (k === 'l' || k === 'e') flare();
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
cv.addEventListener('pointerdown', e => {
  if (state !== 'play' || paused) return;
  if (e.pointerType === 'touch') { if (e.clientX < W * .6 && !joy) joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY }; return; }
  ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, -e.clientY / H * 2 + 1), cam);
  if (ray.ray.intersectPlane(plane, hitP)) pl.face = Math.atan2(hitP.x - pa.x, hitP.z - pa.z); attack(true);
});
cv.addEventListener('pointermove', e => {
  if (!joy || e.pointerId !== joy.id) return; const dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, m = Math.hypot(dx, dy), R = 55;
  if (m > R) { joy.ox = e.clientX - dx / m * R; joy.oy = e.clientY - dy / m * R; } jx = (e.clientX - joy.ox) / R; jy = (e.clientY - joy.oy) / R;
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (joy && e.pointerId === joy.id) { joy = null; jx = jy = 0; } });
for (const [id, fn] of [['bA', () => attack()], ['bD', () => dash()], ['bF', () => flare()]]) { const el = $(id); el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('press'); if (state === 'play' && !paused) fn(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => el.classList.remove('press')); }
document.addEventListener('gesturestart', e => e.preventDefault());
function moveInput() {
  let vx = jx, vy = jy;
  if (keys.a || keys.arrowleft) vx -= 1; if (keys.d || keys.arrowright) vx += 1; if (keys.w || keys.arrowup) vy -= 1; if (keys.s || keys.arrowdown) vy += 1;
  const m = Math.hypot(vx, vy); if (m < .18) return [0, 0, 0];
  return [(vx + vy) * .7071 / m, (vy - vx) * .7071 / m, Math.min(1, m)]; // screen to world for the iso camera
}

/* ---------- player actions ---------- */
function autoAim() {
  let best = null, bd = 2.8;
  for (const e of ents) { if (e.st === 'intro' || e.dying || e.hidden) continue; const d = dist(pa, e.a); if (d < bd && Math.abs(wrapA(Math.atan2(e.a.x - pa.x, e.a.z - pa.z) - pl.face)) < 1.7) { bd = d; best = e; } }
  if (best) pl.face = Math.atan2(best.a.x - pa.x, best.a.z - pa.z);
}
function attack(aimed) {
  if (pl.atkCd > 0 || pa.dashT > 0) { pl.buf = .15; return; }
  const [mx, mz, mm] = moveInput(); if (mm && !aimed) pl.face = Math.atan2(mx, mz); autoAim();
  pl.combo = pl.comboT > 0 ? (pl.combo + 1) % 3 : 0; pl.comboT = .8; pl.atkT = pl.combo === 2 ? .44 : .24; pl.atkCd = pl.combo === 2 ? .52 : .24;
  pa.yaw = pl.face; pa.onHit = strikeLands; pa.strike(pl.combo);
  snd(pl.combo === 2 ? 240 : 320 + pl.combo * 60, .07, 'square', .035, -120);
}
function strikeLands() {
  const big = pl.combo === 2, R = big ? 1.8 : 1.5, A = big ? 1.5 : 1.15, fx = Math.sin(pa.yaw), fz = Math.cos(pa.yaw);
  let hit = 0;
  for (const e of ents) {
    if (e.st === 'intro' || e.dying || e.hidden) continue; const d = dist(pa, e.a); if (d > R + e.r) continue;
    if (d > .5 && Math.abs(wrapA(Math.atan2(e.a.x - pa.x, e.a.z - pa.z) - pa.yaw)) > A) continue;
    const kb = big ? 7 : 2.5; hurtEnemy(e, pl.dmg * (big ? 1.8 : 1), fx * kb, fz * kb); hit++;
  }
  burst(pa.x + fx * 1.1, 1.1, pa.z + fz * 1.1, big ? 18 : 8, C_YEL, 3, 2, .35);
  if (hit) { hitstop = big ? .09 : .045; addShake(big ? .18 : .07); if (big) { impactT = .06; burst(pa.x + fx * 1.2, .05, pa.z + fz * 1.2, 22, C_DUST, 4, 1.2, .5); addRing(pa.x + fx * 1.2, pa.z + fz * 1.2, .2, 9, 1.6, 0, true); } chain(hit); }
}
function dash() {
  if (pl.dashCh <= 0 || pa.dashT > 0) return; pl.dashCh--;
  const [mx, mz, mm] = moveInput(); if (mm) pl.face = Math.atan2(mx, mz); pa.yaw = pl.face; pa.dash(); pl.inv = Math.max(pl.inv, .28);
  burst(pa.x, .1, pa.z, 10, C_DUST, 2, 1, .5); snd(520, .1, 'sine', .04, -300);
}
function flare() {
  if (pl.flareCd > 0) return; pl.flareCd = pl.flareMax;
  addRing(pa.x, pa.z, .2, 14, 3.6, 0, true); snd(880, .35, 'triangle', .06, -500); addShake(.14); burst(pa.x, 1, pa.z, 60, C_YEL, 7, 4, .7); pa.play('cast', { react: true, speed: 2.2 });
  for (const e of ents) {
    if (e.st === 'intro' || e.dying || e.hidden) continue;
    if (dist(pa, e.a) < 3.6) { const an = Math.atan2(e.a.x - pa.x, e.a.z - pa.z); hurtEnemy(e, pl.dmg * 1.5, Math.sin(an) * 6, Math.cos(an) * 6); e.stun = e.t === 'k' ? .9 : 2.4; if (e.t !== 'k') e.st = 'chase'; e.a.seize = 0; }
  }
  shots = shots.filter(s => { if (Math.hypot(s.x - pa.x, s.z - pa.z) < 3.6) { scene.remove(s.m); scene.remove(s.h); return false; } return true; });
}

/* ---------- damage ---------- */
function hurtEnemy(e, d, kx, kz) {
  const crit = Math.random() < pl.crit; if (crit) d *= 2; d = Math.round(d); e.hp -= d;
  e.a.flash = 1; e.a.flashCol = [1, 1, 1]; e.a.burst = Math.max(e.a.burst || 0, .9); if (e.a.play && e.hp - d > 0 && !e.a.busy()) e.a.play('hurt', { react: true });
  const heavy = e.t === 'b' || e.t === 'k'; e.kx += kx * (heavy ? .3 : 1); e.kz += kz * (heavy ? .3 : 1);
  texts.push({ x: e.a.x + rnd(-.25, .25), y: 2.1, z: e.a.z + rnd(-.25, .25), t: .9, s: crit ? d + '!' : '' + d, c: crit ? YEL : '#f2eee0', big: crit || d >= 25 });
  burst(e.a.x, 1.1, e.a.z, 8, C_INK, 2.5, 2.5, .45); snd(140, .05, 'sawtooth', .03, -60);
  if (e.hp <= 0 && !e.dying) {
    e.dying = 1.3; run.kills++; if (e.a.play) { e.a.slots = []; e.a.play('die', { snap: true }); } run.embers += ED[e.t].ember; if (pl.leech) pl.hp = Math.min(pl.maxhp, pl.hp + pl.leech);
    burst(e.a.x, .9, e.a.z, 26, C_INK, 3.5, 3, .9); snd(90, .25, 'sawtooth', .05, -50);
    if (e.t === 'k') {
      winT = 2.6; shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = []; rings.forEach(r => scene.remove(r.m)); rings = [];
      ents.forEach(o => { if (o !== e && !o.dying) { o.dying = 1.3; if (o.a.play) o.a.play('die', { snap: true }); } }); showBanner('ORSOLO FALLS SILENT', 'The gate is open.'); addShake(.35); hitstop = .3; impactT = .08; $('boss').classList.add('hidden');
    }
  }
}
function hurtPlayer(d) {
  if (pl.inv > 0 || state !== 'play' || winT > 0) return; d = Math.round(d * (1 - pl.dr)); pl.hp -= d; pl.inv = .7;
  addShake(.14); hitstop = .06; pa.flash = 1; pa.flashCol = [1, .25, .2]; pa.burst = 1.2; pa.seize = Math.max(pa.seize, .5); hurtT = .45; pa.play('hurt', { react: true }); comboN = 0;
  texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '-' + d, c: RED, big: true }); snd(110, .2, 'square', .06, -60);
  if (pl.hp <= 0) { pl.hp = 0; pa.slots = []; pa.play('die', { snap: true }); die(); }
}
function endStats(el, won) {
  const where = won ? 'The gate' : run.room === ROOMS ? "Orsolo's gate" : DISTRICTS[run.room].replace('THE ', '').toLowerCase();
  const items = [[where, 'reached', 0], [run.kills, 'stilled woken', 1], [run.best, 'best chain', 1], [run.embers, 'tones carried', 1]];
  $(el).innerHTML = items.map(([v, l, n], i) => `<div><b data-v="${n ? v : ''}" style="${n ? '' : 'font-size:22px;line-height:34px;text-transform:uppercase'}">${n ? 0 : v}</b><span>${l}</span></div>`).join('');
  $(el).querySelectorAll('b[data-v]').forEach((b, i) => { if (b.dataset.v === '') return; const to = +b.dataset.v, t0 = performance.now() + 300 + i * 180;
    const step = now => { const u = Math.min(1, Math.max(0, (now - t0) / 700)); b.textContent = Math.round(to * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(step); else if (to) snd(500 + i * 120, .06, 'triangle', .03); }; requestAnimationFrame(step); });
}
function die(quit) {
  state = 'dead'; ['tb', 'boss', 'hud'].forEach(i => $(i).classList.add('hidden')); save.runs++; save.embers += run.embers; save.best = Math.max(save.best, run.best); store();
  endStats('deadStats', false); setTimeout(() => { if (state === 'dead') show('dead'); }, quit ? 0 : 1900);
}
function win() {
  state = 'won'; ['tb', 'hud'].forEach(i => $(i).classList.add('hidden')); save.runs++; save.wins++; save.embers += run.embers; save.best = Math.max(save.best, run.best); store();
  endStats('winStats', true); show('win');
}

/* ---------- boons ---------- */
function offerBoons() {
  state = 'boon'; ['tb', 'hud'].forEach(i => $(i).classList.add('hidden')); const pool = BOONS.slice(), pick = [];
  if (pl.hp > pl.maxhp * .7) pool.splice(pool.findIndex(b => b.n === 'Campfire Song'), 1);
  while (pick.length < 3) pick.push(pool.splice(ri(pool.length), 1)[0]);
  const c = $('cards'); c.innerHTML = '';
  for (const b of pick) {
    const el = document.createElement('button'); el.className = 'card'; const i = c.children.length + 1;
    el.innerHTML = `<span class="key">[${i}]</span><div class="ico"><svg viewBox="0 0 24 24">${ICON[b.n] || ''}</svg></div><h3>${b.n}</h3><div class="kind">${KIND[b.n] || 'gift'}</div><p>${b.d}</p>`;
    el.onclick = () => { if (state !== 'boon') return; b.f(); snd(660, .15, 'triangle', .06); snd(990, .25, 'triangle', .04); show(null); if (touch) $('tb').classList.remove('hidden'); $('hud').classList.remove('hidden'); state = 'play'; door = true; showBanner('THE DOOR OPENS', 'Head north.'); };
    c.appendChild(el);
  }
  show('boon'); snd(392, .2, 'triangle', .04); snd(587, .3, 'triangle', .03);
}

/* ---------- collision ---------- */
function collide(o, r, isPl) {
  const dz = isPl && door && Math.abs(o.x) < .9;
  o.x = clamp(o.x, -HN + r + .05, HN - r - .05); o.z = clamp(o.z, dz ? -HN - 1.2 : -HN + r + .05, HN - r - .05);
  for (const p of pillars) { const dx = o.x - p.x, dz2 = o.z - p.z, d = Math.hypot(dx, dz2), m = r + p.r; if (d < m && d > 0) { o.x = p.x + dx / d * m; o.z = p.z + dz2 / d * m; } }
}
function addRing(x, z, r, sp, max, dmg, yel) {
  const m = flat(ringGeo, basic(yel ? 0x3fd6c8 : 0xa24cff, .9, yel), x, z, Math.max(.01, r)); rings.push({ x, z, r, sp, max, dmg, yel, m, hit: 0 });
}
function fireShot(x, z, a, sp, dmg) {
  const m = mesh(orbGeo, basic(0xd9a8ff, 1), x, 1.1, z, scene, 2), h = mesh(haloGeo, basic(0x7a3cff, .4, true), x, 1.1, z, scene, 2);
  shots.push({ x, z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, t: 4, dmg, m, h });
}

/* ---------- update ---------- */
function update(dt) {
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  hurtT -= dt; wipeT -= dt; comboT -= dt; if (comboT <= 0) comboN = 0;
  if (pl) { const f = Math.max(0, pl.hp / pl.maxhp); hpLagV = hurtT > 0 ? Math.max(f, hpLagV) : Math.max(f, hpLagV - dt * .5); }
  for (const t of texts) { t.y += .9 * dt; t.t -= dt; } texts = texts.filter(t => t.t > 0);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 9 * dt; if (p.y < .02) { p.y = .02; p.vy *= -.25; p.vx *= .5; p.vz *= .5; } p.t -= dt; }
  parts = parts.filter(p => p.t > 0);
  fire.scale.set(1 + Math.sin(time * 13) * .15, 1.4 + Math.sin(time * 9) * .4, 1 + Math.cos(time * 11) * .15);

  if (state === 'hub' && typeT < typeS.length) { typeT += dt * 55; const n = Math.min(typeS.length, Math.floor(typeT)); if ($('tbLine').textContent.length !== n) { $('tbLine').textContent = typeS.slice(0, n); if (n % 3 === 0) snd(900 + Math.random() * 200, .015, 'square', .006); } }
  if (atCamp()) {
    for (const a of camp) { a.vx = a.vz = 0; a.update(dt, time); }
    if (pa) { pa.vx = pa.vz = 0; pa.seize *= .9; pa.update(dt, time); flashUpd(pa, dt); }
    return;
  }
  if (state === 'play') music(dt);
  const playing = state === 'play';

  /* player */
  pl.inv -= dt; pl.atkT -= dt; pl.atkCd -= dt; pl.comboT -= dt; pl.flareCd -= dt;
  if (pl.buf > 0) { pl.buf -= dt; if (pl.atkCd <= 0 && pa.dashT <= 0) { pl.buf = 0; attack(); } }
  if (pl.dashCh < pl.dashMax) { pl.dashCd += dt; if (pl.dashCd >= pl.dashCdMax) { pl.dashCd = 0; pl.dashCh++; } }
  if (pa.dashT <= 0) {
    const [mx, mz, mm] = playing ? moveInput() : [0, 0, 0];
    if (pl.atkT > 0) { pa.vx = pa.vz = 0; pa.yaw = pl.face; }
    else if (mm) { const s = pl.spd * mm; pa.vx = mx * s; pa.vz = mz * s; pl.face = Math.atan2(mx, mz); }
    else pa.vx = pa.vz = 0;
  }
  if (state === 'dead') { pa.vx = pa.vz = 0; pa.seize = Math.min(.6, pa.seize + dt); pa.control = Math.min(2.5, pa.control + dt * 1.2); }
  else pa.seize = Math.max(0, pa.seize - dt * 1.6);
  pa.update(dt, time); flashUpd(pa, dt);
  if (pa.dashT > 0) { pl.inv = Math.max(pl.inv, .06); if (Math.random() < .5) burst(pa.x, .05, pa.z, 1, C_DUST, .8, .6, .4); }
  collide(pa, pl.r, true);
  if (door && pa.z < -HN + 1.4 && Math.abs(pa.x) < 1.6) { pa.x += -pa.x * Math.min(1, dt * 6); if (pa.z < -HN + .8) pa.z -= dt * 3; }
  pa.group.position.x = pa.x; pa.group.position.z = pa.z;
  // the Stillness glazes Ode's hands to porcelain as they weaken
  pa.U.uControl.value = Math.max(pa.U.uControl.value, .12 + (1 - pl.hp / pl.maxhp) * .78);
  pa.U.uDesat.value = Math.max(pa.U.uDesat.value, (1 - pl.hp / pl.maxhp) * .35);
  G.uTorchPos.value.set(pa.x + Math.sin(pa.yaw) * .35, 1.55, pa.z + Math.cos(pa.yaw) * .35);
  if (playing && door && pa.z < -HN - .5) { enterRoom(run.room + 1); return; }

  /* waves */
  if (playing && run.room < ROOMS && waveI < waves.length && !ents.length && !tele.length) {
    waveT -= dt;
    if (waveT <= 0) {
      for (const t of waves[waveI]) {
        let x, z, k = 0; do { x = rnd(-4.8, 4.8); z = rnd(-4.8, 3); k++; } while (k < 30 && (Math.hypot(x - pa.x, z - pa.z) < 3.4 || pillars.some(p => Math.hypot(p.x - x, p.z - z) < 1.1)));
        tele.push({ x, z, t: 1, type: t, m: flat(ringGeo, basic(0xa24cff, .9), x, z, .2) });
      }
      waveI++; waveT = .8; snd(200, .4, 'sawtooth', .03, -100);
    }
  }
  for (const t of tele) {
    t.t -= dt; t.m.scale.setScalar(.25 + (1 - t.t) * .5); t.m.material.opacity = .4 + .5 * Math.sin(time * 20) ** 2;
    if (t.t <= 0) { scene.remove(t.m); const ne = mkEnemy(t.type, t.x, t.z); if (ne.a.play) { ne.a.play('rise', { snap: true }); ne.cd += .8; } ents.push(ne); burst(t.x, .5, t.z, 16, C_INK, 2, 3, .6); }
  }
  tele = tele.filter(t => t.t > 0);
  if (playing && run.room < ROOMS && clearT < 0 && !door && waveI >= waves.length && !ents.length && !tele.length) {
    clearT = 1.4; stamp(run.room === ROOMS - 1 ? 'The gate is near' : 'District cleared'); snd(523, .2, 'triangle', .06); snd(784, .4, 'triangle', .05);
  }
  if (clearT > 0) { clearT -= dt; if (clearT <= 0) { clearT = -2; offerBoons(); } }
  if (winT > 0) { winT -= dt; if (winT <= 0) win(); }

  /* enemies */
  for (const e of ents) updEnemy(e, dt, playing);
  for (let i = 0; i < ents.length; i++) for (let j = i + 1; j < ents.length; j++) {
    const a = ents[i].a, b = ents[j].a, dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), m = ents[i].r + ents[j].r;
    if (d < m && d > 0 && !ents[i].dying && !ents[j].dying) { const p = (m - d) / 2; a.x += dx / d * p; a.z += dz / d * p; b.x -= dx / d * p; b.z -= dz / d * p; }
  }
  ents = ents.filter(e => { if (e.dying && e.dying <= 0) { removeActor(e.a); return false; } return true; });

  /* shots and rings */
  for (const s of shots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.t -= dt; s.m.position.set(s.x, 1.1, s.z); s.h.position.copy(s.m.position); s.h.scale.setScalar(1 + Math.sin(time * 30) * .15);
    if (playing && Math.hypot(s.x - pa.x, s.z - pa.z) < pl.r + .16) { hurtPlayer(s.dmg); s.t = 0; }
    if (Math.abs(s.x) > HN || Math.abs(s.z) > HN || pillars.some(p => Math.hypot(p.x - s.x, p.z - s.z) < p.r)) s.t = 0;
  }
  shots = shots.filter(s => { if (s.t <= 0) { scene.remove(s.m); scene.remove(s.h); burst(s.x, 1.1, s.z, 5, C_RED, 1.5, 1, .3); return false; } return true; });
  for (const r of rings) {
    r.r += r.sp * dt; r.m.scale.setScalar(Math.max(.01, r.r)); r.m.material.opacity = r.yel ? Math.max(0, 1 - r.r / r.max) : .9;
    if (playing && !r.yel && !r.hit && r.r > 0 && Math.abs(Math.hypot(pa.x - r.x, pa.z - r.z) - r.r) < .38) { r.hit = 1; hurtPlayer(r.dmg); }
  }
  rings = rings.filter(r => { if (r.r >= r.max) { scene.remove(r.m); return false; } return true; });
}

function faceTo(a, x, z, dt, k = 8) { a.yaw += wrapA(Math.atan2(x - a.x, z - a.z) - a.yaw) * Math.min(1, dt * k); }
function updEnemy(e, dt, playing) {
  const a = e.a;
  if (e.dying) {
    e.dying -= dt; a.vx = a.vz = 0; a.echoAmt = 1.2;
    if (e.t === 'v') { a.seize = 1; a.sink = (1.3 - e.dying) * 1.4; }
    else {
      // the Stillness takes the whole body to porcelain, then it breaks
      a.seize = e.dying < .5 ? 1 : .25; a.control = 1 + (1.3 - e.dying) * 3; a.sink = Math.max(0, (.45 - e.dying) * 2.2);
      if (e.dying < .45 && !e.shat) { e.shat = 1; burst(a.x, .8, a.z, 34, C_INK, 3.2, 3.5, .9); burst(a.x, .1, a.z, 12, C_DUST, 2, .6, .6); snd(1400, .12, 'triangle', .03, -900); snd(2100, .08, 'square', .015, -1500); }
    }
    a.update(dt, time); flashUpd(a, dt); return;
  }
  const d = dist(a, pa), ax = (pa.x - a.x) / (d || 1), az = (pa.z - a.z) / (d || 1);
  let vx = 0, vz = 0;
  e.kx *= Math.pow(.002, dt); e.kz *= Math.pow(.002, dt);
  if (e.stun > 0) { e.stun -= dt; a.seize = 0; }
  else if (playing) {
    e.cd -= dt; e.stT -= dt;
    if (e.t === 'f') {
      if (e.st === 'chase') { if (d > 1.05) { vx = ax * e.spd; vz = az * e.spd; } else faceTo(a, pa.x, pa.z, dt); if (d < 1.25 && e.cd <= 0) { e.st = 'wind'; e.stT = .5; a.play('chop'); } }
      else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 5); a.seize = Math.min(.45, a.seize + dt * 2); // the Cantors take the arm
        if (e.stT <= 0) { if (dist(a, pa) < 1.45) hurtPlayer(e.dmg); e.st = 'rec'; e.stT = .5; e.cd = 1.3; snd(180, .06, 'square', .02); }
      } else if (e.st === 'rec' && e.stT <= 0) e.st = 'chase';
      if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
    } else if (e.t === 'v') {
      a.wind = e.st === 'wind';
      if (e.st === 'chase') {
        if (d < 3.4) { vx = -ax * e.spd; vz = -az * e.spd; } else if (d > 6) { vx = ax * e.spd; vz = az * e.spd; } else { vx = -az * e.strafe * e.spd * .6; vz = ax * e.strafe * e.spd * .6; }
        if (Math.abs(a.x) > HN - 1 || Math.abs(a.z) > HN - 1) e.strafe *= -1;
        if (e.cd <= 0 && d < 9) { e.st = 'wind'; e.stT = .6; }
      } else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 10);
        if (e.stT <= 0) {
          const an = Math.atan2(pa.x - a.x, pa.z - a.z); fireShot(a.x, a.z, an, 5.2, e.dmg);
          if (run.room >= 3) { fireShot(a.x, a.z, an + .25, 5.2, e.dmg); fireShot(a.x, a.z, an - .25, 5.2, e.dmg); }
          e.st = 'chase'; e.cd = 2.3 + Math.random(); snd(600, .08, 'square', .02, -300);
        }
      }
    } else if (e.t === 'b') {
      if (e.st === 'chase') { vx = ax * e.spd; vz = az * e.spd; if (d < 2 && e.cd <= 0) { e.st = 'wind'; e.stT = .9; a.play('bellslam'); e.tm = flat(discGeo, basic(0xa24cff, .2), a.x, a.z, 2.1); } }
      else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 3); a.seize = Math.min(.6, a.seize + dt * 1.5); e.tm.material.opacity = .15 + (1 - e.stT / .9) * .4; e.tm.position.set(a.x, .03, a.z);
        if (e.stT <= 0) {
          scene.remove(e.tm); if (dist(a, pa) < 2.1) hurtPlayer(e.dmg); addShake(.18); snd(70, .3, 'sawtooth', .06, -30);
          burst(a.x, .05, a.z, 30, C_DUST, 5, 1.5, .6); addRing(a.x, a.z, .3, 9, 2.2, 0, false); e.st = 'rec'; e.stT = .7; e.cd = 2.4;
        }
      } else { a.seize = Math.max(0, a.seize - dt * 2); if (e.st === 'rec' && e.stT <= 0) e.st = 'chase'; }
    } else { e.moveX = e.moveZ = 0; updBoss(e, dt, d, ax, az); vx = e.moveX; vz = e.moveZ; }
  }
  if (e.t === 'k' && e.st === 'tele' || e.st === 'intro') { vx = 0; vz = 0; }
  a.vx = vx + e.kx; a.vz = vz + e.kz;
  if (Math.hypot(vx, vz) < .05 && e.st !== 'intro' && Math.hypot(e.kx, e.kz) < .5) faceTo(a, pa.x, pa.z, dt, 4);
  a.update(dt, time); flashUpd(a, dt);
  collide(a, e.r, false);
  if (a.group && a.group.position) { if (e.t !== 'v') a.group.position.set(a.x, -(a.sink || 0), a.z); }
}
function updBoss(e, dt, d, ax, az) {
  const a = e.a, p2 = e.hp < e.maxhp * .5, sp = p2 ? 1.4 : 1; let vx = 0, vz = 0;
  if (e.st === 'intro') { faceTo(a, pa.x, pa.z, dt, 2); if (e.stT <= 0) { e.st = 'idle'; e.cd = 1; document.body.classList.remove('cine'); $('boss').classList.remove('hidden'); a.play('cast', { speed: 1.2 }); } return; }
  if (e.summ === 0 && e.hp < e.maxhp * .55 || e.summ === 1 && e.hp < e.maxhp * .25) {
    e.summ++; for (let i = 0; i < 3 + e.summ; i++) { const x = rnd(-4.5, 4.5), z = rnd(-4.5, 4.5); tele.push({ x, z, t: 1, type: i % 2 && e.summ > 1 ? 'v' : 'f', m: flat(ringGeo, basic(0xa24cff, .9), x, z, .2) }); }
    showBanner('', '"Stilled. Carry the loud one back to sleep."'); a.echoAmt = 1;
  }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  if (e.st === 'idle') {
    if (d > 3.2) { vx = ax * 2; vz = az * 2; } else if (d < 2) { vx = -ax * 1.6; vz = -az * 1.6; } else faceTo(a, pa.x, pa.z, dt, 3);
    if (e.cd <= 0) { const pats = ['ring', 'volley', 'tele', 'ring', 'volley']; e.st = pats[e.pat++ % pats.length]; e.stT = e.st === 'ring' ? .8 / sp : e.st === 'tele' ? .5 : 0; e.n = 0; if (e.st === 'ring') a.play('cast', { speed: .7 / e.stT }); }
  } else if (e.st === 'ring') {
    a.seize = Math.min(.5, a.seize + dt * 2); faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) {
      addRing(a.x, a.z, .3, p2 ? 6 : 4.8, 10, e.dmg * 1.3); if (p2) addRing(a.x, a.z, -1.6, 6, 10, e.dmg * 1.3);
      addShake(.14); snd(60, .5, 'sawtooth', .07, -20); a.burst = 1.2; e.st = 'idle'; e.cd = 1.6 / sp;
    }
  } else if (e.st === 'volley') {
    a.seize = Math.max(0, a.seize - dt * 2); faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) {
      const k = p2 ? 14 : 10, off = e.n * .18; for (let i = 0; i < k; i++) fireShot(a.x, a.z, i / k * 6.283 + off, 4, e.dmg * .8);
      a.play('point', { speed: 1.6 }); snd(400, .1, 'square', .025, -200); e.n++; e.stT = .4; if (e.n >= (p2 ? 4 : 3)) { e.st = 'idle'; e.cd = 1.4 / sp; }
    }
  } else if (e.st === 'tele') {
    // Orsolo steps out of his body; for a moment only his echo stands there
    a.echoAmt = 1.6; e.hidden = true; a.group.visible = false;
    if (e.stT <= 0) {
      const an = Math.random() * 6.28; a.x = clamp(pa.x + Math.sin(an) * 2.7, -HN + 1, HN - 1); a.z = clamp(pa.z + Math.cos(an) * 2.7, -HN + 1, HN - 1);
      collide(a, e.r, false); a.group.visible = true; e.hidden = false; burst(a.x, 1, a.z, 30, C_INK, 3, 3, .7);
      e.st = 'ring'; e.stT = .65 / sp; a.play('cast', { speed: .7 / e.stT }); snd(900, .2, 'sine', .04, -700); a.yaw = Math.atan2(pa.x - a.x, pa.z - a.z);
    }
  }
  e.moveX = vx; e.moveZ = vz; // applied by updEnemy, with knockback
}

/* ---------- draw ---------- */
function updCamera(dt) {
  let tx, ty, tz, zt;
  const tall = W < H;
  if (atCamp()) { const o = tall ? 2.1 : .4, sh = state === 'title' && !tall ? 1.5 : 0, dn = state === 'hub' && !tall ? .75 : 0; tx = CAMP.x + o - sh + dn; ty = 1; tz = CAMP.z + o + sh + dn; zt = tall ? 2.2 : 2.3; }
  else { tx = pa.x; ty = .9; tz = pa.z; zt = 4.1; }
  camT.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * (camT.distanceTo(new THREE.Vector3(tx, ty, tz)) > 20 ? 99 : 6)));
  zoom += (zt - zoom) * Math.min(1, dt * 4);
  const asp = W / H, zh = asp < 1 ? Math.max(zoom, (atCamp() ? 1.5 : 3.7) / asp) : zoom; // portrait phones see about 7.5 m across
  cam.left = -zh * asp; cam.right = zh * asp; cam.top = zh; cam.bottom = -zh; cam.updateProjectionMatrix();
  const sx = shake ? rnd(-shake, shake) : 0, sy = shake ? rnd(-shake, shake) : 0; shake *= Math.pow(.003, dt); if (shake < .005) shake = 0;
  camP.copy(camT).addScaledVector(ISO, 40); cam.position.set(camP.x + sx, camP.y + sy, camP.z - sx); cam.lookAt(camT.x + sx, camT.y + sy, camT.z - sx);
  G.uView.value.copy(ISO);
}
function lighting() {
  if (atCamp()) {
    G.uSunCol.value.setRGB(.7, .64, .56); G.uSky.value.setRGB(.17, .17, .18); G.uGnd.value.setRGB(.1, .09, .08);
  } else {
    const b = run && run.room === ROOMS; G.uSunCol.value.setRGB(b ? .34 : .44, b ? .3 : .45, b ? .44 : .5); G.uSky.value.setRGB(.1, .1, .13); G.uGnd.value.setRGB(.05, .045, .04);
    G.uTorchCol.value.setRGB(.62, .95, .88).multiplyScalar(.85 + Math.sin(time * 9) * .06 + Math.sin(time * 23) * .04);
  }
}
const v3 = new THREE.Vector3();
function proj(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H]; }
const FD = '"Big Shoulders Display", Impact, "Arial Narrow", sans-serif';
let noiseC = null;
function noiseTex() { // a small tile of static for the screen wipes
  if (noiseC) return noiseC; noiseC = document.createElement('canvas'); noiseC.width = 128; noiseC.height = 64; const g = noiseC.getContext('2d'), d = g.createImageData(128, 64);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v * .8; d.data[i + 1] = v; d.data[i + 2] = v * .95; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return noiseC;
}
function drawOverlay() {
  og.setTransform(DPR, 0, 0, DPR, 0, 0); og.clearRect(0, 0, W, H);
  og.textAlign = 'center'; og.textBaseline = 'alphabetic';
  for (const t of texts) {
    const [x, y] = proj(t.x, t.y, t.z), age = .9 - t.t, sc = age < .08 ? 1 + (1 - age / .08) * .8 : 1, sz = (t.big ? 30 : 22) * sc;
    og.globalAlpha = Math.min(1, t.t * 3); og.font = `900 ${sz}px ${FD}`; og.lineWidth = 4; og.strokeStyle = 'rgba(0,0,0,.85)'; og.strokeText(t.s, x, y); og.fillStyle = t.c; og.fillText(t.s, x, y);
  }
  og.globalAlpha = 1;
  if (joy) {
    og.globalAlpha = .5; og.strokeStyle = YEL; og.lineWidth = 2; og.setLineDash([4, 6]); og.beginPath(); og.arc(joy.ox, joy.oy, 55, 0, 6.283); og.stroke(); og.setLineDash([]);
    og.globalAlpha = .7; og.fillStyle = 'rgba(63,214,200,.35)'; og.beginPath(); og.arc(joy.ox + jx * 55, joy.oy + jy * 55, 24, 0, 6.283); og.fill(); og.stroke(); og.globalAlpha = 1;
  }
  if (banner && !atCamp()) {
    // district title card: a bar of static that resolves into the name
    const age = 2.6 - banner.t, a = Math.min(1, banner.t * 1.6, age * 5), boss = banner.a.includes('ORSOLO'), y = H * (W < H ? .32 : .24), fs = Math.min(62, W / 9);
    og.globalAlpha = a * .75; const bw = Math.min(W, 760) * Math.min(1, age * 4);
    og.fillStyle = 'rgba(7,8,6,.7)'; og.fillRect(W / 2 - bw / 2, y - fs * .95, bw, fs * 1.75);
    og.globalAlpha = a; og.fillStyle = boss ? RED : YEL; og.fillRect(W / 2 - bw / 2, y - fs * .95, bw, 2); og.fillRect(W / 2 - bw / 2, y + fs * .8 - 2, bw, 2);
    const jit = age < .35 ? (Math.random() - .5) * 14 * (1 - age / .35) : 0;
    og.font = `900 ${fs}px ${FD}`; if (og.letterSpacing !== undefined) og.letterSpacing = '4px';
    if (age < .35) { og.fillStyle = 'rgba(162,76,255,.8)'; og.fillText(banner.a, W / 2 + jit + 3, y); og.fillStyle = 'rgba(63,214,200,.8)'; og.fillText(banner.a, W / 2 - jit - 3, y); }
    og.fillStyle = boss ? '#dcd8cf' : '#efe9d2'; og.fillText(banner.a, W / 2 + jit * .3, y); if (og.letterSpacing !== undefined) og.letterSpacing = '0px';
    og.fillStyle = 'rgba(230,224,200,.8)'; og.font = `italic 500 ${Math.min(15, W / 28)}px "IBM Plex Mono", monospace`; og.fillText(banner.b, W / 2, y + fs * .55); og.globalAlpha = 1;
  }
  if (wipeT > 0) { // static wipe between districts
    const n = noiseTex(), k = Math.min(1, wipeT / .45), bands = 14;
    for (let i = 0; i < bands; i++) { const h = H / bands, off = (Math.sin(i * 7.1 + time * 40) * .5 + .5) * .5, w = W * Math.min(1, Math.max(0, k * 1.6 - off)); og.globalAlpha = .95; og.drawImage(n, Math.random() * 60, Math.random() * 30, 60, 30, i % 2 ? W - w : 0, i * h, w, h + 1); }
    og.globalAlpha = 1;
  }
  if (impactT > 0) { og.fillStyle = 'rgba(255,250,235,.06)'; og.fillRect(0, 0, W, H); }
}
function hud() {
  if (!pl || atCamp() || state === 'boon') return;
  const f = Math.max(0, pl.hp / pl.maxhp);
  $('hpFill').style.width = f * 100 + '%'; $('hpLag').style.width = hpLagV * 100 + '%'; $('hpCrack').style.opacity = Math.max(0, .75 - f) * 1.3;
  $('hpT').textContent = `${Math.ceil(pl.hp)} / ${pl.maxhp}`; $('emb').firstChild.textContent = run.embers;
  $('kills').textContent = run.kills ? `${run.kills} woken` : '';
  $('dist').textContent = run.room === ROOMS ? "ORSOLO'S GATE" : DISTRICTS[run.room];
  $('vig').style.opacity = f < .4 ? (.55 + Math.sin(time * 5) * .2) * (1 - f / .4) + .25 : 0; $('hurtF').style.opacity = Math.max(0, hurtT * 2);
  const cb = $('combo'); cb.style.opacity = comboN > 1 && comboT > 0 ? 1 : 0; if (comboN > 1) { cb.firstChild.textContent = comboN; cb.lastChild.style.width = Math.max(0, comboT / 2.2) * 80 + 'px'; }
  if (boss) { const bf = Math.max(0, boss.hp / boss.maxhp) * 100 + '%'; $('boss').querySelector('i').style.width = bf; $('boss').querySelector('u').style.width = bf; }
  const nf = pl.flareCd > 0 ? 1 - pl.flareCd / pl.flareMax : 1, df = pl.dashCh >= pl.dashMax ? 1 : pl.dashCh > 0 ? 1 : pl.dashCd / pl.dashCdMax;
  if (touch) {
    $('bD').classList.toggle('cd', pl.dashCh <= 0); $('bF').classList.toggle('cd', pl.flareCd > 0);
    $('bF').style.setProperty('--p', nf); $('bD').style.setProperty('--p', df); $('bA').style.setProperty('--p', pl.atkCd > 0 ? 1 - pl.atkCd / .52 : 1);
    $('bDn').classList.toggle('hidden', pl.dashMax < 2); $('bDn').textContent = pl.dashCh;
  } else {
    const dp = $('dashP'); if (dp.children.length !== pl.dashMax) dp.innerHTML = '<i></i>'.repeat(pl.dashMax);
    for (let i = 0; i < pl.dashMax; i++) dp.children[i].classList.toggle('on', i < pl.dashCh);
    $('noiseR').style.setProperty('--p', nf);
  }
}
function sceneFx() {
  doorRed.visible = !door && state !== 'hub'; doorLight.visible = door; doorRed.material.opacity = .45 + .2 * Math.sin(time * 6);
  doorEye.material.color.set(door ? 0x3fd6c8 : 0x7a3cff);
  const n = parts.length; for (let i = 0; i < n; i++) { const p = parts[i]; pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z; const f = Math.min(1, p.t * 3); pCol[i * 3] = p.c[0] * f; pCol[i * 3 + 1] = p.c[1] * f; pCol[i * 3 + 2] = p.c[2] * f; }
  pGeo.setDrawRange(0, n); pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}

/* ---------- loop ---------- */
let last = performance.now(), slowT = 0, fastT = 0;
// keep the frame rate up on phones: drop the render resolution when frames run long, raise it back when there is room
function adapt(raw) {
  if (state !== 'play') return;
  if (raw > 1 / 40) { slowT += raw; fastT = 0; } else { fastT += raw; slowT = Math.max(0, slowT - raw * .5); }
  if (slowT > 1.5 && dprCap > 1) { dprCap = Math.max(1, dprCap - .25); slowT = 0; resize(); }
  if (fastT > 6 && dprCap < Math.min(devicePixelRatio || 1, 1.75)) { dprCap += .25; fastT = 0; resize(); }
}
function frame(now) {
  const raw = (now - last) / 1000; adapt(raw);
  let dt = Math.min(.05, raw); last = now; time += dt; G.uTime.value = time;
  if (paused) dt = 0;
  if (hitstop > 0) { hitstop -= dt; dt *= .1; }
  impactT -= dt; G.uImpact.value = impactT > 0 ? 1 : 0; renderer.setClearColor(impactT > 0 ? 0xe8e4d8 : 0x070806);
  lighting(); update(dt); sceneFx(); updCamera(dt); tracksUpdate(raw > 0 && raw < .2 ? raw : .016);
  renderer.render(scene, cam); drawOverlay(); hud();
  requestAnimationFrame(frame);
}
